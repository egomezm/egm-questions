import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import QuestionsPage from './QuestionsPage'

const json = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }))

afterEach(() => vi.unstubAllGlobals())

describe('QuestionsPage', () => {
  it('lists questions from the API and adds a new one', async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => json([{ id: '1', text: 'First?', createdAt: '' }]))
      .mockImplementationOnce(() => json({ id: '2', text: 'Second?', createdAt: '' }))
    vi.stubGlobal('fetch', fetchMock)

    render(<QuestionsPage />)
    expect(await screen.findByText('First?')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('New question'), 'Second?')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(await screen.findByText('Second?')).toBeInTheDocument()
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: 'POST' })
  })

  it('shows an error when the API fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('', { status: 500 }))),
    )
    render(<QuestionsPage />)
    expect(await screen.findByRole('alert')).toHaveTextContent('500')
  })
})
