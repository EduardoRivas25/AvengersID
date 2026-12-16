import { createCape, drawBot, drawCivilian, drawHero, PALETTES } from '../engine/figures.js'
import { box, COLORS, createCanvas, createParticles, createShake, glow, line } from '../engine/paint.js'
import { createBackdrop } from '../engine/skyline.js'
import { createRooftops, POWERS, scoreRooftops, stepRooftops, TILE, tileOf } from './logic.js'

const CHUNK = 16 // Columnas que se pintan juntas en una imagen.
const DUST = '#b9c7be'

const noise = (a, b) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return value - Math.floor(value)
}

const TEAM = [['arquera', 'arco'], ['coloso', 'escudo'], ['tejedora', 'baston'], ['sanadora', 'baston']]

function polygon(context, x, y, points, color) {
  context.fillStyle = color
  context.beginPath()
  for (const [dx, dy] of points) context.lineTo(x + dx, y + dy)
  context.fill()
}

// Una casilla fija. Se pinta una sola vez, en la imagen de su tramo.
function drawTile(context, world, x, y) {
  const tile = tileOf(world, x, y)
  if (tile === 0) return
  const same = (dx, dy) => tileOf(world, x + dx, y + dy) === tile
  const gradient = (x1, y1, colors) => {
    const fill = context.createLinearGradient(x, y, x1, y1)
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color))
    return fill
  }

  if (tile === TILE.roof) {
    const depth = [1, 2, 3, 4, 5].find((n) => !same(0, -n)) ?? 6
    const shade = Math.max(8, 40 - depth * 5)
    context.fillStyle = `rgb(${shade * 0.55} ${shade} ${shade * 0.7})`
    context.fillRect(x, y, 1.02, 1.02)
    if (!same(0, -1)) {
      context.fillStyle = gradient(x, y + 0.45, ['#7fa08b', '#2f4a38', '#16241b'])
      context.fillRect(x, y, 1.02, 0.45)
      context.fillStyle = COLORS.green
      context.fillRect(x, y + 0.45, 1.02, 0.05)
      context.fillStyle = '#0a120d'
      if (x % 2 === 0) context.fillRect(x + 0.1, y + 0.2, 0.8, 0.05)
    } else if (noise(x, y) > 0.45) {
      const lit = noise(y, x)
      context.fillStyle = lit > 0.75 ? '#8dffa8aa' : lit > 0.55 ? '#ffc86188' : '#0a130d'
      box(context, x + 0.25, y + 0.2, 0.5, 0.6, 0.05)
      context.fill()
    }
    context.fillStyle = '#3ddc6355'
    if (!same(-1, 0)) context.fillRect(x, y, 0.06, 1.02)
    if (!same(1, 0)) context.fillRect(x + 0.94, y, 0.06, 1.02)
  } else if (tile === TILE.crate) {
    context.fillStyle = gradient(x + 1, y + 1, ['#5f7d69', '#1c2a21'])
    box(context, x + 0.02, y + 0.02, 0.96, 0.96, 0.08)
    context.fill()
    line(context, [[x + 0.2, y + 0.2], [x + 0.8, y + 0.8]], 0.07, '#0c150f')
    line(context, [[x + 0.8, y + 0.2], [x + 0.2, y + 0.8]], 0.07, '#0c150f')
    context.strokeStyle = '#8fae9a'
    context.lineWidth = 0.05
    box(context, x + 0.06, y + 0.06, 0.88, 0.88, 0.06)
    context.stroke()
  } else if (tile === TILE.ledge) {
    line(context, [[x + 0.04, y + 0.4], [x + 0.5, y + 0.12], [x + 0.96, y + 0.4]], 0.05, '#4d6656')
    context.fillStyle = '#3a4f41'
    context.fillRect(x, y + 0.38, 1.02, 0.07)
    context.fillStyle = '#7d9a87'
    context.fillRect(x, y, 1.02, 0.14)
    context.fillStyle = COLORS.mint
    context.fillRect(x, y, 1.02, 0.045)
  } else if (tile === TILE.gate) {
    context.fillStyle = '#ff6b4a33'
    context.fillRect(x + 0.2, y, 0.6, 1.02)
    context.fillStyle = COLORS.danger
    context.fillRect(x + 0.44, y, 0.12, 1.02)
  } else {
    const [top, bottom, edge] = {
      [TILE.brick]: ['#7f9788', '#3b4a41', '#223027'],
      [TILE.used]: ['#333f38', '#1b231e', '#4d6354'],
    }[tile] ?? ['#23863c', '#0d3a1a', COLORS.mint]
    context.fillStyle = gradient(x, y + 1, [top, bottom])
    box(context, x + 0.03, y + 0.03, 0.94, 0.94, 0.12)
    context.fill()
    context.lineWidth = 0.06
    context.strokeStyle = edge
    context.stroke()
    if (tile === TILE.brick) {
      line(context, [[x + 0.1, y + 0.5], [x + 0.9, y + 0.5]], 0.05, edge)
      line(context, [[x + 0.5, y + 0.1], [x + 0.5, y + 0.5]], 0.05, edge)
      line(context, [[x + 0.3, y + 0.5], [x + 0.3, y + 0.9]], 0.05, edge)
    }
  }
}

