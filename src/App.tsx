import { useEffect } from 'react'
import { useLocation } from './lib/router'
import Categories from './pages/Categories'
import Landing from './pages/Landing'
import Questions from './pages/Questions'

const trimmed = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path)

export default function App() {
  const { pathname } = useLocation()
  const path = trimmed(pathname)

  useEffect(() => {
    const titles: Record<string, string> = {
      '/categories': 'Categories · Questions',
      '/questions': 'Ask a question · Questions',
    }
    document.title = titles[path] ?? 'Questions — conversation starters for friendly debate'
  }, [path])

  if (path === '/categories') return <Categories />
  if (path === '/questions') return <Questions />
  return <Landing />
}
