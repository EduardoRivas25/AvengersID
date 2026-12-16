// Reglas de Arena de poderes, sin nada de dibujo. La arena es un círculo en el plano x-z con el
// centro en el origen. Las novedades para la vista van en `world.events`.
import { createRandom } from '../../utils/random.js'
import { pick } from '../difficulty.js'

export const ARENA = 13
export const HEALTH = 100

// `cooldown` en segundos y `damage` por impacto.
export const POWERS = {
  rayo: { cooldown: 0.32, damage: 10, range: 15 },
  disco: { cooldown: 2.6, damage: 26, range: 14, bounces: 4, hop: 8 },
  onda: { cooldown: 5.5, damage: 36, range: 5.2 },
  impulso: { cooldown: 1.6, damage: 18, seconds: 0.2, speed: 34 },
}

export const FOES = {
  bot: { health: 48, speed: 4.7, radius: 0.6, damage: 9, reach: 1.3, windup: 0.5 },
  lanza: { health: 40, speed: 2.8, radius: 0.6, damage: 9, reach: 10, windup: 0.8 },
  bruto: { health: 230, speed: 2.7, radius: 1, damage: 20, reach: 2.4, windup: 0.8 },
  jefe: { health: 1900, speed: 3.2, radius: 1.8, damage: 22, reach: 4, windup: 0.9 },
}

export const WAVES = [
  { bot: 7 },
  { bot: 9, lanza: 3 },
  { bot: 9, lanza: 5, bruto: 1 },
  { bot: 10, lanza: 5, bruto: 2 },
  { bot: 11, lanza: 6, bruto: 3 },
  { jefe: 1, bot: 10, lanza: 2 },
]
const CROWD = 8 // Enemigos a la vez, como mucho.
export const COMBO_SECONDS = 2.2

export function createArena(seed, difficulty = 'normal') {
  const random = createRandom(seed)
  return {
    random,
    x: 0, z: 3, vx: 0, vz: 0, facing: Math.PI,
    toughness: pick(difficulty, 0.8, 1.05, 1.25), danger: pick(difficulty, 0.6, 1.25, 1.7),
    wanted: { disco: 0, onda: 0, impulso: 0 },
    health: HEALTH, safe: 1, dash: 0, dashX: 0, dashZ: -1, attack: 0,
    cooldowns: { rayo: 0, disco: 0, onda: 0, impulso: 0 },
    foes: [], bolts: [], disc: null, orbs: [],
    wave: -1, queue: [], next: 1.6, nextId: 1,
    combo: 0, comboLeft: 0, best: 0, lastPower: null, used: { rayo: 0, disco: 0, onda: 0, impulso: 0 },
    kills: 0, total: WAVES.reduce((sum, wave) => sum + Object.values(wave).reduce((a, b) => a + b, 0), 0),
    time: 0, phase: 'playing', ending: 0, events: [],
  }
}

const emit = (world, type, x, z, extra) => world.events.push({ type, x, z, ...extra })
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

const nearest = (world, from, range, skip = new Set()) => {
  let found = null
  let best = range
  for (const foe of world.foes) {
    if (foe.health <= 0 || foe.arriving > 0 || skip.has(foe.id)) continue
    const gap = distance(foe, from) - FOES[foe.type].radius
    if (gap < best) {
      best = gap
      found = foe
    }
  }
  return found
}

// Alternar poderes suma tres al combo; repetir el mismo, uno.
function strike(world, foe, power, push = 0) {
  if (foe.health <= 0) return
  const boost = 1 + Math.min(0.5, world.combo * 0.005)
  foe.health -= POWERS[power].damage * boost
  foe.hurt = 0.12
  world.used[power] += 1
  world.combo += world.lastPower && world.lastPower !== power ? 3 : 1
  world.lastPower = power
  world.comboLeft = COMBO_SECONDS
  world.best = Math.max(world.best, world.combo)
  if (push > 0 && foe.type !== 'jefe') {
    const gap = distance(foe, world) || 1
    foe.pushX = ((foe.x - world.x) / gap) * push
    foe.pushZ = ((foe.z - world.z) / gap) * push
    foe.windup = 0
  }
  emit(world, 'hit', foe.x, foe.z, { power, foe: foe.type })
  if (foe.health > 0) return
  world.kills += 1
  emit(world, 'kill', foe.x, foe.z, { foe: foe.type })
  if (foe.type === 'bruto' || world.random() < 0.15) world.orbs.push({ x: foe.x, z: foe.z, life: 9 })
}

// Un poder pulsado un poco antes de estar listo sale en cuanto se recarga.
const BUFFER = 0.25

