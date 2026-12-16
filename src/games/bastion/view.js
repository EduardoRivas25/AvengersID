import { drawBot, drawHero, PALETTES } from '../engine/figures.js'
import { box, COLORS, createParticles, createShake, glow, lightning, line } from '../engine/paint.js'
import { createBackdrop } from '../engine/skyline.js'
import {
  allyAt, ALLIES, canPlace, castDome, castStorm, COLUMNS, createBastion, DOME, LANES, placeAlly, scoreBastion, stepBastion, STORM,
} from './logic.js'

const ACCESSORY = { arquera: 'arco', coloso: 'escudo', tejedora: 'baston', sanadora: 'baston' }
const SIZE = { walker: 0.72, flyer: 0.85, spiker: 0.95, boss: 0.5 }

export function createGame({ canvas, input, sound, seed, calm, difficulty, world = createBastion(seed, difficulty) }) {
  const context = canvas.getContext('2d')
  const particles = createParticles(calm)
  const shake = createShake(calm)
  const backdrop = createBackdrop()
  const view = { width: 1, height: 1, ratio: 1, cell: 60, left: 0, top: 0, upright: false }
  let banner = { text: 'Coloca un generador y prepara la defensa', life: 4.5 }
  let selected = 0 // Carta elegida, o null mientras se apunta la tormenta.
  let aiming = false
  let fast = false // Con el avance rápido la partida va al doble.
  let cursor = null // Casilla señalada: { column, lane }.
  let strikes = []
  let pointerSeen = null
  let time = 0

  const say = (text, life = 2.4) => {
    banner = { text, life }
  }

  // Del tablero a la pantalla, en casillas. En vertical los robots bajan desde arriba.
  const place = (x, lane) => (view.upright ? [lane + 0.5, COLUMNS - x] : [x, lane + 0.5])
  const board = ({ x, y }) => {
    const [a, b] = [(x - view.left) / view.cell, (y - view.top) / view.cell]
    return view.upright ? { x: COLUMNS - b, y: a } : { x: a, y: b }
  }
  const cellAt = (point) => {
    const { x, y } = board(point)
    const [column, lane] = [Math.floor(x), Math.floor(y)]
    return column >= 0 && column < COLUMNS && lane >= 0 && lane < LANES ? { column, lane } : null
  }

  const react = {
    place: ({ x, lane, kind }) => {
      sound.play('place')
      const [px, py] = place(x, lane)
      const { color } = ALLIES.find(({ id }) => id === kind)
      particles.wave(px, py, 0.9, color)
      particles.burst(px, py, { count: 14, color, speed: 3, size: 0.07 })
    },
    energy: ({ x, lane }) => {
      const [px, py] = place(x, lane)
      sound.play('coin')
      particles.text(px, py - 0.6, '+25', COLORS.mint)
      particles.burst(px, py - 0.3, { count: 8, speed: 2, size: 0.06 })
    },
    shot: () => sound.play('shot'),
    punch: ({ x, lane }) => {
      const [px, py] = place(x, lane)
      sound.play('bump')
      particles.burst(px, py, { count: 6, color: COLORS.amber, speed: 4, size: 0.06, life: 0.3 })
    },
    heal: ({ x, lane }) => {
      const [px, py] = place(x, lane)
      particles.burst(px, py, { count: 4, color: COLORS.mint, speed: 1, size: 0.06, gravity: -3, life: 0.7 })
    },
    hit: ({ x, lane, slow }) => {
      const [px, py] = place(x, lane)
      particles.burst(px, py - 0.2, { count: 5, color: slow ? COLORS.violet : COLORS.cyan, speed: 3, size: 0.06, life: 0.3 })
    },
    kill: ({ x, lane, kind, reward }) => {
      const [px, py] = place(x, lane)
      sound.play(kind === 'boss' ? 'boom' : 'stomp')
      shake.add(kind === 'boss' ? 0.4 : 0.06)
      particles.wave(px, py - 0.2, kind === 'boss' ? 4 : 0.8, COLORS.amber)
      particles.burst(px, py - 0.2, { count: kind === 'boss' ? 80 : 16, color: COLORS.amber, speed: kind === 'boss' ? 9 : 5, size: 0.08, gravity: 6 })
      particles.text(px, py - 0.5, `+${reward}`, COLORS.amber)
    },
    fall: ({ x, lane }) => {
      const [px, py] = place(x, lane)
      sound.play('hurt')
      shake.add(0.15)
      particles.burst(px, py - 0.2, { count: 22, color: COLORS.danger, speed: 5, size: 0.08 })
    },
    leak: ({ lane }) => {
      const [px, py] = place(-0.5, lane)
      sound.play('boom')
      shake.add(0.4)
      particles.wave(px, py, 3, COLORS.danger)
      say('¡Han alcanzado el núcleo!', 1.8)
    },
    storm: ({ x, lane }) => {
      const [px, py] = place(x, lane)
      sound.play('thunder')
      shake.add(0.35)
      strikes.push({ x: px, y: py, life: 0.45 })
      particles.wave(px, py, STORM.radius, COLORS.white)
      particles.burst(px, py, { count: 36, color: COLORS.cyan, speed: 7, size: 0.08 })
    },
    dome: () => {
      sound.play('shield')
      say('Cúpula activa', 1.4)
    },
    wave: ({ number }) => {
      sound.play('warn')
      say(`Oleada ${number} de ${world.waves.length}`, 2)
    },
    boss: () => {
      sound.play('warn')
      say('Nadir ha llegado', 2.5)
    },
    win: () => {
      sound.play('win')
      say('El bastión resiste', 4)
    },
    lose: () => {
      sound.play('lose')
      say('El bastión ha caído', 4)
    },
  }

  function cast({ column, lane }, point = { x: column + 0.5, y: lane + 0.5 }) {
    if (aiming) {
      castStorm(world, point.x, point.y)
      aiming = false
      return
    }
    const { id, cost } = ALLIES[selected]
    if (placeAlly(world, id, column, lane)) return
    sound.play('deny')
    const [x, y] = place(column + 0.5, lane)
    const reason = allyAt(world, column, lane) ? 'Ocupada' : world.energy < cost ? 'Falta energía' : column >= COLUMNS - 1 ? 'Demasiado lejos' : 'Recargando'
    particles.text(x, y - 0.4, reason, COLORS.danger)
  }

  function readInput() {
    ALLIES.forEach((_, index) => {
      if (!input.take(`carta-${index}`)) return
      selected = index
      aiming = false
    })
    for (const [action, move] of [['anterior', -1], ['siguiente', 1]]) {
      if (!input.take(action)) continue
      selected = (selected + move + ALLIES.length) % ALLIES.length
      aiming = false
    }
    if (input.take('rapido')) fast = !fast
    if (input.take('tormenta')) {
      if (world.storm > 0) sound.play('deny')
      else {
        aiming = !aiming
        if (aiming) say('Toca dónde debe caer la tormenta', 1.8)
      }
    }
    if (input.take('cupula') && !castDome(world)) sound.play('deny')

    const pointer = input.pointer()
    if (pointer && pointer !== pointerSeen) cursor = cellAt(pointer)
    pointerSeen = pointer
    // Con teclado la casilla se mueve tal como se ve en pantalla.
    const moves = view.upright ? { left: [0, -1], right: [0, 1], up: [1, 0], down: [-1, 0] } : { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }
    for (const [key, [dx, dy]] of Object.entries(moves)) {
      if (!input.take(key)) continue
      const { column, lane } = cursor ?? { column: 1 - dx, lane: 1 - dy }
      cursor = { column: Math.max(0, Math.min(COLUMNS - 2, column + dx)), lane: Math.max(0, Math.min(LANES - 1, lane + dy)) }
    }
    if (input.take('colocar') && cursor) cast(cursor)
    for (const tap of input.takeTaps()) {
      const cell = cellAt(tap)
      if (cell) cast(cell, board(tap))
    }
  }

  function drawBoard() {
    const [width, height] = view.upright ? [LANES, COLUMNS] : [COLUMNS, LANES]
    context.fillStyle = '#06100aee'
    box(context, -0.18, -0.18, width + 0.36, height + 0.36, 0.18)
    context.fill()
    context.strokeStyle = COLORS.green
    context.lineWidth = 0.035
    context.stroke()
    for (let column = 0; column < COLUMNS; column += 1) {
      for (let lane = 0; lane < LANES; lane += 1) {
        const [cx, cy] = place(column + 0.5, lane)
        const here = cursor?.column === column && cursor.lane === lane
        const free = !aiming && here && canPlace(world, ALLIES[selected].id, column, lane)
        context.fillStyle = column === COLUMNS - 1 ? '#2a140e' : (column + lane) % 2 ? '#12251a' : '#183122'
        box(context, cx - 0.47, cy - 0.47, 0.94, 0.94, 0.08)
        context.fill()
        if (here) {
          context.strokeStyle = free ? COLORS.mint : '#9aaba0'
          context.lineWidth = 0.05
          context.stroke()
          if (free) glow(context, cx, cy, 0.8, COLORS.green, 0.5)
        }
      }
    }
    // El núcleo recorre todo el borde que hay que defender.
    const hurt = world.core / world.maxCore
    const color = hurt > 0.4 ? COLORS.green : COLORS.danger
    const [x1, y1] = place(-0.34, -0.35)
    const [x2, y2] = place(-0.34, LANES - 0.65)
    line(context, [[x1, y1], [x2, y2]], 0.22, '#26352b')
    line(context, [[x1, y1], [x2, y2]], 0.08 + Math.sin(time * 5) * 0.015, color)
    for (let lane = 0; lane < LANES; lane += 1) glow(context, ...place(-0.34, lane), 0.75, color, 0.35 + hurt * 0.4)
  }

  function drawHealth(x, y, value, color) {
    if (value >= 1) return
    context.fillStyle = '#050706cc'
    context.fillRect(x - 0.32, y, 0.64, 0.085)
    context.fillStyle = color
    context.fillRect(x - 0.31, y + 0.01, 0.62 * Math.max(0, value), 0.065)
  }

  function drawGenerator(x, y, { clock, hurt }) {
    const charge = Math.min(1, clock / ALLIES[0].every)
    context.fillStyle = '#3a4f41'
    box(context, x - 0.28, y - 0.16, 0.56, 0.18, 0.05)
    context.fill()
    glow(context, x, y - 0.42, 0.4 + charge * 0.35, COLORS.green, 0.5 + charge * 0.5)
    context.fillStyle = hurt > 0 ? COLORS.danger : COLORS.mint
    context.beginPath()
    context.arc(x, y - 0.42, 0.1 + charge * 0.07, 0, Math.PI * 2)
    context.fill()
    context.strokeStyle = '#b9c7be'
    context.lineWidth = 0.045
    for (const turn of [0, Math.PI / 3, -Math.PI / 3]) {
      context.beginPath()
      context.ellipse(x, y - 0.42, 0.3, 0.1, turn + time * 0.7, 0, Math.PI * 2)
      context.stroke()
    }
  }

  function drawActors() {
    const shadow = (x, y, radius) => {
      context.fillStyle = '#00000066'
      context.beginPath()
      context.ellipse(x, y, radius, radius * 0.32, 0, 0, Math.PI * 2)
      context.fill()
    }
    const actors = [...world.allies, ...world.robots].map((actor) => ({ actor, at: place(actor.x, actor.lane) }))
    actors.sort((a, b) => a.at[1] - b.at[1])
    for (const { actor, at: [x, center] } of actors) {
      const y = center + 0.36
      if (actor.kind) {
        shadow(x, y, 0.3)
        if (actor.kind === 'generador') drawGenerator(x, y, actor)
        else {
          const scale = actor.kind === 'coloso' ? 0.68 : 0.56
          const pose = { x, y, time: time + actor.id, scale, attack: actor.attack, accessory: ACCESSORY[actor.kind] }
          drawHero(context, pose, PALETTES[actor.kind])
        }
        if (actor.hurt > 0) glow(context, x, y - 0.4, 0.6, COLORS.danger, 0.6)
        drawHealth(x, y + 0.04, actor.health / actor.max, COLORS.mint)
      } else {
        const lift = actor.type === 'flyer' ? 0.25 : 0
        shadow(x, y, actor.type === 'boss' ? 0.6 : 0.28)
        drawBot(context, { type: actor.type === 'boss' ? 'nadir' : actor.type, x, y: y - lift, time: time + actor.id, scale: SIZE[actor.type], hurt: actor.hurt, charge: actor.biting ? 1 : 0 })
        if (actor.slow > 0) glow(context, x, y - 0.3, 0.6, COLORS.violet, 0.7)
        drawHealth(x, y + 0.04, actor.health / actor.max, COLORS.danger)
      }
    }
    for (const { x: column, lane, slow } of world.bolts) {
      const [x, y] = place(column, lane)
      const [tx, ty] = place(column - 0.35, lane)
      const color = slow ? COLORS.violet : COLORS.cyan
      line(context, [[tx, ty], [x, y]], 0.07, `${color}aa`)
      glow(context, x, y, 0.35, color)
    }
    for (const { x, y, life } of strikes) {
      glow(context, x, y, STORM.radius * 1.6, COLORS.cyan, life * 1.6)
      for (let i = 0; i < 4; i += 1) lightning(context, x + (i - 1.5) * 0.8, y - 5, x + (i - 1.5) * 0.5, y + 0.2, COLORS.cyan, 0.04)
    }
    if (world.domeLeft > 0) {
      const alpha = Math.min(1, world.domeLeft) * (0.5 + Math.sin(time * 5) * 0.12)
      for (const { x, lane } of world.allies) {
        const [px, py] = place(x, lane)
        glow(context, px, py, 0.75, COLORS.mint, alpha)
        context.globalAlpha = alpha
        context.strokeStyle = COLORS.mint
        context.lineWidth = 0.035
        context.beginPath()
        context.arc(px, py, 0.46, 0, Math.PI * 2)
        context.stroke()
        context.globalAlpha = 1
      }
    }
    if (aiming && cursor) {
      const { x, y } = pointerSeen ? board(pointerSeen) : { x: cursor.column + 0.5, y: cursor.lane + 0.5 }
      const [px, py] = place(x, y - 0.5)
      context.strokeStyle = COLORS.cyan
      context.lineWidth = 0.05
      context.setLineDash([0.16, 0.1])
      context.beginPath()
      context.arc(px, py, STORM.radius, time, time + Math.PI * 2)
      context.stroke()
      context.setLineDash([])
    }
  }

  return {
    resize(width, height, ratio) {
      const upright = height > width
      // Hueco para el marcador arriba y las cartas abajo.
      const [top, bottom] = upright ? [112, 208] : [72, 112]
      const [columns, rows] = upright ? [LANES + 0.5, COLUMNS + 1] : [COLUMNS + 1.2, LANES + 0.4]
      const cell = Math.min((width - 16) / columns, (height - top - bottom) / rows, 130)
      const [boardWidth, boardHeight] = upright ? [LANES, COLUMNS] : [COLUMNS, LANES]
      Object.assign(view, {
        width, height, ratio, upright, cell,
        left: (width - boardWidth * cell) / 2 + (upright ? 0 : cell * 0.2),
        top: top + (height - top - bottom - boardHeight * cell) / 2,
      })
      backdrop.resize(width, height, ratio)
    },
    step(dt) {
      time += dt
      readInput()
      for (let i = fast ? 2 : 1; i > 0; i -= 1) stepBastion(world, dt)
      for (const event of world.events) react[event.type](event)
      world.events.length = 0
      banner.life -= dt
      for (const strike of strikes) strike.life -= dt
      strikes = strikes.filter(({ life }) => life > 0)
      particles.step(dt)
      shake.step(dt)
    },
    draw() {
      const { ratio, cell, left, top, height } = view
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      backdrop.draw(context, time * 12, height, time)
      const density = ratio * cell
      const [sx, sy] = shake.offset()
      context.setTransform(density, 0, 0, density, left * ratio + sx * density, top * ratio + sy * density)
      drawBoard()
      drawActors()
      particles.draw(context)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      particles.drawTexts(context, (x, y) => [left + x * cell, top + y * cell], Math.max(14, cell * 0.22))
      backdrop.drawFront(context, time, calm)
    },
    hud() {
      const boss = world.robots.find(({ type }) => type === 'boss')
      return {
        hearts: { value: world.core, max: world.maxCore, label: 'Núcleo' },
        stats: [
          { label: 'Energía', value: world.energy },
          { label: 'Oleada', value: `${Math.max(1, world.wave + 1)}/${world.waves.length}` },
          { label: 'Robots', value: `${world.kills}/${world.total}` },
        ],
        boss: boss ? { name: 'Nadir', value: Math.max(0, boss.health / boss.max) } : null,
        banner: banner.life > 0 ? banner.text : null,
        cards: ALLIES.map(({ id, name, cost, cooldown, color, hint }, index) => ({
          id, name, cost, color, hint,
          selected: !aiming && selected === index,
          disabled: world.energy < cost,
          cooldown: Math.round((world.cooldowns[id] / cooldown) * 20) / 20,
        })),
        actions: {
          rapido: { active: fast },
          tormenta: { cooldown: Math.round((world.storm / STORM.cooldown) * 40) / 40, active: aiming },
          cupula: { cooldown: Math.round((world.dome / DOME.cooldown) * 40) / 40, active: world.domeLeft > 0 },
        },
      }
    },
    outcome: () => (world.phase !== 'playing' && world.ending === 0 ? scoreBastion(world) : null),
    dispose() {},
  }
}
