import { useRef, useState } from 'react'
import { keyName, mainKey } from '../../../utils/keyBindings.js'
import ActionIcon from './ActionIcon.jsx'

const RADIUS = 52 // Recorrido de la palanca, en píxeles.

const capture = (event) => {
  event.preventDefault()
  event.currentTarget.setPointerCapture(event.pointerId)
}

// Dos flechas en una misma pieza: se puede deslizar el pulgar de una a otra sin levantarlo.
function ArrowPad({ input }) {
  const [side, setSide] = useState(0)
  const move = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    const next = event.clientX < box.left + box.width / 2 ? -1 : 1
    setSide(next)
    input.setStick(next, 0)
  }
  const stop = () => {
    setSide(0)
    input.setStick(0, 0)
  }
  return (
    <div
      aria-hidden="true"
      onPointerDown={(event) => {
        capture(event)
        move(event)
      }}
      onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && move(event)}
      onPointerUp={stop}
      onPointerCancel={stop}
      className="pointer-events-auto flex touch-none overflow-hidden rounded-3xl border border-white/20 bg-void/45 select-none"
    >
      {[-1, 1].map((value) => (
        <div key={value} className={`grid h-20 w-20 place-items-center transition-colors ${side === value ? 'bg-doom-400/50' : ''}`}>
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d={value < 0 ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'} />
          </svg>
        </div>
      ))}
    </div>
  )
}

// Palanca que aparece donde se apoya el pulgar.
function Stick({ input }) {
  const origin = useRef(null)
  const [knob, setKnob] = useState(null)
  const stop = () => {
    origin.current = null
    setKnob(null)
    input.setStick(0, 0)
  }
  return (
    <div
      aria-hidden="true"
      onPointerDown={(event) => {
        capture(event)
        const box = event.currentTarget.getBoundingClientRect()
        origin.current = { x: event.clientX, y: event.clientY }
        setKnob({ left: event.clientX - box.left, top: event.clientY - box.top, x: 0, y: 0 })
      }}
      onPointerMove={(event) => {
        if (!origin.current) return
        const dx = event.clientX - origin.current.x
        const dy = event.clientY - origin.current.y
        const reach = Math.max(1, Math.hypot(dx, dy) / RADIUS)
        const [x, y] = [dx / reach, dy / reach]
        setKnob((current) => ({ ...current, x, y }))
        input.setStick(x / RADIUS, y / RADIUS)
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      className="pointer-events-auto absolute bottom-0 left-0 h-[55%] w-1/2 touch-none select-none"
    >
      <div
        className={`absolute size-28 -translate-x-1/2 rounded-full border-2 border-white/30 bg-void/35 ${knob ? '-translate-y-1/2' : 'opacity-60'}`}
        style={knob ? { left: knob.left, top: knob.top } : { left: '5.5rem', bottom: '1.25rem' }}
      >
        <div
          className="absolute top-1/2 left-1/2 size-12 rounded-full bg-doom-400/80"
          style={{ transform: `translate(calc(-50% + ${knob?.x ?? 0}px), calc(-50% + ${knob?.y ?? 0}px))` }}
        />
      </div>
    </div>
  )
}

// `state` es { disabled?, cooldown? (0 a 1), active? }, según lo que diga el juego.
function ActionButton({ action: { id, name, icon }, label, state = {}, touch, input }) {
  const { disabled = false, cooldown = 0, active = false } = state
  const release = () => input.release(id, 'botón')
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={name}
      onPointerDown={(event) => {
        capture(event)
        input.press(id, 'botón')
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
      className={`pointer-events-auto relative grid touch-none place-items-center overflow-hidden rounded-full border select-none active:scale-95 ${
        touch ? 'size-18' : 'min-w-14 h-14 px-2'
      } ${active ? 'border-white bg-doom-400/60' : 'border-doom-200/60 bg-doom-900/75'} ${disabled ? 'opacity-35' : ''}`}
    >
      {cooldown > 0 && (
        <span aria-hidden="true" className="absolute inset-0 rounded-full" style={{ background: `conic-gradient(rgb(5 7 6 / 0.8) ${cooldown * 360}deg, transparent 0)` }} />
      )}
      <span className="relative grid place-items-center text-[0.7rem] leading-tight font-semibold">
        <ActionIcon name={icon} size={touch ? 26 : 20} />
        {touch ? name : label}
      </span>
    </button>
  )
}

function Cards({ cards, input }) {
  return (
    <div className="pointer-events-auto flex justify-center gap-1.5 sm:gap-2">
      {cards.map(({ id, name, cost, hint, selected, disabled, cooldown, color }, index) => (
        <button
          key={id}
          type="button"
          tabIndex={-1}
          aria-pressed={selected}
          title={hint}
          onClick={() => {
            input.press(`carta-${index}`, 'carta')
            input.release(`carta-${index}`, 'carta')
          }}
          className={`relative flex w-[4.1rem] touch-manipulation flex-col items-center overflow-hidden rounded-xl border px-1 pt-2 pb-1.5 text-center text-[0.72rem] leading-tight font-semibold select-none sm:w-24 sm:text-sm ${
            selected ? 'border-white bg-doom-700' : 'border-line bg-surface/90'
          } ${disabled ? 'opacity-45' : ''}`}
        >
          <span aria-hidden="true" className="mb-1 size-4 rounded-full" style={{ background: color, boxShadow: `0 0 12px ${color}` }} />
          {name}
          <span className="text-doom-200 tabular-nums">{cost}</span>
          {cooldown > 0 && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-void/75" style={{ height: `${cooldown * 100}%` }} />}
        </button>
      ))}
    </div>
  )
}

// Mandos en pantalla. En táctil incluyen el movimiento; con teclado, los botones recuerdan la tecla.
export default function GameControls({ controls: { move, actions }, keys, hud, input, touch }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {touch && move === 'free' && <Stick input={input} />}
      <div className={`absolute inset-x-0 bottom-0 flex flex-col gap-3 ${hud.cards ? 'sm:flex-row-reverse sm:items-end sm:justify-center' : ''} p-[0_max(1rem,env(safe-area-inset-right))_max(1.25rem,env(safe-area-inset-bottom))_max(1rem,env(safe-area-inset-left))]`}>
        <div className="flex items-end justify-between gap-4">
          <div>{touch && move === 'horizontal' && <ArrowPad input={input} />}</div>
          <div className={`flex items-end justify-end gap-3 ${actions.length > 2 && touch ? 'max-w-44 flex-wrap' : ''}`}>
            {actions.map((action) => (
              <ActionButton key={action.id} action={action} label={keyName(mainKey(action, keys))} state={hud.actions?.[action.id]} touch={touch} input={input} />
            ))}
          </div>
        </div>
        {hud.cards && <Cards cards={hud.cards} input={input} />}
      </div>
    </div>
  )
}
