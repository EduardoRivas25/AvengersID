import { createCape, drawHero, PALETTES } from '../engine/figures.js'
import { box, COLORS, createCanvas, createParticles, createShake, glow, line } from '../engine/paint.js'
import { drawVignette } from '../engine/skyline.js'
import { COLUMNS, createDimensions, ROWS, scoreDimensions, stepDimensions } from './logic.js'

const LOOK = {
  a: { color: COLORS.green, pale: COLORS.mint, deep: '#0d3a1d', sky: ['#020704', '#0c3019', '#1b6335'], palette: PALETTES.guardian, name: 'Dimensión verde' },
  b: { color: '#9b6bff', pale: '#d3bcff', deep: '#2b1760', sky: ['#05030c', '#1f1146', '#4a2a96'], palette: PALETTES.violeta, name: 'Dimensión violeta' },
}

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

export function createGame({ canvas, input, sound, seed, calm, difficulty, world = createDimensions(seed, undefined, difficulty) }) {
  let context = canvas.getContext('2d')
  const particles = createParticles(calm)
  const shake = createShake(calm)
  const cape = createCape()
  const view = { width: 1, height: 1, ratio: 1, scale: 30, x: 0, y: 0 }
  // Restos flotantes del fondo, a distintas profundidades.
  const debris = Array.from({ length: 26 }, (_, i) => ({
    x: (i * 0.618) % 1, y: (i * 0.271) % 1, depth: 0.15 + ((i * 7) % 10) / 14, turn: i, sides: 3 + (i % 4), size: 14 + ((i * 13) % 34),
  }))
  let banner = { text: world.rooms[0].hint, life: 4.5 }
  let ripple = null // Onda que descubre la dimensión nueva.
  let squash = 0
  let time = 0

  const react = {
    jump: ({ x, y }) => {
      sound.play('jump')
      squash = -0.5
      particles.burst(x, y + 0.6, { count: 5, color: LOOK[world.dimension].pale, speed: 2.5, size: 0.07, life: 0.3 })
    },
    swap: ({ x, y, dimension }) => {
      sound.play('swap')
      shake.add(0.1)
      ripple = { x, y, life: 0 }
      particles.wave(x, y, 5, LOOK[dimension].pale, 0.5)
      particles.burst(x, y, { count: 22, color: LOOK[dimension].color, speed: 9 })
    },
    deny: ({ x, y }) => {
      sound.play('deny')
      particles.text(x, y - 1, 'Aquí no cabes', COLORS.danger)
    },
    death: ({ x, y }) => {
      sound.play('hurt')
      shake.add(0.4)
      particles.burst(x, y, { count: 36, color: LOOK[world.dimension].pale, speed: 12, life: 0.7 })
      particles.wave(x, y, 3, COLORS.danger)
    },
    enter: ({ x, y }) => {
      cape.reset()
      particles.wave(x, y, 2.4, COLORS.white)
      if (entered !== world.index) {
        entered = world.index
        banner = { text: world.rooms[world.index].hint, life: 4 }
        snap()
      }
    },
    crystal: ({ x, y }) => {
      sound.play('rescue')
      particles.burst(x, y, { count: 30, color: COLORS.cyan, speed: 8 })
      particles.text(x, y - 1, 'Cristal', COLORS.cyan)
    },
    core: ({ x, y }) => {
      sound.play('power')
      particles.burst(x, y, { count: 30, color: COLORS.amber, speed: 9 })
      particles.wave(x, y, 4, COLORS.amber)
      banner = { text: 'Salida abierta', life: 2 }
    },
    exit: ({ x, y }) => {
      sound.play('ring')
      particles.burst(x, y, { count: 44, color: COLORS.white, speed: 10, life: 0.8 })
      for (const radius of [2, 4]) particles.wave(x, y, radius, COLORS.white, 0.6)
    },
    win: () => {
      sound.play('win')
      banner = { text: 'Has cruzado todos los mundos', life: 3 }
    },
    timeout: () => {
      sound.play('lose')
      banner = { text: 'Se acabó el tiempo', life: 3 }
    },
  }
  let entered = 0

  function follow(amount) {
    const columns = view.width / view.scale
    const rows = view.height / view.scale
    const center = world.hero.x + world.hero.w / 2
    const x = columns >= COLUMNS ? (COLUMNS - columns) / 2 : Math.max(0, Math.min(COLUMNS - columns, center - columns / 2))
    // Con pantalla vertical la sala sube para dejar sitio a los mandos.
    const y = rows > ROWS * 1.4 ? (ROWS - rows) * 0.38 : (ROWS - rows) / 2
    view.x += (x - view.x) * amount
    view.y += (y - view.y) * amount
  }
  const snap = () => follow(1)

  function drawBackground() {
    const { width, height } = view
    const { sky, color } = LOOK[world.dimension]
    const gradient = context.createLinearGradient(0, 0, 0, height)
    sky.forEach((stop, i) => gradient.addColorStop(i / 2, stop))
    context.fillStyle = gradient
    context.fillRect(0, 0, width, height)

    const [cx, cy] = [width * 0.5, height * 0.42]
    glow(context, cx, cy, Math.max(width, height) * 0.5, color, 0.35)
    context.save()
    context.globalCompositeOperation = 'lighter'
    context.strokeStyle = color
    for (let i = 0; i < 7; i += 1) {
      context.globalAlpha = 0.16 - i * 0.018
      context.lineWidth = 2
      context.beginPath()
      context.ellipse(cx, cy, 70 + i * i * 22, 40 + i * i * 14, time * 0.05 * (i % 2 ? 1 : -1) + i, 0.4, Math.PI * 1.7)
      context.stroke()
    }
    context.restore()
    for (const { x, y, depth, turn, sides, size } of debris) {
      const px = ((((x - view.x * 0.02 * depth + time * 0.004 * depth) % 1) + 1) % 1) * (width + 120) - 60
      const py = y * height + Math.sin(time * 0.5 + turn) * 14
      context.save()
      context.translate(px, py)
      context.rotate(turn + time * 0.12)
      context.globalAlpha = 0.15 + depth * 0.4
      context.beginPath()
      for (let i = 0; i < sides; i += 1) {
        const angle = (i / sides) * Math.PI * 2
        context.lineTo(Math.cos(angle) * size * depth, Math.sin(angle) * size * depth)
      }
      context.closePath()
      context.fillStyle = sky[1]
      context.fill()
      context.lineWidth = 1.5
      context.strokeStyle = color
      context.stroke()
      context.restore()
    }
  }

  const symbolAt = (column, row) => world.map[row]?.[column] ?? '#'

  function drawSolid(x, y) {
    const { color, deep } = LOOK[world.dimension]
    const fill = context.createLinearGradient(0, y, 0, y + 1)
    fill.addColorStop(0, '#2a332e')
    fill.addColorStop(1, '#141a17')
    context.fillStyle = fill
    context.fillRect(x - 0.01, y - 0.01, 1.02, 1.02)
    context.strokeStyle = '#0a0e0c'
    context.lineWidth = 0.04
    context.strokeRect(x + 0.1, y + 0.1, 0.8, 0.8)
    context.fillStyle = deep
    context.fillRect(x + 0.42, y + 0.42, 0.16, 0.16)
    context.fillStyle = color
    if (symbolAt(x, y - 1) !== '#') context.fillRect(x, y, 1.01, 0.09)
    context.globalAlpha = 0.45
    if (symbolAt(x, y + 1) !== '#') context.fillRect(x, y + 0.94, 1.01, 0.06)
    if (symbolAt(x - 1, y) !== '#') context.fillRect(x, y, 0.06, 1.01)
    if (symbolAt(x + 1, y) !== '#') context.fillRect(x + 0.94, y, 0.06, 1.01)
    context.globalAlpha = 1
  }

  function drawPhase(x, y, dimension) {
    const { color, pale, deep } = LOOK[dimension]
    if (world.dimension === dimension) {
      glow(context, x + 0.5, y + 0.5, 1, color, 0.4)
      const fill = context.createLinearGradient(0, y, 0, y + 1)
      fill.addColorStop(0, color)
      fill.addColorStop(1, deep)
      context.fillStyle = fill
      box(context, x + 0.03, y + 0.03, 0.94, 0.94, 0.1)
      context.fill()
      context.strokeStyle = pale
      context.lineWidth = 0.06
      context.stroke()
    } else {
      context.strokeStyle = color
      context.globalAlpha = 0.65
      context.lineWidth = 0.05
      context.setLineDash([0.16, 0.14])
      box(context, x + 0.08, y + 0.08, 0.84, 0.84, 0.1)
      context.stroke()
      context.setLineDash([])
      context.globalAlpha = 1
    }
  }

  function drawField(x, y, dimension) {
    const { color } = LOOK[dimension]
    if (world.dimension === dimension) {
      glow(context, x + 0.5, y + 0.5, 1.1, color, 0.5)
      for (let i = 0; i < 3; i += 1) {
        const wave = Array.from({ length: 5 }, (_, n) => [x + 0.5 + Math.sin(time * 9 + i * 2 + (y + n / 4) * 3) * 0.26, y + n / 4])
        line(context, wave, 0.07, i === 0 ? '#ffffff' : color)
      }
    } else {
      context.globalAlpha = 0.45
      context.setLineDash([0.1, 0.2])
      line(context, [[x + 0.5, y], [x + 0.5, y + 1]], 0.06, color)
      context.setLineDash([])
      context.globalAlpha = 1
    }
  }

  function drawGem({ column, row }, color, shape) {
    const [x, y] = [column + 0.5, row + 0.5 + Math.sin(time * 3) * 0.08]
    glow(context, x, y, 1.1, color, 0.8)
    context.save()
    context.translate(x, y)
    context.rotate(shape === 'core' ? time : 0)
    context.beginPath()
    const points = shape === 'core' ? 6 : 4
    for (let i = 0; i < points; i += 1) {
      const angle = (i / points) * Math.PI * 2 - Math.PI / 2
      const stretch = shape === 'core' ? 1 : 0.65
      context.lineTo(Math.cos(angle) * 0.36 * stretch, Math.sin(angle) * 0.36)
    }
    context.closePath()
    context.fillStyle = color
    context.fill()
    context.lineWidth = 0.05
    context.strokeStyle = '#ffffff'
    context.stroke()
    context.restore()
  }

  function drawExit({ column, row }) {
    const [x, y] = [column + 0.5, row + 0.35]
    const color = world.open ? COLORS.white : '#5f7266'
    glow(context, x, y, world.open ? 1.8 + Math.sin(time * 4) * 0.2 : 0.8, LOOK[world.dimension].pale, 0.9)
    for (let i = 0; i < 3; i += 1) {
      context.strokeStyle = color
      context.lineWidth = 0.09 - i * 0.02
      context.beginPath()
      context.ellipse(x, y, 0.5 - i * 0.14, 0.82 - i * 0.22, 0, time * (2 + i), time * (2 + i) + 5)
      context.stroke()
    }
  }

  // Lo que no se mueve de la sala se pinta una vez por dimensión y se guarda.
  let still = { key: '', image: null }
  function drawStill() {
    const density = view.scale * view.ratio
    const key = [world.index, world.dimension, density].join()
    if (still.key !== key) {
      const [image, pen] = createCanvas(COLUMNS * density, ROWS * density)
      pen.scale(density, density)
      const screen = context
      context = pen
      for (let y = 0; y < ROWS; y += 1) for (let x = 0; x < COLUMNS; x += 1) if (symbolAt(x, y) === '#') drawSolid(x, y)
      for (let y = 0; y < ROWS; y += 1) {
        for (let x = 0; x < COLUMNS; x += 1) {
          const symbol = symbolAt(x, y)
          if (symbol === 'a' || symbol === 'b') drawPhase(x, y, symbol)
        }
      }
      context = screen
      still = { key, image }
    }
    context.drawImage(still.image, 0, 0, COLUMNS, ROWS)
  }

  function drawRoom() {
    drawStill()
    for (let y = 0; y < ROWS; y += 1) {
      for (let x = 0; x < COLUMNS; x += 1) {
        const symbol = symbolAt(x, y)
        if (symbol === 'A' || symbol === 'B') drawField(x, y, symbol.toLowerCase())
        else if (symbol === '^') {
          glow(context, x + 0.5, y + 0.9, 0.8, COLORS.danger, 0.4)
          context.fillStyle = COLORS.danger
          context.beginPath()
          for (const dx of [0, 0.5]) {
            context.moveTo(x + dx, y + 1)
            context.lineTo(x + dx + 0.25, y + 0.42)
            context.lineTo(x + dx + 0.5, y + 1)
          }
          context.fill()
        } else if (symbol === 'D' && !world.open) {
          context.fillStyle = '#4a3a14'
          context.fillRect(x + 0.15, y, 0.7, 1.01)
          context.fillStyle = COLORS.amber
          context.fillRect(x + 0.44, y, 0.12, 1.01)
          glow(context, x + 0.5, y + 0.5, 0.8, COLORS.amber, 0.4)
        }
      }
    }
    if (!world.crystalTaken) drawGem(world.crystal, COLORS.cyan, 'crystal')
    if (!world.open) drawGem(world.core, COLORS.amber, 'core')
    drawExit(world.exit)

    const { hero } = world
    if (world.respawn > 0 || world.leaving > 0 || world.phase !== 'playing') return
    const { palette } = LOOK[world.dimension]
    const pose = { ...hero, x: hero.x + hero.w / 2, y: hero.y + hero.h, time, squash }
    glow(context, pose.x, pose.y - 0.7, 1.5, LOOK[world.dimension].color, 0.4)
    cape.draw(context, palette)
    drawHero(context, pose, palette)
  }

  return {
    resize(width, height, ratio) {
      // Cabe la sala entera; en pantallas estrechas se ven al menos 12 columnas y la cámara sigue al héroe.
      // Con el móvil en horizontal se deja sitio a los lados para los mandos táctiles.
      const sides = width > height && window.matchMedia('(pointer: coarse)').matches ? 350 : 0
      const scale = sides ? Math.min(height / ROWS, Math.max(width - sides, width * 0.55) / COLUMNS) : Math.min(height / ROWS, Math.max(width / COLUMNS, Math.min(width / 12, (height * 0.62) / ROWS)))
      Object.assign(view, { width, height, ratio, scale })
      snap()
    },
    step(dt) {
      time += dt
      const { grounded, vy } = world.hero
      const { x } = input.axis()
      stepDimensions(world, { x, jump: input.take('jump'), hold: input.down('jump'), swap: input.take('cambiar') }, dt)
      for (const event of world.events) react[event.type](event)
      world.events.length = 0
      const { hero } = world
      if (!grounded && hero.grounded && vy > 9) squash = 0.7
      squash -= squash * Math.min(1, dt * 12)
      banner.life -= dt
      if (ripple && (ripple.life += dt) > 0.4) ripple = null
      cape.step(hero.x + hero.w / 2 - hero.facing * 0.14, hero.y + 0.24, hero.facing, dt, time)
      particles.step(dt)
      shake.step(dt)
      follow(Math.min(1, dt * 7))
    },
    draw() {
      const { ratio, scale, width, height } = view
      const density = ratio * scale
      const [sx, sy] = shake.offset()
      const paint = () => {
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        drawBackground()
        context.setTransform(density, 0, 0, density, (sx - view.x) * density, (sy - view.y) * density)
        drawRoom()
      }
      if (ripple && !calm) {
        // La dimensión anterior se ve fuera del círculo que crece desde el héroe.
        const { dimension } = world
        world.dimension = dimension === 'a' ? 'b' : 'a'
        paint()
        world.dimension = dimension
        context.save()
        context.setTransform(density, 0, 0, density, (sx - view.x) * density, (sy - view.y) * density)
        context.beginPath()
        context.arc(ripple.x, ripple.y, (ripple.life / 0.4) ** 1.5 * 30, 0, Math.PI * 2)
        context.clip()
        paint()
        context.restore()
      } else paint()
      context.setTransform(density, 0, 0, density, (sx - view.x) * density, (sy - view.y) * density)
      particles.draw(context)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      particles.drawTexts(context, (x, y) => [(x - view.x) * scale, (y - view.y) * scale], Math.max(15, scale * 0.42))
      drawVignette(context, width, height)
    },
    hud: () => ({
      stats: [
        { label: 'Sala', value: `${world.index + 1}/${world.rooms.length}` },
        { label: 'Cristales', value: world.crystals + (world.crystalTaken && world.leaving === 0 ? 1 : 0) },
        { label: 'Caídas', value: world.deaths },
        { label: 'Tiempo', value: clock(Math.max(0, world.limit - world.time)) },
      ],
      progress: world.cleared / world.rooms.length,
      banner: banner.life > 0 ? banner.text : null,
      actions: { cambiar: { active: world.dimension === 'b' } },
    }),
    outcome: () => (world.phase !== 'playing' && world.ending === 0 ? scoreDimensions(world) : null),
    dispose() {},
  }
}
