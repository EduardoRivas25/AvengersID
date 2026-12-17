import { MotionConfig } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'

const Discover = lazy(() => import('./pages/Discover.jsx'))
const Minigame = lazy(() => import('./pages/Minigame.jsx'))
const Minigames = lazy(() => import('./pages/Minigames.jsx'))
const PublicResult = lazy(() => import('./pages/PublicResult.jsx'))
const Results = lazy(() => import('./pages/Results.jsx'))
const Trivia = lazy(() => import('./pages/Trivia.jsx'))
const TriviaCategory = lazy(() => import('./pages/TriviaCategory.jsx'))

const deferred = (page) => <Suspense fallback={<div className="min-h-svh" />}>{page}</Suspense>

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="descubre" element={deferred(<Discover />)} />
          <Route path="minijuegos" element={deferred(<Minigames />)} />
          <Route path="minijuegos/:juego" element={deferred(<Minigame />)} />
          <Route path="trivia" element={deferred(<Trivia />)} />
          <Route path="trivia/:categoria" element={deferred(<TriviaCategory />)} />
          <Route path="resultados" element={deferred(<Results />)} />
          <Route path="r/:codigo" element={deferred(<PublicResult />)} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </MotionConfig>
  )
}
