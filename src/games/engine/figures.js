// Personajes de diseño propio dibujados con trazos, sin imágenes. Miden casilla y media de alto
// y su origen está entre los pies.
import { box, COLORS, glow, line } from './paint.js'

export const PALETTES = {
  guardian: { suit: '#cfe3d6', dark: '#5b8a6d', trim: '#ffffff', light: '#8dffa8', cape: '#3ddc63', capeDark: '#1c7a36', visor: '#0fa844', crest: 'faro' },
  violeta: { suit: '#dcd2f2', dark: '#7a66ad', trim: '#ffffff', light: '#c9adff', cape: '#a57bff', capeDark: '#5a3bb0', visor: '#6a35e8', crest: 'faro' },
  arquera: { suit: '#256b78', dark: '#123a45', trim: '#9defff', light: '#6fe9ff', cape: '#2b8fa3', capeDark: '#154d5a', crest: 'plumas' },
  coloso: { suit: '#8a5a26', dark: '#4a2e12', trim: '#ffd78a', light: '#ffc861', cape: '#b3742f', capeDark: '#5c3915', crest: 'roca' },
  tejedora: { suit: '#6a3f9c', dark: '#38205a', trim: '#e0c8ff', light: '#b48cff', cape: '#8f5fd0', capeDark: '#452a72', crest: 'hilos' },
  sanadora: { suit: '#b9cdbf', dark: '#5f7266', trim: '#ffffff', light: '#8dffa8', cape: '#eaf1ec', capeDark: '#8fa597', visor: '#0fa844', crest: 'ramas' },
}

// Lo que distingue la silueta de cada héroe. Se dibuja alrededor de la cabeza, con el origen en la cadera.
const CRESTS = {
  // Faro: un arco de luz abierto sobre el casco.
  faro(context, palette, time) {
    context.lineWidth = 0.05
    context.strokeStyle = palette.light
    context.beginPath()
    context.arc(0, -0.82, 0.31, Math.PI * 1.08, Math.PI * 1.72)
    context.stroke()
    glow(context, 0, -1.14, 0.26 + Math.sin(time * 3) * 0.03, palette.light, 0.8)
  },
  // Brisa: tres plumas largas que ondean hacia atrás.
  plumas(context, palette, time) {
    for (let i = 0; i < 3; i += 1) {
      const sway = Math.sin(time * 4 + i) * 0.05
      line(context, [[-0.1, -0.9 + i * 0.07], [-0.34, -1.08 + i * 0.16 + sway], [-0.62, -1.04 + i * 0.22 + sway * 2]], 0.09 - i * 0.015, i === 1 ? palette.trim : palette.cape)
    }
  },
  // Cantil: hombros y cresta de roca.
  roca(context, palette) {
    for (const [x, y, size] of [[-0.32, -0.5, 0.2], [0.3, -0.5, 0.2], [-0.12, -1, 0.13], [0.06, -1.03, 0.15]]) {
      context.fillStyle = palette.dark
      context.beginPath()
      for (const [dx, dy] of [[-1, 0.5], [-0.7, -0.6], [0.1, -1], [0.9, -0.4], [0.8, 0.6]]) context.lineTo(x + dx * size, y + dy * size)
      context.fill()
      line(context, [[x - 0.6 * size, y - 0.5 * size], [x + 0.1 * size, y - 0.85 * size]], 0.035, palette.trim)
    }
  },
  // Urdimbre: hilos de energía que giran a su alrededor.
  hilos(context, palette, time) {
    context.lineWidth = 0.035
    for (let i = 0; i < 3; i += 1) {
      context.strokeStyle = i === 1 ? palette.trim : palette.light
      context.beginPath()
      context.ellipse(0, -0.82, 0.42, 0.13, i * 1.05 + time * 0.5, 0, Math.PI * 1.5)
      context.stroke()
    }
  },
  // Savia: ramas con brotes que crecen del casco.
  ramas(context, palette, time) {
    for (const side of [-1, 1]) {
      line(context, [[side * 0.09, -0.96], [side * 0.2, -1.14], [side * 0.17, -1.32]], 0.05, palette.dark)
      line(context, [[side * 0.2, -1.14], [side * 0.36, -1.22]], 0.045, palette.dark)
      for (const [x, y] of [[0.17, -1.34], [0.38, -1.23]]) glow(context, side * x, y, 0.15 + Math.sin(time * 3 + x * 20) * 0.02, '#8dffa8')
    }
  },
}

