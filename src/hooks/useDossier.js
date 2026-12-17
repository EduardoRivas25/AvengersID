import { useCallback, useEffect, useState } from 'react'
import { TRIVIA_CATEGORIES } from '../data/trivia/index.js'
import { reportEvent } from '../services/achievements/index.js'
import { storage } from '../services/storage/index.js'
import { REVIEW_EVENT } from '../utils/achievements.js'
import { validTriviaRecords } from '../utils/trivia.js'
import { cleanProgress } from './useProgress.js'

const CATEGORY_IDS = TRIVIA_CATEGORIES.map(({ id }) => id)

// Todo el expediente, o null mientras se lee. Al abrirlo se repasan las insignias en silencio:
// así aparecen las ganadas antes de que existieran o con una copia importada.
// `reload` vuelve a leerlo tras importar o borrar.
export function useDossier() {
  const [data, setData] = useState(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    reportEvent(REVIEW_EVENT, { notify: false })
      .then(() => storage.load())
      .then((loaded) => {
        if (!active) return
        const clean = cleanProgress(loaded)
        setData({ ...clean, trivia: validTriviaRecords(clean.trivia, CATEGORY_IDS) })
      })
    return () => {
      active = false
    }
  }, [version])

  const reload = useCallback(() => setVersion((current) => current + 1), [])
  return [data, reload]
}
