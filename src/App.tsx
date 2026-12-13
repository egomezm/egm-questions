import { useEffect, useState } from 'react'
import CategoryPicker from './components/CategoryPicker'
import { categoryLabel } from './lib/questions'
import { useQuestionSession } from './lib/useQuestionSession'
import styles from './App.module.css'

export default function App() {
  const s = useQuestionSession()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [revealed, setRevealed] = useState(false)

  const currentId = s.current?.id
  useEffect(() => setRevealed(false), [currentId])

  const { status, exhausted, next, previous, restartFilter } = s
  useEffect(() => {
    if (status !== 'ready' || pickerOpen) return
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
  }, [status, pickerOpen, exhausted, next, previous, restartFilter])

  const scope =
    s.selected.size === 0
      ? 'All categories'
      : s.selected.size === 1
        ? categoryLabel([...s.selected][0])
        : `${s.selected.size} categories`
  const progress = s.total === 0 ? 0 : (s.usedCount / s.total) * 100

  return (
    <div className={styles.page}>
      <header className={styles.brand}>
        <span className={styles.logo} aria-hidden="true">
          ?
        </span>
        <h1>Questions</h1>
      </header>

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
              <button
                type="button"
                className={styles.scope}
                onClick={() => setPickerOpen(true)}
                aria-label={`Category: ${scope}. Change category`}
              >
                <span className={styles.dot} aria-hidden="true" />
                {scope}
              </button>
              <span className={styles.remaining} aria-live="polite">
                {s.remaining.toLocaleString()} of {s.total.toLocaleString()} left
              </span>
            </div>

            <div className={`${styles.card} ${s.reviewing ? styles.seen : ''}`}>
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
              <button
                type="button"
                className={styles.secondary}
                onClick={() => setPickerOpen(true)}
              >
                Change category
              </button>
              <button type="button" className={styles.ghost} onClick={s.resetAll}>
                Reset used questions
              </button>
            </div>
          </>
        )}
      </main>

      <footer className={styles.footer}>
        Session only · nothing is saved after you close the tab · v{__APP_VERSION__}
      </footer>

      <CategoryPicker
        open={pickerOpen}
        categories={s.categories}
        selected={s.selected}
        onApply={s.changeCategories}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  )
}
