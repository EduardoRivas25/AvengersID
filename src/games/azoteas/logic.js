// Reglas de Rescate en las azoteas, sin nada de dibujo. Lo que la vista debe celebrar con
// luces o sonido se apunta en `world.events`.
import { createHero, EMPTY, HERO, moveBody, ONE_WAY, overlaps, SOLID, stepHero } from '../engine/body.js'
import { pick } from '../difficulty.js'
import { LEVEL } from './level.js'

export const TILE = { roof: 1, crate: 2, ledge: 3, brick: 4, power: 5, shard: 6, used: 7, gate: 8 }
const KIND = [EMPTY, SOLID, SOLID, ONE_WAY, SOLID, SOLID, SOLID, SOLID, SOLID]
const BLOCKS = { roto: TILE.brick, poder: TILE.power, energia: TILE.shard }

export const LIVES = 3
export const SHARDS_PER_LIFE = 50
export const BOSS_HEALTH = 14
export const POWERS = ['Sin poder', 'Escudo', 'Escudo y pulso']

const SIZES = { walker: [0.8, 0.9], spiker: [0.8, 0.9], turret: [0.9, 0.9], flyer: [0.9, 0.7] }
const GRAVITY = 50
const BOSS_TURNS = ['jump', 'shoot', 'jump', 'charge']

const roofAt = (level, column) => level.roofs.find(([x, w]) => column >= x && column < x + w)[2]

export function createRooftops(level = LEVEL, difficulty = 'normal') {
  const lives = pick(difficulty, 5, LIVES, 2)
  const { width, height } = level
  const tiles = new Uint8Array(width * height)
  const fill = (x, y, w, h, tile) => {
    for (let row = y; row < y + h; row += 1) {
      for (let column = x; column < x + w; column += 1) tiles[row * width + column] = tile
    }
  }
  for (const [x, w, top] of level.roofs) fill(x, top, w, height - top, TILE.roof)
  for (const [x, y, w] of level.ledges) fill(x, y, w, 1, TILE.ledge)
  for (const [x, y, w, h] of level.crates) fill(x, y, w, h, TILE.crate)
  for (const [x, y, kind] of level.blocks) fill(x, y, 1, 1, BLOCKS[kind])

  const enemies = level.enemies.map(([type, column, row], id) => {
    const [w, h] = SIZES[type]
    const y = (row ?? roofAt(level, column)) - h
    return { id, type, x: column + 0.5 - w / 2, y, w, h, vx: 0, vy: 0, facing: -1, homeX: column, homeY: y, clock: id * 0.7, alive: true }
  })
  const shards = level.shards.flatMap(([x, y, count, arc]) =>
    Array.from({ length: count }, (_, i) => ({
      x: x + i + 0.5,
      y: y + 0.5 - (arc ? Math.sin((Math.PI * (i + 0.5)) / count) : 0),
      taken: false,
    })),
  )

  return {
    level, tiles, enemies, shards,
    hero: createHero(...level.start),
    movers: level.movers.map(([x, y, w, rangeX, rangeY, period]) => ({ x, y, w, homeX: x, homeY: y, rangeX, rangeY, period, dx: 0 })),
    sparks: level.sparks.map(([x, w]) => ({ x: x + 0.15, y: roofAt(level, x) - 0.45, w: w - 0.3, h: 0.45 })),
    civilians: level.civilians.map(([x, y]) => ({ x: x + 0.5, y, saved: false })),
    items: [],
    shots: [], // Del héroe y de los enemigos: { x, y, vx, hostile, life }.
    waves: [], // Ondas del jefe por el suelo.
    boss: null,
    total: shards.length + level.blocks.filter(([, , kind]) => kind === 'energia').length,
    power: 0, lives, maxLives: lives, bossHealth: pick(difficulty, 10, BOSS_HEALTH, 18), safe: 1.5, cooldown: 0, attack: 0, rider: null,
    collected: 0, kills: 0, reached: level.start[0], checkpoint: 0, respawn: 0,
    time: 0, events: [],
    phase: 'playing', // 'playing' | 'won' | 'lost'
    ending: 0,
  }
}

