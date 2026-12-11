import { useEffect, useState, type FormEvent } from 'react'
import { createQuestion, listQuestions, type Question } from '../../api/questions'
import styles from './QuestionsPage.module.css'

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listQuestions()
      .then(setQuestions)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    try {
      const created = await createQuestion(trimmed)
      setQuestions((prev) => [...prev, created])
      setText('')
      setError(null)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section>
      <h2>Questions</h2>
      <form onSubmit={onSubmit} className={styles.form}>
        <label htmlFor="question-text">New question</label>
        <input id="question-text" value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit">Add</button>
      </form>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <ul className={styles.list}>
          {questions.map((q) => (
            <li key={q.id}>{q.text}</li>
          ))}
        </ul>
      )}
    </section>
  )
}
