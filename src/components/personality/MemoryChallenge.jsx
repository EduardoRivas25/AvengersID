import { useEffect, useRef, useState } from 'react'
import LightGrid from '../minigames/LightGrid.jsx'
import Button from '../ui/Button.jsx'

const STEP_MS = 850
const LIT_MS = 600

// phase: 'ready' | 'showing' | 'input' | 'done'
export default function MemoryChallenge({ question: { sequence }, value, onAnswer }) {
  const [phase, setPhase] = useState('ready')
  const [lit, setLit] = useState(null)
  const [hits, setHits] = useState(0)
  const gridRef = useRef(null)

  useEffect(() => {
    if (phase !== 'showing') return undefined
    // En pantallas bajas el botón de empezar queda lejos de la cuadrícula.
    gridRef.current.scrollIntoView({ block: 'center', behavior: 'instant' })
    const timers = sequence.flatMap((cell, step) => [
      setTimeout(() => setLit(cell), 500 + step * STEP_MS),
      setTimeout(() => setLit(null), 500 + step * STEP_MS + LIT_MS),
    ])
    timers.push(setTimeout(() => setPhase('input'), 500 + sequence.length * STEP_MS))
    return () => timers.forEach(clearTimeout)
  }, [phase, sequence])

  useEffect(() => {
    if (phase === 'input') gridRef.current.querySelector('button').focus({ preventScroll: true })
  }, [phase])

  // Reto ya resuelto: se conserva el primer intento.
  if (value !== undefined) {
    return (
      <p className="mt-8 rounded-xl border border-line bg-surface/85 px-5 py-4 text-lg">
        Ya hiciste este reto: {value} de {sequence.length} aciertos seguidos.
      </p>
    )
  }

  const press = (cell) => {
    const correct = cell === sequence[hits]
    const total = correct ? hits + 1 : hits
    setHits(total)
    setLit(correct ? cell : null)
    if (!correct || total === sequence.length) setPhase('done')
  }

  const status = {
    ready: `Se encenderán ${sequence.length} casillas, una detrás de otra.`,
    showing: lit === null ? 'Atención' : `Casilla ${lit + 1}`,
    input: `Tu turno: ${hits} de ${sequence.length}`,
    done: `${hits} de ${sequence.length} aciertos seguidos.`,
  }[phase]

  return (
    <div className="mt-8">
      <LightGrid ref={gridRef} lit={lit} disabled={phase !== 'input'} onPress={press} />
      <p role="status" className="mt-5 text-center text-lg">{status}</p>
      <div className="mt-5 flex min-h-12 justify-center">
        {phase === 'ready' && <Button onClick={() => setPhase('showing')}>Empezar el reto</Button>}
        {phase === 'done' && <Button autoFocus onClick={() => onAnswer(String(hits))}>Continuar</Button>}
      </div>
    </div>
  )
}
