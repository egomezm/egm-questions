import type { ReactNode } from 'react'
import logo from '../assets/logo.png'
import Link from './Link'
import styles from './Layout.module.css'

interface Props {
  active: 'home' | 'categories' | 'questions'
  children: ReactNode
  onReset?: () => void
  askHref?: string
}

export default function Layout({ active, children, onReset, askHref = '/questions' }: Props) {
  const current = (name: Props['active']) => (active === name ? 'page' : undefined)
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Questions — home">
          <img src={logo} alt="" width="44" height="44" className={styles.logo} />
          <span className={styles.wordmark}>Questions</span>
        </Link>
        <nav className={styles.nav} aria-label="Main">
          <Link href="/categories" aria-current={current('categories')}>
            Categories
          </Link>
          {onReset && (
            <button type="button" onClick={onReset}>
              Reset
            </button>
          )}
          <Link href={askHref} aria-current={current('questions')} className={styles.cta}>
            Ask
          </Link>
        </nav>
      </header>
      {children}
      <footer className={styles.footer}>
        Session only · nothing is saved after you close the tab · v{__APP_VERSION__}
      </footer>
    </div>
  )
}
