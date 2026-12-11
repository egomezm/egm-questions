import type { Question } from './types'

export interface Draw {
  pool: Question[]
  unused: Question[]
  next: Question | null
}

export function poolFor(questions: Question[], selected: ReadonlySet<string>): Question[] {
  return selected.size === 0 ? questions : questions.filter((q) => selected.has(q.category))
}

// Prefers questions not yet shown; `next` is null once the whole pool has been seen.
export function draw(
  questions: Question[],
  selected: ReadonlySet<string>,
  used: ReadonlySet<string>,
  rng: () => number = Math.random,
): Draw {
  const pool = poolFor(questions, selected)
  const unused = pool.filter((q) => !used.has(q.id))
  const next = unused.length === 0 ? null : unused[Math.floor(rng() * unused.length)]
  return { pool, unused, next }
}
