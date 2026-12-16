import { Link } from 'react-router'
import { MINIGAMES } from '../../data/minigames/index.js'
import Button from '../ui/Button.jsx'
import GlowCard from '../ui/GlowCard.jsx'
import Reveal from '../ui/Reveal.jsx'
import RevealHeading from '../ui/RevealHeading.jsx'

export default function ChallengesSection() {
  return (
    <section id="desafios" className="relative isolate scroll-mt-18 overflow-hidden border-t border-line py-20 lg:py-32">
      <div className="wrap">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <RevealHeading className="text-[clamp(2rem,4.6vw,3.75rem)]">Cinco videojuegos para ponerte a prueba</RevealHeading>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-steel/85">
                Salta entre azoteas, vuela por la ciudad o desata tus poderes en la arena. Cómo juegas también cuenta para tu perfil.
              </p>
              <Button to="/minijuegos" variant="outline" className="mt-9">Jugar a los minijuegos</Button>
            </Reveal>
          </div>
          <Reveal className="relative">
            <div aria-hidden="true" className="animate-pulse-glow absolute inset-[18%] -z-10 rounded-full bg-doom-400/25 blur-3xl" />
            <img
              src="/images/cubo.webp"
              alt=""
              width="1600"
              height="1200"
              loading="lazy"
              className="animate-float w-full [mask-image:radial-gradient(closest-side,#000_62%,transparent)]"
            />
          </Reveal>
        </div>
        {/* Dos tarjetas anchas arriba y tres debajo */}
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-6 lg:gap-5">
          {MINIGAMES.map(({ id, name, kind, description, image }, index) => (
            <li key={id} className={index < 2 ? 'lg:col-span-3' : 'sm:last:col-span-2 lg:col-span-2'}>
              <Reveal delay={(index % 3) * 0.1} className="h-full">
                <GlowCard as={Link} to={`/minijuegos/${id}`} className="group flex h-full flex-col overflow-hidden">
                  <div className="overflow-hidden">
                    <img
                      src={image}
                      alt=""
                      width="1200"
                      height="675"
                      loading="lazy"
                      className="aspect-video w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 lg:p-7">
                    <p className="text-sm text-doom-200">{kind}</p>
                    <h3 className="mt-1 text-xl font-semibold lg:text-2xl">{name}</h3>
                    <p className="mt-2 text-muted">{description}</p>
                  </div>
                </GlowCard>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
