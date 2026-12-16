import { CHARACTERS } from '../data/characters/index.js'
import { QUESTIONS } from '../data/personality/questions.js'
import { rankCharacters } from './compatibility.js'
import { buildProfile, catalogScale, topAttributes } from './scoring.js'

const SCALE = catalogScale(CHARACTERS)

// Une cuestionario, puntuación y catálogo. Sin azar: las mismas respuestas dan el mismo resultado.
export const evaluateAnswers = (answers) => evaluateProfile(buildProfile(answers, QUESTIONS, SCALE))

// Resultado que corresponde a un perfil ya calculado.
export function evaluateProfile(profile) {
  const [main, ...others] = rankCharacters(profile, CHARACTERS)
  return {
    characterId: main.id,
    compatibility: main.compatibility,
    alternatives: others.slice(0, 2),
    topAttributes: topAttributes(profile),
    profile,
  }
}

// Descarta respuestas que ya no existen en el cuestionario (por ejemplo, tras actualizarlo).
export function validAnswers(answers) {
  const valid = QUESTIONS.filter(({ id, options }) => options.some((option) => option.id === answers?.[id]))
  return Object.fromEntries(valid.map(({ id }) => [id, answers[id]]))
}