function castPowers(world, control, dt) {
  const { cooldowns, wanted } = world
  for (const id of Object.keys(wanted)) wanted[id] = control[id] ? BUFFER : Math.max(0, wanted[id] - dt)
  const ready = (id) => cooldowns[id] === 0 && world.dash === 0

  const target = ready('rayo') && (control.rayo || control.auto) ? nearest(world, world, POWERS.rayo.range) : null
  if (ready('rayo') && (control.rayo || target)) {
    cooldowns.rayo = POWERS.rayo.cooldown
    world.attack = 1
    if (target) {
      world.facing = Math.atan2(target.x - world.x, target.z - world.z)
      // El rayo salta a un segundo enemigo cercano.
      const second = nearest(world, target, 3.4, new Set([target.id]))
      const path = [target, second].filter(Boolean)
      emit(world, 'bolt', world.x, world.z, { path: path.map(({ x, z }) => ({ x, z })) })
      strike(world, target, 'rayo')
      if (second) strike(world, second, 'rayo')
    } else {
      const far = { x: world.x + Math.sin(world.facing) * 8, z: world.z + Math.cos(world.facing) * 8 }
      emit(world, 'bolt', world.x, world.z, { path: [far] })
    }
  }
  if (wanted.disco > 0 && ready('disco') && !world.disc) {
    wanted.disco = 0
    cooldowns.disco = POWERS.disco.cooldown
    world.attack = 1
    const target = nearest(world, world, POWERS.disco.range)
    if (target) world.facing = Math.atan2(target.x - world.x, target.z - world.z)
    world.disc = {
      x: world.x, z: world.z, target, seen: new Set(), left: POWERS.disco.bounces, life: 4,
      vx: Math.sin(world.facing), vz: Math.cos(world.facing), out: 0.35,
    }
    emit(world, 'disc', world.x, world.z)
  }
  if (wanted.onda > 0 && ready('onda')) {
    wanted.onda = 0
    cooldowns.onda = POWERS.onda.cooldown
    world.attack = 1
    emit(world, 'slam', world.x, world.z, { radius: POWERS.onda.range })
    for (const foe of world.foes) {
      if (foe.arriving <= 0 && distance(foe, world) < POWERS.onda.range + FOES[foe.type].radius) strike(world, foe, 'onda', 17)
    }
    world.bolts = world.bolts.filter((bolt) => distance(bolt, world) > POWERS.onda.range)
  }
  if (wanted.impulso > 0 && ready('impulso')) {
    wanted.impulso = 0
    cooldowns.impulso = POWERS.impulso.cooldown
    world.dash = POWERS.impulso.seconds
    world.dashHits = new Set()
    const length = Math.hypot(control.x, control.y)
    world.dashX = length > 0.2 ? control.x / length : Math.sin(world.facing)
    world.dashZ = length > 0.2 ? control.y / length : Math.cos(world.facing)
    emit(world, 'dash', world.x, world.z)
  }
}

function moveHero(world, { x, y }, dt) {
  if (world.dash > 0) {
    world.dash = Math.max(0, world.dash - dt)
    world.vx = world.dashX * POWERS.impulso.speed
    world.vz = world.dashZ * POWERS.impulso.speed
    world.safe = Math.max(world.safe, 0.12)
    for (const foe of world.foes) {
      if (foe.arriving > 0 || world.dashHits.has(foe.id) || distance(foe, world) > FOES[foe.type].radius + 0.9) continue
      world.dashHits.add(foe.id)
      strike(world, foe, 'impulso', 10)
    }
  } else {
    const follow = Math.min(1, dt * 13)
    world.vx += (x * 8.2 - world.vx) * follow
    world.vz += (y * 8.2 - world.vz) * follow
    if (Math.hypot(x, y) > 0.2 && world.attack < 0.3) world.facing = Math.atan2(x, y)
  }
  world.x += world.vx * dt
  world.z += world.vz * dt
  const reach = Math.hypot(world.x, world.z)
  if (reach > ARENA - 0.6) {
    world.x *= (ARENA - 0.6) / reach
    world.z *= (ARENA - 0.6) / reach
  }
}

function stepDisc(world, dt) {
  const { disc } = world
  if (!disc) return
  disc.life -= dt
  disc.out = Math.max(0, disc.out - dt)
  const speed = 26 * dt
  if (disc.target && disc.target.health <= 0) disc.target = nearest(world, disc, POWERS.disco.hop, disc.seen)
  if (disc.target) {
    const gap = distance(disc, disc.target)
    if (gap < speed + 0.8) {
      disc.x = disc.target.x
      disc.z = disc.target.z
      disc.seen.add(disc.target.id)
      strike(world, disc.target, 'disco', 6)
      disc.left -= 1
      disc.out = 0
      disc.target = disc.left > 0 ? nearest(world, disc, POWERS.disco.hop, disc.seen) : null
    } else {
      disc.x += ((disc.target.x - disc.x) / gap) * speed
      disc.z += ((disc.target.z - disc.z) / gap) * speed
    }
  } else if (disc.out > 0) {
    disc.x += disc.vx * speed
    disc.z += disc.vz * speed
  } else {
    const gap = distance(disc, world)
    if (gap < speed + 0.7 || disc.life <= 0) {
      world.disc = null
      emit(world, 'catch', world.x, world.z)
      return
    }
    disc.x += ((world.x - disc.x) / gap) * speed
    disc.z += ((world.z - disc.z) / gap) * speed
  }
}

