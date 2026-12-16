import { MINIGAMES } from '../data/minigames/index.js'

const isMark = (value) => Number.isFinite(value) && value >= 0 && value <= 100

// Una partida guardada es { score, summary, date, marks }, con una marca de 0 a 100
// por cada rasgo que mide el juego.
const isPlay = (play, { measures }) =>
  isMark(play?.score) && Object.keys(measures).every((id) => isMark(play.marks?.[id]))

// Solo los juegos que existen y cuyos datos se entienden: { [idJuego]: registro }.
export function validRecords(stored) {
  return Object.fromEntries(
    MINIGAMES.filter((game) => isPlay(stored?.[game.id]?.best, game) && isPlay(stored[game.id].last, game))
      .map(({ id }) => [id, stored[id]]),
  )
}

// Convierte lo que devuelve un juego al terminar en una partida.
export const createPlay = ({ score, summary, marks }, now) => ({ score, summary, marks, date: new Date(now).toISOString() })

// Suma una partida al registro del juego. Si empata, se conserva la mejor marca anterior.
export const addPlay = (record, play) => ({
  plays: (record?.plays ?? 0) + 1,
  best: record && record.best.score >= play.score ? record.best : play,
  last: play,
})