export const tileOf = ({ tiles, level: { width, height } }, column, row) =>
  column < 0 || column >= width || row < 0 || row >= height ? 0 : tiles[row * width + column]

const solidIn = (world) => (column, row) =>
  column < 0 || column >= world.level.width ? SOLID : KIND[tileOf(world, column, row)]

const emit = (world, type, x, y, extra) => world.events.push({ type, x, y, ...extra })

const setTile = (world, column, row, tile) => {
  world.tiles[row * world.level.width + column] = tile
  world.events.push({ type: 'tile', column, row })
}

const setGate = (world, tile) => {
  for (let row = 0; row < 13; row += 1) setTile(world, world.level.arena[0] + 1, row, tile)
}

function gainShard(world, x, y) {
  world.collected += 1
  emit(world, 'shard', x, y)
  if (world.collected % SHARDS_PER_LIFE === 0) {
    world.lives += 1
    emit(world, 'life', x, y)
  }
}

function killEnemy(world, enemy) {
  enemy.alive = false
  world.kills += 1
  emit(world, 'kill', enemy.x + enemy.w / 2, enemy.y + enemy.h / 2)
}

function hitBlock(world, { column, row }) {
  const tile = tileOf(world, column, row)
  const x = column + 0.5
  if (tile === TILE.brick) {
    setTile(world, column, row, 0)
    emit(world, 'break', x, row + 0.5)
  } else if (tile === TILE.shard) {
    setTile(world, column, row, TILE.used)
    gainShard(world, x, row - 0.4)
  } else if (tile === TILE.power) {
    setTile(world, column, row, TILE.used)
    world.items.push({ x: x - 0.35, y: row - 0.7, w: 0.7, h: 0.7, vx: 2.4, vy: -6, born: 0.3 })
    emit(world, 'item', x, row - 0.4)
  } else {
    emit(world, 'bump', x, row + 1)
    return
  }
  // Lo que esté encima del bloque sale despedido.
  const above = { x: column, y: row - 0.3, w: 1, h: 0.3 }
  for (const enemy of world.enemies) if (enemy.alive && overlaps(enemy, above)) killEnemy(world, enemy)
}

function loseLife(world) {
  const { hero, level } = world
  world.lives -= 1
  world.power = 0
  emit(world, 'death', hero.x + hero.w / 2, Math.min(hero.y + hero.h / 2, level.height))
  if (world.lives <= 0) {
    world.phase = 'lost'
    world.ending = 1.6
  } else world.respawn = 0.9
}

function hurtHero(world) {
  const { hero } = world
  if (world.safe > 0 || world.respawn > 0 || world.phase !== 'playing') return
  if (world.power === 0) {
    loseLife(world)
    return
  }
  world.power -= 1
  world.safe = 1.6
  hero.vy = -9
  emit(world, 'hurt', hero.x + hero.w / 2, hero.y + hero.h / 2)
}

function revive(world) {
  const column = world.checkpoint || world.level.start[0]
  const top = roofAt(world.level, column)
  world.hero = createHero(column + 1.5, top)
  world.rider = null
  world.safe = 2
  world.shots = []
  world.waves = []
  if (world.boss) {
    world.boss = null
    setGate(world, 0)
  }
  emit(world, 'revive', column + 1.5, top - 0.7)
}

function stepMovers(world) {
  for (const mover of world.movers) {
    const t = (1 - Math.cos((world.time / mover.period) * Math.PI * 2)) / 2
    const x = mover.homeX + mover.rangeX * t
    mover.dx = x - mover.x
    mover.x = x
    mover.y = mover.homeY + mover.rangeY * t
  }
  const { hero, rider } = world
  if (rider) {
    hero.x += rider.dx
    hero.y = rider.y - hero.h
  }
}

// `before` es la altura de los pies antes del paso: solo se aterriza viniendo de arriba.
function rideMovers(world, before) {
  const { hero } = world
  world.rider = null
  if (hero.vy < 0) return
  for (const mover of world.movers) {
    if (hero.x + hero.w <= mover.x || hero.x >= mover.x + mover.w) continue
    if (before > mover.y + 0.16 || hero.y + hero.h < mover.y - 0.06) continue
    hero.y = mover.y - hero.h
    hero.vy = 0
    hero.grounded = true
    world.rider = mover
    return
  }
}

