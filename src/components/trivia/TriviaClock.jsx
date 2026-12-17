import { useEffect, useState } from 'react'
import { formatSeconds } from '../../utils/trivia.js'

// Tiempo acumulado: lo ya gastado más lo que lleva la pregunta abierta, si la hay.
export default function TriviaClock({ spent, since }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!since) return undefined
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [since])

  const running = since ? Math.max(0, (now - since) / 1000) : 0
  return <span className="tabular-nums">{formatSeconds(spent + running)}</span>
}
