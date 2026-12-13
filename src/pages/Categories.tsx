import { useMemo, useState } from 'react'
import Layout from '../components/Layout'
import { categoryLabel, slugify } from '../lib/questions'
import Link from '../components/Link'
import { questionsUrl } from '../lib/urls'
import { useQuestionBank } from '../lib/useQuestionBank'
import styles from './Categories.module.css'

export default function Categories() {
  const { questions, categories, error, retry } = useQuestionBank()
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set())
  const [filter, setFilter] = useState('')

  const visible = useMemo(() => {
    const term = filter.trim().toLowerCase()
    return term ? categories.filter((c) => c.name.toLowerCase().includes(term)) : categories
  }, [categories, filter])

  const total =
    chosen.size === 0
      ? (questions?.length ?? 0)
      : categories.filter((c) => chosen.has(c.name)).reduce((sum, c) => sum + c.count, 0)

  const toggle = (name: string) =>
    setChosen((prev) => {
      const next = new Set(prev)
      if (!next.delete(name)) next.add(name)
      return next
    })

  const href = questionsUrl(
    categories.filter((c) => chosen.has(c.name)).map((c) => slugify(c.name)),
  )

  return (
    <Layout active="categories">
      <main className={styles.main}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Categories</h1>
          <p className={styles.lead}>
            Pick one or more topics, or skip this and draw from everything.
          </p>
          <input
            type="search"
            className={styles.search}
            placeholder="Search categories…"
            aria-label="Search categories"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>

        {error && (
          <div className={styles.error} role="alert">
            <p>We couldn’t load the categories. {error}</p>
            <button type="button" className={styles.link} onClick={retry}>
              Try again
            </button>
          </div>
        )}
        {!error && !questions && (
          <p className={styles.lead} role="status">
            Loading categories…
          </p>
        )}

        {questions && (
          <ul className={styles.grid}>
            {visible.map((c) => (
              <li key={c.name}>
                <button
                  type="button"
                  className={styles.card}
                  aria-pressed={chosen.has(c.name)}
                  onClick={() => toggle(c.name)}
                >
                  <span className={styles.name}>{categoryLabel(c.name)}</span>
                  <span className={styles.count}>{c.count}</span>
                </button>
              </li>
            ))}
            {visible.length === 0 && <li className={styles.empty}>No categories match.</li>}
          </ul>
        )}
      </main>

      {questions && (
        <div className={styles.bar}>
          <button
            type="button"
            className={styles.link}
            onClick={() => setChosen(new Set())}
            disabled={chosen.size === 0}
          >
            Clear
          </button>
          <Link href={href} className={styles.go}>
            Ask me from {chosen.size === 0 ? 'all categories' : `${chosen.size} selected`} ·{' '}
            {total.toLocaleString()} <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </Layout>
  )
}
