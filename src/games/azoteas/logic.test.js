import assert from 'node:assert/strict'
import test from 'node:test'
import { LEVEL } from './level.js'
import { createRooftops, LIVES, scoreRooftops, stepRooftops } from './logic.js'

const DT = 1 / 60
const BLOCK = 6 // Pasos que dura cada decisión.

// Lugares a los que llega el héroe, sin enemigos por medio. Explora todas las jugadas posibles
// desde `from` hasta `limit` y devuelve los civiles que rescata y la columna más lejana que pisa.
function explore(from, limit) {
  const level = { ...LEVEL, enemies: [], shards: [], start: [from[0], from[1]] }
  const world = createRooftops(level)
  const tiles = world.tiles.slice()
  const seen = new Set()
  const saved = new Set()
  const wanted = level.civilians.filter(([x]) => x >= from[0] && x < limit - 2).length
  let farthest = from[0]
  const queue = [{ hero: world.hero, time: 0, rider: -1 }]
  for (let i = 0; i < queue.length; i += 1) {
    const node = queue[i]
    for (const x of [1, 0, -1]) {
      for (const hold of [true, false]) {
        Object.assign(world, { hero: { ...node.hero }, time: node.time, safe: 0, respawn: 0, lives: 9, items: [], checkpoint: 0, rider: world.movers[node.rider] ?? null })
        for (const mover of world.movers) {
          const t = (1 - Math.cos((node.time / mover.period) * Math.PI * 2)) / 2
          mover.x = mover.homeX + mover.rangeX * t
          mover.y = mover.homeY + mover.rangeY * t
        }
        for (let step = 0; step < BLOCK; step += 1) {
          stepRooftops(world, { x, down: false, jump: hold && step === 0 && node.hero.grounded, hold, attack: false }, DT)
        }
        world.events.length = 0
        world.tiles.set(tiles)
        world.civilians.forEach((civilian, index) => {
          if (civilian.saved) saved.add(index)
          civilian.saved = false
        })
        const { hero } = world
        if (world.respawn > 0 || hero.x < from[0] - 1) continue
        if (hero.grounded) farthest = Math.max(farthest, hero.x)
        if (farthest > limit && saved.size >= wanted) return { saved, farthest }
        if (hero.x > limit + 1) continue
        const near = world.movers.find((mover) => Math.abs(mover.homeX + mover.rangeX / 2 - hero.x) < 9)
        const phase = near ? Math.floor(((world.time / near.period) % 1) * 10) : 0
        const key = [hero.x * 2, hero.y * 2, hero.vx / 4, hero.vy / 5].map(Math.round).join() + hero.grounded + hold + phase
        if (seen.has(key)) continue
        seen.add(key)
        queue.push({ hero, time: world.time, rider: world.movers.indexOf(world.rider) })
      }
    }
  }
  return { saved, farthest }
}

test('azoteas: se puede llegar al jefe y rescatar a los seis civiles', () => {
  const stops = [LEVEL.start[0], ...LEVEL.checkpoints]
  const rescued = new Set()
  stops.slice(0, -1).forEach((column, i) => {
    const top = LEVEL.roofs.find(([x, w]) => column >= x && column < x + w)[2]
    const { saved, farthest } = explore([column + 1, top], stops[i + 1] + 2)
    for (const index of saved) rescued.add(index)
    assert.ok(farthest >= stops[i + 1], `de ${column} no se pasa de ${farthest}`)
  })
  assert.deepEqual([...rescued].sort(), LEVEL.civilians.map((_, i) => i))
})

test('azoteas: la puntuación premia rescatar y acabar', () => {
  const world = createRooftops()
  assert.equal(scoreRooftops(world).score, 0)
  Object.assign(world, { phase: 'won', collected: world.total, kills: world.enemies.length, lives: LIVES })
  const alone = scoreRooftops(world)
  for (const civilian of world.civilians) civilian.saved = true
  const best = scoreRooftops(world)
  assert.equal(best.score, 100)
  assert.deepEqual(best.marks, { valentia: 100, empatia: 100 })
  assert.ok(alone.score < 75 && alone.marks.empatia === 0)
})
