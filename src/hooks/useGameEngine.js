import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { createGamepad } from '../games/engine/gamepad.js'
import { createInput } from '../games/engine/input.js'
import { createSound } from '../games/engine/sound.js'

const STEP = 1 / 120
const HUD_MS = 80
const BUZZ = { hurt: 70, boom: 18, stomp: 12, lose: [60, 50, 120] } // Vibración, en milisegundos.

// Cada juego viaja en su propio archivo y solo se descarga al jugarlo.
const LOADERS = {
  azoteas: () => import('../games/azoteas/view.js'),
  dimensiones: () => import('../games/dimensiones/view.js'),
  bastion: () => import('../games/bastion/view.js'),
  vuelo: () => import('../games/vuelo/view.js'),
  poderes: () => import('../games/poderes/view.js'),
}

// Carga un juego y lo hace avanzar a pasos fijos, para que la física no dependa de la pantalla.
// `options` es { difficulty, auto, touch } y vale para toda la partida.
// Cada juego exporta createGame({ canvas, input, sound, seed, calm, difficulty, auto }) y devuelve
// { resize, step, draw, hud, outcome, dispose }. `outcome` da null hasta que termina la partida.
export function useGameEngine({ id, controls, seed, paused, muted, options, canvasRef, onFinish, onPause }) {
  const [input] = useState(createInput)
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [hud, setHud] = useState(null)
  const live = useRef({ paused: false, sound: null })
  const finish = useEffectEvent(onFinish)
  const starting = useEffectEvent(() => ({ muted, options, controls }))
  const togglePause = useEffectEvent(onPause)

  useEffect(() => {
    const canvas = canvasRef.current
    const state = live.current
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const { options: { difficulty, auto, touch }, controls: buttons } = starting()
    const gamepad = createGamepad(input, buttons, (next) => togglePause(next))
    let active = true
    let game = null
    let sound = null
    let frame = 0
    let last = 0
    let pending = 0
    let hudAt = 0
    let hudText = ''
    let sharpness = 2 // Puntos por píxel, como mucho. Baja si el equipo no llega.
    let frames = 0
    let slow = 0

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = canvas
      if (width === 0 || height === 0) return
      const ratio = Math.min(window.devicePixelRatio || 1, sharpness)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      game.resize(width, height, ratio)
      game.draw(0)
    }
    const observer = new ResizeObserver(() => game && resize())

    const tick = (now) => {
      frame = requestAnimationFrame(tick)
      const elapsed = Math.min(0.05, (now - last) / 1000)
      last = now
      gamepad.poll(state.paused)
      if (state.paused) return
      // Los juegos en 3D ajustan solos su nitidez.
      if (!game.adaptive) {
        frames += 1
        if (elapsed > 0.021) slow += 1
        if (frames === 90) {
          if (slow > 25 && sharpness > 1 && window.devicePixelRatio > 1) {
            sharpness -= 0.5
            resize()
          }
          frames = 0
          slow = 0
        }
      }
      pending += elapsed
      while (pending >= STEP) {
        game.step(STEP)
        pending -= STEP
      }
      game.draw(elapsed)
      if (now - hudAt > HUD_MS) {
        hudAt = now
        const next = game.hud()
        const text = JSON.stringify(next)
        if (text !== hudText) {
          hudText = text
          setHud(next)
        }
      }
      const outcome = game.outcome()
      if (outcome) {
        cancelAnimationFrame(frame)
        finish(outcome)
      }
    }

    LOADERS[id]()
      .then(({ createGame }) => {
        if (!active) return
        sound = createSound(id, starting().muted)
        state.sound = sound
        sound.setPaused(state.paused)
        const play = (name) => {
          sound.play(name)
          if (touch && BUZZ[name]) navigator.vibrate?.(BUZZ[name])
        }
        game = createGame({ canvas, input, sound: { play }, seed, calm, difficulty, auto })
        resize()
        observer.observe(canvas)
        setHud(game.hud())
        setStatus('ready')
        last = performance.now()
        frame = requestAnimationFrame(tick)
      })
      .catch((error) => {
        console.error(error)
        if (active) setStatus('error')
      })

    return () => {
      active = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      game?.dispose()
      sound?.dispose()
      state.sound = null
    }
  }, [canvasRef, id, input, seed])

  useEffect(() => {
    live.current.paused = paused
    live.current.sound?.setPaused(paused)
    if (paused) input.clear()
  }, [input, paused])

  useEffect(() => {
    live.current.sound?.setMuted(muted)
  }, [muted, status])

  return { input, status, hud }
}
