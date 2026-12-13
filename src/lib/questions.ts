import type { CategoryInfo, Question } from './types'

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

// Accepts any key casing (Id/id, Question/question, ...) so the JSON is easy to edit or replace.
export function normalizeQuestions(raw: unknown): Question[] {
  if (!Array.isArray(raw)) throw new Error('Expected the JSON file to contain a list of questions.')

  const seen = new Set<string>()
  const result: Question[] = []

  for (const row of raw) {
    if (typeof row !== 'object' || row === null) continue
    const fields = Object.fromEntries(
      Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]),
    )
    const id = String(fields.id ?? '').trim()
    const question = text(fields.question)
    if (!id || !question || seen.has(id)) continue
    seen.add(id)
    const answer = text(fields.answer)
    result.push({
      id,
      question,
      category: text(fields.category) || 'General',
      ...(answer && { answer }),
    })
  }

  if (result.length === 0) throw new Error('No valid questions were found in the JSON file.')
  return result
}

async function fetchQuestions(): Promise<Question[]> {
  const response = await fetch(`${import.meta.env.BASE_URL}questions.json`)
  if (!response.ok) throw new Error(`Could not load questions (HTTP ${response.status}).`)
  return normalizeQuestions(await response.json())
}

// Shared across pages so the file is fetched and parsed once; failures are retried on demand.
let cached: Promise<Question[]> | null = null

export function loadQuestions(): Promise<Question[]> {
  cached ??= fetchQuestions().catch((error: unknown) => {
    cached = null
    throw error
  })
  return cached
}

export function listCategories(questions: Question[]): CategoryInfo[] {
  const counts = new Map<string, number>()
  for (const q of questions) counts.set(q.category, (counts.get(q.category) ?? 0) + 1)
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
}

export const categoryLabel = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1)

export const slugify = (name: string): string =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
