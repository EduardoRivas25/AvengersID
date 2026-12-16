// Reglas de Vuelo de combate, sin nada de dibujo. El héroe avanza solo: `world.distance` es lo
// recorrido y cada cosa del trayecto lleva en `z` la distancia a la que está.
import { createRandom } from '../../utils/random.js'
import { pick } from '../difficulty.js'

export const BOUNDS = { x: 9, low: 1.2, high: 11 }
export const HEALTH = 5
export const TRACK = 4300
export const RING = 2.3 // Radio de los aros.
export const CORES = 3
export const CORE_HEALTH = 14
export const BOSS_GAP = 48 // Distancia a la que se mantiene la nave nodriza.
const BOSS_TIME = 42
const TURBO_SECONDS = 2.6

const wallAround = (z, x, y, half) => [
  { z, x0: -14, x1: x - half, y0: 0, y1: 16 },
  { z, x0: x + half, x1: 14, y0: 0, y1: 16 },
  { z, x0: x - half, x1: x + half, y0: 0, y1: y - half },
  { z, x0: x - half, x1: x + half, y0: y + half, y1: 16 },
]

// Trayecto por tramos de 110 unidades: cada uno mezcla aros, obstáculos y drones.
function buildTrack(random) {
  const rings = []
  const walls = []
  const drones = []
  const range = (low, high) => low + random() * (high - low)
  let x = 0
  let y = 6
  for (let z = 170, part = 0; z < TRACK - 160; z += 110, part += 1) {
    const hard = z / TRACK
    const kind = part < 2 ? 'aros' : ['muro', 'aros', 'columnas', 'vigas'][Math.floor(random() * 4)]
    const nextX = range(-6.5, 6.5)
    const nextY = range(3, 9)
    if (kind === 'aros') {
      for (let i = 0; i < 4; i += 1) {
        const t = (i + 1) / 4
        rings.push({ z: z + i * 20, x: x + (nextX - x) * t, y: y + (nextY - y) * t + Math.sin(t * Math.PI) * 1.2 })
      }
    } else if (kind === 'muro') {
      walls.push(...wallAround(z + 45, nextX, nextY, 3.6 - hard * 0.7))
      rings.push({ z: z + 45, x: nextX, y: nextY })
    } else if (kind === 'columnas') {
      for (let i = 0; i < 3; i += 1) {
        const center = i % 2 === 0 ? nextX : -nextX
        walls.push({ z: z + i * 32, x0: center - 1.7, x1: center + 1.7, y0: 0, y1: 16 })
      }
      rings.push({ z: z + 48, x: nextX > 0 ? -6 : 6, y: nextY })
    } else {
      for (let i = 0; i < 2; i += 1) {
        const center = i === 0 ? nextY : 12 - nextY
        walls.push({ z: z + i * 42, x0: -14, x1: 14, y0: center - 1.1, y1: center + 1.1 })
      }
      rings.push({ z: z + 42, x: nextX, y: 12 - nextY > 6 ? 3 : 9.2 })
    }
    if (part > 1) {
      const count = 1 + Math.round(random() + hard)
      for (let i = 0; i < count; i += 1) {
        drones.push({ id: drones.length, z: z + 62 + i * 14, homeX: range(-7, 7), homeY: range(3, 10), x: 0, y: 6, phase: random() * 6, clock: range(0.2, 1.2), alive: true })
      }
    }
    x = nextX
    y = nextY
  }
  return { rings, walls, drones }
}

export function createFlight(seed, difficulty = 'normal') {
  const random = createRandom(seed)
  const health = pick(difficulty, 7, HEALTH, 3)
  return {
    random, ...buildTrack(random),
    x: 0, y: 6, vx: 0, vy: 0,
    distance: 0, speed: 30, health, maxHealth: health, coreHealth: pick(difficulty, 10, CORE_HEALTH, 18), pace: pick(difficulty, 0.9, 1, 1.12), safe: 0,
    turbo: 0.4, boosting: false, cooldown: 0, side: 1,
    shots: [], bolts: [], boss: null,
    passed: 0, streak: 0, kills: 0, coresDown: 0,
    time: 0, phase: 'playing', ending: 0, events: [],
  }
}

const emit = (world, type, x, y, z, extra) => world.events.push({ type, x, y, z, ...extra })

function hurt(world) {
  if (world.safe > 0 || world.boosting || world.phase !== 'playing') return false
  world.health -= 1
  world.safe = 1.4
  world.streak = 0
  emit(world, 'hurt', world.x, world.y, world.distance)
  if (world.health === 0) {
    world.phase = 'lost'
    world.ending = 1.8
    emit(world, 'crash', world.x, world.y, world.distance)
  }
  return true
}

function steer(world, { x, y }, dt) {
  const follow = Math.min(1, dt * 9)
  world.vx += (x * 17 - world.vx) * follow
  world.vy += (-y * 14 - world.vy) * follow
  world.x = Math.max(-BOUNDS.x, Math.min(BOUNDS.x, world.x + world.vx * dt))
  world.y = Math.max(BOUNDS.low, Math.min(BOUNDS.high, world.y + world.vy * dt))
}

