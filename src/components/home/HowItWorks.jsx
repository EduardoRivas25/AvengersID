import { motion } from 'framer-motion'
import Reveal from '../ui/Reveal.jsx'
import RevealHeading from '../ui/RevealHeading.jsx'

const STEPS = [
  { title: 'Entra sin registrarte', text: 'Elige un alias si quieres. Tu progreso se guarda solo en tu navegador.' },
  { title: 'Responde y decide', text: 'Actúa como lo harías tú, no como lo haría tu héroe favorito.' },
  { title: 'Recibe tu tarjeta', text: 'Tu personaje, tu compatibilidad y tus tres rasgos más fuertes, listos para descargar.' },
]

export default function HowItWorks() {
  return (
    <section className="border-t border-line bg-surface py-20 lg:py-28">
      <div className="wrap">
        <RevealHeading className="text-[clamp(2rem,4.6vw,3.75rem)]">Cómo funciona</RevealHeading>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0 lg:mt-16">
          {STEPS.map(({ title, text }, index) => (
            <li key={title}>
              <Reveal delay={index * 0.35}>
                <span aria-hidden="true" className="font-tech text-5xl font-bold text-doom-400">{index + 1}</span>
              </Reveal>
              {/* La línea se dibuja de un paso al siguiente */}
              <div aria-hidden="true" className="relative mt-5 h-px bg-line">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                  transition={{ duration: 0.7, delay: index * 0.35, ease: 'easeInOut' }}
                  className="absolute inset-0 origin-left bg-doom-400 shadow-[0_0_12px_var(--color-doom-400)]"
                />
              </div>
              <Reveal delay={index * 0.35 + 0.1} className="pt-5 md:pr-10">
                <h3 className="text-2xl font-semibold">{title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
