import { ChevronRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import SectionPage from '../components/layout/SectionPage.jsx'
import ProfilePanel from '../components/minigames/ProfilePanel.jsx'
import Panel from '../components/ui/Panel.jsx'
import { TEAM } from '../data/minigames/team.js'
import { MINIGAMES } from '../data/minigames/index.js'
import { useProgress } from '../hooks/useProgress.js'

export default function Minigames() {
  const data = useProgress()
  const { hash, key } = useLocation()
  const profileRef = useRef(null)
  const ready = data !== null

  // Desde el resultado de un juego se llega directamente al perfil, una vez cargado.
  useEffect(() => {
    if (ready && hash === '#perfil') profileRef.current.scrollIntoView({ behavior: 'instant' })
  }, [ready, hash, key])

  return (
    <>
      <SectionPage
        title="Minijuegos"
        intro="El fin del mundo, en cinco juegos. Cada uno mide algo distinto de ti y se suma a tu perfil."
        image="/images/cubo.webp"
        imageClassName="lg:object-contain lg:object-right"
      >
        <Panel as="ul" className="mt-9 divide-y divide-line overflow-hidden backdrop-blur-md">
          {MINIGAMES.map(({ id, name, kind, description, image }) => {
            const record = data?.minigames[id]
            return (
              <li key={id}>
                <Link
                  to={`/minijuegos/${id}`}
                  className="group flex items-center gap-4 px-5 py-4 -outline-offset-2 transition-colors hover:bg-doom-900 sm:gap-5 sm:px-6"
                >
                  <img src={image} alt="" width="1200" height="675" className="aspect-square w-20 shrink-0 rounded-md object-cover sm:aspect-video sm:w-40" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold">{name}</span>
                    <span className="block text-sm text-doom-200">{kind}</span>
                    <span className="mt-0.5 block text-muted">{description}</span>
                    {record && (
                      <span className="mt-1 block text-sm text-doom-200 tabular-nums">Mejor marca: {record.best.score} de 100</span>
                    )}
                  </span>
                  <ChevronRight aria-hidden="true" size={20} className="shrink-0 text-doom-400 transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            )
          })}
        </Panel>
      </SectionPage>
      <section aria-labelledby="equipo" className="border-t border-line py-16 lg:py-24">
        <div className="wrap">
          <h2 id="equipo" className="display text-[clamp(1.9rem,4.5vw,3.5rem)]">El equipo del último día</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-steel/85">
            Otro mundo se ha partido sobre la ciudad y Nadir quiere terminar el trabajo. Cinco héroes se lo van a impedir.
          </p>
          <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-5">
            {TEAM.map(({ id, name, role, text, image }) => (
              <li key={id} className="overflow-hidden rounded-2xl border border-line bg-surface">
                <img src={image} alt="" width="600" height="600" loading="lazy" className="aspect-square w-full object-cover" />
                <div className="p-4 sm:p-5">
                  <h3 className="text-xl font-semibold">{name}</h3>
                  <p className="text-sm text-doom-200">{role}</p>
                  <p className="mt-2 text-sm text-muted sm:text-base">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section ref={profileRef} aria-labelledby="perfil" className="scroll-mt-18 border-t border-line bg-surface py-16 lg:py-24">
        <div className="wrap">
          <h2 id="perfil" className="display text-[clamp(1.9rem,4.5vw,3.5rem)]">Los minijuegos en tu perfil</h2>
          {data && <ProfilePanel results={data.results} records={data.minigames} />}
        </div>
      </section>
    </>
  )
}
