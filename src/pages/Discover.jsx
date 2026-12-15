import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import QuestionView from '../components/personality/QuestionView.jsx'
import ResultReveal from '../components/personality/ResultReveal.jsx'
import TestIntro from '../components/personality/TestIntro.jsx'
import { usePersonalityTest } from '../hooks/usePersonalityTest.js'

function PersonalityTest({ resultId, onRestart }) {
  const [test, dispatch] = usePersonalityTest(resultId)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  if (test.status === 'loading') return <div className="min-h-svh" />
  if (test.status === 'question') return <QuestionView test={test} dispatch={dispatch} />
  if (test.status === 'result') {
    return <ResultReveal result={test.result} instant={!test.justFinished} onRestart={onRestart} />
  }
  return <TestIntro test={test} dispatch={dispatch} />
}

// Cada navegación a esta página, también desde ella misma, vuelve a la portada del test.
// Lo respondido no se pierde: se recupera del almacenamiento.
export default function Discover() {
  const { key, state } = useLocation()
  const navigate = useNavigate()
  const restart = () => navigate('.', { replace: true, state: null })
  return <PersonalityTest key={key} resultId={state?.resultId} onRestart={restart} />
}
