import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

const TAU = Math.PI * 2

function createEmber(width, height, anywhere) {
  const depth = Math.random()
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : height + 10,
    size: 0.5 + depth * 1.9,
    speed: 10 + depth * 34,
    sway: Math.random() * TAU,
    drift: 4 + Math.random() * 12,
    alpha: 0.25 + depth * 0.65,
    depth,
  }
}

// Brasas verdes en un solo canvas. Se detiene fuera de pantalla y con la pestaña oculta,
// y no se monta si la persona prefiere menos movimiento.
export default function ParticleField({ density = 1, className = '' }) {
  const canvasRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return undefined
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    const pointer = { x: 0, target: 0 }
    let embers = []
    let width = 0
    let height = 0
    let frame = 0
    let last = 0
    let visible = false

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.round(density * (width < 768 ? 34 : Math.min(110, width / 15)))
      embers = Array.from({ length: count }, () => createEmber(width, height, true))
    }

    const glow = (x, y, radius, color) => {
      context.fillStyle = color
      context.beginPath()
      context.arc(x, y, radius, 0, TAU)
      context.fill()
    }

    const draw = (now) => {
      const delta = Math.min((now - last) / 1000, 0.05)
      last = now
      pointer.x += (pointer.target - pointer.x) * 0.04
      context.clearRect(0, 0, width, height)
      embers.forEach((ember, index) => {
        ember.y -= ember.speed * delta
        ember.sway += delta
        if (ember.y < -10) embers[index] = createEmber(width, height, false)
        const x = ember.x + Math.sin(ember.sway) * ember.drift + pointer.x * ember.depth * 36
        const flicker = 0.75 + Math.sin(ember.sway * 3) * 0.25
        const fade = Math.min(1, ember.y / (height * 0.35))
        const alpha = Math.max(0, ember.alpha * flicker * fade)
        glow(x, ember.y, ember.size * 4, `rgb(61 220 99 / ${alpha * 0.16})`)
        glow(x, ember.y, ember.size, `rgb(170 255 190 / ${alpha})`)
      })
      frame = requestAnimationFrame(draw)
    }

    const sync = () => {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden) {
        last = performance.now()
        frame = requestAnimationFrame(draw)
      }
    }
    const onPointer = (event) => {
      pointer.target = event.clientX / window.innerWidth - 0.5
    }

    const resizeObserver = new ResizeObserver(resize)
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    resizeObserver.observe(canvas)
    viewObserver.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pointermove', onPointer, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      viewObserver.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [reduced, density])

  if (reduced) return null
  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${className}`} />
}
