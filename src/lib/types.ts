export interface Question {
  id: string
  question: string
  category: string
  answer?: string
}

export interface CategoryInfo {
  name: string
  count: number
}
