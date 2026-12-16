import { useEffect, useRef } from 'react'

// Título de cada paso de una partida. Al aparecer sube la página y recibe el foco, para que
// quien use teclado o lector de pantalla siga el hilo. Dale una `key` distinta en cada paso.
export default function StepHeading({ className = '', ...props }) {
  const ref = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    ref.current.focus({ preventScroll: true })
  }, [])

  return (
    <h1
      ref={ref}
      tabIndex={-1}
      className={`text-[clamp(1.5rem,3.6vw,2.4rem)] leading-tight font-bold text-balance outline-none ${className}`}
      {...props}
    />
  )
}
