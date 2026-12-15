// Título personalizado: el principal si el rasgo más fuerte de la persona también define
// al personaje, y el alternativo si llegó a él por otro camino.
export function resultTitle(character, topAttributes) {
  const [main, other = main] = character.titles
  return character.topAttributes.includes(topAttributes[0]) ? main : other
}