const limb = (x, y, angle, bend, upper, lower) => {
  const kneeX = x + Math.sin(angle) * upper
  const kneeY = y + Math.cos(angle) * upper
  return [[x, y], [kneeX, kneeY], [kneeX + Math.sin(angle - bend) * lower, kneeY + Math.cos(angle - bend) * lower]]
}

function legs({ grounded, vx, vy, stride, time }) {
  if (!grounded) return vy < 0 ? [[0.75, 1.5], [-0.35, 0.5]] : [[0.5, 0.7], [-0.55, 0.9]]
  if (Math.abs(vx) < 0.4) {
    const sway = Math.sin(time * 2.4) * 0.02
    return [[0.14 + sway, 0.08], [-0.14 - sway, 0.08]]
  }
  const reach = Math.min(1, Math.abs(vx) / 7)
  const swing = (phase) => [Math.sin(phase) * 0.85 * reach, (0.35 + Math.max(0, Math.cos(phase)) * 1.1) * reach]
  return [swing(stride * 2.1), swing(stride * 2.1 + Math.PI)]
}

// `pose`: { x, y, facing, vx, vy, grounded, stride, time, attack (0 a 1), squash, scale, accessory }.
export function drawHero(context, pose, palette) {
  const { x, y, facing = 1, vx = 0, time, attack = 0, squash = 0, scale = 1, grounded = true, accessory } = pose
  const full = { vy: 0, stride: 0, ...pose, vx, grounded }
  const [front, back] = legs(full)
  const running = grounded && Math.abs(vx) > 0.4
  const bob = running ? Math.abs(Math.sin(full.stride * 2.1)) * 0.07 : Math.sin(time * 2.4) * 0.015
  const lean = running ? Math.min(0.2, Math.abs(vx) / 45) : grounded ? 0 : 0.1

  context.save()
  context.translate(x, y)
  context.scale(facing * scale * (1 + squash * 0.3), scale * (1 - squash * 0.3))
  const hip = -0.6 - bob

  line(context, limb(-0.06, hip, back[0], back[1], 0.32, 0.32), 0.19, palette.dark)
  const backArm = running ? -front[0] * 0.9 : grounded ? -0.25 : -1.5
  context.save()
  context.translate(0, hip)
  context.rotate(lean)
  line(context, limb(-0.16, -0.46, backArm, -0.6, 0.25, 0.24), 0.15, palette.dark)
  context.restore()
  line(context, limb(0.06, hip, front[0], front[1], 0.32, 0.32), 0.2, palette.suit)

  // Tronco, brazo y cabeza giran juntos con la inclinación del cuerpo.
  context.translate(0, hip)
  context.rotate(lean)
  const torso = context.createLinearGradient(-0.25, 0, 0.28, 0)
  torso.addColorStop(0, palette.dark)
  torso.addColorStop(0.65, palette.suit)
  torso.addColorStop(1, palette.trim)
  context.fillStyle = torso
  context.beginPath()
  context.moveTo(-0.15, 0.06)
  context.lineTo(-0.27, -0.5)
  context.quadraticCurveTo(0, -0.64, 0.27, -0.5)
  context.lineTo(0.15, 0.06)
  context.closePath()
  context.fill()
  context.fillStyle = palette.dark
  context.fillRect(-0.16, -0.05, 0.32, 0.08)
  context.fillStyle = palette.visor ?? '#ffffff'
  context.beginPath()
  context.moveTo(0.06, -0.42)
  context.lineTo(0.15, -0.31)
  context.lineTo(0.06, -0.2)
  context.lineTo(-0.03, -0.31)
  context.fill()
  glow(context, 0.06, -0.31, 0.36, palette.light, 0.6)

  context.fillStyle = palette.suit
  context.beginPath()
  context.ellipse(0.02, -0.78, 0.2, 0.22, 0, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = palette.dark
  context.beginPath()
  context.ellipse(-0.04, -0.82, 0.17, 0.17, 0, Math.PI * 0.8, Math.PI * 1.9)
  context.fill()
  context.fillStyle = palette.visor ?? '#ffffff'
  box(context, 0.01, -0.85, 0.21, 0.1, 0.045)
  context.fill()
  glow(context, 0.14, -0.79, 0.28, palette.light, 0.6)

  CRESTS[palette.crest]?.(context, palette, time)

  const swing = running ? -back[0] * 0.9 : grounded ? 0.2 : 1.2
  const arm = attack > 0 ? 1.57 : swing
  const points = limb(0.16, -0.46, arm, attack > 0 ? 0 : -0.7, 0.25, 0.26)
  line(context, points, 0.16, palette.suit)
  const [handX, handY] = points[2]
  context.fillStyle = palette.trim
  context.beginPath()
  context.arc(handX, handY, 0.085, 0, Math.PI * 2)
  context.fill()
  if (attack > 0) glow(context, handX, handY, 0.7 * attack, palette.light)

  if (accessory === 'arco') {
    context.lineWidth = 0.06
    context.strokeStyle = palette.trim
    context.beginPath()
    context.arc(handX - 0.16, handY, 0.42, -1.1, 1.1)
    context.stroke()
    line(context, [[handX + 0.03, handY - 0.37], [handX - 0.16 * attack, handY], [handX + 0.03, handY + 0.37]], 0.02, '#ffffff')
  } else if (accessory === 'baston') {
    line(context, [[handX, handY + 0.55], [handX, handY - 0.6]], 0.06, palette.trim)
    glow(context, handX, handY - 0.68, 0.45, palette.light)
    context.fillStyle = '#ffffff'
    context.beginPath()
    context.arc(handX, handY - 0.68, 0.09, 0, Math.PI * 2)
    context.fill()
  } else if (accessory === 'escudo') {
    context.fillStyle = palette.dark
    box(context, handX - 0.02, handY - 0.5, 0.2, 0.95, 0.1)
    context.fill()
    context.lineWidth = 0.05
    context.strokeStyle = palette.trim
    context.stroke()
    glow(context, handX + 0.1, handY, 0.4, palette.light, 0.7)
  }
  context.restore()
}

// Capa de tela: una cadena de puntos que cuelga del cuello y arrastra el movimiento.
export function createCape(segments = 6, length = 0.17) {
  let points = null
  return {
    reset() {
      points = null
    },
    step(x, y, facing, dt, time) {
      points ??= Array.from({ length: segments }, (_, i) => ({ x: x - facing * i * 0.05, y: y + i * length, px: x, py: y + i * length }))
      points[0].x = x
      points[0].y = y
      for (let i = 1; i < points.length; i += 1) {
        const p = points[i]
        const drag = 1 - 5 * dt
        const vx = (p.x - p.px) * drag
        const vy = (p.y - p.py) * drag
        p.px = p.x
        p.py = p.y
        p.x += vx - facing * (5 + Math.sin(time * 5 + i) * 4) * dt * dt
        p.y += vy + 22 * dt * dt
      }
      for (let pass = 0; pass < 3; pass += 1) {
        for (let i = 1; i < points.length; i += 1) {
          const a = points[i - 1]
          const b = points[i]
          const distance = Math.hypot(b.x - a.x, b.y - a.y) || 1e-3
          const pull = (distance - length) / distance
          b.x -= (b.x - a.x) * pull
          b.y -= (b.y - a.y) * pull
        }
      }
    },
    draw(context, palette) {
      if (!points) return
      const left = []
      const right = []
      points.forEach((p, i) => {
        const next = points[Math.min(points.length - 1, i + 1)]
        const previous = points[Math.max(0, i - 1)]
        const angle = Math.atan2(next.y - previous.y, next.x - previous.x) + Math.PI / 2
        const width = 0.12 + (i / points.length) * 0.24
        left.push([p.x + Math.cos(angle) * width, p.y + Math.sin(angle) * width])
        right.unshift([p.x - Math.cos(angle) * width, p.y - Math.sin(angle) * width])
      })
      const end = points.at(-1)
      const fill = context.createLinearGradient(points[0].x, points[0].y, end.x, end.y + 0.01)
      fill.addColorStop(0, palette.capeDark)
      fill.addColorStop(1, palette.cape)
      context.fillStyle = fill
      context.beginPath()
      ;[...left, ...right].forEach(([px, py], i) => (i === 0 ? context.moveTo(px, py) : context.lineTo(px, py)))
      context.closePath()
      context.fill()
    },
  }
}

// Nadir, el villano: un manto de esquirlas negras sin piernas, con un eclipse por rostro.
export function drawNadir(context, { x, y, facing = -1, time, scale = 1, charge = 0, hurt = 0 }) {
  context.save()
  context.translate(x, y - (0.25 + Math.sin(time * 1.8) * 0.1) * scale)
  context.scale(facing * scale, scale)
  glow(context, 0, -2.4, 2.6 + charge, COLORS.danger, 0.4)
  for (let i = 0; i < 9; i += 1) {
    const t = i / 8 - 0.5
    const sway = Math.sin(time * 2 + i * 1.3) * 0.12
    const fill = context.createLinearGradient(0, -2.2, 0, 0)
    fill.addColorStop(0, i % 2 ? '#3a2230' : '#271724')
    fill.addColorStop(1, '#0b070b')
    context.fillStyle = fill
    context.beginPath()
    context.moveTo(t * 0.7 - 0.16, -2.15)
    context.lineTo(t * 0.7 + 0.16, -2.15)
    context.lineTo(t * 2.5 + 0.2 + sway, -0.5 - Math.abs(t) * 0.5)
    context.lineTo(t * 2.1 + sway, 0.1 - Math.abs(t) * 0.7)
    context.lineTo(t * 2.1 - 0.24 + sway, -0.6)
    context.fill()
    line(context, [[t * 0.8, -1.9], [t * 2.1 + sway, -0.1 - Math.abs(t) * 0.6]], 0.025, `${COLORS.danger}88`)
  }
  // Manos sueltas, hechas de tres esquirlas.
  for (const side of [-1, 1]) {
    const hx = side * (1.15 + charge * 0.15)
    const hy = -1.45 - charge * 0.7 + Math.sin(time * 2.2 + side) * 0.08
    for (let i = -1; i <= 1; i += 1) line(context, [[hx, hy + 0.18], [hx + i * 0.16, hy - 0.2]], 0.1, '#4a2c3a')
    glow(context, hx, hy, 0.35 + charge * 0.6, COLORS.danger, 0.9)
  }
  // El eclipse: disco negro con corona desigual y una grieta vertical.
  const corona = 0.5 + Math.sin(time * 5) * 0.02
  for (let i = 0; i < 14; i += 1) {
    const angle = (i / 14) * Math.PI * 2 + time * 0.15
    const reach = corona + 0.12 + (i % 3) * 0.1
    line(context, [[Math.cos(angle) * corona, -2.65 + Math.sin(angle) * corona], [Math.cos(angle) * reach, -2.65 + Math.sin(angle) * reach]], 0.05, COLORS.amber)
  }
  glow(context, 0, -2.65, 1.1, COLORS.danger)
  context.fillStyle = '#0a0508'
  context.strokeStyle = '#ffd9b0'
  context.lineWidth = 0.07
  context.beginPath()
  context.arc(0, -2.65, corona, 0, Math.PI * 2)
  context.fill()
  context.stroke()
  line(context, [[0.06, -2.95], [-0.04, -2.72], [0.05, -2.58], [-0.03, -2.35]], 0.07, '#fff1dc')
  if (hurt > 0) glow(context, 0, -1.7, 2.2, '#ffffff', 0.8)
  context.restore()
}

export function drawCivilian(context, x, y, time, scale = 1) {
  context.save()
  context.translate(x, y)
  context.scale(scale, scale)
  const wave = Math.sin(time * 7) * 0.35
  line(context, [[-0.07, -0.4], [-0.1, 0]], 0.12, '#4b5a70')
  line(context, [[0.07, -0.4], [0.1, 0]], 0.12, '#4b5a70')
  context.fillStyle = COLORS.amber
  box(context, -0.17, -0.84, 0.34, 0.48, 0.11)
  context.fill()
  line(context, [[0.14, -0.75], [0.3, -0.98], [0.3 + wave * 0.4, -1.22]], 0.09, '#f2d3ad')
  line(context, [[-0.14, -0.75], [-0.26, -0.5]], 0.09, '#f2d3ad')
  context.fillStyle = '#f2d3ad'
  context.beginPath()
  context.arc(0, -1, 0.15, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = '#3b2a20'
  context.beginPath()
  context.arc(0, -1.04, 0.155, Math.PI, Math.PI * 2)
  context.fill()
  context.restore()
}

const eye = (context, x, y, radius, color) => {
  context.fillStyle = '#ffffff'
  context.beginPath()
  context.arc(x, y, radius, 0, Math.PI * 2)
  context.fill()
  glow(context, x, y, radius * 5, color)
}

const METAL = ['#6d7f74', '#36443b', '#18211b']

function metal(context, top, bottom) {
  const fill = context.createLinearGradient(0, top, 0, bottom)
  METAL.forEach((color, i) => fill.addColorStop(i / 2, color))
  return fill
}

// Robots enemigos. El origen está en el centro de su base.
export function drawBot(context, options) {
  const { type, x, y, facing = -1, time, hurt = 0, scale = 1, charge = 0 } = options
  if (type === 'nadir') {
    drawNadir(context, options)
    return
  }
  const color = type === 'spiker' || type === 'boss' ? COLORS.danger : COLORS.amber
  context.save()
  context.translate(x, y)
  context.scale(facing * scale, scale)

  if (type === 'flyer') {
    const tilt = Math.sin(time * 3) * 0.12
    context.translate(0, -0.45)
    context.rotate(tilt)
    glow(context, 0, 0.35, 0.6, COLORS.danger, 0.7)
    context.fillStyle = metal(context, -0.35, 0.35)
    context.beginPath()
    context.ellipse(0, 0, 0.5, 0.3, 0, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = '#0c110e'
    context.beginPath()
    context.ellipse(0.12, 0.02, 0.24, 0.15, 0, 0, Math.PI * 2)
    context.fill()
    eye(context, 0.2, 0.02, 0.08, color)
    const blur = 0.45 + Math.abs(Math.sin(time * 40)) * 0.15
    line(context, [[-0.35 - blur / 2, -0.36], [-0.35 + blur / 2, -0.36]], 0.05, '#b9c7be88')
    line(context, [[0.35 - blur / 2, -0.36], [0.35 + blur / 2, -0.36]], 0.05, '#b9c7be88')
    line(context, [[-0.35, -0.34], [-0.3, -0.18]], 0.06, METAL[0])
    line(context, [[0.35, -0.34], [0.3, -0.18]], 0.06, METAL[0])
  } else if (type === 'turret') {
    context.fillStyle = metal(context, -0.5, 0)
    box(context, -0.45, -0.4, 0.9, 0.4, [0.18, 0.18, 0, 0])
    context.fill()
    context.fillStyle = metal(context, -0.95, -0.35)
    context.beginPath()
    context.arc(0, -0.5, 0.34, 0, Math.PI * 2)
    context.fill()
    line(context, [[0.15, -0.55], [0.62, -0.55]], 0.18, METAL[1])
    glow(context, 0.66, -0.55, 0.2 + charge * 0.6, COLORS.danger)
    eye(context, 0.08, -0.62, 0.07, color)
  } else if (type === 'boss') {
    const step = Math.sin(time * 4) * 0.12
    for (const side of [-1, 1]) {
      line(context, [[side * 0.7, -1.1], [side * 0.95, -0.6], [side * 0.85 + step * side, -0.15]], 0.42, METAL[1])
      context.fillStyle = METAL[0]
      box(context, side * 0.85 - 0.4 + step * side, -0.26, 0.8, 0.26, 0.08)
      context.fill()
    }
    context.fillStyle = metal(context, -3.1, -0.8)
    context.beginPath()
    context.moveTo(-1.15, -2.5)
    context.quadraticCurveTo(0, -3.2, 1.15, -2.5)
    context.lineTo(0.85, -0.95)
    context.lineTo(-0.85, -0.95)
    context.closePath()
    context.fill()
    context.lineWidth = 0.06
    context.strokeStyle = COLORS.danger
    context.stroke()
    for (const side of [-1, 1]) line(context, [[side * 1.1, -2.4], [side * 1.55, -1.8], [side * 1.4 + charge * 0.3, -1.1 - charge * 0.5]], 0.36, METAL[1])
    context.fillStyle = '#0c110e'
    box(context, -0.55, -2.55, 1.2, 0.5, 0.2)
    context.fill()
    eye(context, 0.3, -2.3, 0.13, COLORS.danger)
    eye(context, -0.15, -2.3, 0.1, COLORS.danger)
    glow(context, 0, -1.6, 0.7 + charge * 0.9, COLORS.danger, 0.8)
    context.fillStyle = '#ffd9cc'
    context.beginPath()
    context.arc(0, -1.6, 0.2 + charge * 0.12, 0, Math.PI * 2)
    context.fill()
  } else {
    const step = Math.sin(time * 9)
    line(context, [[-0.18, -0.3], [-0.2 + step * 0.14, -0.05]], 0.16, METAL[1])
    line(context, [[0.18, -0.3], [0.2 - step * 0.14, -0.05]], 0.16, METAL[1])
    context.fillStyle = metal(context, -0.95, -0.2)
    box(context, -0.42, -0.88 + Math.abs(step) * 0.03, 0.84, 0.66, 0.22)
    context.fill()
    context.fillStyle = '#0c110e'
    box(context, -0.18, -0.72, 0.56, 0.26, 0.12)
    context.fill()
    eye(context, 0.2, -0.59, 0.07, color)
    eye(context, 0.0, -0.59, 0.055, color)
    if (type === 'spiker') {
      context.fillStyle = COLORS.danger
      for (let i = -1; i <= 1; i += 1) {
        context.beginPath()
        context.moveTo(i * 0.26 - 0.13, -0.85)
        context.lineTo(i * 0.26, -1.22)
        context.lineTo(i * 0.26 + 0.13, -0.85)
        context.fill()
      }
      glow(context, 0, -1, 0.6, COLORS.danger, 0.5)
    } else {
      line(context, [[-0.2, -0.86], [-0.26, -1.06]], 0.05, METAL[0])
      eye(context, -0.26, -1.08, 0.04, color)
    }
  }
  if (hurt > 0) glow(context, 0, type === 'boss' ? -1.7 : -0.5, type === 'boss' ? 2.4 : 0.9, '#ffffff', 0.8)
  context.restore()
}
