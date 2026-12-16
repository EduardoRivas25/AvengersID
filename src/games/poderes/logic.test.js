import assert from 'node:assert/strict'
import test from 'node:test'
import { ARENA, createArena, HEALTH, scoreArena, stepArena, variety, WAVES } from './logic.js'

const DT = 1 / 60
const STILL = { x: 0, y: 0, rayo: false, disco: false, onda: false, impulso: false }

function fight(seed, plan) {
  const world = createArena(seed)
  for (let i = 0; i < 60 * 600 && (world.phase === 'playing' || world.ending > 0); i += 1) {
    stepArena(world, plan(world), DT)
    world.events.length = 0
    assert.ok(Math.hypot(world.x, world.z) <= ARENA && world.foes.every(({ x, z }) => Math.hypot(x, z) <= ARENA + 0.01))
  }
  return world
}

// Se aleja de lo que tiene cerca y usa cada poder en cuanto puede.
const careful = (world) => {
  let [x, y] = [-world.x * 0.03, -world.z * 0.03]
  for (const { x: fx, z: fz, arriving } of world.foes) {
    const gap = Math.hypot(world.x - fx, world.z - fz)
    if (arriving > 0 || gap > 6.5) continue
    x += (world.x - fx) / gap ** 2
    y += (world.z - fz) / gap ** 2
  }
  for (const bolt of world.bolts) {
    const gap = Math.hypot(world.x - bolt.x, world.z - bolt.z)
    if (gap > 3.5) continue
    const side = Math.sign(bolt.vx * (world.z - bolt.z) - bolt.vz * (world.x - bolt.x)) || 1
    x += (-bolt.vz * side) / 8
    y += (bolt.vx * side) / 8
  }
  const orb = world.orbs[0]
  if (orb && world.health < 70) {
    const gap = Math.hypot(orb.x - world.x, orb.z - world.z) || 1
    x += ((orb.x - world.x) / gap) * 0.6
    y += ((orb.z - world.z) / gap) * 0.6
  }
  const length = Math.hypot(x, y) || 1
  const close = world.foes.filter((foe) => Math.hypot(foe.x - world.x, foe.z - world.z) < 4).length
  return { x: x / length, y: y / length, rayo: true, disco: true, onda: close > 1, impulso: close > 2 }
}

test('arena: con cuidado y variando poderes se gana; quieto se pierde', () => {
  let wins = 0
  for (const seed of [1, 12, 123, 1234, 12345]) {
    const good = fight(seed, careful)
    const result = scoreArena(good)
    if (good.phase === 'won') {
      wins += 1
      assert.ok(result.score >= 70 && good.time > 60 && good.time < 260, JSON.stringify({ ...result, time: good.time }))
    }
    const idle = scoreArena(fight(seed, () => STILL))
    assert.deepEqual([idle.score, ...Object.values(idle.marks)], [0, 0, 0, 0])
  }
  assert.ok(wins >= 3, `solo ${wins} victorias`)
})

test('arena: cambiar de poder sube más el combo y el impulso evita el daño', () => {
  const dummy = (id) => ({ id, type: 'jefe', health: 850, max: 850, x: 2, z: 3, arriving: 0, facing: 0, windup: 0, rest: 9, turn: 0, hurt: 0, pushX: 0, pushZ: 0 })
  const repeat = createArena(1)
  repeat.foes = [dummy(1)]
  for (let i = 0; i < 40; i += 1) stepArena(repeat, { ...STILL, rayo: true }, DT)
  const mixed = createArena(1)
  mixed.foes = [dummy(1)]
  for (let i = 0; i < 40; i += 1) stepArena(mixed, { ...STILL, rayo: true, onda: i > 10 }, DT)
  assert.ok(mixed.combo > repeat.combo + 2, `${mixed.combo} y ${repeat.combo}`)

  const world = createArena(1)
  world.safe = 0
  world.bolts = [{ x: world.x, z: world.z - 0.5, vx: 0, vz: 1, damage: 10, life: 2 }]
  stepArena(world, { ...STILL, impulso: true }, DT)
  assert.equal(world.health, HEALTH)
})

test('arena: un poder pulsado justo antes de recargarse sale en cuanto puede', () => {
  const world = createArena(1)
  world.cooldowns.onda = 0.2
  stepArena(world, { ...STILL, onda: true }, DT)
  for (let i = 0; i < 20; i += 1) stepArena(world, STILL, DT)
  assert.equal(world.events.filter(({ type }) => type === 'slam').length, 1)
})

test('arena: la dificultad cambia el daño que se recibe', () => {
  const left = ['facil', 'normal', 'dificil'].map((level) => {
    const world = createArena(1, level)
    world.safe = 0
    world.bolts = [{ x: world.x, z: world.z, vx: 0, vz: 0, damage: 20, life: 2 }]
    stepArena(world, STILL, DT)
    return world.health
  })
  assert.deepEqual(left, [88, 75, 66])
})

test('arena: la variedad va de 0 a 1 y las oleadas acaban en el jefe', () => {
  assert.equal(variety({ rayo: 0, disco: 0, onda: 0, impulso: 0 }), 0)
  assert.equal(variety({ rayo: 50, disco: 0, onda: 0, impulso: 0 }), 0)
  assert.equal(variety({ rayo: 10, disco: 10, onda: 10, impulso: 10 }), 1)
  assert.equal(WAVES.at(-1).jefe, 1)
})
