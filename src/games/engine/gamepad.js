// Mando de consola. Se consulta en cada fotograma: los navegadores no avisan de las pulsaciones.
const START = 9
const DEAD = 0.22

// `controls` son los del juego: cada acción lleva su botón en `pad`, según la disposición estándar,
// y `pads` añade botones sueltos: { [botón]: acción }.
export function createGamepad(input, { actions, pads = {} }, onPause) {
  const buttons = [...actions.map(({ id, pad }) => [pad, id]), ...Object.entries(pads)]
  let connected = false
  let pausing = false
  const down = new Set()
  return {
    poll(paused) {
      const pad = navigator.getGamepads?.().find((item) => item?.connected && item.mapping === 'standard')
      if (!pad) {
        if (connected) input.clear()
        connected = false
        return
      }
      connected = true
      const pressed = (index) => pad.buttons[index]?.pressed === true
      if (pressed(START) && !pausing) onPause(!paused)
      pausing = pressed(START)
      if (paused) {
        down.clear()
        return
      }
      const [x = 0, y = 0] = pad.axes
      const still = Math.hypot(x, y) < DEAD
      input.setPad(
        still ? pressed(15) - pressed(14) : x,
        still ? pressed(13) - pressed(12) : y,
      )
      for (const [index, id] of buttons) {
        if (pressed(index) === down.has(id)) continue
        if (pressed(index)) {
          down.add(id)
          input.press(id, 'mando')
        } else {
          down.delete(id)
          input.release(id, 'mando')
        }
      }
    },
  }
}
