import { useEffect, useMemo, useState } from 'react'
import { listCategories, loadQuestions } from './questions'
import type { Question } from './types'

// Read-only view of the question bank for pages that only need counts and categories.
export function useQuestionBank() {
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setError('')
    loadQuestions()
      .then((loaded) => !cancelled && setQuestions(loaded))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : 'Failed.'))
    return () => {
      cancelled = true
    }
  }, [attempt])

  const categories = useMemo(() => (questions ? listCategories(questions) : []), [questions])
  return { questions, categories, error, retry: () => setAttempt((n) => n + 1) }
}
