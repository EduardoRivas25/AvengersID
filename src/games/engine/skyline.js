import { createRandom } from '../../utils/random.js'
import { COLORS, createCanvas, glow } from './paint.js'

// Ciudad nocturna de fondo, en varias capas que se mueven a distinta velocidad.
const LAYERS = [
  { speed: 0.08, height: 0.62, width: [46, 92], fill: ['#1a4a2e', '#0c2415'], lights: 0.1, seed: 3 },
  { speed: 0.18, height: 0.48, width: [60, 120], fill: ['#113220', '#081a0f'], lights: 0.2, seed: 8 },
  { speed: 0.36, height: 0.3, width: [80, 170], fill: ['#0a1f12', '#040b07'], lights: 0.26, seed: 21 },
]
const LAYER_WIDTH = 1600

function paintLayer({ height, width, fill, lights, seed }, screenHeight, ratio) {
  const random = createRandom(seed)
  const tall = screenHeight * height
  const [image, context] = createCanvas(LAYER_WIDTH * ratio, tall * ratio)
  context.scale(ratio, ratio)
  let x = 0
  while (x < LAYER_WIDTH - 20) {
    const w = Math.min(LAYER_WIDTH - x, width[0] + random() * (width[1] - width[0]))
    const h = tall * (0.35 + random() * 0.6)
    const y = tall - h
    const shade = context.createLinearGradient(0, y, 0, tall)
    shade.addColorStop(0, fill[0])
    shade.addColorStop(1, fill[1])
    context.fillStyle = shade
    context.fillRect(x, y, w - 3, h)
    if (random() > 0.55) {
      // Edificio partido: remate en dientes de sierra.
      context.beginPath()
      context.moveTo(x, y + 1)
      for (let i = 0; i <= 5; i += 1) context.lineTo(x + ((w - 3) * i) / 5, y - (i === 5 ? 0 : random() * 34))
      context.lineTo(x + w - 3, y + 1)
      context.fill()
      if (random() > 0.5) glow(context, x + w / 2, y, 46, COLORS.danger, 0.5)
    } else if (random() > 0.5) context.fillRect(x + w * 0.2, y - 14, w * 0.5, 14)
    if (random() > 0.6) {
      context.fillRect(x + w / 2 - 1, y - 46, 2, 46)
      context.fillStyle = COLORS.danger
      context.fillRect(x + w / 2 - 2, y - 48, 4, 4)
    }
    for (let wy = y + 10; wy < tall - 6; wy += 13) {
      for (let wx = x + 7; wx < x + w - 12; wx += 11) {
        if (random() > lights) continue
        context.fillStyle = random() > 0.75 ? '#ffc86177' : '#8dffa855'
        context.fillRect(wx, wy, 5, 7)
      }
    }
    x += w
  }
  return { image, height: tall }
}

// Grieta en el cielo: un rayo ancho y fijo del que sale luz de otro mundo.
function paintRift(context, width, height, random) {
  const points = Array.from({ length: 15 }, (_, i) => [width * (0.02 + i * 0.072), height * (0.36 - i * 0.02 + (random() - 0.5) * 0.09)])
  const thick = (i) => Math.sin((i / 14) * Math.PI) * height * 0.022
  for (const i of [3, 6, 9, 11]) {
    glow(context, points[i][0], points[i][1], height * 0.3, COLORS.danger, 0.16)
    let [bx, by] = points[i]
    context.beginPath()
    context.moveTo(bx, by)
    for (let n = 0; n < 4; n += 1) context.lineTo((bx += (random() - 0.35) * 46), (by += (i % 2 ? 1 : -1) * (12 + random() * 22)))
    context.strokeStyle = '#ff9a6a77'
    context.lineWidth = 1.6
    context.stroke()
  }
  const fill = context.createLinearGradient(0, 0, width, 0)
  fill.addColorStop(0, '#ff6b4a00')
  fill.addColorStop(0.3, '#ff8a5c')
  fill.addColorStop(0.6, '#ffe0b0')
  fill.addColorStop(1, '#ff6b4a00')
  context.fillStyle = fill
  context.beginPath()
  points.forEach(([px, py], i) => context.lineTo(px, py - thick(i)))
  points.toReversed().forEach(([px, py], i) => context.lineTo(px, py + thick(14 - i) * 0.6))
  context.fill()
}

