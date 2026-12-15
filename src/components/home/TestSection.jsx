import { ArrowRight } from 'lucide-react'
import Button from '../ui/Button.jsx'
import GlowCard from '../ui/GlowCard.jsx'
import Reveal from '../ui/Reveal.jsx'
import RevealHeading from '../ui/RevealHeading.jsx'

const IMAGE = 'absolute inset-0 size-full object-cover'

export default function TestSection() {
  return (
    <section id="test" className="scroll-mt-18 py-20 lg:py-32">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[5fr_6fr] lg:gap-20">
        <Reveal>
          <GlowCard tilt className="aspect-4/5">
            <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
              <div className="glow-card-image absolute inset-0">
                <img src="/images/visor.webp" alt="" loading="lazy" className={IMAGE} />
                <img src="/images/visor-brillo.webp" alt="" loading="lazy" className={`${IMAGE} animate-pulse-glow mix-blend-screen`} />
              </div>
              <div aria-hidden="true" className="animate-scan motion-reduce:hidden absolute inset-x-0 top-0 h-full">
                <div className="h-px bg-doom-200 shadow-[0_0_24px_4px_var(--color-doom-400)]" />
                <div className="h-24 bg-linear-to-b from-doom-400/15 to-transparent" />
              </div>
              <div className="glow-card-shine absolute inset-0" />
            </div>
          </GlowCard>
        </Reveal>
        <div>
          <RevealHeading className="text-[clamp(2rem,4.6vw,3.75rem)]">Nadie te va a preguntar quién quieres ser</RevealHeading>
          <Reveal delay={0.25}>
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
      </div>
    </section>
  )
}
