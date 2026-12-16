// Reglas de Último bastión, sin nada de dibujo. El tablero tiene 4 carriles y 8 columnas: los
// robots entran por la columna 8 y avanzan hacia el núcleo, en la 0.
import { createRandom } from '../../utils/random.js'
import { pick } from '../difficulty.js'

export const LANES = 4
export const COLUMNS = 8
export const CORE = 5

// Aliados, en el orden de sus cartas. `every` son segundos entre acciones.
export const ALLIES = [
  { id: 'generador', name: 'Generador', cost: 50, health: 80, every: 5.5, cooldown: 4, color: '#8dffa8', hint: 'Da 25 de energía cada pocos segundos' },
  { id: 'arquera', name: 'Brisa', cost: 100, health: 110, every: 1.15, damage: 24, cooldown: 4, color: '#6fe9ff', hint: 'Dispara a lo largo de su carril' },
  { id: 'coloso', name: 'Cantil', cost: 75, health: 620, every: 1, damage: 18, cooldown: 9, color: '#ffc861', hint: 'Aguanta muchos golpes y frena el avance' },
  { id: 'tejedora', name: 'Urdimbre', cost: 125, health: 100, every: 1.7, damage: 14, cooldown: 7, color: '#b48cff', hint: 'Sus hechizos dañan y ralentizan' },
  { id: 'sanadora', name: 'Savia', cost: 100, health: 120, every: 0.8, heal: 14, cooldown: 9, color: '#eaf1ec', hint: 'Cura a los aliados de alrededor' },
]
const ALLY = Object.fromEntries(ALLIES.map((ally) => [ally.id, ally]))

export const ROBOTS = {
  walker: { health: 120, speed: 0.36, damage: 26, reward: 12 },
  flyer: { health: 75, speed: 0.72, damage: 16, reward: 12 },
  spiker: { health: 420, speed: 0.24, damage: 52, reward: 25 },
  boss: { health: 2600, speed: 0.15, damage: 150, reward: 60 },
}

// Cada oleada: qué robots trae y cada cuántos segundos entra uno.
export const WAVES = [
  { robots: { walker: 4 }, gap: 4.2 },
  { robots: { walker: 5, flyer: 2 }, gap: 3.1 },
  { robots: { walker: 6, flyer: 3, spiker: 1 }, gap: 2.6 },
  { robots: { walker: 6, flyer: 5, spiker: 3 }, gap: 2.2 },
  { robots: { walker: 8, flyer: 6, spiker: 4 }, gap: 1.8 },
  { robots: { walker: 8, flyer: 6, spiker: 5, boss: 1 }, gap: 1.7 },
]
const FIRST_WAVE = 11 // Segundos para colocar los primeros aliados.
const REST = 6

export const STORM = { cooldown: 16, damage: 150, radius: 1.35 }
export const DOME = { cooldown: 26, lasts: 6 }

const shuffled = (robots, random) =>
  Object.entries(robots)
    .flatMap(([type, count]) => Array(count).fill(type))
    .map((type) => ({ type, order: type === 'boss' ? 2 : random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ type }) => type)

export function createBastion(seed, difficulty = 'normal') {
  const core = pick(difficulty, 8, CORE, 3)
  const random = createRandom(seed)
  return {
    random,
    waves: WAVES.map(({ robots, gap }) => ({ queue: shuffled(robots, random), gap })),
    wave: -1, next: FIRST_WAVE, queue: [], lastLane: -1,
    allies: [], robots: [], bolts: [],
    energy: pick(difficulty, 200, 150, 125), income: 0, core, maxCore: core, toughness: pick(difficulty, 0.8, 1, 1.4),
    cooldowns: Object.fromEntries(ALLIES.map(({ id }) => [id, 0])),
    storm: 0, dome: 0, domeLeft: 0,
    total: WAVES.reduce((sum, { robots }) => sum + Object.values(robots).reduce((a, b) => a + b, 0), 0),
    kills: 0, placed: 0, lost: 0, kinds: new Set(),
    time: 0, phase: 'playing', ending: 0, nextId: 1, events: [],
  }
}

const emit = (world, type, x, lane, extra) => world.events.push({ type, x, lane, ...extra })

export const allyAt = (world, column, lane) => world.allies.find((ally) => ally.column === column && ally.lane === lane)

