import { apiRequest } from './client'

export interface Question {
  id: string
  text: string
  createdAt: string
}

export const listQuestions = () => apiRequest<Question[]>('/questions')

export const createQuestion = (text: string) =>
  apiRequest<Question>('/questions', { method: 'POST', body: JSON.stringify({ text }) })
