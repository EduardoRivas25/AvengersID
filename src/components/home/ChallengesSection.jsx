import { MINIGAMES } from '../../data/minigames.js'
import Button from '../ui/Button.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function ChallengesSection() {
  return (
    <section id="desafios" className="relative isolate scroll-mt-18 overflow-hidden border-t border-line py-20 lg:py-32">
      <div className="wrap">
        <Reveal className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="display text-[clamp(2rem,4.6vw,3.75rem)]">Cinco desafíos para ponerte a prueba</h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-steel/85">
              Lo que haces bajo presión también cuenta. Tus resultados en los minijuegos se sumarán a tu perfil.
            </p>
            <Button to="/minijuegos" variant="outline" className="mt-9">Conocer los minijuegos</Button>
          </div>
          <img
            src="/images/cubo.webp"
            alt=""
            width="1600"
            height="1200"
            loading="lazy"
            className="animate-float w-full [mask-image:radial-gradient(closest-side,#000_62%,transparent)]"
          />
        </Reveal>
        <ul className="mt-12 lg:mt-16">
          {MINIGAMES.map(({ id, name, description }) => (
            <li
              key={id}
              className="group relative grid gap-1 border-t border-line py-6 before:absolute before:inset-y-0 before:-inset-x-4 before:-z-10 before:origin-left before:scale-x-0 before:bg-linear-to-r before:from-doom-900 before:to-transparent before:transition-transform before:duration-500 before:ease-out-soft hover:before:scale-x-100 md:grid-cols-2 md:items-baseline md:gap-16 lg:py-7"
            >
              <h3 className="text-xl font-semibold transition-colors group-hover:text-doom-200 lg:text-2xl">{name}</h3>
              <p className="text-muted transition-colors group-hover:text-steel">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