function hurt(world, damage) {
  if (world.safe > 0 || world.phase !== 'playing') return
  world.health = Math.max(0, world.health - damage * world.danger)
  world.safe = 0.7
  world.combo = Math.floor(world.combo / 2)
  emit(world, 'hurt', world.x, world.z)
  if (world.health > 0) return
  world.phase = 'lost'
  world.ending = 2
  emit(world, 'down', world.x, world.z)
}

function attackWith(world, foe) {
  const { damage, reach, radius } = FOES[foe.type]
  const shoot = (angle, speed) => {
    world.bolts.push({ x: foe.x + Math.sin(angle) * radius, z: foe.z + Math.cos(angle) * radius, vx: Math.sin(angle) * speed, vz: Math.cos(angle) * speed, damage, life: 4 })
  }
  const aim = Math.atan2(world.x - foe.x, world.z - foe.z)
  if (foe.type === 'lanza') {
    shoot(aim, 10.5)
    emit(world, 'foeShot', foe.x, foe.z)
  } else if (foe.type === 'jefe' && foe.turn % 2 === 1) {
    for (let i = 0; i < 12; i += 1) shoot(aim + (i / 12) * Math.PI * 2, 7)
    emit(world, 'foeShot', foe.x, foe.z)
  } else {
    if (distance(foe, world) < reach + 0.5) hurt(world, damage)
    emit(world, 'foeHit', foe.x, foe.z, { foe: foe.type, radius: reach })
  }
  foe.turn += 1
}

function stepFoe(world, foe, dt) {
  const { speed, reach, windup, radius } = FOES[foe.type]
  foe.hurt = Math.max(0, foe.hurt - dt)
  if (foe.arriving > 0) {
    foe.arriving = Math.max(0, foe.arriving - dt)
    return
  }
  foe.rest = Math.max(0, foe.rest - dt)
  foe.x += foe.pushX * dt
  foe.z += foe.pushZ * dt
  foe.pushX *= 1 - Math.min(1, dt * 6)
  foe.pushZ *= 1 - Math.min(1, dt * 6)
  const gap = distance(foe, world) || 1
  const [dx, dz] = [(world.x - foe.x) / gap, (world.z - foe.z) / gap]
  foe.facing = Math.atan2(dx, dz)
  foe.moving = false

  // El jefe alterna golpe de cerca y anillo de disparos, que lanza desde cualquier sitio.
  const wants = foe.type === 'jefe' && foe.turn % 2 === 1 ? 30 : reach
  if (foe.windup > 0) {
    foe.windup -= dt
    if (foe.windup <= 0) {
      attackWith(world, foe)
      foe.rest = { bot: 0.9, lanza: 1.7, bruto: 1.3, jefe: 1.1 }[foe.type]
    }
  } else if (gap < wants && foe.rest === 0) {
    foe.windup = windup
    emit(world, 'windup', foe.x, foe.z, { foe: foe.type })
  } else if (gap > (foe.type === 'lanza' ? 7 : reach * 0.75)) {
    foe.x += dx * speed * dt
    foe.z += dz * speed * dt
    foe.moving = true
  }
  // Se apartan unos de otros para no amontonarse.
  for (const other of world.foes) {
    if (other === foe || other.arriving > 0) continue
    const space = distance(foe, other) || 0.01
    const wanted = radius + FOES[other.type].radius
    if (space >= wanted) continue
    const shove = ((wanted - space) / space) * Math.min(1, dt * 8)
    foe.x += (foe.x - other.x) * shove
    foe.z += (foe.z - other.z) * shove
  }
  const edge = Math.hypot(foe.x, foe.z)
  if (edge > ARENA - radius) {
    foe.x *= (ARENA - radius) / edge
    foe.z *= (ARENA - radius) / edge
  }
}

