import { useEffect, useState } from 'react'

// Pausa de una partida. Mientras `active` sea cierto se activa sola en cuanto la ventana pierde
// el foco o se oculta la pestaña. No se reanuda sola. Devuelve [enPausa, cambiarPausa].
export function usePause(active) {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!active) return undefined
    const pause = () => setPaused(true)
    const onVisibility = () => document.hidden && pause()
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', onVisibility)
      setPaused(false)
    }
  }, [active])

  return [paused, setPaused]
}