function stepEnemy(world, enemy, dt, tileAt) {
  const { hero } = world
  const distance = hero.x - enemy.x
  if (Math.abs(distance) > 22) return // Lejos de la cámara descansan.
  enemy.clock += dt

  if (enemy.type === 'flyer') {
    enemy.x = enemy.homeX + Math.sin(enemy.clock * 1.1) * 2.4
    enemy.y = enemy.homeY + Math.sin(enemy.clock * 2.3) * 0.9
    enemy.facing = Math.cos(enemy.clock * 1.1) > 0 ? 1 : -1
  } else if (enemy.type === 'turret') {
    enemy.facing = distance > 0 ? 1 : -1
    if (enemy.clock > 2.4 && Math.abs(distance) < 13) {
      enemy.clock = 0
      const x = enemy.x + enemy.w / 2 + enemy.facing * 0.7
      world.shots.push({ x, y: enemy.y + 0.35, vx: enemy.facing * 6.2, hostile: true, life: 3 })
      emit(world, 'bolt', x, enemy.y + 0.35)
    }
  } else {
    enemy.vx = enemy.facing * (enemy.type === 'spiker' ? 1.5 : 2.1)
    enemy.vy = Math.min(20, enemy.vy + GRAVITY * dt)
    moveBody(enemy, tileAt, dt)
    const ahead = enemy.facing > 0 ? enemy.x + enemy.w + 0.05 : enemy.x - 0.05
    const floor = tileAt(Math.floor(ahead), Math.floor(enemy.y + enemy.h + 0.1))
    if (enemy.wall !== 0 || (enemy.grounded && floor === EMPTY)) enemy.facing *= -1
  }

  if (!overlaps(hero, enemy)) return
  const falling = hero.vy > 1 && hero.y + hero.h < enemy.y + enemy.h * 0.65
  if (falling && enemy.type !== 'spiker') {
    hero.vy = -HERO.jump * 0.72
    killEnemy(world, enemy)
  } else hurtHero(world)
}

function startBoss(world) {
  world.boss = {
    x: world.level.boss, y: 9.6, w: 2.4, h: 3, vx: 0, vy: 0, facing: -1, wall: 0, grounded: false,
    health: world.bossHealth, action: 'wait', clock: 0, turn: 0, fired: 0, hurt: 0, charge: 0,
  }
  setGate(world, TILE.gate)
  emit(world, 'boss', world.level.boss, 8)
}

function hitBoss(world, damage) {
  const { boss } = world
  if (boss.hurt > 0.35 || boss.health <= 0) return
  boss.health = Math.max(0, boss.health - damage)
  boss.hurt = damage > 1 ? 0.9 : 0.4
  emit(world, 'bossHit', boss.x + boss.w / 2, boss.y + 1)
  if (boss.health > 0) return
  world.kills += 1
  world.shots = []
  world.waves = []
  setGate(world, 0)
  emit(world, 'bossDown', boss.x + boss.w / 2, boss.y + boss.h / 2)
}

