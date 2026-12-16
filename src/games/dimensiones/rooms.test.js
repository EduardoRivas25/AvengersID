import assert from 'node:assert/strict'
import test from 'node:test'
import { createDimensions, enterRoom, stepDimensions, tileAt } from './logic.js'
import { ROOMS } from './rooms.js'

const DT = 1 / 60
const HOLD = 6 // Pasos que dura cada decisión del buscador: una décima de segundo.

const CHOICES = [-1, 0, 1].flatMap((x) => [false, true].flatMap((hold) => [false, true].map((swap) => ({ x, hold, swap }))))

// Busca a ciegas, probando pulsaciones, un camino desde el principio de la sala hasta `done`.
function solve(index, done, choices = CHOICES) {
  const first = createDimensions(1)
  enterRoom(first, index)
  const key = ({ hero, dimension, open, crystalTaken }) =>
    [Math.round(hero.x * 2), Math.round(hero.y * 2), Math.round(hero.vx / 5), Math.round(hero.vy / 5), dimension, open, crystalTaken, hero.jumping].join()
  const seen = new Set([key(first)])
  let queue = [first]
  for (let depth = 0; depth < 220 && queue.length > 0; depth += 1) {
    const next = []
    for (const state of queue) {
      for (const { x, hold, swap } of choices) {
        const world = { ...state, hero: { ...state.hero }, events: [] }
        const jump = hold && state.hero.grounded
        for (let i = 0; i < HOLD && world.respawn === 0 && world.leaving === 0; i += 1) {
          stepDimensions(world, { x, hold, jump: jump && i === 0, swap: swap && i === 0 }, DT)
        }
        if (world.respawn > 0) continue
        if (done(world)) return depth
        if (world.leaving > 0) continue
        const id = key(world)
        if (seen.has(id)) continue
        seen.add(id)
        next.push(world)
      }
    }
    queue = next
  }
  return null
}

test('las salas miden 24 × 14 y tienen principio, final y cristal', () => {
  for (const { name, map } of ROOMS) {
    assert.equal(map.length, 14, name)
    assert.ok(map.every((row) => row.length === 24), name)
    for (const symbol of 'SEo') assert.equal(map.join('').split(symbol).length, 2, `${name}: ${symbol}`)
    assert.equal(map.join('').includes('k'), map.join('').includes('D'), name)
  }
})

for (const [index, { name }] of ROOMS.entries()) {
  test(`sala «${name}»: se puede cruzar, y también con el cristal`, () => {
    assert.notEqual(solve(index, ({ leaving, crystalTaken }) => leaving > 0 && crystalTaken), null, 'no se llega con el cristal')
  })
}

test('ninguna sala se puede cruzar sin cambiar de dimensión', () => {
  const still = CHOICES.filter(({ swap }) => !swap)
  for (const [index, { name }] of ROOMS.entries()) {
    assert.equal(solve(index, ({ leaving }) => leaving > 0, still), null, name)
  }
})

test('un bloque de la otra dimensión no deja cambiar si el héroe está dentro', () => {
  const world = createDimensions(1)
  world.hero.x = 12.2
  world.hero.y = 11.9
  assert.equal(tileAt(world, 12, 12), 0)
  for (let i = 0; i < 12; i += 1) {
    Object.assign(world.hero, { y: 11.9, vy: 0 }) // Quieto en el sitio, sin caer.
    stepDimensions(world, { x: 0, swap: i === 0 }, DT)
  }
  assert.equal(world.dimension, 'a')
  assert.ok(world.events.some(({ type }) => type === 'deny'))
})
