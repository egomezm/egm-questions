import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import QuestionsPage from './features/questions/QuestionsPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<QuestionsPage />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
