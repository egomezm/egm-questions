export function questionsUrl(categorySlugs: string[], id?: string): string {
  const params: string[] = []
  if (categorySlugs.length > 0) params.push(`category=${categorySlugs.join(',')}`)
  if (id) params.push(`id=${encodeURIComponent(id)}`)
  return params.length > 0 ? `/questions?${params.join('&')}` : '/questions'
}

export function parseQuestionsSearch(search: string): { categories: string[]; id: string | null } {
  const params = new URLSearchParams(search)
  const categories = (params.get('category') ?? '')
    .split(',')
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean)
  return { categories, id: params.get('id') }
}