function stepWaves(world, dt) {
  world.next -= dt
  if (world.next > 0) return
  if (world.queue.length > 0) {
    if (world.foes.length >= CROWD) return
    const type = world.queue.shift()
    const angle = world.random() * Math.PI * 2
    const reach = type === 'jefe' ? 5 : ARENA * (0.6 + world.random() * 0.3)
    const health = FOES[type].health * world.toughness
    world.foes.push({
      id: world.nextId, type, health, max: health, x: Math.sin(angle) * reach, z: Math.cos(angle) * reach,
      arriving: type === 'jefe' ? 1.6 : 0.9, facing: 0, windup: 0, rest: world.random(), turn: 0, hurt: 0, pushX: 0, pushZ: 0, moving: false,
    })
    world.nextId += 1
    emit(world, type === 'jefe' ? 'boss' : 'arrive', Math.sin(angle) * reach, Math.cos(angle) * reach)
    world.next = 0.45
  } else if (world.foes.length === 0) {
    if (world.wave + 1 === WAVES.length) {
      world.phase = 'won'
      world.ending = 2.6
      world.bolts = []
      emit(world, 'win', world.x, world.z)
      return
    }
    world.wave += 1
    world.queue = Object.entries(WAVES[world.wave])
      .flatMap(([type, count]) => Array(count).fill(type))
      .map((type) => ({ type, order: type === 'jefe' ? -1 : world.random() }))
      .sort((a, b) => a.order - b.order)
      .map(({ type }) => type)
    world.next = 1.3
    if (world.wave > 0) world.health = Math.min(HEALTH, world.health + 12)
    emit(world, 'wave', world.x, world.z, { number: world.wave + 1 })
  }
}

// `control` es { x, y, rayo, disco, onda, impulso, auto }. `rayo` se puede mantener pulsado y con
// `auto` sale solo si hay un enemigo a tiro.
export function stepArena(world, control, dt) {
  world.ending = Math.max(0, world.ending - dt)
  if (world.phase === 'lost') return
  world.time += dt
  for (const id of Object.keys(world.cooldowns)) world.cooldowns[id] = Math.max(0, world.cooldowns[id] - dt)
  world.safe = Math.max(0, world.safe - dt)
  world.attack = Math.max(0, world.attack - dt * 4)
  moveHero(world, control, dt)
  if (world.phase === 'won') return

  castPowers(world, control, dt)
  stepDisc(world, dt)
  for (const foe of world.foes) if (foe.health > 0) stepFoe(world, foe, dt)
  world.foes = world.foes.filter(({ health }) => health > 0)

  for (const bolt of world.bolts) {
    bolt.life -= dt
    bolt.x += bolt.vx * dt
    bolt.z += bolt.vz * dt
    if (distance(bolt, world) < 0.75 && world.dash === 0) {
      bolt.life = 0
      hurt(world, bolt.damage)
    } else if (Math.hypot(bolt.x, bolt.z) > ARENA + 1) bolt.life = 0
  }
  world.bolts = world.bolts.filter(({ life }) => life > 0)

  for (const orb of world.orbs) {
    orb.life -= dt
    if (distance(orb, world) > 1.3) continue
    orb.life = 0
    world.health = Math.min(HEALTH, world.health + 16)
    emit(world, 'heal', orb.x, orb.z)
  }
  world.orbs = world.orbs.filter(({ life }) => life > 0)

  world.comboLeft = Math.max(0, world.comboLeft - dt)
  if (world.comboLeft === 0) {
    world.combo = 0
    world.lastPower = null
  }
  if (world.phase === 'playing') stepWaves(world, dt)
}

const percent = (value) => Math.round(100 * Math.min(1, Math.max(0, value)))

// De 0 a 1: cuánto se ha contado con todos los poderes y no solo con uno.
export function variety(used) {
  const counts = Object.values(used)
  const total = counts.reduce((sum, count) => sum + count, 0)
  if (total === 0) return 0
  const entropy = counts.reduce((sum, count) => sum - (count ? (count / total) * Math.log(count / total) : 0), 0)
  return Math.min(1, entropy / Math.log(counts.length) / 0.85)
}

export function scoreArena({ kills, total, best, used, health, phase, wave }) {
  const progress = kills / total
  const combo = Math.min(1, best / 170)
  const mix = variety(used)
  const care = phase === 'won' ? health / HEALTH : 0
  return {
    score: percent(0.6 * progress + 0.14 * combo * mix + 0.16 * mix * progress + 0.1 * care),
    summary:
      phase === 'won'
        ? `Has vencido a Nadir con un combo máximo de ${best}.`
        : `Has caído en la oleada ${wave + 1} de ${WAVES.length}, con ${kills} robots destruidos.`,
    marks: {
      creatividad: percent(mix * (0.6 * Math.min(1, progress * 2) + 0.4 * combo)),
      valentia: percent(0.8 * progress + 0.2 * combo),
      estrategia: percent(0.65 * progress + 0.35 * care),
    },
  }
}
