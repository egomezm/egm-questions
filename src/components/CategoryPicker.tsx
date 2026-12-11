import { useEffect, useMemo, useRef, useState } from 'react'
import { categoryLabel } from '../lib/questions'
import type { CategoryInfo } from '../lib/types'
import styles from './CategoryPicker.module.css'

interface Props {
  open: boolean
  categories: CategoryInfo[]
  selected: ReadonlySet<string>
  onApply: (selected: ReadonlySet<string>) => void
  onClose: () => void
}

export default function CategoryPicker({ open, categories, selected, onApply, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState<ReadonlySet<string>>(selected)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      setDraft(selected)
      setFilter('')
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open, selected])

  const visible = useMemo(() => {
    const term = filter.trim().toLowerCase()
    return term ? categories.filter((c) => c.name.toLowerCase().includes(term)) : categories
  }, [categories, filter])

  const total = useMemo(
    () =>
      draft.size === 0
        ? categories.reduce((sum, c) => sum + c.count, 0)
        : categories.filter((c) => draft.has(c.name)).reduce((sum, c) => sum + c.count, 0),
    [categories, draft],
  )

  const toggle = (name: string) =>
    setDraft((prev) => {
      const next = new Set(prev)
      if (!next.delete(name)) next.add(name)
      return next
    })

  return (
    <dialog ref={dialogRef} className={styles.dialog} onClose={onClose} aria-labelledby="cat-title">
      <div className={styles.header}>
        <h2 id="cat-title">Choose categories</h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>
      <p className={styles.hint}>Pick one or more. Leave empty to draw from everything.</p>
      <input
        type="search"
        className={styles.search}
        placeholder="Search categories…"
        aria-label="Search categories"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <div className={styles.chips} role="group" aria-label="Categories">
        {visible.map((c) => (
          <button
            key={c.name}
            type="button"
            aria-pressed={draft.has(c.name)}
            className={styles.chip}
            onClick={() => toggle(c.name)}
          >
            {categoryLabel(c.name)}
            <span className={styles.count}>{c.count}</span>
          </button>
        ))}
        {visible.length === 0 && <p className={styles.empty}>No categories match.</p>}
      </div>
      <div className={styles.footer}>
        <button
          type="button"
          className={styles.link}
          onClick={() => setDraft(new Set())}
          disabled={draft.size === 0}
        >
          Clear selection
        </button>
        <button
          type="button"
          className={styles.apply}
          onClick={() => {
            onApply(draft)
            onClose()
          }}
        >
          Show {total.toLocaleString()} {total === 1 ? 'question' : 'questions'}
        </button>
      </div>
    </dialog>
  )
}