function drawShard(context, x, y, time) {
  const width = 0.06 + Math.abs(Math.cos(time * 3 + x * 0.4)) * 0.17
  glow(context, x, y, 0.55, COLORS.green, 0.55)
  polygon(context, x, y, [[0, -0.3], [width, 0], [0, 0.3], [-width, 0]], COLORS.mint)
  polygon(context, x, y, [[0, -0.3], [width * 0.3, 0], [0, 0.3]], '#ffffff')
}

function drawFlag(context, x, top, active, time) {
  line(context, [[x + 0.5, top], [x + 0.5, top - 2.2]], 0.08, '#7d9a87')
  const flap = Math.sin(time * 5) * 0.08
  context.fillStyle = active ? COLORS.green : '#3a4f41'
  context.beginPath()
  context.moveTo(x + 0.54, top - 2.2)
  context.quadraticCurveTo(x + 1.1, top - 2.3 + flap, x + 1.6, top - 1.95 - flap)
  context.lineTo(x + 1.5, top - 1.45 - flap)
  context.quadraticCurveTo(x + 1, top - 1.55 + flap, x + 0.54, top - 1.4)
  context.fill()
  if (active) glow(context, x + 1, top - 1.8, 1.1, COLORS.green, 0.6)
}

export function drawPortal(context, x, y, open, time) {
  glow(context, x, y, open ? 4 + Math.sin(time * 4) * 0.4 : 1.6, COLORS.green, open ? 1 : 0.4)
  for (let i = 0; i < 3; i += 1) {
    const turn = time * (2 + i) * (i % 2 ? -1 : 1)
    context.strokeStyle = open ? COLORS.mint : '#3a4f41'
    context.lineWidth = 0.12 - i * 0.03
    context.beginPath()
    context.ellipse(x, y, 1.1 - i * 0.28, 2 - i * 0.45, 0, turn, turn + (open ? 5.4 : 3.4))
    context.stroke()
  }
}

