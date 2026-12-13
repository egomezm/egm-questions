// sessionStorage is cleared when the tab/browser session ends, so nothing outlives the session.
const KEY = 'questions:session'

export interface SessionState {
  used: string[]
  selected: string[]
  history: string[]
  cursor: number
}

const empty = (): SessionState => ({ used: [], selected: [], history: [], cursor: 0 })

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []

export function readSession(): SessionState {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    if (typeof parsed !== 'object' || parsed === null) return empty()
    const data = parsed as Record<string, unknown>
    return {
      used: strings(data.used),
      selected: strings(data.selected),
      history: strings(data.history),
      cursor: typeof data.cursor === 'number' ? data.cursor : 0,
    }
  } catch {
    return empty()
  }
}

export function writeSession(state: SessionState): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage unavailable (e.g. private mode): the app still works, just without restore.
  }
}