// Objetivos por delante: drones del trayecto y núcleos de la nave.
function targets(world) {
  const list = world.drones.filter(({ alive, z }) => alive && z > world.distance + 3 && z < world.distance + 115)
  if (world.boss) list.push(...world.boss.cores.filter(({ health }) => health > 0))
  return list
}

// Objetivo más alineado con el héroe, hacia el que se corrige la puntería.
function aimed(world) {
  let aim = null
  let best = 5.5
  for (const target of targets(world)) {
    const miss = Math.hypot(target.x - world.x, target.y - world.y)
    if (miss < best) {
      best = miss
      aim = target
    }
  }
  return aim
}

function fire(world, aim) {
  world.cooldown = 0.15
  world.side *= -1
  const x = world.x + world.side * 0.5
  world.shots.push({ x, y: world.y, z: world.distance + 1, aim, life: 1 })
  emit(world, 'shot', x, world.y, world.distance + 1)
}

function stepShots(world, dt) {
  const { boss } = world
  for (const shot of world.shots) {
    shot.life -= dt
    const before = shot.z
    shot.z += (world.speed + 150) * dt
    if (shot.aim && (shot.aim.alive || shot.aim.health > 0)) {
      const follow = Math.min(1, dt * 11)
      shot.x += (shot.aim.x - shot.x) * follow
      shot.y += (shot.aim.y - shot.y) * follow
    }
    const hit = targets(world).find((target) => target.z >= before - 1 && target.z <= shot.z + 1 && Math.hypot(target.x - shot.x, target.y - shot.y) < 1.7)
    if (!hit) continue
    shot.life = 0
    if (hit.alive) {
      hit.alive = false
      world.kills += 1
      world.turbo = Math.min(1, world.turbo + 0.06)
      emit(world, 'kill', hit.x, hit.y, hit.z)
    } else {
      hit.health -= 1
      hit.hurt = 0.1
      emit(world, 'coreHit', hit.x, hit.y, hit.z)
      if (hit.health === 0) {
        world.coresDown += 1
        emit(world, 'coreDown', hit.x, hit.y, hit.z)
        if (world.coresDown === CORES) {
          boss.down = true
          finish(world)
          emit(world, 'bossDown', boss.x, boss.y, boss.z)
        }
      }
    }
  }
  world.shots = world.shots.filter(({ life }) => life > 0)

  for (const bolt of world.bolts) {
    bolt.x += bolt.vx * dt
    bolt.y += bolt.vy * dt
    bolt.z += bolt.vz * dt
    if (Math.abs(bolt.z - world.distance) < 0.9 && Math.hypot(bolt.x - world.x, bolt.y - world.y) < 0.95) {
      bolt.done = true
      hurt(world)
    }
  }
  world.bolts = world.bolts.filter(({ done, z }) => !done && z > world.distance - 8)
}

// Dispara hacia donde estará el héroe, para que quedarse quieto no sea un refugio.
function shootAtHero(world, x, y, z, speed, spread = 0) {
  const seconds = (z - world.distance) / (world.speed + speed)
  world.bolts.push({ x, y, z, vx: (world.x + spread - x) / seconds, vy: (world.y - y) / seconds, vz: -speed })
  emit(world, 'bolt', x, y, z)
}

function stepDrones(world, dt) {
  for (const drone of world.drones) {
    if (!drone.alive) continue
    const ahead = drone.z - world.distance
    if (ahead < -6 || ahead > 130) continue
    drone.x = drone.homeX + Math.sin(world.time * 1.3 + drone.phase) * 1.8
    drone.y = drone.homeY + Math.cos(world.time * 1.7 + drone.phase) * 0.9
    drone.clock -= dt
    if (drone.clock <= 0 && ahead > 34 && ahead < 100) {
      drone.clock = 2.2
      shootAtHero(world, drone.x, drone.y, drone.z, 14)
    }
    if (Math.abs(ahead) < 1 && Math.hypot(drone.x - world.x, drone.y - world.y) < 1.5) {
      const crashed = world.boosting || hurt(world)
      if (!crashed) continue
      drone.alive = false
      if (world.boosting) world.kills += 1
      emit(world, 'kill', drone.x, drone.y, drone.z)
    }
  }
}