function stepBoss(world, dt, tileAt) {
  const { boss, hero, level } = world
  if (!boss || boss.health <= 0) return
  const center = boss.x + boss.w / 2
  const heroX = hero.x + hero.w / 2
  const act = (action, clock = 0) => Object.assign(boss, { action, clock, fired: 0 })
  boss.clock += dt * (boss.health <= world.bossHealth / 2 ? 1.35 : 1) // Herido va más deprisa.
  boss.hurt = Math.max(0, boss.hurt - dt)

  if (boss.action === 'wait') {
    boss.facing = heroX > center ? 1 : -1
    boss.charge = Math.max(0, Math.min(1, boss.clock / 1.1))
    if (boss.grounded) boss.vx = 0
    if (boss.clock > 1.1) {
      act(BOSS_TURNS[boss.turn % BOSS_TURNS.length])
      boss.turn += 1
      if (boss.action === 'jump') {
        boss.vy = -19
        boss.vx = Math.max(-8, Math.min(8, (heroX - center) / 0.76))
        emit(world, 'bossJump', center, boss.y + boss.h)
      }
    }
  } else if (boss.action === 'jump') {
    if (boss.grounded && boss.clock > 0.2) {
      for (const side of [-1, 1]) {
        world.waves.push({ x: center + side - 0.35, y: 12.35, w: 0.7, h: 0.65, vx: side * 7.5, life: 1.6 })
      }
      emit(world, 'slam', center, boss.y + boss.h)
      act('wait')
    }
  } else if (boss.action === 'shoot') {
    boss.charge = 1
    // Dos disparos bajos, que se saltan, y uno alto, que se deja pasar por encima.
    if (boss.fired < 3 && boss.clock > 0.3 + boss.fired * 0.45) {
      const x = center + boss.facing * 1.6
      const y = [12.3, 10.6, 12.3][boss.fired]
      world.shots.push({ x, y, vx: boss.facing * 7.5, hostile: true, life: 4 })
      emit(world, 'bolt', x, y)
      boss.fired += 1
    }
    if (boss.clock > 1.9) act('wait')
  } else {
    boss.charge = 1
    boss.vx = boss.clock > 0.4 ? boss.facing * 8.5 : 0
    if (boss.wall !== 0 || boss.clock > 1.9) {
      if (boss.wall !== 0) emit(world, 'slam', center, boss.y + boss.h)
      act('wait', -0.7) // Tras embestir queda aturdido un momento.
    }
  }
  boss.vy += GRAVITY * dt
  moveBody(boss, tileAt, dt)
  if (boss.x > level.arena[1] - boss.w) {
    boss.x = level.arena[1] - boss.w
    boss.wall = 1
  }

  if (!overlaps(hero, { x: boss.x + 0.2, y: boss.y, w: boss.w - 0.4, h: boss.h })) return
  if (hero.vy > 1 && hero.y + hero.h < boss.y + 1.1) {
    hitBoss(world, 2)
    hero.vy = -HERO.jump * 0.8
    hero.vx = heroX > center ? 9 : -9
  } else hurtHero(world)
}

function stepShots(world, dt, tileAt) {
  const { hero } = world
  for (const shot of world.shots) {
    shot.life -= dt
    shot.x += shot.vx * dt
    if (tileAt(Math.floor(shot.x), Math.floor(shot.y)) === SOLID) {
      shot.life = 0
      emit(world, 'spark', shot.x, shot.y)
      continue
    }
    const area = { x: shot.x - 0.22, y: shot.y - 0.22, w: 0.44, h: 0.44 }
    if (shot.hostile) {
      if (overlaps(area, hero)) {
        shot.life = 0
        hurtHero(world)
      }
      continue
    }
    const target = world.enemies.find((enemy) => enemy.alive && overlaps(area, enemy))
    if (target) {
      shot.life = 0
      killEnemy(world, target)
    } else if (world.boss?.health > 0 && overlaps(area, world.boss)) {
      shot.life = 0
      hitBoss(world, 1)
    }
  }
  for (const wave of world.waves) {
    wave.life -= dt
    wave.x += wave.vx * dt
    if (overlaps(wave, hero)) hurtHero(world)
  }
  world.shots = world.shots.filter(({ life }) => life > 0)
  world.waves = world.waves.filter(({ life }) => life > 0)
}

function stepItems(world, dt, tileAt) {
  for (const item of world.items) {
    item.born = Math.max(0, item.born - dt)
    item.vy = Math.min(20, item.vy + GRAVITY * 0.6 * dt)
    const direction = Math.sign(item.vx) || 1
    moveBody(item, tileAt, dt)
    if (item.wall !== 0) item.vx = -direction * 2.4
    if (item.born === 0 && overlaps(item, world.hero)) {
      item.taken = true
      world.power = Math.min(2, world.power + 1)
      emit(world, 'power', item.x + 0.35, item.y + 0.35, { level: world.power })
    }
  }
  world.items = world.items.filter(({ taken, y }) => !taken && y < world.level.height + 2)
}

