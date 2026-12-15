import { DIFFICULTIES } from '../../data/difficulties.js'
import Button from '../ui/Button.jsx'
import CountUp from '../ui/CountUp.jsx'
import GlowCard from '../ui/GlowCard.jsx'
import ParallaxImage from '../ui/ParallaxImage.jsx'
import Reveal from '../ui/Reveal.jsx'
import RevealHeading from '../ui/RevealHeading.jsx'
import ParticleField from './ParticleField.jsx'

export default function TriviaSection() {
  return (
    <section className="relative isolate flex min-h-[46rem] items-end overflow-hidden lg:min-h-svh">
      <ParallaxImage src="/images/archivo.webp" className="-z-20" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-void via-void/55 via-45% to-void/10" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-linear-to-b from-void to-transparent" />
      <ParticleField density={0.4} className="-z-10" />
      <div className="wrap grid gap-12 py-20 lg:grid-cols-2 lg:items-end lg:gap-16 lg:py-24">
        <div>
          <RevealHeading className="text-[clamp(2rem,4.6vw,3.75rem)]">El archivo lo recuerda todo. ¿Y tú?</RevealHeading>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-steel/90">
              Trivia por personaje y por película, con la explicación de cada respuesta y aviso de spoilers antes de entrar.
            </p>
            <Button to="/trivia" variant="outline" className="mt-9">Ver la trivia</Button>
          </Reveal>
        </div>
        <ul className="grid grid-cols-3 items-end gap-2.5 sm:gap-4">
          {DIFFICULTIES.map(({ id, name, questions }, index) => (
            <li key={id}>
              <Reveal delay={0.15 + index * 0.12}>
                {/* Cada nivel es un peldaño más alto que el anterior */}
                <GlowCard
                  className={`flex flex-col justify-between bg-surface/75! p-3.5 backdrop-blur-md sm:p-5 ${['h-40 sm:h-48', 'h-48 sm:h-60', 'h-56 sm:h-72'][index]}`}
                >
                  <h3 className="font-semibold sm:text-xl">{name}</h3>
                  <p>
                    <CountUp value={questions} className="display block text-4xl text-doom-200 sm:text-6xl" />
                    <span className="mt-1 block text-sm text-steel/80 sm:text-base">preguntas</span>
                  </p>
                </GlowCard>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