export function canPlace(world, id, column, lane) {
  return (
    column >= 0 && column < COLUMNS - 1 && lane >= 0 && lane < LANES &&
    world.energy >= ALLY[id].cost && world.cooldowns[id] === 0 && !allyAt(world, column, lane)
  )
}

export function placeAlly(world, id, column, lane) {
  if (world.phase !== 'playing' || !canPlace(world, id, column, lane)) return false
  const { cost, cooldown, health } = ALLY[id]
  world.energy -= cost
  world.cooldowns[id] = cooldown
  world.placed += 1
  world.kinds.add(id)
  world.allies.push({ id: world.nextId, kind: id, column, lane, x: column + 0.5, health, max: health, clock: 0.4, attack: 0, hurt: 0 })
  world.nextId += 1
  emit(world, 'place', column + 0.5, lane, { kind: id })
  return true
}

function damageRobot(world, robot, amount) {
  if (robot.health <= 0) return
  robot.health -= amount
  robot.hurt = 0.12
  if (robot.health > 0) return
  world.kills += 1
  world.energy += ROBOTS[robot.type].reward
  emit(world, 'kill', robot.x, robot.lane, { kind: robot.type, reward: ROBOTS[robot.type].reward })
}

// `x` va en columnas y `y` en carriles; el centro del primer carril es 0,5.
export function castStorm(world, x, y) {
  if (world.storm > 0 || world.phase !== 'playing') return false
  world.storm = STORM.cooldown
  emit(world, 'storm', x, y - 0.5)
  for (const robot of world.robots) {
    if (Math.hypot(robot.x - x, robot.lane + 0.5 - y) <= STORM.radius) damageRobot(world, robot, STORM.damage)
  }
  return true
}

export function castDome(world) {
  if (world.dome > 0 || world.phase !== 'playing') return false
  world.dome = DOME.cooldown
  world.domeLeft = DOME.lasts
  emit(world, 'dome', 2, 1.5)
  return true
}

function spawn(world) {
  const type = world.queue.shift()
  // Nunca dos seguidos por el mismo carril.
  let lane = Math.floor(world.random() * (LANES - 1))
  if (lane >= world.lastLane && world.lastLane >= 0) lane += 1
  world.lastLane = lane
  const health = ROBOTS[type].health * world.toughness
  world.robots.push({ id: world.nextId, type, lane, x: COLUMNS + 0.4, health, max: health, slow: 0, hurt: 0, clock: 0 })
  world.nextId += 1
  if (type === 'boss') emit(world, 'boss', COLUMNS, lane)
}

function stepWaves(world, dt) {
  world.next -= dt
  if (world.next > 0) return
  if (world.queue.length > 0) {
    spawn(world)
    world.next = world.waves[world.wave].gap
  } else if (world.wave + 1 < world.waves.length) {
    // La oleada siguiente espera a que quede poca resistencia.
    if (world.wave >= 0 && world.robots.length > 2) return
    world.wave += 1
    world.queue = world.waves[world.wave].queue
    world.next = world.wave === 0 ? 0 : REST
    emit(world, 'wave', COLUMNS, 1.5, { number: world.wave + 1 })
  } else if (world.robots.length === 0) {
    world.phase = 'won'
    world.ending = 2.2
    emit(world, 'win', 3, 1.5)
  }
}

function stepAlly(world, ally, dt) {
  const { every, damage, heal } = ALLY[ally.kind]
  ally.clock += dt
  ally.attack = Math.max(0, ally.attack - dt * 4)
  ally.hurt = Math.max(0, ally.hurt - dt)
  if (ally.clock < every) return

  if (ally.kind === 'generador') {
    world.energy += 25
    emit(world, 'energy', ally.x, ally.lane)
  } else if (ally.kind === 'sanadora') {
    const near = world.allies.filter((other) => other.health < other.max && Math.abs(other.column - ally.column) <= 1 && Math.abs(other.lane - ally.lane) <= 1)
    if (near.length === 0) return
    for (const other of near) {
      other.health = Math.min(other.max, other.health + heal)
      emit(world, 'heal', other.x, other.lane)
    }
  } else if (ally.kind === 'coloso') {
    const target = world.robots.find(({ lane, x, health }) => health > 0 && lane === ally.lane && x > ally.x - 0.3 && x < ally.x + 1.1)
    if (!target) return
    damageRobot(world, target, damage)
    emit(world, 'punch', target.x, target.lane)
  } else {
    if (!world.robots.some(({ lane, x }) => lane === ally.lane && x > ally.x && x < COLUMNS + 0.2)) return
    world.bolts.push({ x: ally.x + 0.4, lane: ally.lane, damage, slow: ally.kind === 'tejedora' })
    emit(world, 'shot', ally.x + 0.4, ally.lane, { kind: ally.kind })
  }
  ally.clock = 0
  ally.attack = 1
}

