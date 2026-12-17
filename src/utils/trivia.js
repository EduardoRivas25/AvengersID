import { DIFFICULTIES } from '../data/difficulties.js'
import { createRandom, shuffle } from './random.js'

export const getLevel = (id) => DIFFICULTIES.find((level) => level.id === id)

// Solo se publican las preguntas revisadas.
export const publishedQuestions = (category, levelId) =>
  category.questions.filter(({ level, reviewed }) => level === levelId && reviewed === true)

// Las preguntas de una partida, en orden y con las opciones barajadas según la semilla.
export function createRound(category, levelId, seed) {
  const random = createRandom(seed)
  const { questions } = getLevel(levelId)
  return shuffle(publishedQuestions(category, levelId), random)
    .slice(0, questions)
    .map(({ id, prompt, options, answer, explanation, source }) => ({
      id, prompt, answer, explanation, source,
      options: shuffle(options, random),
    }))
}

// Rango según el porcentaje de aciertos.
const RANKS = [
  { min: 1, title: 'Memoria del fin del mundo', text: 'Ni una sola grieta en el archivo.' },
  { min: 0.8, title: 'Guardián del archivo', text: 'Casi nada se te escapa.' },
  { min: 0.5, title: 'Agente de campo', text: 'Conoces la historia, pero quedan expedientes por repasar.' },
  { min: 0, title: 'Superviviente', text: 'El archivo tiene mucho que contarte. Vuelve a intentarlo.' },
]

export const rankFor = (correct, total) => RANKS.find(({ min }) => (total > 0 ? correct / total : 0) >= min)

// Una partida guardada es { correct, total, seconds, date }.
const isCount = (value) => Number.isInteger(value) && value >= 0
const isPlay = (play) =>
  isCount(play?.total) && play.total > 0 && isCount(play.correct) && play.correct <= play.total &&
  Number.isFinite(play.seconds) && play.seconds >= 0 && typeof play.date === 'string'
const isRecord = (record) => isCount(record?.plays) && isPlay(record.best) && isPlay(record.last)

export const createTriviaPlay = ({ correct, total, seconds }, now) => ({
  correct, total, seconds: Math.round(seconds), date: new Date(now).toISOString(),
})

// Gana quien acierta más. Con los mismos aciertos, quien tarda menos. Si empata, se queda la anterior.
export const isBetter = (play, best) =>
  !best || play.correct > best.correct || (play.correct === best.correct && play.seconds < best.seconds)

export const addTriviaPlay = (record, play) => ({
  plays: (record?.plays ?? 0) + 1,
  best: isBetter(play, record?.best) ? play : record.best,
  last: play,
})

// Solo las categorías y dificultades que existen y cuyos datos se entienden:
// { [idCategoría]: { [idDificultad]: registro } }.
export function validTriviaRecords(stored, categoryIds) {
  const records = {}
  for (const id of categoryIds) {
    const levels = Object.fromEntries(
      DIFFICULTIES.filter((level) => isRecord(stored?.[id]?.[level.id])).map((level) => [level.id, stored[id][level.id]]),
    )
    if (Object.keys(levels).length > 0) records[id] = levels
  }
  return records
}

// «1:05» o «42 s».
export function formatSeconds(seconds) {
  const whole = Math.round(seconds)
  if (whole < 60) return `${whole} s`
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

// Comprueba un registro suelto, sin saber qué categorías existen (para estadísticas e insignias).
export const isTriviaRecord = isRecord