// Otro mundo a punto de chocar: un planeta partido, con el núcleo al aire y trozos sueltos.
function paintBrokenWorld(context, x, y, radius, random) {
  glow(context, x, y, radius * 4, COLORS.green, 0.5)
  glow(context, x + radius * 0.5, y + radius * 0.2, radius * 2.4, COLORS.danger, 0.75)
  const crack = [[0.42, -1.1], [0.2, -0.62], [0.46, -0.3], [0.12, 0.02], [0.4, 0.36], [0.08, 0.66], [0.3, 1.1]]
  const half = (side, shift) => {
    context.save()
    context.translate(x + shift * radius, y + shift * radius * 0.25)
    context.rotate(shift * 0.35)
    context.beginPath()
    for (const [cx, cy] of crack) context.lineTo(cx * radius, cy * radius)
    context.lineTo(side * 1.3 * radius, 1.2 * radius)
    context.lineTo(side * 1.3 * radius, -1.2 * radius)
    context.clip()
    const globe = context.createRadialGradient(-radius * 0.4, -radius * 0.4, radius * 0.1, 0, 0, radius)
    globe.addColorStop(0, '#e9fff0')
    globe.addColorStop(0.55, '#8cc9a0')
    globe.addColorStop(1, '#2c6a45')
    context.fillStyle = globe
    context.beginPath()
    context.arc(0, 0, radius, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = '#2f7a4c88'
    for (const [dx, dy, w, h] of [[-0.45, -0.2, 0.36, 0.2], [-0.15, 0.42, 0.3, 0.16], [-0.6, 0.3, 0.16, 0.2], [0.65, -0.15, 0.2, 0.3], [0.6, 0.42, 0.2, 0.12]]) {
      context.beginPath()
      context.ellipse(dx * radius, dy * radius, w * radius, h * radius, dx * 2, 0, Math.PI * 2)
      context.fill()
    }
    context.beginPath()
    for (const [cx, cy] of crack) context.lineTo(cx * radius, cy * radius)
    context.lineWidth = radius * 0.14
    context.strokeStyle = '#ff8a5c'
    context.stroke()
    context.lineWidth = radius * 0.05
    context.strokeStyle = '#fff0d0'
    context.stroke()
    context.restore()
  }
  half(-1, 0)
  half(1, 0.2)
  for (let i = 0; i < 16; i += 1) {
    const reach = radius * (1.15 + random() * 0.9)
    const angle = -1.1 + random() * 2.4
    const size = radius * (0.03 + random() * 0.09)
    context.fillStyle = i % 3 ? '#4f8f69' : '#ff8a5c'
    context.beginPath()
    for (let n = 0; n < 5; n += 1) context.lineTo(x + Math.cos(angle) * reach + Math.cos(n * 1.26 + i) * size, y + Math.sin(angle) * reach + Math.sin(n * 1.26 + i) * size * (0.6 + random() * 0.5))
    context.fill()
  }
}

function paintSky(width, height) {
  const [image, context] = createCanvas(width, height)
  const gradient = context.createLinearGradient(0, 0, 0, height)
  gradient.addColorStop(0, '#020604')
  gradient.addColorStop(0.4, '#0a2415')
  gradient.addColorStop(0.72, '#22693c')
  gradient.addColorStop(1, '#081a0e')
  context.fillStyle = gradient
  context.fillRect(0, 0, width, height)
  const random = createRandom(5)
  for (let i = 0; i < 130; i += 1) {
    context.fillStyle = `rgb(210 255 225 / ${0.15 + random() * 0.5})`
    const dot = random() * 1.6 + 0.4
    context.fillRect(random() * width, random() * height * 0.5, dot, dot)
  }
  const radius = Math.min(width, height) * 0.14
  const x = width * 0.76
  const y = height * 0.24
  paintRift(context, width, height, random)
  paintBrokenWorld(context, x, y, radius, random)
  return image
}

function drawAurora(context, width, height, time) {
  const edge = Math.ceil(width / 60) * 60 + 60
  context.save()
  context.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 3; i += 1) {
    const y = height * (0.2 + i * 0.07) + Math.sin(time * 0.3 + i) * 12
    const band = context.createLinearGradient(0, y - 70, 0, y + 70)
    band.addColorStop(0, '#3ddc6300')
    band.addColorStop(0.5, '#3ddc631c')
    band.addColorStop(1, '#3ddc6300')
    context.fillStyle = band
    context.beginPath()
    for (let x = -60; x <= edge; x += 60) context.lineTo(x, y - 70 + Math.sin(x / 190 + time * 0.4 + i * 2) * 34)
    for (let x = edge; x >= -60; x -= 60) context.lineTo(x, y + 70 + Math.sin(x / 150 + time * 0.3 + i) * 34)
    context.fill()
  }
  context.restore()
}

