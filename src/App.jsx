import { MotionConfig } from 'framer-motion'
import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout.jsx'
import Discover from './pages/Discover.jsx'
import Home from './pages/Home.jsx'
import Minigames from './pages/Minigames.jsx'
import NotFound from './pages/NotFound.jsx'
import Results from './pages/Results.jsx'
import Trivia from './pages/Trivia.jsx'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="descubre" element={<Discover />} />
          <Route path="minijuegos" element={<Minigames />} />
          <Route path="trivia" element={<Trivia />} />
          <Route path="resultados" element={<Results />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </MotionConfig>
  )
}
