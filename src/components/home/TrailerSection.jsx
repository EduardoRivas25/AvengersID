import { useInView, useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { TRAILER } from '../../data/trailer.js'
import Button from '../ui/Button.jsx'
import Reveal from '../ui/Reveal.jsx'
import RevealHeading from '../ui/RevealHeading.jsx'
import TrailerBackground from './TrailerBackground.jsx'

// El reproductor tarda varios segundos en arrancar, así que se prepara en cuanto la página termina de
// cargar, sin competir con la portada, en vez de esperar a que la persona llegue a la sección.
function usePageLoaded() {
  const [loaded, setLoaded] = useState(() => document.readyState === 'complete')
  useEffect(() => {
    if (loaded) return
    const onLoad = () => setLoaded(true)
    window.addEventListener('load', onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [loaded])
  return loaded
}

export default function TrailerSection() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const pageLoaded = usePageLoaded()
  const near = useInView(ref, { once: true, margin: '400px 0px' })
  const inView = useInView(ref)
  // Hasta que la persona elige, el fondo se mueve solo, salvo con «reducir movimiento» o ahorro de datos.
  const [choice, setChoice] = useState(null)
  const wanted = choice ?? !(reduced || navigator.connection?.saveData)
  const [started, setStarted] = useState(false)
  if ((pageLoaded || near) && wanted && !started) setStarted(true)

  return (
    <section
      ref={ref}
      id="trailer"
      className="relative isolate flex min-h-[34rem] scroll-mt-18 items-end overflow-hidden border-y border-line lg:min-h-svh"
    >
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(70%_80%_at_50%_100%,var(--color-doom-700),var(--color-doom-900)_45%,var(--color-void))]">
        {/* Mismo encuadre que el video, para que el relevo no dé un salto. */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden [container-type:size]">
          <img
            src={TRAILER.posterUrl}
            alt=""
            fetchPriority="low"
            onError={(event) => { event.currentTarget.hidden = true }}
            className="absolute top-1/2 left-1/2 aspect-video w-[max(100cqw,241.78cqh)] max-w-none -translate-1/2"
          />
        </div>
        {started && <TrailerBackground playing={wanted} inView={inView} />}
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-void via-void/30 to-void/20" />
      <div className="wrap pt-28 pb-16 text-center lg:pb-20">
        <RevealHeading className="text-metal mx-auto max-w-4xl text-[clamp(2.1rem,5.4vw,4.5rem)]">
          El día del juicio se acerca
        </RevealHeading>
        <Reveal delay={0.25}>
          <Button href={TRAILER.url} target="_blank" rel="noreferrer" variant="outline" className="mt-8">
            <Play aria-hidden="true" size={18} />
            Ver el tráiler
            <span className="sr-only">en YouTube, se abre en otra pestaña</span>
          </Button>
          <p className="mt-5 text-sm text-steel/85">Tráiler oficial del canal {TRAILER.channel} en YouTube</p>
        </Reveal>
      </div>
      <button
        type="button"
        aria-label={wanted ? 'Pausar el video de fondo' : 'Reproducir el video de fondo'}
        onClick={() => setChoice(!wanted)}
        className="absolute right-4 bottom-4 grid size-11 place-items-center rounded-full border border-steel/30 bg-void/60 text-steel transition-colors hover:border-doom-400 hover:bg-doom-900"
      >
        {wanted ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
      </button>
    </section>
  )
}