let vignette = null

// La viñeta se pinta una vez, en pequeño, y luego solo se estira.
export function drawVignette(context, width, height) {
  if (!vignette || vignette.width !== width || vignette.height !== height) {
    const [image, pen] = createCanvas(width / 4, height / 4)
    pen.scale(0.25, 0.25)
    paintVignette(pen, width, height)
    vignette = { image, width, height }
  }
  context.drawImage(vignette.image, 0, 0, width, height)
}

function paintVignette(context, width, height) {
  const [near, far] = [Math.min(width, height) * 0.45, Math.max(width, height) * 0.75]
  const shade = context.createRadialGradient(width / 2, height / 2, near, width / 2, height / 2, far)
  shade.addColorStop(0, '#05070600')
  shade.addColorStop(1, '#050706b0')
  context.fillStyle = shade
  context.fillRect(0, 0, width, height)
}

function paintMist(color) {
  const [image, context] = createCanvas(1, 64)
  const fog = context.createLinearGradient(0, 0, 0, 64)
  fog.addColorStop(0, `${color}00`)
  fog.addColorStop(1, `${color}66`)
  context.fillStyle = fog
  context.fillRect(0, 0, 1, 64)
  return image
}

export function createBackdrop() {
  const mists = ['#2a7a45', '#2a7a45', '#0b2a18'].map(paintMist)
  let sky = null
  let layers = []
  let width = 1
  let height = 1
  const embers = Array.from({ length: 70 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, speed: 0.8 + (i % 5) * 0.16 }))

  return {
    resize(nextWidth, nextHeight, ratio) {
      width = nextWidth
      height = nextHeight
      sky = paintSky(width, height)
      layers = LAYERS.map((layer) => paintLayer(layer, Math.min(height, 900), Math.min(ratio, 1.5)))
    },
    // `ground` es la altura en pantalla del pie del nivel: ahí se apoya la ciudad.
    draw(context, offset, ground, time) {
      context.drawImage(sky, 0, 0, width, height)
      drawAurora(context, width, height, time)
      layers.forEach(({ image, height: tall }, i) => {
        const base = Math.min(height, ground) - (layers.length - 1 - i) * 10
        for (let x = -((offset * LAYERS[i].speed) % LAYER_WIDTH); x < width; x += LAYER_WIDTH) {
          context.drawImage(image, x, base - tall, LAYER_WIDTH, tall)
        }
        if (base < height) {
          context.fillStyle = LAYERS[i].fill[1]
          context.fillRect(0, base - 1, width, height - base + 1)
        }
        context.drawImage(mists[i], 0, base - tall * 0.6, width, tall * 0.6)
      })
    },
    drawFront(context, time, calm) {
      if (!calm) {
        // Ceniza y pavesas que suben de la ciudad.
        for (const { x, y, speed } of embers) {
          const py = (1 - ((y + time * speed * 0.09) % 1)) * (height + 20) - 10
          const px = (((x + time * 0.012 * speed + Math.sin(time * speed + x * 20) * 0.008) % 1) + 1) % 1 * width
          const hot = speed > 1.2
          context.globalAlpha = hot ? 0.85 : 0.35
          context.fillStyle = hot ? '#ff9a5c' : '#b4cdbd'
          context.fillRect(px, py, hot ? 2.4 : 2, hot ? 2.4 : 2)
        }
        context.globalAlpha = 1
      }
      drawVignette(context, width, height)
    },
  }
}
