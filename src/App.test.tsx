import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const data = [
  { Id: 1, Question: 'Is a hot dog a sandwich?', category: 'food' },
  { Id: 2, Question: 'Is water wet?', category: 'food' },
  { Id: 3, Question: 'Is space silent?', category: 'space' },
]

const stubData = () =>
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(data)))),
  )
const open = (url: string) => window.history.replaceState(null, '', url)

beforeEach(() => {
  sessionStorage.clear()
  open('/questions')
})
afterEach(() => vi.unstubAllGlobals())

describe('App', () => {
  it('shows a friendly error when the JSON fails to load', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('', { status: 404 }))),
    )
    render(<App />)
    expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t load')
  })

  it('walks through every question once, then offers to start over', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(JSON.stringify(data)))),
    )
    render(<App />)
    await screen.findByText(/3 left|2 of 3 left/)
    const seen = new Set<string>()
    const grab = () => {
      const text = data.find((d) => screen.queryByText(d.Question))?.Question
      expect(text).toBeDefined()
      seen.add(text!)
    }
    grab()
    await userEvent.click(screen.getByRole('button', { name: /next question/i }))
    grab()
    await userEvent.click(screen.getByRole('button', { name: /next question/i }))
    grab()
    expect(seen.size).toBe(3)
    expect(await screen.findByRole('button', { name: 'Start over' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/last unseen/i)
    await waitFor(() =>
      expect(JSON.parse(sessionStorage.getItem('questions:session')!).used).toHaveLength(3),
    )
  })

  it('lets you go back to a seen question, marks it, and returns to the newest', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(JSON.stringify(data)))),
    )
    render(<App />)
    const shown = () => data.find((d) => screen.queryByText(d.Question))?.Question
    await screen.findByText(/left/)
    const first = shown()
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: /next question/i }))
    const second = shown()
    expect(second).not.toBe(first)
    await userEvent.click(screen.getByRole('button', { name: /previous/i }))
    expect(shown()).toBe(first)
    expect(screen.getByText(/already seen/i)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /^next/i }))
    expect(shown()).toBe(second)
    expect(screen.queryByText(/already seen/i)).not.toBeInTheDocument()
  })

  it('explains the purpose on the landing page', async () => {
    stubData()
    open('/')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/worth talking about/i)
    expect(screen.getByText(/friendly debate/i, { selector: 'p' })).toBeInTheDocument()
    expect(await screen.findByText(/3 questions across 2 categories/)).toBeInTheDocument()
  })

  it('builds a questions link from the selected categories', async () => {
    stubData()
    open('/categories')
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: /space/i }))
    expect(screen.getByRole('link', { name: 'Ask' })).toHaveAttribute(
      'href',
      '/questions?category=space',
    )
  })

  it('swipes between questions and resets from the header', async () => {
    stubData()
    open('/questions?category=food&id=2')
    render(<App />)
    const text = await screen.findByText('Is water wet?')
    const card = text.closest('div') as HTMLElement
    fireEvent.touchStart(card, { touches: [{ clientX: 200, clientY: 100 }] })
    fireEvent.touchEnd(card, { changedTouches: [{ clientX: 80, clientY: 105 }] })
    await waitFor(() => expect(window.location.search).toBe('?category=food&id=1'))
    fireEvent.touchStart(card, { touches: [{ clientX: 80, clientY: 100 }] })
    fireEvent.touchEnd(card, { changedTouches: [{ clientX: 220, clientY: 100 }] })
    await waitFor(() => expect(window.location.search).toBe('?category=food&id=2'))
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  })

  it('opens the linked question and keeps the URL in sync', async () => {
    stubData()
    open('/questions?category=food&id=2')
    render(<App />)
    expect(await screen.findByText('Is water wet?')).toBeInTheDocument()
    await waitFor(() => expect(window.location.search).toBe('?category=food&id=2'))
    await userEvent.click(screen.getByRole('button', { name: /next question/i }))
    await waitFor(() => expect(window.location.search).toBe('?category=food&id=1'))
  })
})