function stepRobot(world, robot, dt) {
  const { speed, damage } = ROBOTS[robot.type]
  robot.slow = Math.max(0, robot.slow - dt)
  robot.hurt = Math.max(0, robot.hurt - dt)
  robot.clock += dt
  // Los voladores solo se paran ante un coloso.
  const block = world.allies.find(
    (ally) => ally.health > 0 && ally.lane === robot.lane && robot.x > ally.x - 0.2 && robot.x - ally.x < 0.75 && (robot.type !== 'flyer' || ally.kind === 'coloso'),
  )
  robot.biting = Boolean(block)
  if (!block) {
    robot.x -= speed * (robot.slow > 0 ? 0.5 : 1) * dt
    if (robot.x > 0) return
    robot.health = 0
    robot.leaked = true
    world.core = Math.max(0, world.core - (robot.type === 'boss' ? 3 : 1))
    emit(world, 'leak', 0, robot.lane)
    return
  }
  if (world.domeLeft > 0) return
  block.health -= damage * dt
  block.hurt = 0.1
  if (block.health <= 0) {
    world.lost += 1
    emit(world, 'fall', block.x, block.lane, { kind: block.kind })
  }
}

export function stepBastion(world, dt) {
  world.ending = Math.max(0, world.ending - dt)
  if (world.phase !== 'playing') return
  world.time += dt
  for (const { id } of ALLIES) world.cooldowns[id] = Math.max(0, world.cooldowns[id] - dt)
  world.storm = Math.max(0, world.storm - dt)
  world.dome = Math.max(0, world.dome - dt)
  world.domeLeft = Math.max(0, world.domeLeft - dt)
  world.income += dt
  if (world.income >= 1) {
    world.income -= 1
    world.energy += 5
  }

  stepWaves(world, dt)
  for (const ally of world.allies) stepAlly(world, ally, dt)
  for (const bolt of world.bolts) {
    bolt.x += 8 * dt
    const target = world.robots.find(({ lane, x, health }) => health > 0 && lane === bolt.lane && Math.abs(x - bolt.x) < 0.3)
    if (target) {
      bolt.done = true
      if (bolt.slow) target.slow = 2.4
      damageRobot(world, target, bolt.damage)
      emit(world, 'hit', bolt.x, bolt.lane, { slow: bolt.slow })
    }
  }
  for (const robot of world.robots) if (robot.health > 0) stepRobot(world, robot, dt)
  world.bolts = world.bolts.filter(({ done, x }) => !done && x < COLUMNS + 0.5)
  world.robots = world.robots.filter(({ health }) => health > 0)
  world.allies = world.allies.filter(({ health }) => health > 0)

  if (world.core === 0) {
    world.phase = 'lost'
    world.ending = 2
    emit(world, 'lose', 0, 1.5)
  }
}

const percent = (value) => Math.round(100 * Math.min(1, Math.max(0, value)))

export function scoreBastion({ phase, kills, total, core, maxCore, placed, lost, kinds, wave, waves }) {
  const won = phase === 'won'
  const progress = kills / total
  const survivors = placed === 0 ? 0 : 1 - lost / placed
  const variety = Math.min(1, kinds.size / 4)
  const safety = won ? core / maxCore : 0
  return {
    score: percent(0.6 * progress + 0.2 * safety + 0.2 * survivors * progress),
    summary: won
      ? `El bastión resiste. ${placed - lost} de tus ${placed} aliados siguen en pie.`
      : `El bastión ha caído en la oleada ${wave + 1} de ${waves.length}, con ${kills} robots destruidos.`,
    marks: {
      estrategia: percent(0.7 * progress + 0.3 * safety),
      liderazgo: percent(progress * (0.65 + 0.35 * variety)),
      lealtad: percent(survivors * (0.35 + 0.65 * progress)),
    },
  }
}
