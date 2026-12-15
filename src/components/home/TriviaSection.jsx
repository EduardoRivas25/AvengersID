import { DIFFICULTIES } from '../../data/difficulties.js'
import Button from '../ui/Button.jsx'
import ParallaxImage from '../ui/ParallaxImage.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function TriviaSection() {
  return (
    <section className="relative isolate flex min-h-[46rem] items-end overflow-hidden lg:min-h-svh">
      <ParallaxImage src="/images/archivo.webp" className="-z-20" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-void via-void/55 via-45% to-void/10" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-linear-to-b from-void to-transparent" />
      <div className="wrap py-20 lg:py-24">
        <Reveal className="grid gap-12 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <h2 className="display text-[clamp(2rem,4.6vw,3.75rem)]">El archivo lo recuerda todo. ¿Y tú?</h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-steel/90">
              Trivia por personaje y por película, con la explicación de cada respuesta y aviso de spoilers antes de entrar.
            </p>
            <Button to="/trivia" variant="outline" className="mt-9">Ver la trivia</Button>
          </div>
          <dl className="grid grid-cols-3 border-t border-doom-400/40">
            {DIFFICULTIES.map(({ id, name, questions }) => (
              <div key={id} className="pt-5">
                <dt className="font-semibold sm:text-lg">{name}</dt>
                <dd className="mt-2">
                  <span className="display block text-4xl text-doom-200 sm:text-6xl">{questions}</span>
                  <span className="mt-1 block text-steel/80">preguntas</span>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}
