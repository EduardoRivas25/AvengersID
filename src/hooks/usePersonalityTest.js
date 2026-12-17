import { useEffect, useReducer } from 'react'
import { reportEvent } from '../services/achievements/index.js'
import { storage } from '../services/storage/index.js'
import { initialTest, testReducer } from '../utils/personalityTest.js'

async function saveResult(result) {
  const results = await storage.get('results')
  if (results.some(({ id }) => id === result.id)) return
  await storage.set('results', [result, ...results])
  await storage.set('personality', null)
  await reportEvent('test')
}

// Conecta el estado del test con el almacenamiento: recupera lo pendiente y guarda cada paso.
// Con `resultId` abre directamente un resultado del historial.
export function usePersonalityTest(resultId) {
  const [state, dispatch] = useReducer(testReducer, initialTest)
  const { status, alias, index, answers, result } = state

  useEffect(() => {
    let active = true
    storage.load().then(({ personality, results }) => {
      if (active) dispatch({ type: 'loaded', progress: personality, results, resultId })
    })
    return () => {
      active = false
    }
    // Solo al entrar: después manda el estado del test.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (status === 'question') storage.set('personality', { alias, index, answers })
  }, [status, alias, index, answers])

  useEffect(() => {
    if (status === 'result') saveResult(result)
  }, [status, result])

  return [state, dispatch]
}
