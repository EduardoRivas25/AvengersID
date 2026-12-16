// Estado de los controles de una partida. Teclado, ratón, mando, botones táctiles y palanca escriben aquí, y
// el juego lo lee en cada paso, sin saber de dónde viene cada pulsación.
export function createInput() {
  const held = new Map() // acción -> fuentes que la mantienen pulsada
  const queued = new Set() // pulsaciones nuevas que el juego todavía no ha atendido
  const stick = { x: 0, y: 0 }
  const pad = { x: 0, y: 0 }
  let pointer = null
  let taps = []

  const down = (action) => (held.get(action)?.size ?? 0) > 0

  return {
    down,
    press(action, source = action) {
      if (!held.has(action)) held.set(action, new Set())
      const sources = held.get(action)
      if (!sources.has(source)) queued.add(action)
      sources.add(source)
    },
    release(action, source = action) {
      held.get(action)?.delete(source)
    },
    // Devuelve si la acción se acaba de pulsar, y la da por atendida.
    take: (action) => queued.delete(action),
    setStick(x, y) {
      stick.x = x
      stick.y = y
    },
    setPad(x, y) {
      pad.x = x
      pad.y = y
    },
    // Dirección de -1 a 1 en cada eje. `y` crece hacia abajo, como en la pantalla.
    axis() {
      const x = stick.x + pad.x + (down('right') ? 1 : 0) - (down('left') ? 1 : 0)
      const y = stick.y + pad.y + (down('down') ? 1 : 0) - (down('up') ? 1 : 0)
      const length = Math.max(1, Math.hypot(x, y))
      return { x: x / length, y: y / length }
    },
    // Puntero sobre el lienzo, en píxeles CSS.
    movePointer(point) {
      pointer = point
    },
    pointer: () => pointer,
    tap(point) {
      taps.push(point)
    },
    takeTaps() {
      const current = taps
      taps = []
      return current
    },
    clear() {
      held.clear()
      queued.clear()
      taps = []
      stick.x = 0
      stick.y = 0
      pad.x = 0
      pad.y = 0
    },
  }
}
