import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

// Cuenta desde cero la primera vez que el número entra en pantalla.
export default function CountUp({ value, duration = 1.2, className = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const inView = useInView(ref, { once: true, amount: 0.6 })

  useEffect(() => {
    if (!inView || reduced) return undefined
    const node = ref.current
    const controls = animate(0, value, {
      duration,
      ease: 'easeOut',
      onUpdate: (current) => {
        node.textContent = Math.round(current)
      },
    })
    return () => {
      controls.stop()
      node.textContent = value
    }
  }, [inView, reduced, value, duration])

  return <span ref={ref} className={className}>{value}</span>
}
