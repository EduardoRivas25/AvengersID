import assert from 'node:assert/strict'
import test from 'node:test'
import { MINIGAMES } from '../data/minigames/index.js'
import { adjustOutcome, pick } from '../games/difficulty.js'
import { bindKey, canBind, keyMap, keyName, mainKey, validBindings } from './keyBindings.js'

const { controls } = MINIGAMES.find(({ id }) => id === 'poderes')

test('se mueve con WASD y con flechas, y cada acción tiene su tecla', () => {
  for (const { id, controls: own } of MINIGAMES) {
    const map = keyMap(own)
    for (const [code, action] of [['KeyA', 'left'], ['ArrowLeft', 'left'], ['KeyD', 'right'], ['ArrowRight', 'right']]) assert.equal(map[code], action, id)
    for (const action of own.actions) assert.equal(map[mainKey(action)], action.id, id)
  }
})

test('cambiar una tecla sustituye a las de serie y se intercambia si estaba ocupada', () => {
  let custom = bindKey(controls, {}, 'rayo', 'KeyP')
  let map = keyMap(controls, custom)
  assert.equal(map.KeyP, 'rayo')
  assert.equal(map.KeyJ, undefined)

  custom = bindKey(controls, {}, 'rayo', 'KeyK')
  map = keyMap(controls, custom)
  assert.deepEqual([map.KeyK, map.KeyJ], ['rayo', 'disco'])

  // Ninguna acción se queda sin tecla, se haga el cambio que se haga.
  const codes = ['KeyJ', 'KeyK', 'KeyL', 'Space', 'KeyX', 'Digit1', 'KeyP']
  for (let i = 0; i < 400; i += 1) {
    custom = bindKey(controls, custom, controls.actions[(i * 7) % 4].id, codes[(i * 5 + (i >> 3)) % codes.length])
    map = keyMap(controls, custom)
    for (const action of controls.actions) assert.equal(map[mainKey(action, custom)], action.id, JSON.stringify(custom))
  }
})

test('las teclas reservadas y lo guardado con errores se descartan', () => {
  for (const code of ['Escape', 'Tab', 'F5', 'MetaLeft', '', 'KeyA', 'ArrowUp']) assert.equal(canBind(controls, code), false)
  const [platforms, bastion] = ['azoteas', 'bastion'].map((id) => MINIGAMES.find((game) => game.id === id).controls)
  assert.deepEqual([canBind(platforms, 'KeyW'), canBind(platforms, 'KeyA'), canBind(bastion, 'Digit1'), canBind(bastion, 'KeyR')], [true, false, false, true])
  assert.deepEqual(validBindings(controls, { rayo: 'KeyP', disco: 4, onda: 'Escape', otra: 'KeyZ' }), { rayo: 'KeyP' })
  for (const stored of [undefined, null, 'x', []]) assert.deepEqual(validBindings(controls, stored), {})
  assert.deepEqual(['KeyJ', 'Digit1', 'Space'].map(keyName), ['J', '1', 'Espacio'])
})

test('la dificultad ajusta la puntuación sin pasar de 100', () => {
  const outcome = { score: 80, summary: 'x', marks: { valentia: 95 } }
  assert.deepEqual(adjustOutcome(outcome, 'facil'), { score: 68, summary: 'x', marks: { valentia: 81 } })
  assert.deepEqual(adjustOutcome(outcome, 'normal'), outcome)
  assert.deepEqual(adjustOutcome(outcome, 'dificil'), { score: 92, summary: 'x', marks: { valentia: 100 } })
  assert.deepEqual([pick('facil', 1, 2, 3), pick(undefined, 1, 2, 3), pick('dificil', 1, 2, 3)], [1, 2, 3])
})
