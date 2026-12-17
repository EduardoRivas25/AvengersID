import { evaluateAchievements } from '../../utils/achievements.js'
import { storage as defaultStorage } from '../storage/index.js'
import { announce } from './events.js'

export { onAchievement } from './events.js'

// Registra un suceso ('test', 'minigame', 'trivia' o 'revision') y desbloquea lo que toque.
// Va en la fila del almacenamiento, detrás de lo que se acabe de guardar, así que ve los datos
// ya al día. Devuelve las insignias nuevas.
export async function reportEvent(event, { notify = true, store = defaultStorage, now = Date.now() } = {}) {
  let added = []
  try {
    await store.update('achievements', (_stored, data) => {
      const evaluation = evaluateAchievements(event, data, now)
      added = evaluation.added
      return evaluation.unlocked
    })
  } catch {
    // Sin almacenamiento no hay insignias, pero el juego sigue.
    return []
  }
  if (notify) added.forEach(announce)
  return added
}
