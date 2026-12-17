import { useEffect, useState } from 'react'
import { TRIVIA_CATEGORIES } from '../data/trivia/index.js'
import { reportEvent } from '../services/achievements/index.js'
import { storage } from '../services/storage/index.js'
import { addTriviaPlay, createRound, createTriviaPlay, validTriviaRecords } from '../utils/trivia.js'

const CATEGORY_IDS = TRIVIA_CATEGORIES.map(({ id }) => id)

// Mejores marcas guardadas, o null mientras se leen.
export function useTriviaRecords() {
  const [records, setRecords] = useState(null)
  useEffect(() => {
    let active = true
    storage.get('trivia').then((stored) => {
      if (active) setRecords(validTriviaRecords(stored, CATEGORY_IDS))
    })
    return () => {
      active = false
    }
  }, [])
  return [records, setRecords]
}

// Recorrido de una categoría: aviso de spoilers, elección de dificultad, preguntas y resumen.
// El tiempo solo corre mientras una pregunta espera respuesta, no mientras se lee la explicación.
export function useTrivia(category) {
  const [records, setRecords] = useTriviaRecords()
  const [state, setState] = useState({
    phase: 'spoilers',
    level: 'recluta',
    round: [],
    index: 0,
    picks: [],
    shownAt: 0,
    play: null,
    previous: null,
  })

  const levelRecords = records?.[category.id] ?? {}

  const acceptSpoilers = () => setState((current) => ({ ...current, phase: 'setup' }))
  const chooseLevel = (level) => setState((current) => ({ ...current, level }))
  const leave = () => setState((current) => ({ ...current, phase: 'setup' }))

  const start = () => {
    const now = Date.now()
    setState((current) => ({
      ...current,
      phase: 'playing',
      round: createRound(category, current.level, now),
      index: 0,
      picks: [],
      shownAt: now,
      play: null,
      previous: levelRecords[current.level] ?? null,
    }))
  }

  const answer = (option) => {
    const now = Date.now()
    setState((current) => {
      if (current.picks.length > current.index) return current
      const question = current.round[current.index]
      const pick = { option, correct: option === question.answer, seconds: (now - current.shownAt) / 1000 }
      return { ...current, picks: [...current.picks, pick] }
    })
  }

  const finish = (current) => {
    const play = createTriviaPlay(
      {
        correct: current.picks.filter(({ correct }) => correct).length,
        total: current.round.length,
        seconds: current.picks.reduce((sum, { seconds }) => sum + seconds, 0),
      },
      Date.now(),
    )
    const record = addTriviaPlay(current.previous ?? undefined, play)
    setRecords((stored) => ({ ...stored, [category.id]: { ...stored?.[category.id], [current.level]: record } }))
    storage.update('trivia', (stored) => {
      const saved = validTriviaRecords(stored, [category.id])[category.id]?.[current.level]
      return { ...stored, [category.id]: { ...stored?.[category.id], [current.level]: addTriviaPlay(saved, play) } }
    })
    reportEvent('trivia')
    return { ...current, phase: 'summary', play }
  }

  const next = () => {
    const now = Date.now()
    if (state.index + 1 >= state.round.length) setState(finish(state))
    else setState({ ...state, index: state.index + 1, shownAt: now })
  }

  return { ...state, records: levelRecords, ready: records !== null, acceptSpoilers, chooseLevel, start, answer, next, leave }
}
