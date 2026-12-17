import { ACHIEVEMENTS } from '../data/achievements.js'
import { normalizeUnlocked } from '../services/storage/schema.js'
import { buildStats } from './progressStats.js'

// Suceso que repasa todas las insignias, por ejemplo al abrir el expediente con progreso de
// antes de que existieran o tras importar una copia.
export const REVIEW_EVENT = 'revision'

// Comprueba las insignias que dependen del suceso `event` con los datos ya guardados.
// Devuelve la lista completa de desbloqueadas y las nuevas. Las que ya estaban no se tocan:
// cada insignia se gana una sola vez.
export function evaluateAchievements(event, data, now, catalog = ACHIEVEMENTS) {
  const unlocked = normalizeUnlocked(data?.achievements)
  const owned = new Set(unlocked.map(({ id }) => id))
  const stats = buildStats(data)
  const date = new Date(now).toISOString()

  const added = catalog.filter(
    (achievement) =>
      !owned.has(achievement.id) &&
      (event === REVIEW_EVENT || achievement.events.includes(event)) &&
      achievement.test(stats),
  )
  return { unlocked: [...unlocked, ...added.map(({ id }) => ({ id, date }))], added }
}

// Insignias para enseñar: todas las del catálogo, con su fecha si están ganadas.
export function badgeList(unlocked, catalog = ACHIEVEMENTS) {
  const dates = new Map(normalizeUnlocked(unlocked).map(({ id, date }) => [id, date]))
  return catalog.map((achievement) => ({
    ...achievement,
    unlocked: dates.has(achievement.id),
    date: dates.get(achievement.id) ?? null,
  }))
}
