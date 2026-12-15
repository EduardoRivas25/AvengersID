import { useEffect, useRef, useState } from 'react'
import { TRAILER } from '../../data/trailer.js'

const PLAYING = 1
// Se vuelve al principio justo antes del final para no enseñar las sugerencias de YouTube.
const REWIND_SECONDS = 1.5
// Al arrancar, YouTube enseña sus botones unos segundos. El video aparece cuando ya se han ido.
const SETTLE_MS = 4000

// Reproductor de YouTube como fondo: sin sonido, en bucle y sin controles. Se habla con él por
// postMessage, que es lo que usa su API, sin cargar ningún script externo en la página.
// Solo se muestra mientras reproduce; en pausa, cargando o bloqueado queda el fondo propio.
export default function TrailerBackground({ playing }) {
  const iframeRef = useRef(null)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const send = (message) => iframeRef.current?.contentWindow?.postMessage(JSON.stringify(message), TRAILER.embedOrigin)
    let duration = 0
    let connected = false
    let state = null
    let settle

    const onMessage = ({ source, origin, data }) => {
      if (origin !== TRAILER.embedOrigin || source !== iframeRef.current?.contentWindow) return
      let info
      try {
        info = JSON.parse(data).info
      } catch {
        return
      }
      connected = true
      setReady(true)
      if (!info || typeof info !== 'object') return
      if (info.playerState !== undefined && info.playerState !== state) {
        state = info.playerState
        clearTimeout(settle)
        if (state === PLAYING) settle = setTimeout(() => setVisible(true), SETTLE_MS)
        else setVisible(false)
      }
      if (info.duration) duration = info.duration
      if (duration && info.currentTime > duration - REWIND_SECONDS) {
        send({ event: 'command', func: 'seekTo', args: [0, true] })
      }
    }
    window.addEventListener('message', onMessage)
    // El reproductor no avisa de cuándo escucha, así que se insiste hasta que contesta.
    const greeting = setInterval(() => {
      if (connected) clearInterval(greeting)
      else send({ event: 'listening', id: 1 })
    }, 250)

    return () => {
      window.removeEventListener('message', onMessage)
      clearInterval(greeting)
      clearTimeout(settle)
    }
  }, [])

  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: playing ? 'playVideo' : 'pauseVideo', args: [] }),
      TRAILER.embedOrigin,
    )
  }, [playing, ready])

  return (
    <div aria-hidden="true" inert className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size]">
      {/* El tráiler es 2.39:1 dentro de un cuadro 16:9: se amplía para que sus franjas negras queden fuera.
          Los 360 px de más dejan también fuera el título de YouTube. */}
      <iframe
        ref={iframeRef}
        src={TRAILER.embedUrl}
        title="Tráiler de fondo"
        tabIndex={-1}
        allow="autoplay; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
        className={`absolute top-1/2 left-1/2 h-[calc(max(136cqh,56.25cqw)+360px)] w-[max(100cqw,241.78cqh)] max-w-none -translate-1/2 border-0 transition-opacity duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
