import { ArrowRight } from 'lucide-react'
import Button from '../ui/Button.jsx'
import ParallaxImage from '../ui/ParallaxImage.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function TestSection() {
  return (
    <section id="test" className="scroll-mt-18 py-20 lg:py-32">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[5fr_6fr] lg:gap-20">
        <Reveal className="relative aspect-4/5 overflow-hidden rounded-2xl border border-line">
          <ParallaxImage src="/images/visor.webp" />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="display text-[clamp(2rem,4.6vw,3.75rem)]">Nadie te va a preguntar quién quieres ser</h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-steel/85">
            El test te pone en mitad del desastre y observa qué haces. Situaciones, decisiones y retos
            breves dibujan tu perfil, y ese perfil se compara con el de cada héroe.
          </p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
            Sin azar y sin trampas: las mismas respuestas llevan siempre al mismo personaje.
          </p>
          <Button to="/descubre" className="mt-9">
            Ver el test
            <ArrowRight aria-hidden="true" size={18} className="transition-transform group-hover:translate-x-1" />
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
