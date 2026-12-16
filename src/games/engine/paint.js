// Utilidades de dibujo en 2D. Los juegos escalan el lienzo para que una unidad sea una casilla.
export const COLORS = {
  void: '#050706',
  green: '#3ddc63',
  mint: '#8dffa8',
  white: '#eaf1ec',
  danger: '#ff6b4a',
  amber: '#ffc861',
  violet: '#b48cff',
  cyan: '#6fe9ff',
}

const halos = new Map()

function halo(color) {
  if (!halos.has(color)) {
    const sprite = document.createElement('canvas')
    sprite.width = 128
    sprite.height = 128
    const context = sprite.getContext('2d')
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, color)
    gradient.addColorStop(0.25, `${color}88`)
    gradient.addColorStop(0.6, `${color}22`)
    gradient.addColorStop(1, `${color}00`)
    context.fillStyle = gradient
    context.fillRect(0, 0, 128, 128)
    halos.set(color, sprite)
  }
  return halos.get(color)
}

// Resplandor que se suma a lo que haya debajo. `color` debe ser #rrggbb.
export function glow(context, x, y, radius, color, alpha = 1) {
  context.save()
  context.globalCompositeOperation = 'lighter'
  context.globalAlpha *= alpha
  context.drawImage(halo(color), x - radius, y - radius, radius * 2, radius * 2)
  context.restore()
}

export function box(context, x, y, w, h, radius = 0) {
  context.beginPath()
  context.roundRect(x, y, w, h, radius)
}

export function line(context, points, width, color) {
  context.beginPath()
  points.forEach(([x, y], i) => (i === 0 ? context.moveTo(x, y) : context.lineTo(x, y)))
  context.lineWidth = width
  context.strokeStyle = color
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.stroke()
}

// Rayo quebrado entre dos puntos, con halo.
export function lightning(context, x1, y1, x2, y2, color, width = 0.07) {
  const steps = Math.max(3, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 1.6))
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const wobble = i === 0 || i === steps ? 0 : 0.45
    return [x1 + (x2 - x1) * t + (Math.random() - 0.5) * wobble, y1 + (y2 - y1) * t + (Math.random() - 0.5) * wobble]
  })
  context.save()
  context.globalCompositeOperation = 'lighter'
  line(context, points, width * 4, `${color}44`)
  line(context, points, width, '#ffffff')
  context.restore()
}

export function createCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  return [canvas, canvas.getContext('2d')]
}

// Chispas, humo y ondas. Con `calm` (movimiento reducido) salen muchas menos.
export function createParticles(calm) {
  let list = []
  let waves = []
  let texts = []
  return {
    burst(x, y, { count = 10, color = COLORS.mint, speed = 5, size = 0.12, life = 0.5, gravity = 0, angle = 0, spread = Math.PI * 2 } = {}) {
      const total = calm ? Math.ceil(count / 4) : count
      for (let i = 0; i < total && list.length < 500; i += 1) {
        const direction = angle + (Math.random() - 0.5) * spread
        const velocity = speed * (0.35 + Math.random() * 0.65)
        const duration = life * (0.6 + Math.random() * 0.4)
        list.push({
          x, y, color, gravity, size: size * (0.6 + Math.random() * 0.8), life: duration, max: duration,
          vx: Math.cos(direction) * velocity, vy: Math.sin(direction) * velocity,
        })
      }
    },
    wave(x, y, radius, color, life = 0.45) {
      waves.push({ x, y, radius, color, life, max: life })
    },
    text(x, y, text, color = COLORS.white) {
      texts.push({ x, y, text, color, life: 0.9 })
    },
    step(dt) {
      for (const p of list) {
        p.life -= dt
        p.vy += p.gravity * dt
        p.vx *= 1 - 1.8 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
      }
      for (const w of waves) w.life -= dt
      for (const t of texts) {
        t.life -= dt
        t.y -= 1.6 * dt
      }
      list = list.filter(({ life }) => life > 0)
      waves = waves.filter(({ life }) => life > 0)
      texts = texts.filter(({ life }) => life > 0)
    },
    draw(context) {
      context.save()
      context.globalCompositeOperation = 'lighter'
      for (const { x, y, size, color, life, max } of list) {
        const radius = size * (0.4 + (life / max) * 0.6)
        context.globalAlpha = Math.min(1, (life / max) * 1.6)
        context.drawImage(halo(color), x - radius * 2.6, y - radius * 2.6, radius * 5.2, radius * 5.2)
      }
      for (const { x, y, radius, color, life, max } of waves) {
        const t = 1 - life / max
        context.globalAlpha = 1 - t
        context.strokeStyle = color
        context.lineWidth = 0.22 * (1 - t) + 0.03
        context.beginPath()
        context.arc(x, y, radius * (1 - (1 - t) ** 3), 0, Math.PI * 2)
        context.stroke()
      }
      context.restore()
    },
    // Los textos van en píxeles para que la letra no se deforme con la escala.
    drawTexts(context, toScreen, size) {
      context.save()
      context.textAlign = 'center'
      context.font = `700 ${Math.round(size)}px Saira, sans-serif`
      context.lineWidth = size / 5
      context.strokeStyle = '#050706cc'
      for (const { x, y, text, color, life } of texts) {
        const [sx, sy] = toScreen(x, y)
        context.globalAlpha = Math.min(1, life * 2.5)
        context.strokeText(text, sx, sy)
        context.fillStyle = color
        context.fillText(text, sx, sy)
      }
      context.restore()
    },
  }
}

// Temblor de cámara que se apaga solo. Con movimiento reducido no hay.
export function createShake(calm) {
  let force = 0
  return {
    add(amount) {
      if (!calm) force = Math.min(0.6, Math.max(force, amount))
    },
    step(dt) {
      force = Math.max(0, force - dt * 1.4)
    },
    offset: () => [(Math.random() - 0.5) * force, (Math.random() - 0.5) * force],
  }
}
