import { useCallback, useEffect, useMemo, useState } from 'react'
import { draw, poolFor } from './draw'
import { listCategories, loadQuestions } from './questions'
import { readSession, writeSession } from './session'
import type { Question } from './types'

const MAX_HISTORY = 500

type Status = 'loading' | 'error' | 'ready'

export function useQuestionSession() {
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [used, setUsed] = useState<ReadonlySet<string>>(new Set())
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState(0)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    loadQuestions()
      .then((loaded) => {
        if (cancelled) return
        const ids = new Set(loaded.map((q) => q.id))
        const categories = new Set(loaded.map((q) => q.category))
        const saved = readSession()
        const sel = new Set(saved.selected.filter((c) => categories.has(c)))
        const usedIds = new Set(saved.used.filter((id) => ids.has(id)))
        const hist = saved.history.filter((id) => ids.has(id)).slice(-MAX_HISTORY)
        if (hist.length === 0) {
          const first = draw(loaded, sel, usedIds).next
          if (first) {
            hist.push(first.id)
            usedIds.add(first.id)
          }
        }
        setQuestions(loaded)
        setSelected(sel)
        setUsed(usedIds)
        setHistory(hist)
        setCursor(Math.min(Math.max(saved.cursor, 0), Math.max(hist.length - 1, 0)))
        setStatus('ready')
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Something went wrong.')
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  useEffect(() => {
    if (status !== 'ready') return
    writeSession({ used: [...used], selected: [...selected], history, cursor })
  }, [status, used, selected, history, cursor])

  const categories = useMemo(() => listCategories(questions), [questions])
  const pool = useMemo(() => poolFor(questions, selected), [questions, selected])
  const remaining = useMemo(() => pool.filter((q) => !used.has(q.id)).length, [pool, used])

  const show = useCallback(
    (sel: ReadonlySet<string>, usedIds: ReadonlySet<string>, fresh = false) => {
      const { next } = draw(questions, sel, usedIds)
      setSelected(sel)
      if (next) {
        setUsed(new Set(usedIds).add(next.id))
        const base = fresh ? [] : history
        const updated = [...base, next.id].slice(-MAX_HISTORY)
        setHistory(updated)
        setCursor(updated.length - 1)
      } else {
        setUsed(usedIds)
      }
    },
    [questions, history],
  )

  const reviewing = cursor < history.length - 1

  const next = useCallback(() => {
    if (reviewing) setCursor((c) => c + 1)
    else show(selected, used)
  }, [reviewing, show, selected, used])

  const previous = useCallback(() => setCursor((c) => Math.max(0, c - 1)), [])

  const changeCategories = useCallback((sel: ReadonlySet<string>) => show(sel, used), [show, used])

  // Clears used questions for the current filter only.
  const restartFilter = useCallback(() => {
    const poolIds = new Set(pool.map((q) => q.id))
    show(selected, new Set([...used].filter((id) => !poolIds.has(id))))
  }, [pool, selected, used, show])

  const resetAll = useCallback(() => show(selected, new Set(), true), [show, selected])

  const exhausted = status === 'ready' && !reviewing && remaining === 0 && pool.length > 0
  const viewed = questions.find((q) => q.id === history[cursor]) ?? null
  const currentInPool = viewed !== null && (selected.size === 0 || selected.has(viewed.category))

  return {
    status,
    error,
    retry: () => setReloadKey((k) => k + 1),
    categories,
    selected,
    current: reviewing || currentInPool ? viewed : null,
    reviewing,
    canGoBack: cursor > 0,
    previous,
    total: pool.length,
    remaining,
    usedCount: pool.length - remaining,
    exhausted,
    next,
    changeCategories,
    restartFilter,
    resetAll,
  }
}
