// Reglas de Salto dimensional, sin nada de dibujo. Las novedades para la vista van en `world.events`.
import { createHero, EMPTY, overlaps, SOLID, stepHero } from '../engine/body.js'
import { pick } from '../difficulty.js'
import { ROOMS } from './rooms.js'

export const COLUMNS = 24
export const ROWS = 14
export const TIME_LIMIT = 300
const SWAP_BUFFER = 0.1 // Margen para pulsar el cambio justo antes de que haya hueco.

const find = (map, symbol) => {
  for (let row = 0; row < ROWS; row += 1) {
    const column = map[row].indexOf(symbol)
    if (column >= 0) return { column, row }
  }
  return null
}

export function enterRoom(world, index) {
  const { map } = world.rooms[index]
  const start = find(map, 'S')
  Object.assign(world, {
    index, map, start,
    crystal: find(map, 'o'),
    core: find(map, 'k'),
    exit: find(map, 'E'),
    crystalTaken: false,
    open: !map.some((row) => row.includes('D')),
    dimension: 'a',
    hero: createHero(start.column + 0.5, start.row + 1),
    respawn: 0,
    leaving: 0,
    swapping: 0,
  })
}

export function createDimensions(seed, rooms = ROOMS, difficulty = 'normal') {
  const world = { seed, rooms, limit: pick(difficulty, 420, TIME_LIMIT, 210), time: 0, deaths: 0, cleared: 0, crystals: 0, phase: 'playing', ending: 0, events: [] }
  enterRoom(world, 0)
  return world
}

// Qué hace una casilla en una dimensión: frena, hiere o nada.
export function tileAt(world, column, row, dimension = world.dimension) {
  if (column < 0 || column >= COLUMNS || row >= ROWS) return SOLID
  if (row < 0) return EMPTY
  const symbol = world.map[row][column]
  return symbol === '#' || symbol === dimension || (symbol === 'D' && !world.open) ? SOLID : EMPTY
}

const touches = (world, test, margin) => {
  const { x, y, w, h } = world.hero
  for (let row = Math.floor(y + margin); row <= Math.floor(y + h - margin); row += 1) {
    for (let column = Math.floor(x + margin); column <= Math.floor(x + w - margin); column += 1) {
      if (test(column, row)) return true
    }
  }
  return false
}

const emit = (world, type, extra) => {
  const { x, y, w, h } = world.hero
  world.events.push({ type, x: x + w / 2, y: y + h / 2, ...extra })
}

const reach = (world, place, margin = 0) =>
  place && overlaps(world.hero, { x: place.column - margin, y: place.row - margin, w: 1 + margin * 2, h: 1 + margin * 2 })

// `control` es { x, jump, hold, swap }.
export function stepDimensions(world, control, dt) {
  world.ending = Math.max(0, world.ending - dt)
  if (world.phase !== 'playing') return
  world.time += dt
  if (world.time >= world.limit) {
    world.phase = 'timeout'
    world.ending = 1.4
    emit(world, 'timeout')
    return
  }

  if (world.leaving > 0) {
    world.leaving -= dt
    if (world.leaving > 0) return
    if (world.index + 1 < world.rooms.length) {
      enterRoom(world, world.index + 1)
      emit(world, 'enter')
    } else {
      world.phase = 'won'
      world.ending = 1.8
      emit(world, 'win')
    }
    return
  }
  if (world.respawn > 0) {
    world.respawn -= dt
    if (world.respawn > 0) return
    // Al fallar se conserva el cristal, pero no el núcleo.
    const { crystalTaken } = world
    enterRoom(world, world.index)
    world.crystalTaken = crystalTaken
    emit(world, 'enter')
    return
  }

  if (control.swap) world.swapping = SWAP_BUFFER
  if (world.swapping > 0) {
    const next = world.dimension === 'a' ? 'b' : 'a'
    world.swapping -= dt
    // No se puede aparecer dentro de un bloque: se insiste un instante, por si ya se está saliendo.
    if (touches(world, (column, row) => tileAt(world, column, row, next) === SOLID, 0.04)) {
      if (world.swapping <= 0) emit(world, 'deny')
    } else {
      world.swapping = 0
      world.dimension = next
      emit(world, 'swap', { dimension: next })
    }
  }
  if (stepHero(world.hero, { ...control, down: false }, (column, row) => tileAt(world, column, row), dt)) emit(world, 'jump')

  const field = world.dimension.toUpperCase()
  const deadly = (column, row) => {
    const symbol = world.map[row]?.[column]
    return symbol === field || (symbol === '^' && world.hero.y + world.hero.h > row + 0.4)
  }
  if (touches(world, deadly, 0.12)) {
    world.deaths += 1
    world.respawn = 0.55
    emit(world, 'death')
    return
  }
  if (!world.crystalTaken && reach(world, world.crystal, 0.1)) {
    world.crystalTaken = true
    emit(world, 'crystal')
  }
  if (!world.open && reach(world, world.core, 0.1)) {
    world.open = true
    emit(world, 'core')
  }
  if (reach(world, world.exit)) {
    world.cleared += 1
    if (world.crystalTaken) world.crystals += 1
    world.leaving = 0.7
    emit(world, 'exit')
  }
}

const percent = (value) => Math.round(100 * Math.min(1, Math.max(0, value)))

export function scoreDimensions({ rooms, cleared, crystals, deaths, time, limit }) {
  const solved = cleared / rooms.length
  const bonus = crystals / rooms.length
  // Hasta dos fallos por sala superada no restan; a partir de ahí, poco a poco.
  const care = cleared === 0 ? 0 : Math.min(1, Math.max(0, 1 - (deaths - cleared * 2) / (cleared * 8)))
  const speed = solved === 1 ? Math.min(1, (limit - time) / (limit * 0.55)) : 0
  return {
    score: percent(0.55 * solved + 0.2 * bonus + 0.15 * care * solved + 0.1 * speed),
    summary:
      solved === 1
        ? `Has cruzado las ${rooms.length} salas con ${crystals} ${crystals === 1 ? 'cristal' : 'cristales'}.`
        : `Has cruzado ${cleared} de ${rooms.length} salas antes de que se acabara el tiempo.`,
    marks: {
      inteligencia: percent(0.75 * solved + 0.25 * bonus),
      adaptabilidad: percent(solved * (0.6 + 0.4 * care)),
      creatividad: percent(0.4 * solved + 0.6 * bonus),
    },
  }
}
