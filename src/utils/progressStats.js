import { ACHIEVEMENTS } from '../data/achievements.js'
import { MINIGAMES } from '../data/minigames/index.js'
import { validRecords } from './minigameRecords.js'
import { isTriviaRecord } from './trivia.js'

// Las partidas de trivia que se entienden, como lista: [{ categoryId, levelId, record }].
export function triviaEntries(trivia) {
  const entries = []
  for (const [categoryId, levels] of Object.entries(trivia ?? {})) {
    for (const [levelId, record] of Object.entries(levels ?? {})) {
      if (isTriviaRecord(record)) entries.push({ categoryId, levelId, record })
    }
  }
  return entries
}

const sum = (values) => values.reduce((total, value) => total + value, 0)

// Personaje que más veces ha salido. Si empatan, el que salió más recientemente.
function mostFrequent(results) {
  const counts = new Map()
  for (const { characterId } of results) counts.set(characterId, (counts.get(characterId) ?? 0) + 1)
  let best = null
  for (const [id, count] of counts) if (!best || count > best.count) best = { id, count }
  return best
}

// Cifras del expediente a partir de los datos guardados. No depende de la interfaz.
export function buildStats(data) {
  const results = data?.results ?? []
  const minigames = Object.values(validRecords(data?.minigames))
  const trivia = triviaEntries(data?.trivia)
  const best = trivia.map(({ record }) => record.best)

  return {
    results: results.length,
    characters: new Set(results.map(({ characterId }) => characterId)).size,
    favorite: mostFrequent(results),
    resultsWithMinigames: results.filter(({ minigames: marks }) => Boolean(marks)).length,
    minigamesCompleted: minigames.length,
    minigamesTotal: MINIGAMES.length,
    minigamePlays: sum(minigames.map(({ plays }) => plays)),
    bestMinigameScore: Math.max(0, ...minigames.map((record) => record.best.score)),
    triviaPlays: sum(trivia.map(({ record }) => record.plays)),
    triviaCategories: new Set(trivia.map(({ categoryId }) => categoryId)).size,
    triviaCorrect: sum(best.map(({ correct }) => correct)),
    triviaQuestions: sum(best.map(({ total }) => total)),
    triviaPerfect: best.filter(({ correct, total }) => correct === total).length,
    triviaLegendPerfect: trivia.filter(
      ({ levelId, record }) => levelId === 'leyenda' && record.best.correct === record.best.total,
    ).length,
    achievements: (data?.achievements ?? []).filter(({ id }) => ACHIEVEMENTS.some((known) => known.id === id)).length,
  }
}
