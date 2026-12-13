import Layout from '../components/Layout'
import Link from '../components/Link'
import { useQuestionBank } from '../lib/useQuestionBank'
import styles from './Landing.module.css'

const benefits = [
  {
    title: 'Friendly debate',
    body: 'Every question has more than one reasonable answer. Take a side, hear the other, and enjoy disagreeing well.',
  },
  {
    title: 'Communication skills',
    body: 'Practice listening, asking follow-ups, and explaining your view clearly and kindly.',
  },
  {
    title: 'Train of thought',
    body: 'Notice how you reason out loud, and how someone else reaches a different conclusion.',
  },
  {
    title: 'Getting to know someone',
    body: 'Values, humor and curiosity show up fast. Great for dates, new friends, teams and family dinners.',
  },
]

const steps = [
  ['Pick a topic', 'Browse categories or leave it open and be surprised.'],
  ['Ask one question', 'Read it aloud and let each person answer in turn.'],
  ['Dig in', 'Ask “why?”, find the middle ground, then move on when you’re ready.'],
]

export default function Landing() {
  const { questions, categories } = useQuestionBank()

  return (
    <Layout active="home">
      <main className={styles.main}>
        <section className={styles.hero}>
          <p className={styles.eyebrow}>Conversation starters</p>
          <h1 className={styles.title}>Questions worth talking about.</h1>
          <p className={styles.lead}>
            Questions poses thought-provoking prompts that invite friendly debate. Use it to sharpen
            your communication skills, practice your train of thought, and get to know the person
            you’re with.
          </p>
          <div className={styles.actions}>
            <Link href="/questions" className={styles.primary}>
              Start asking <span aria-hidden="true">→</span>
            </Link>
            <Link href="/categories" className={styles.secondary}>
              Browse categories
            </Link>
          </div>
          {questions && (
            <p className={styles.stat}>
              {questions.length.toLocaleString()} questions across {categories.length} categories
            </p>
          )}
        </section>

        <section aria-labelledby="why" className={styles.section}>
          <h2 id="why" className={styles.h2}>
            Why ask?
          </h2>
          <ul className={styles.grid}>
            {benefits.map((b) => (
              <li key={b.title} className={styles.tile}>
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how" className={styles.section}>
          <h2 id="how" className={styles.h2}>
            How it works
          </h2>
          <ol className={styles.steps}>
            {steps.map(([title, body]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <p className={styles.note}>
            Nothing to sign up for. Questions you’ve seen are remembered only while this tab is
            open, so you rarely repeat one.
          </p>
        </section>
      </main>
    </Layout>
  )
}
