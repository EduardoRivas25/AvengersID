// Teclas de los minijuegos. `custom` es lo que ha elegido el jugador para un juego: { [acción]: código }.
const MOVE_KEYS = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
}

const NAMES = {
  Space: 'Espacio', Enter: 'Intro', Backspace: 'Borrar',
  ShiftLeft: 'Mayús izq.', ShiftRight: 'Mayús der.', ControlLeft: 'Ctrl izq.', ControlRight: 'Ctrl der.', AltLeft: 'Alt', AltRight: 'Alt Gr',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Semicolon: 'Ñ', Comma: ',', Period: '.', Slash: '-', Minus: "'",
}

export const keyName = (code) => NAMES[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ')

// Escape pausa, el tabulador mueve el foco, y las demás son del navegador o del sistema.
const free = (code) => Boolean(code) && !/^(Escape|Tab|CapsLock|Meta|ContextMenu|F\d|Alt|Control|Unidentified)/.test(code)

// Tampoco valen las que ya mueven al personaje ni las propias de un juego, como las de las cartas.
export function canBind({ move, keys }, code) {
  if (!free(code) || keys?.[code]) return false
  return !MOVE_KEYS[code] || (move === 'horizontal' && MOVE_KEYS[code] === 'up')
}

const keysOf = ({ id, keys }, custom) => (custom[id] ? [custom[id]] : keys)

// Tecla que se enseña para una acción.
export const mainKey = (action, custom = {}) => keysOf(action, custom)[0]

// { [código de tecla]: acción }. Las teclas de un juego mandan sobre las de movimiento (en
// plataformas, arriba es saltar) y las elegidas por el jugador mandan sobre todas.
export function keyMap({ actions, keys }, custom = {}) {
  const byCode = (list) => Object.fromEntries(list.flatMap((action) => keysOf(action, custom).map((code) => [code, action.id])))
  return { ...MOVE_KEYS, ...keys, ...byCode(actions.filter(({ id }) => !custom[id])), ...byCode(actions.filter(({ id }) => custom[id])) }
}

// Asigna una tecla. Si era la de otra acción, esa se queda con la que se libera.
export function bindKey({ actions }, custom, id, code) {
  const next = { ...custom, [id]: code }
  const previous = mainKey(actions.find((action) => action.id === id), custom)
  for (const action of actions) {
    if (action.id !== id && mainKey(action, custom) === code) next[action.id] = previous
  }
  return next
}

// Lo guardado puede venir dañado o ser de una versión anterior.
export function validBindings(controls, stored) {
  return Object.fromEntries(
    controls.actions.map(({ id }) => [id, stored?.[id]]).filter(([, code]) => typeof code === 'string' && canBind(controls, code)),
  )
}
