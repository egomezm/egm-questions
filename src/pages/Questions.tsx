import { useEffect, useRef, useState, type TouchEvent } from 'react'
import Layout from '../components/Layout'
import { categoryLabel, slugify } from '../lib/questions'
import Link from '../components/Link'
import { navigate } from '../lib/router'
import { parseQuestionsSearch, questionsUrl } from '../lib/urls'
import { useQuestionSession } from '../lib/useQuestionSession'
import styles from './Questions.module.css'

export default function Questions() {
  const [initial] = useState(() => parseQuestionsSearch(window.location.search))
  const s = useQuestionSession(initial)
  const [revealed, setRevealed] = useState(false)

  const currentId = s.current?.id
  useEffect(() => setRevealed(false), [currentId])

  // Keep the address bar shareable: /questions?category=science&id=123
  const { status: loadStatus, selected, categories } = s
  useEffect(() => {
    if (loadStatus !== 'ready') return
    const slugs = categories.filter((c) => selected.has(c.name)).map((c) => slugify(c.name))
    navigate(questionsUrl(slugs, currentId), { replace: true })
  }, [loadStatus, selected, categories, currentId])

  const { status, exhausted, next, previous, restartFilter } = s
  useEffect(() => {
    if (status !== 'ready') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'n') return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      e.preventDefault()
      if (e.key === 'ArrowLeft') previous()
      else if (exhausted) restartFilter()
      else next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [status, exhausted, next, previous, restartFilter])

  // Native touch events (no library): a mostly-horizontal flick swipes between questions.
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0]
    touch.current = { x: t.clientX, y: t.clientY }
  }
  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touch.current
    touch.current = null
    if (!start || status !== 'ready') return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    if (dx > 0) previous()
    else if (exhausted) restartFilter()
    else next()
  }

  const scope =
    s.selected.size === 0
      ? 'All categories'
      : s.selected.size === 1
        ? categoryLabel([...s.selected][0])
        : `${s.selected.size} categories`
  const progress = s.total === 0 ? 0 : (s.usedCount / s.total) * 100

  return (
    <Layout active="questions" onReset={s.status === 'ready' ? s.resetAll : undefined}>
      <main className={styles.main}>
        {s.status === 'loading' && (
          <p className={styles.status} role="status">
            Loading questions…
          </p>
        )}

        {s.status === 'error' && (
          <div className={styles.card} role="alert">
            <h2 className={styles.notice}>We couldn’t load the questions</h2>
            <p className={styles.muted}>{s.error}</p>
            <p className={styles.muted}>
              Check that <code>questions.json</code> sits next to the app and is valid JSON.
            </p>
            <button type="button" className={styles.primary} onClick={s.retry}>
              Try again
            </button>
          </div>
        )}

        {s.status === 'ready' && (
          <>
            <div className={styles.meta}>
              <Link
                href="/categories"
                className={styles.scope}
                aria-label={`Category: ${scope}. Change category`}
              >
                <span className={styles.dot} aria-hidden="true" />
                {scope}
              </Link>
              <span className={styles.remaining} aria-live="polite">
                {s.remaining.toLocaleString()} of {s.total.toLocaleString()} left
              </span>
            </div>

            <div
              className={`${styles.card} ${s.reviewing ? styles.seen : ''}`}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {s.current ? (
                <article key={s.current.id} className={styles.question}>
                  <div className={styles.tags}>
                    <span className={styles.chip}>{categoryLabel(s.current.category)}</span>
                    {s.reviewing && (
                      <span className={styles.seenTag} role="status">
                        ✓ Already seen
                      </span>
                    )}
                  </div>
                  <p className={styles.text}>{s.current.question}</p>
                  {s.current.answer &&
                    (revealed ? (
                      <p className={styles.answer}>{s.current.answer}</p>
                    ) : (
                      <button
                        type="button"
                        className={styles.link}
                        onClick={() => setRevealed(true)}
                      >
                        Reveal answer
                      </button>
                    ))}
                </article>
              ) : (
                <article className={styles.question}>
                  <span className={styles.chip}>{scope}</span>
                  <p className={styles.text}>You’ve been through every question here.</p>
                </article>
              )}
              {exhausted && s.current && (
                <p className={styles.banner} role="status">
                  That was the last unseen question in {scope.toLowerCase()}.
                </p>
              )}
              <div className={styles.bar} aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.secondary}
                onClick={s.previous}
                disabled={!s.canGoBack}
              >
                <span aria-hidden="true">←</span> Previous
              </button>
              {exhausted ? (
                <button type="button" className={styles.primary} onClick={s.restartFilter}>
                  Start over
                </button>
              ) : (
                <button type="button" className={styles.primary} onClick={s.next}>
                  {s.reviewing ? 'Next' : 'Next question'} <kbd aria-hidden="true">→</kbd>
                </button>
              )}
            </div>
          </>
        )}
      </main>
    </Layout>
  )
}