// `control` es { x, down, jump, hold, attack }.
export function stepRooftops(world, control, dt) {
  world.time += dt
  world.ending = Math.max(0, world.ending - dt)
  if (world.phase !== 'playing') return
  stepMovers(world)
  world.safe = Math.max(0, world.safe - dt)
  world.cooldown = Math.max(0, world.cooldown - dt)
  world.attack = Math.max(0, world.attack - dt * 5)
  if (world.respawn > 0) {
    world.respawn -= dt
    if (world.respawn <= 0) revive(world)
    return
  }

  const tileAt = solidIn(world)
  const { hero, level } = world
  const before = hero.y + hero.h
  if (stepHero(hero, control, tileAt, dt)) emit(world, 'jump', hero.x + hero.w / 2, hero.y + hero.h)
  rideMovers(world, before)
  if (hero.bump) hitBlock(world, hero.bump)
  const x = hero.x + hero.w / 2
  const y = hero.y + hero.h / 2

  if (control.attack && world.power === 2 && world.cooldown === 0) {
    world.cooldown = 0.28
    world.attack = 1
    world.shots.push({ x: x + hero.facing * 0.6, y: y - 0.15, vx: hero.facing * 17, hostile: false, life: 0.8 })
    emit(world, 'shot', x + hero.facing * 0.6, y - 0.15)
  }

  for (const enemy of world.enemies) if (enemy.alive) stepEnemy(world, enemy, dt, tileAt)
  stepBoss(world, dt, tileAt)
  stepShots(world, dt, tileAt)
  stepItems(world, dt, tileAt)
  for (const spark of world.sparks) if (overlaps(spark, hero)) hurtHero(world)

  for (const shard of world.shards) {
    if (shard.taken || Math.abs(shard.x - x) > 0.75 || Math.abs(shard.y - y) > 0.95) continue
    shard.taken = true
    gainShard(world, shard.x, shard.y)
  }
  for (const civilian of world.civilians) {
    if (civilian.saved || Math.abs(civilian.x - x) > 0.8 || Math.abs(civilian.y - 0.6 - y) > 1) continue
    civilian.saved = true
    emit(world, 'rescue', civilian.x, civilian.y - 0.6)
  }

  world.reached = Math.max(world.reached, x)
  for (const column of level.checkpoints) {
    if (column > world.checkpoint && x > column + 1 && hero.grounded) {
      world.checkpoint = column
      emit(world, 'checkpoint', column + 1.5, y)
    }
  }
  if (world.respawn > 0 || world.phase !== 'playing') return
  if (!world.boss && x > level.arena[0] + 4) startBoss(world)
  if (world.boss?.health === 0 && x > level.goal) {
    world.phase = 'won'
    world.ending = 2
    emit(world, 'win', x, y)
  } else if (hero.y > level.height + 1.5) loseLife(world)
}

const percent = (value) => Math.round(100 * Math.min(1, Math.max(0, value)))

export function scoreRooftops({ level, phase, reached, kills, enemies, civilians, collected, total, lives, maxLives }) {
  const start = level.start[0]
  const won = phase === 'won'
  const progress = won ? 1 : 0.92 * Math.min(1, (reached - start) / (level.goal - start))
  const saved = civilians.filter((civilian) => civilian.saved).length
  const rescued = saved / civilians.length
  const shards = Math.min(1, collected / (total * 0.8))
  return {
    score: percent(0.5 * progress + 0.28 * rescued + 0.14 * shards + (won ? 0.08 * Math.min(1, lives / maxLives) : 0)),
    summary: won
      ? `Has derrotado al Rompetorres y rescatado a ${saved} de ${civilians.length} civiles.`
      : `Has recorrido el ${percent(progress)} % del camino y rescatado a ${saved} de ${civilians.length} civiles.`,
    marks: {
      valentia: percent(0.6 * progress + 0.4 * Math.min(1, kills / (enemies.length * 0.7))),
      empatia: percent(rescued),
    },
  }
}