export function createGame({ canvas, input, sound, calm, difficulty, world = createRooftops(undefined, difficulty) }) {
  const context = canvas.getContext('2d')
  const particles = createParticles(calm)
  const shake = createShake(calm)
  const backdrop = createBackdrop()
  const cape = createCape()
  const chunks = new Map()
  const view = { width: 1, height: 1, ratio: 1, scale: 40, columns: 20, rows: 14, x: 0, y: 4 }
  let banner = { text: 'Llega al portal y rescata a los civiles', life: 4 }
  let squash = 0
  let freeze = 0 // Pausa mínima en los golpes, para que se noten.
  let time = 0

  const say = (text, life = 2.4) => {
    banner = { text, life }
  }

  // Cómo se celebra cada cosa que pasa en la partida.
  const react = {
    tile: ({ column }) => {
      const index = Math.floor(column / CHUNK)
      if (chunks.has(index)) paintColumns(chunks.get(index), column - index * CHUNK, 1)
    },
    jump: ({ x, y }) => {
      sound.play('jump')
      squash = -0.5
      particles.burst(x, y, { count: 6, color: DUST, speed: 2.5, size: 0.07, life: 0.3, angle: Math.PI / 2, spread: 2.6 })
    },
    shard: ({ x, y }) => {
      sound.play('coin')
      particles.burst(x, y, { count: 7, speed: 3.5, size: 0.08, life: 0.35 })
    },
    life: ({ x, y }) => {
      sound.play('power')
      particles.text(x, y - 1, 'Vida extra', COLORS.mint)
    },
    break: ({ x, y }) => {
      sound.play('stomp')
      shake.add(0.12)
      particles.burst(x, y, { count: 14, color: DUST, speed: 8, gravity: 26, life: 0.7 })
    },
    bump: () => sound.play('bump'),
    item: ({ x, y }) => {
      sound.play('shield')
      particles.burst(x, y, { count: 14, speed: 4 })
    },
    power: ({ x, y, level }) => {
      sound.play('power')
      particles.wave(x, y, 3, COLORS.mint)
      particles.burst(x, y, { count: 24, speed: 8 })
      say(level === 2 ? 'Pulso listo: ya puedes disparar' : 'Escudo activo: aguantas un golpe')
    },
    kill: ({ x, y }) => {
      sound.play('stomp')
      shake.add(0.16)
      freeze = 0.045
      particles.wave(x, y, 1.5, COLORS.amber)
      particles.burst(x, y, { count: 18, color: COLORS.amber, speed: 9, gravity: 18 })
    },
    hurt: ({ x, y }) => {
      sound.play('hurt')
      shake.add(0.35)
      particles.wave(x, y, 2, COLORS.danger)
      particles.burst(x, y, { count: 20, color: COLORS.danger, speed: 8 })
    },
    death: ({ x, y }) => {
      sound.play('lose')
      shake.add(0.5)
      particles.burst(x, y, { count: 34, speed: 11, life: 0.9 })
      particles.wave(x, y, 3.5, COLORS.danger)
    },
    revive: ({ x, y }) => {
      sound.play('shield')
      cape.reset()
      particles.wave(x, y, 2.5, COLORS.mint)
    },
    bolt: ({ x, y }) => {
      sound.play('bolt')
      particles.burst(x, y, { count: 5, color: COLORS.danger, speed: 3, size: 0.08 })
    },
    shot: ({ x, y }) => {
      sound.play('shot')
      particles.burst(x, y, { count: 5, speed: 4, size: 0.08, life: 0.25 })
    },
    spark: ({ x, y }) => particles.burst(x, y, { count: 6, speed: 4, size: 0.07, life: 0.25 }),
    rescue: ({ x, y }) => {
      sound.play('rescue')
      particles.wave(x, y, 2.6, COLORS.amber, 0.7)
      particles.burst(x, y, { count: 26, color: COLORS.amber, speed: 6, gravity: -8, life: 0.9 })
      particles.text(x, y - 1, 'Civil a salvo', COLORS.amber)
    },
    checkpoint: ({ x, y }) => {
      sound.play('ring')
      particles.text(x, y - 1.4, 'Punto de control', COLORS.mint)
    },
    boss: () => {
      sound.play('warn')
      say('El Rompetorres: salta sobre su cabeza o dispárale', 3.5)
    },
    bossJump: ({ x, y }) => particles.burst(x, y, { count: 12, color: DUST, speed: 5 }),
    slam: ({ x, y }) => {
      sound.play('boom')
      shake.add(0.45)
      particles.wave(x, y, 4, COLORS.danger)
      particles.burst(x, y, { count: 18, color: COLORS.danger, speed: 9, angle: -Math.PI / 2, spread: 2.6, gravity: 20 })
    },
    bossHit: ({ x, y }) => {
      sound.play('stomp')
      shake.add(0.25)
      freeze = 0.06
      particles.burst(x, y, { count: 20, color: COLORS.danger, speed: 9, gravity: 14 })
    },
    bossDown: ({ x, y }) => {
      sound.play('boom')
      shake.add(0.6)
      freeze = 0.2
      for (const radius of [3, 6, 9]) particles.wave(x, y, radius, COLORS.amber, 0.4 + radius / 10)
      particles.burst(x, y, { count: 90, color: COLORS.amber, speed: 16, life: 1.3, gravity: 10, size: 0.2 })
      say('El portal está abierto. ¡Corre!', 4)
    },
    win: ({ x, y }) => {
      sound.play('win')
      particles.burst(x, y, { count: 80, speed: 13, life: 1.4 })
      for (const radius of [3, 6]) particles.wave(x, y, radius, COLORS.mint, 0.9)
      say('Misión cumplida', 4)
    },
  }

  // Pinta `count` columnas de un tramo a partir de `from`, sin tocar las demás.
  function paintColumns({ index, pen }, from, count) {
    const { height } = world.level
    pen.save()
    pen.beginPath()
    pen.rect(index * CHUNK + from, 0, count, height)
    pen.clip()
    pen.clearRect(index * CHUNK + from, 0, count, height)
    for (let row = 0; row < height; row += 1) {
      for (let column = index * CHUNK + from; column < index * CHUNK + from + count; column += 1) drawTile(pen, world, column, row)
    }
    pen.restore()
  }

  // Tramo del escenario ya pintado. Con `columns` avanza solo esas columnas, para repartir el
  // trabajo entre varios fotogramas antes de que el tramo entre en pantalla.
  function chunk(index, columns = CHUNK) {
    if (!chunks.has(index)) {
      const density = view.scale * view.ratio
      const [image, pen] = createCanvas(CHUNK * density, world.level.height * density)
      pen.scale(density, density)
      pen.translate(-index * CHUNK, 0)
      chunks.set(index, { index, image, pen, painted: 0 })
      // Solo se guardan los tramos cercanos, para no llenar la memoria del móvil.
      for (const key of chunks.keys()) if (Math.abs(key - index) > 4) chunks.delete(key)
    }
    const item = chunks.get(index)
    if (item.painted < CHUNK) {
      const count = Math.min(columns, CHUNK - item.painted)
      paintColumns(item, item.painted, count)
      item.painted += count
    }
    return item.image
  }

  function moveCamera(dt) {
    const { hero, level } = world
    const targetX = Math.max(0, Math.min(level.width - view.columns, hero.x + hero.facing * view.columns * 0.08 - view.columns * 0.45))
    // En vertical sobra alto: el suelo queda por encima de los botones.
    const targetY = view.rows > level.height + 2 ? level.height - view.rows * 0.68 : Math.min(level.height + 0.5 - view.rows, hero.y - view.rows * 0.5)
    view.x += (targetX - view.x) * Math.min(1, dt * 6)
    view.y += (targetY - view.y) * Math.min(1, dt * 5)
  }

  const visible = (x, margin = 2) => x > view.x - margin && x < view.x + view.columns + margin

  function drawScenery() {
    const { level, boss } = world
    for (const { x, y, taken } of world.shards) {
      if (!taken && visible(x)) drawShard(context, x, y + Math.sin(time * 3 + x) * 0.06, time)
    }
    for (const column of level.checkpoints) {
      const top = level.roofs.find(([x, w]) => column >= x && column < x + w)[2]
      if (visible(column)) drawFlag(context, column, top, world.checkpoint >= column, time)
      // Al activar el punto de control, alguien del equipo espera allí.
      if (visible(column) && world.checkpoint >= column) {
        const [look, accessory] = TEAM[level.checkpoints.indexOf(column) % TEAM.length]
        glow(context, column + 2.6, top - 0.7, 1.6, PALETTES[look].light, 0.35)
        drawHero(context, { x: column + 2.6, y: top, time: time + column, scale: 1.1, accessory }, PALETTES[look])
      }
    }
    if (visible(level.goal, 6)) drawPortal(context, level.goal + 1.5, 10.9, boss?.health === 0, time)

    const last = Math.floor((view.x + view.columns) / CHUNK)
    for (let index = Math.max(0, Math.floor(view.x / CHUNK)); index <= last; index += 1) {
      context.drawImage(chunk(index), index * CHUNK, 0, CHUNK, level.height)
    }
    if ((last + 1) * CHUNK < level.width) chunk(last + 1, 1)

    // En pantallas altas los edificios siguen hacia abajo y se pierden en la niebla.
    if (view.y + view.rows > level.height) {
      const fade = context.createLinearGradient(0, level.height, 0, level.height + 9)
      fade.addColorStop(0, '#0b1610')
      fade.addColorStop(1, '#0b161000')
      context.fillStyle = fade
      for (const [x, w] of level.roofs) if (x < view.x + view.columns && x + w > view.x) context.fillRect(x, level.height - 0.02, w, 9)
    }

    // Los bloques con premio laten para invitar a golpearlos.
    for (const [x, y, kind] of level.blocks) {
      if (kind === 'roto' || !visible(x) || tileOf(world, x, y) === TILE.used) continue
      glow(context, x + 0.5, y + 0.5, 0.95, COLORS.green, 0.35 + Math.sin(time * 4 + x) * 0.15)
      if (kind === 'poder') polygon(context, x, y, [[0.56, 0.16], [0.28, 0.55], [0.47, 0.55], [0.42, 0.84], [0.72, 0.42], [0.53, 0.42]], '#ffffff')
      else drawShard(context, x + 0.5, y + 0.5, time)
    }
    for (const { x, y, w } of world.movers) {
      glow(context, x + w / 2, y + 0.5, w * 0.6, COLORS.green, 0.5)
      context.fillStyle = '#4d6656'
      box(context, x, y, w, 0.42, 0.16)
      context.fill()
      context.fillStyle = COLORS.mint
      context.fillRect(x + 0.14, y, w - 0.28, 0.07)
    }
    for (const { x, y, w, h } of world.sparks) {
      if (!visible(x)) continue
      context.fillStyle = '#36443b'
      context.fillRect(x - 0.1, y + h - 0.1, w + 0.2, 0.12)
      glow(context, x + w / 2, y + h / 2, w * 0.7, COLORS.danger, 0.6)
      for (const color of [COLORS.danger, '#ffffff']) {
        line(context, Array.from({ length: 7 }, (_, n) => [x + (w * n) / 6, y + h * (calm ? (n % 2) * 0.8 : Math.random())]), 0.05, color)
      }
    }
    for (const { x, y, saved } of world.civilians) {
      if (saved || !visible(x)) continue
      glow(context, x, y - 0.6, 1.4, COLORS.amber, 0.3 + Math.sin(time * 3) * 0.1)
      drawCivilian(context, x, y, time)
    }
  }

  function drawActors() {
    const { boss } = world
    for (const item of world.items) {
      const [x, y] = [item.x + 0.35, item.y + 0.35]
      glow(context, x, y, 1.3, COLORS.mint)
      context.fillStyle = '#ffffff'
      context.beginPath()
      context.arc(x, y, 0.2, 0, Math.PI * 2)
      context.fill()
      context.strokeStyle = COLORS.mint
      context.lineWidth = 0.06
      for (const turn of [0, Math.PI / 2]) {
        context.beginPath()
        context.ellipse(x, y, 0.4, 0.14, time * 3 + turn, 0, Math.PI * 2)
        context.stroke()
      }
    }
    for (const { id, type, x, y, w, h, facing, clock, alive } of world.enemies) {
      if (!alive || !visible(x)) continue
      drawBot(context, { type, x: x + w / 2, y: y + h, facing, time: time + id, charge: type === 'turret' ? Math.min(1, clock / 2.4) : 0 })
    }
    if (boss?.health > 0) {
      drawBot(context, { type: 'boss', x: boss.x + boss.w / 2, y: boss.y + boss.h, facing: boss.facing, time, hurt: boss.hurt > 0.3, charge: boss.charge })
    }
    for (const { x, y, w, h } of world.waves) {
      glow(context, x + w / 2, y + h / 2, 1.1, COLORS.danger)
      context.fillStyle = '#ffd9cc'
      context.beginPath()
      context.moveTo(x, y + h)
      context.quadraticCurveTo(x + w / 2, y - h * 0.6, x + w, y + h)
      context.fill()
    }
    for (const { x, y, hostile, vx } of world.shots) {
      const color = hostile ? COLORS.danger : COLORS.mint
      line(context, [[x - Math.sign(vx) * 0.6, y], [x, y]], 0.16, `${color}88`)
      glow(context, x, y, 0.75, color)
      context.fillStyle = '#ffffff'
      context.beginPath()
      context.arc(x, y, 0.13, 0, Math.PI * 2)
      context.fill()
    }
  }

  function drawGuardian() {
    const { hero, power } = world
    if (world.respawn > 0 || world.phase === 'lost') return
    const x = hero.x + hero.w / 2
    const y = hero.y + hero.h
    context.globalAlpha = world.safe > 0 && Math.floor(time * 10) % 2 === 0 ? 0.5 : 1
    cape.draw(context, PALETTES.guardian)
    drawHero(context, { ...hero, x, y, time, squash, attack: world.attack }, PALETTES.guardian)
    if (power > 0) {
      const color = power === 2 ? COLORS.cyan : COLORS.mint
      glow(context, x, y - 0.7, 1.7, color, 0.35)
      context.strokeStyle = color
      context.globalAlpha = 0.5 + Math.sin(time * 6) * 0.2
      context.lineWidth = 0.05
      context.beginPath()
      context.arc(x, y - 0.7, 1.02, time * 2, time * 2 + 4.6)
      context.stroke()
    }
    context.globalAlpha = 1
  }

  return {
    resize(width, height, ratio) {
      const scale = Math.min(height / 13, width / 13)
      Object.assign(view, { width, height, ratio, scale, columns: width / scale, rows: height / scale })
      chunks.clear()
      backdrop.resize(width, height, ratio)
      moveCamera(1)
    },
    step(dt) {
      if (freeze > 0) {
        freeze -= dt
        return
      }
      time += dt
      const { grounded, vy } = world.hero
      const { x, y } = input.axis()
      stepRooftops(world, { x, down: y > 0.6, jump: input.take('jump'), hold: input.down('jump'), attack: input.down('poder') || input.take('poder') }, dt)
      for (const event of world.events) react[event.type](event)
      world.events.length = 0

      const { hero } = world
      if (!grounded && hero.grounded && vy > 9) {
        squash = 0.7
        particles.burst(hero.x + hero.w / 2, hero.y + hero.h, { count: 7, color: DUST, speed: 3, size: 0.07, life: 0.3, angle: -Math.PI / 2, spread: 2.8 })
      }
      squash -= squash * Math.min(1, dt * 12)
      banner.life -= dt
      cape.step(hero.x + hero.w / 2 - hero.facing * 0.14, hero.y + 0.24, hero.facing, dt, time)
      particles.step(dt)
      shake.step(dt)
      moveCamera(dt)
    },
    draw() {
      const { ratio, scale } = view
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      backdrop.draw(context, view.x * scale, (world.level.height - view.y) * scale, time)
      const [sx, sy] = shake.offset()
      const density = ratio * scale
      context.setTransform(density, 0, 0, density, (sx - view.x) * density, (sy - view.y) * density)
      drawScenery()
      drawActors()
      drawGuardian()
      particles.draw(context)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      particles.drawTexts(context, (x, y) => [(x - view.x) * scale, (y - view.y) * scale], Math.max(15, scale * 0.42))
      backdrop.drawFront(context, time, calm)
    },
    hud() {
      const { lives, collected, total, civilians, power, boss } = world
      return {
        hearts: { value: lives, max: Math.max(world.maxLives, lives), label: 'Vidas' },
        stats: [
          { label: 'Civiles', value: `${civilians.filter(({ saved }) => saved).length}/${civilians.length}` },
          { label: 'Fragmentos', value: `${collected}/${total}` },
          { label: 'Poder', value: POWERS[power] },
        ],
        progress: boss ? null : Math.min(1, world.reached / world.level.goal),
        boss: boss?.health > 0 ? { name: 'Rompetorres', value: boss.health / world.bossHealth } : null,
        banner: banner.life > 0 ? banner.text : null,
        actions: { poder: { disabled: power < 2 } },
      }
    },
    outcome: () => (world.phase !== 'playing' && world.ending === 0 ? scoreRooftops(world) : null),
    dispose() {},
  }
}
