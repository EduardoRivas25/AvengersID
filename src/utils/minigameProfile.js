import { ATTRIBUTES } from '../data/attributes.js'
import { MINIGAMES } from '../data/minigames/index.js'
import { evaluateProfile } from './personalityResult.js'
import { MINIGAME_WEIGHT } from './scoring.js'

// Marcas que entran en el perfil, las de la mejor partida de cada juego: { [idJuego]: { [atributo]: 0 a 100 } }.
export function countedMarks(records) {
  return Object.fromEntries(
    MINIGAMES.filter(({ id }) => records[id]).map(({ id }) => [id, records[id].best.marks]),
  )
}

// Acerca cada rasgo a la marca de los juegos que lo miden. Con todos ellos jugados el peso es
// MINIGAME_WEIGHT; con solo algunos, la parte que les toca. Lo que no se ha jugado no cambia nada.
export function blendProfile(profile, marks) {
  return Object.fromEntries(
    ATTRIBUTES.map(({ id }) => {
      let available = 0
      let played = 0
      let sum = 0
      for (const { id: gameId, measures } of MINIGAMES) {
        const weight = measures[id] ?? 0
        available += weight
        if (weight === 0 || !marks[gameId]) continue
        played += weight
        sum += weight * marks[gameId][id]
      }
      if (played === 0) return [id, profile[id]]
      const share = MINIGAME_WEIGHT * (played / available)
      return [id, Math.round(profile[id] * (1 - share) + (sum / played) * share)]
    }),
  )
}

const sameMarks = (a, b = {}) =>
  MINIGAMES.every(({ id, measures }) =>
    a[id] && b[id] ? Object.keys(measures).every((attribute) => a[id][attribute] === b[id][attribute]) : !a[id] && !b[id],
  )

// Resultado nuevo con las marcas incluidas, o null si el actual ya las tiene.
// Siempre parte del perfil que dio el test, para no sumar los minijuegos dos veces.
export function recalculate(result, records, now) {
  const marks = countedMarks(records)
  if (sameMarks(marks, result.minigames)) return null
  const baseProfile = result.baseProfile ?? result.profile
  return {
    id: now.toString(36),
    date: new Date(now).toISOString(),
    alias: result.alias,
    answers: result.answers,
    ...evaluateProfile(blendProfile(baseProfile, marks)),
    baseProfile,
    minigames: marks,
  }
}

// Cada rasgo antes y después de los minijuegos, con los juegos que lo han medido.
export function profileChanges({ profile, baseProfile, minigames }) {
  return ATTRIBUTES.map(({ id, name }) => ({
    id,
    name,
    before: baseProfile[id],
    after: profile[id],
    games: MINIGAMES.filter((game) => minigames[game.id] && game.measures[id]).map((game) => game.name),
  }))
}
