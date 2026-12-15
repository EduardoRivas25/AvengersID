import { Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { shareLink } from '../../services/share/index.js'
import Button from '../ui/Button.jsx'
import ParallaxImage from '../ui/ParallaxImage.jsx'
import Reveal from '../ui/Reveal.jsx'
import Toast from '../ui/Toast.jsx'

const MESSAGES = {
  copied: 'Enlace copiado. Pásalo a tu equipo.',
  failed: 'No se pudo copiar. Copia la dirección desde la barra del navegador.',
}

export default function ShareSection() {
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!message) return undefined
    const timer = setTimeout(() => setMessage(''), 3500)
    return () => clearTimeout(timer)
  }, [message])

  const share = async () => {
    const outcome = await shareLink({
      title: 'Avengers: Who Are You?',
      text: '¿Qué héroe del universo Marvel eres? Descúbrelo conmigo.',
      url: window.location.origin,
    })
    setMessage(MESSAGES[outcome] ?? '')
  }

  return (
    <section className="relative isolate flex min-h-[44rem] items-start overflow-hidden lg:min-h-[110svh]">
      <ParallaxImage src="/images/ciudad.webp" className="-z-20" />
      <div aria-hidden="true" className="animate-storm absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_52%_0%,rgb(141_255_168/0.5),transparent)] opacity-0" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-surface via-void/60 via-45% to-transparent to-75%" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-linear-to-t from-void to-transparent" />
      <div className="wrap py-24 text-center lg:py-32">
        <Reveal>
          <h2 className="display mx-auto max-w-4xl text-[clamp(2.1rem,5.4vw,4.5rem)]">Nadie salva el mundo en solitario</h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-steel/90">
            Reúne a los tuyos y averigua qué papel juega cada uno en el equipo.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <Button to="/descubre">Descubrir mi personaje</Button>
            <Button variant="outline" onClick={share}>
              <Share2 aria-hidden="true" size={18} />
              Invitar a mi equipo
            </Button>
          </div>
        </Reveal>
      </div>
      <Toast message={message} />
    </section>
  )
}
