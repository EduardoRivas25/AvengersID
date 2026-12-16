import assert from 'node:assert/strict'
import test from 'node:test'
import { createFlight, scoreFlight, stepFlight } from './logic.js'

const DT = 1 / 60

function fly(seed, pilot) {
  const world = createFlight(seed)
  for (let i = 0; i < 60 * 240 && (world.phase === 'playing' || world.ending > 0); i += 1) {
    stepFlight(world, pilot(world), DT)
    world.events.length = 0
  }
  return world
}

// Piloto sencillo: mira la pared siguiente, busca el punto libre más cercano al aro y va hacia él.
function pilot(world) {
  const { x, y, distance, walls, rings, bolts, boss } = world
  const wall = walls.find(({ z }) => z > distance)
  const ring = rings.find(({ z }) => z > distance)
  const near = wall && wall.z - distance < 60 ? walls.filter(({ z }) => z === wall.z) : []
  const threats = bolts.filter(({ z }) => z - distance < 24)
  let best = { cost: Infinity }
  for (let cx = -8.5; cx <= 8.5; cx += 1) {
    for (let cy = 1.5; cy <= 10.8; cy += 0.8) {
      const blocked = near.some(({ x0, x1, y0, y1 }) => cx > x0 - 1 && cx < x1 + 1 && cy > y0 - 0.9 && cy < y1 + 0.9)
      const shot = threats.some((bolt) => {
        const seconds = (bolt.z - distance) / (world.speed - bolt.vz)
        return Math.hypot(bolt.x + bolt.vx * seconds - cx, bolt.y + bolt.vy * seconds - cy) < 1.8
      })
      const goal = ring ? Math.hypot(ring.x - cx, ring.y - cy) : boss ? Math.hypot(boss.x - cx, 6 - cy) : 0
      const cost = (blocked ? 1000 : 0) + (shot ? 100 : 0) + goal + Math.hypot(x - cx, y - cy) * 0.3
      if (cost < best.cost) best = { cost, cx, cy }
    }
  }
  return { x: Math.max(-1, Math.min(1, best.cx - x)), y: Math.max(-1, Math.min(1, y - best.cy)), fire: true, turbo: false }
}

test('vuelo: un buen piloto llega al final y derriba la nave; soltar los mandos no basta', () => {
  for (const seed of [3, 70, 901, 5555]) {
    const good = fly(seed, pilot)
    const { score, marks } = scoreFlight(good)
    const detail = JSON.stringify({ seed, score, marks, health: good.health, distance: good.distance, time: good.time })
    assert.equal(good.phase, 'won', detail)
    assert.ok(score >= 75, detail)
    assert.ok(good.time > 90 && good.time < 170, detail)

    const idle = scoreFlight(fly(seed, () => ({ x: 0, y: 0, fire: false, turbo: false })))
    assert.ok(idle.score < 45, JSON.stringify(idle))
  }
})

test('vuelo: el disparo automático solo tira si hay un objetivo en línea', () => {
  const world = createFlight(3)
  Object.assign(world, { rings: [], walls: [], drones: [] })
  const control = { x: 0, y: 0, fire: false, turbo: false, auto: true }
  for (let i = 0; i < 60; i += 1) stepFlight(world, control, DT)
  assert.equal(world.shots.length, 0)
  world.drones = [{ id: 0, z: world.distance + 60, homeX: 0, homeY: 6, x: 0, y: 6, phase: 0, clock: 9, alive: true }]
  for (let i = 0; i < 60; i += 1) stepFlight(world, control, DT)
  assert.equal(world.kills, 1)
})

test('vuelo: el turbo atraviesa una pared y luego se gasta', () => {
  const world = createFlight(3)
  Object.assign(world, { rings: [], drones: [], walls: [{ z: 40, x0: -14, x1: 14, y0: 0, y1: 16 }] })
  for (let i = 0; i < 60 * 3; i += 1) stepFlight(world, { x: 0, y: 0, fire: false, turbo: i === 0 }, DT)
  assert.equal(world.health, 5)
  assert.ok(world.events.some(({ type }) => type === 'smash'))
  assert.equal(world.boosting, false)

  world.walls = [{ z: world.distance + 20, x0: -14, x1: 14, y0: 0, y1: 16 }]
  for (let i = 0; i < 60; i += 1) stepFlight(world, { x: 0, y: 0, fire: false, turbo: i === 0 }, DT)
  assert.equal(world.health, 4)
})