function stepBoss(world, dt) {
  if (!world.boss) {
    if (world.distance < TRACK) return
    world.boss = {
      x: 0, y: 9, z: world.distance + 190, gap: 190, time: 0, clock: 2.2, volley: 0, down: false,
      cores: [-6, 0, 6].map((offset) => ({ offset, x: offset, y: 8, z: 0, health: world.coreHealth, hurt: 0 })),
    }
    emit(world, 'boss', 0, 9, world.boss.z)
  }
  const { boss } = world
  boss.time += dt
  boss.gap += (BOSS_GAP - boss.gap) * Math.min(1, dt * 1.4)
  boss.x = Math.sin(boss.time * 0.6) * 3.2
  boss.y = 8 + Math.sin(boss.time * 0.9) * 1.4
  boss.z = world.distance + boss.gap
  for (const core of boss.cores) {
    core.x = boss.x + core.offset
    core.y = boss.y - 0.6
    core.z = boss.z - 5.5
    core.hurt = Math.max(0, core.hurt - dt)
  }
  boss.clock -= dt
  if (boss.clock <= 0) {
    boss.volley += 1
    boss.clock = boss.volley % 3 === 0 ? 1.5 : 0.85
    const alive = boss.cores.filter(({ health }) => health > 0)
    if (boss.volley % 3 === 0) {
      // Abanico: hay hueco entre los disparos.
      for (const spread of [-7, -3.5, 0, 3.5, 7]) shootAtHero(world, boss.x, boss.y, boss.z - 5, 4, spread)
    } else {
      const core = alive[boss.volley % alive.length]
      shootAtHero(world, core.x, core.y, core.z, 8)
    }
  }
  if (boss.time > BOSS_TIME) {
    finish(world)
    emit(world, 'escape', boss.x, boss.y, boss.z)
  }
}

function finish(world) {
  world.phase = 'won'
  world.ending = 2.6
  world.bolts = []
}

// `control` es { x, y, fire, turbo, auto }: fire se mantiene pulsado, turbo es la pulsación y auto
// dispara solo cuando hay un objetivo en línea.
export function stepFlight(world, control, dt) {
  world.ending = Math.max(0, world.ending - dt)
  if (world.phase === 'lost') {
    world.speed *= 1 - dt * 1.5
    world.distance += world.speed * dt
    return
  }
  world.time += dt
  const cruise = (32 + 18 * Math.min(1, world.distance / TRACK)) * world.pace
  world.speed += ((world.boosting ? cruise * 1.65 : cruise) - world.speed) * Math.min(1, dt * 3)
  const before = world.distance
  world.distance += world.speed * dt
  steer(world, control, dt)
  if (world.phase === 'won') return

  world.safe = Math.max(0, world.safe - dt)
  world.cooldown = Math.max(0, world.cooldown - dt)
  if (control.turbo && !world.boosting) {
    if (world.turbo >= 0.3) {
      world.boosting = true
      emit(world, 'turbo', world.x, world.y, world.distance)
    } else emit(world, 'deny', world.x, world.y, world.distance)
  }
  if (world.boosting) {
    world.turbo = Math.max(0, world.turbo - dt / TURBO_SECONDS)
    if (world.turbo === 0) {
      world.boosting = false
      world.safe = 0.5 // Un respiro para salir del turbo sin chocar.
    }
  }
  if ((control.fire || control.auto) && world.cooldown === 0) {
    const aim = aimed(world)
    if (control.fire || aim) fire(world, aim)
  }

  for (const ring of world.rings) {
    if (ring.z <= before || ring.z > world.distance) continue
    ring.done = Math.hypot(ring.x - world.x, ring.y - world.y) < RING ? 'in' : 'out'
    if (ring.done === 'in') {
      world.passed += 1
      world.streak += 1
      world.turbo = Math.min(1, world.turbo + 0.07 + Math.min(5, world.streak) * 0.012)
      emit(world, 'ring', ring.x, ring.y, ring.z, { streak: world.streak })
    } else world.streak = 0
  }
  for (const wall of world.walls) {
    if (wall.z <= before - 1 || wall.z > world.distance + 1) continue
    if (world.x > wall.x0 - 0.4 && world.x < wall.x1 + 0.4 && world.y > wall.y0 - 0.35 && world.y < wall.y1 + 0.35) {
      if (world.boosting && !wall.broken) {
        wall.broken = true
        emit(world, 'smash', world.x, world.y, wall.z)
      } else hurt(world)
    }
  }
  stepDrones(world, dt)
  stepShots(world, dt)
  if (world.phase === 'playing') stepBoss(world, dt)
}

const percent = (value) => Math.round(100 * Math.min(1, Math.max(0, value)))

export function scoreFlight({ distance, passed, rings, kills, drones, coresDown, health, maxHealth, phase }) {
  const track = Math.min(1, distance / TRACK)
  const hoops = Math.min(1, passed / (rings.length * 0.85))
  const hunted = Math.min(1, kills / (drones.length * 0.8))
  const boss = coresDown / CORES
  const care = phase === 'won' ? health / maxHealth : 0
  return {
    score: percent(0.32 * track + 0.24 * hoops + 0.2 * hunted + 0.16 * boss + 0.08 * care),
    summary:
      coresDown === CORES
        ? `Has derribado la nave nodriza y ${kills} drones.`
        : `Has recorrido el ${percent(track)} % de la ciudad, con ${passed} aros y ${kills} drones.`,
    marks: {
      valentia: percent(0.4 * track + 0.35 * hunted + 0.25 * boss),
      adaptabilidad: percent(0.4 * track + 0.45 * hoops + 0.15 * care),
    },
  }
}
