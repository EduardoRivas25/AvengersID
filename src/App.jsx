import { MotionConfig } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout.jsx'
import Home from './pages/Home.jsx'
import Minigames from './pages/Minigames.jsx'
import NotFound from './pages/NotFound.jsx'
import Results from './pages/Results.jsx'
import Trivia from './pages/Trivia.jsx'

const Discover = lazy(() => import('./pages/Discover.jsx'))
const PublicResult = lazy(() => import('./pages/PublicResult.jsx'))

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="descubre" element={<Suspense fallback={<div className="min-h-svh" />}><Discover /></Suspense>} />
          <Route path="minijuegos" element={<Minigames />} />
          <Route path="trivia" element={<Trivia />} />
          <Route path="resultados" element={<Results />} />
          <Route path="r/:codigo" element={<Suspense fallback={<div className="min-h-svh" />}><PublicResult /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </MotionConfig>
  )
}
