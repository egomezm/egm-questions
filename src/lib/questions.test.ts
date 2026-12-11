import { describe, expect, it } from 'vitest'
import { draw } from './draw'
import { listCategories, normalizeQuestions } from './questions'

describe('normalizeQuestions', () => {
  it('accepts any key casing, trims, and skips invalid or duplicate rows', () => {
    const result = normalizeQuestions([
      { Id: 1, Question: ' Is water wet? ', category: ' science ' },
      { id: '2', question: 'Why?', category: 'ethics', answer: 'Because' },
      { id: '2', question: 'duplicate', category: 'ethics' },
      { id: 3, category: 'no question' },
      { id: 4, question: 'No category' },
    ])
    expect(result.map((q) => q.id)).toEqual(['1', '2', '4'])
    expect(result[0]).toEqual({ id: '1', question: 'Is water wet?', category: 'science' })
    expect(result[1].answer).toBe('Because')
    expect(result[2].category).toBe('General')
  })

  it('throws when nothing valid is found', () => {
    expect(() => normalizeQuestions({})).toThrow()
    expect(() => normalizeQuestions([{ nope: true }])).toThrow()
  })
})

describe('listCategories', () => {
  it('counts and sorts categories', () => {
    const qs = normalizeQuestions([
      { id: 1, question: 'a', category: 'b' },
      { id: 2, question: 'b', category: 'A' },
      { id: 3, question: 'c', category: 'b' },
    ])
    expect(listCategories(qs)).toEqual([
      { name: 'A', count: 1 },
      { name: 'b', count: 2 },
    ])
  })
})

describe('draw', () => {
  const qs = normalizeQuestions([
    { id: 1, question: 'a', category: 'x' },
    { id: 2, question: 'b', category: 'x' },
    { id: 3, question: 'c', category: 'y' },
  ])

  it('only picks unused questions from the selected categories', () => {
    const result = draw(qs, new Set(['x']), new Set(['1']), () => 0)
    expect(result.pool).toHaveLength(2)
    expect(result.next?.id).toBe('2')
  })

  it('draws from everything when no category is selected', () => {
    expect(draw(qs, new Set(), new Set(), () => 0.99).next?.id).toBe('3')
  })

  it('returns null once the whole pool has been used', () => {
    expect(draw(qs, new Set(['y']), new Set(['3'])).next).toBeNull()
  })
})
