import { Maximize, Pause, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useGameEngine } from '../../../hooks/useGameEngine.js'
import { usePageTitle } from '../../../hooks/usePageTitle.js'
import { keyMap } from '../../../utils/keyBindings.js'
import Button from '../../ui/Button.jsx'
import GameControls from './GameControls.jsx'
import GameHud from './GameHud.jsx'
import KeySettings from './KeySettings.jsx'

function ToolButton({ label, icon: Icon, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="pointer-events-auto grid size-11 place-items-center rounded-full border border-white/20 bg-void/55 transition-colors hover:border-doom-200"
      {...props}
    >
      <Icon aria-hidden="true" size={19} />
    </button>
  )
}

function Overlay({ title, children }) {
  return (
    <div role="alertdialog" aria-label={title} className="absolute inset-0 grid place-items-center overflow-y-auto bg-void/75 p-6 text-center backdrop-blur-sm">
      <div>
        <h2 className="text-3xl font-bold">{title}</h2>
        {children}
      </div>
    </div>
  )
}

// La partida ocupa toda la pantalla, fuera de la página, que queda bloqueada mientras tanto.
export default function GameArena({ game, seed, paused, options, onPause, onRestart, onLeave, onFinish }) {
  usePageTitle(game.name)
  const arenaRef = useRef(null)
  const canvasRef = useRef(null)
  const [touch, setTouch] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const { settings, keys, onChange, onKeys } = options
  const { muted, difficulty, auto } = settings
  const { input, status, hud } = useGameEngine({
    id: game.id, controls: game.controls, seed, paused, muted, canvasRef, onFinish, onPause,
    options: { difficulty, auto: game.auto === true && auto, touch },
  })
  const playing = status === 'ready' && !paused

  useEffect(() => {
    const root = document.getElementById('root')
    const { overflow } = document.documentElement.style
    root.inert = true
    document.documentElement.style.overflow = 'hidden'
    return () => {
      root.inert = false
      document.documentElement.style.overflow = overflow
      if (document.fullscreenElement) document.exitFullscreen()
    }
  }, [])

  useEffect(() => {
    if (playing) arenaRef.current.focus({ preventScroll: true })
  }, [playing])

  const onKey = useEffectEvent((event) => {
    if (event.code === 'Escape' && event.type === 'keydown' && !event.repeat) {
      onPause(!paused)
      return
    }
    const action = keyMap(game.controls, keys)[event.code]
    if (!action || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.type === 'keyup') input.release(action, event.code)
    // En pausa las teclas son de los botones del aviso.
    if (!playing || event.type === 'keyup') return
    event.preventDefault()
    if (!event.repeat) input.press(action, event.code)
  })
  useEffect(() => {
    const listener = (event) => onKey(event)
    window.addEventListener('keydown', listener)
    window.addEventListener('keyup', listener)
    return () => {
      window.removeEventListener('keydown', listener)
      window.removeEventListener('keyup', listener)
    }
  }, [])

  // Botones del ratón que hacen de tecla, en los juegos que los usan.
  const mouseAction = ({ pointerType, button }) =>
    pointerType === 'mouse' ? game.controls.actions.find(({ mouse }) => mouse === button) : undefined
  const pressPointer = (event) => {
    const action = mouseAction(event)
    if (action) {
      event.currentTarget.setPointerCapture(event.pointerId)
      input.press(action.id, 'ratón')
    } else if (event.button === 0) input.tap(point(event))
  }
  const releasePointer = (event) => {
    for (const { id, mouse } of game.controls.actions) if (mouse !== undefined && (event.buttons & [1, 4, 2][mouse]) === 0) input.release(id, 'ratón')
  }
  const point = ({ nativeEvent: { offsetX, offsetY } }) => ({ x: offsetX, y: offsetY })
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen().catch(() => {}) // Si el navegador no deja, se sigue igual.
  }

  return createPortal(
    <section
      ref={arenaRef}
      tabIndex={-1}
      aria-label={game.name}
      onPointerDownCapture={(event) => event.pointerType === 'touch' && setTouch(true)}
      className="fixed inset-0 z-100 overflow-hidden bg-void outline-none select-none [-webkit-touch-callout:none]"
    >
      <canvas
        ref={canvasRef}
        onMouseDown={(event) => event.preventDefault()}
        onPointerDown={pressPointer}
        onPointerMove={(event) => {
          const action = mouseAction(event) // Con un botón ya pulsado, los demás llegan como movimiento.
          if (action && event.buttons & [1, 4, 2][action.mouse]) input.press(action.id, 'ratón')
          releasePointer(event)
          input.movePointer(point(event))
        }}
        onPointerUp={releasePointer}
        onPointerCancel={releasePointer}
        onContextMenu={(event) => event.preventDefault()}
        onPointerLeave={() => input.movePointer(null)}
        className="absolute inset-0 size-full touch-none"
      />
      {status === 'ready' && (
        <div inert={paused}>
          <GameHud hud={hud} />
          <GameControls controls={game.controls} keys={keys} hud={hud} input={input} touch={touch} />
          <div className="pointer-events-none absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] flex gap-1.5 sm:top-5 sm:right-5">
            <ToolButton label={muted ? 'Activar el sonido' : 'Quitar el sonido'} icon={muted ? VolumeX : Volume2} onClick={() => onChange({ muted: !muted })} />
            {document.fullscreenEnabled && <ToolButton label="Pantalla completa" icon={Maximize} onClick={toggleFullscreen} />}
            <ToolButton label="Pausa" icon={Pause} onClick={() => onPause(true)} />
          </div>
        </div>
      )}
      {status === 'loading' && <p role="status" className="absolute inset-0 grid place-items-center text-lg text-steel/85">Cargando…</p>}
      {status === 'error' && (
        <Overlay title="El juego no ha podido arrancar">
          <p className="mt-3 max-w-md text-lg text-steel/85">
            {game.kind.includes('3D')
              ? 'Necesita gráficos 3D (WebGL). Prueba a activar la aceleración por hardware o usa otro navegador.'
              : 'Comprueba la conexión y vuelve a intentarlo.'}
          </p>
          <Button autoFocus onClick={onLeave} className="mt-7">Volver</Button>
        </Overlay>
      )}
      {status === 'ready' && paused && (
        <Overlay title="Partida en pausa">
          <div className="mt-7 flex flex-col gap-3">
            <Button autoFocus onClick={() => onPause(false)}>Continuar</Button>
            <Button variant="outline" onClick={onRestart}>Empezar de nuevo</Button>
            <Button variant="outline" onClick={onLeave}>Abandonar la partida</Button>
          </div>
          {!touch && (
            <div className="mx-auto mt-8 max-w-md">
              <h3 className="mb-3 font-semibold">Teclas</h3>
              <div className="[&_ul]:justify-center">
                <KeySettings controls={game.controls} keys={keys} onChange={onKeys} />
              </div>
            </div>
          )}
        </Overlay>
      )}
    </section>,
    document.body,
  )
}
