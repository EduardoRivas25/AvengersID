// Avisos de insignias nuevas. Va aparte para que el aviso de la interfaz no cargue la evaluación.
const listeners = new Set()

// Devuelve la función para dejar de escuchar.
export function onAchievement(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function announce(achievement) {
  for (const listener of listeners) listener(achievement)
}
