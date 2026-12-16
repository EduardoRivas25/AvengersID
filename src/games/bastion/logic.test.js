import assert from 'node:assert/strict'
import test from 'node:test'
import { ALLIES, castDome, castStorm, COLUMNS, createBastion, LANES, placeAlly, scoreBastion, stepBastion } from './logic.js'

const DT = 1 / 60

// Juega una partida entera con un plan sencillo y devuelve el mundo al acabar.
function simulate(seed, plan, difficulty) {
  const world = createBastion(seed, difficulty)
  for (let i = 0; i < 60 * 600 && world.phase === 'playing'; i += 1) {
    if (i % 20 === 0) plan(world)
    stepBastion(world, DT)
  }
  return world
}

const order = [
  ...[0, 1, 2, 3].map((lane) => ['generador', 0, lane]),
  ...[1, 2, 0, 3].map((lane) => ['arquera', 1, lane]),
  ...[1, 2, 0, 3].map((lane) => ['coloso', 4, lane]),
  ...[1, 2, 0, 3].map((lane) => ['tejedora', 2, lane]),
  ...[1, 2, 0, 3].map((lane) => ['arquera', 3, lane]),
  ['sanadora', 5, 1], ['sanadora', 5, 2],
]

const sensible = (world) => {
  // Primero un generador y, en cuanto se sabe por dónde vienen, una arquera en ese carril.
  const threat = world.robots.find(({ lane }) => !world.allies.some((ally) => ally.lane === lane && ally.kind === 'arquera'))
  if (threat && placeAlly(world, 'arquera', 1, threat.lane)) return
  const missing = order.find(([, column, lane]) => !world.allies.some((ally) => ally.column === column && ally.lane === lane))
  if (missing && !threat) placeAlly(world, ...missing)
  const close = world.robots.find(({ x }) => x < 4)
  if (close) castStorm(world, close.x, close.lane + 0.5)
  if (world.allies.some(({ health, max }) => health < max / 2)) castDome(world)
}

test('bastión: jugando con cabeza se gana, y sin hacer nada se pierde', () => {
  for (const seed of [1, 22, 333, 4444]) {
    const good = simulate(seed, sensible)
    const { score, marks } = scoreBastion(good)
    assert.equal(good.phase, 'won', `semilla ${seed}: ${JSON.stringify({ wave: good.wave, kills: good.kills })}`)
    assert.ok(score >= 75, String(score))
    assert.ok(Object.values(marks).every((mark) => mark >= 60 && mark <= 100))
    assert.ok(good.time > 100 && good.time < 360, String(good.time))

    const idle = simulate(seed, () => {})
    assert.equal(idle.phase, 'lost')
    assert.deepEqual(scoreBastion(idle), { ...scoreBastion(idle), score: 0, marks: { estrategia: 0, liderazgo: 0, lealtad: 0 } })
  }
})

test('bastión: también se puede ganar en difícil, y cuesta más que en fácil', () => {
  const lost = { facil: 0, dificil: 0 }
  for (const level of Object.keys(lost)) {
    for (const seed of [1, 22, 333, 4444]) {
      const world = simulate(seed, sensible, level)
      assert.equal(world.phase, 'won', `${level}, semilla ${seed}`)
      lost[level] += world.lost
    }
  }
  assert.ok(lost.dificil > lost.facil, JSON.stringify(lost))
})

test('bastión: colocar cuesta energía, espera y una casilla libre', () => {
  const world = createBastion(5)
  assert.ok(placeAlly(world, 'generador', 0, 0))
  assert.equal(world.energy, 100)
  assert.equal(placeAlly(world, 'generador', 1, 0), false) // Aún recarga.
  assert.equal(placeAlly(world, 'arquera', 0, 0), false) // Ocupada.
  assert.equal(placeAlly(world, 'arquera', COLUMNS - 1, 0), false) // Por ahí entran los robots.
  assert.equal(placeAlly(world, 'arquera', 0, LANES), false)
  assert.ok(placeAlly(world, 'arquera', 1, 0))
  assert.equal(placeAlly(world, 'coloso', 2, 0), false) // Sin energía.
  assert.ok(ALLIES.every(({ hint }) => hint))
})

test('bastión: la cúpula protege y la tormenta solo alcanza su zona', () => {
  const world = createBastion(5)
  placeAlly(world, 'generador', 0, 0)
  const robot = (lane, x) => ({ id: x, type: 'walker', lane, x, health: 120, max: 120, slow: 0, hurt: 0, clock: 0 })
  world.robots = [robot(0, 1), robot(3, 6)]
  castDome(world)
  for (let i = 0; i < 60; i += 1) stepBastion(world, DT)
  assert.equal(world.allies[0].health, world.allies[0].max)
  assert.ok(castStorm(world, 1, 0.5))
  assert.equal(castStorm(world, 6, 3.5), false)
  stepBastion(world, DT)
  assert.deepEqual(world.robots.map(({ lane }) => lane), [3])
})
