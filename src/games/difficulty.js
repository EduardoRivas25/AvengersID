// Niveles de dificultad. `score` ajusta la puntuación y las marcas para que cuenten lo justo.
export const DIFFICULTIES = [
  { id: 'facil', name: 'Fácil', hint: 'Más vidas y enemigos más flojos. La puntuación se queda en el 85 %.', score: 0.85 },
  { id: 'normal', name: 'Normal', hint: 'La experiencia pensada para todos.', score: 1 },
  { id: 'dificil', name: 'Difícil', hint: 'Menos margen y enemigos más duros. Suma un 15 % a la puntuación.', score: 1.15 },
]

// Valor que corresponde a un nivel: pick('facil', 5, 3, 2) es 5.
export const pick = (level, easy, normal, hard) => ({ facil: easy, dificil: hard })[level] ?? normal

export function adjustOutcome(outcome, level) {
  const factor = DIFFICULTIES.find(({ id }) => id === level)?.score ?? 1
  const adjust = (value) => Math.min(100, Math.round(value * factor))
  return {
    ...outcome,
    score: adjust(outcome.score),
    marks: Object.fromEntries(Object.entries(outcome.marks).map(([id, value]) => [id, adjust(value)])),
  }
}
