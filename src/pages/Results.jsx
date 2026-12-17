import { useMemo } from 'react'
import SectionPage from '../components/layout/SectionPage.jsx'
import BadgeGrid from '../components/profile/BadgeGrid.jsx'
import DataControls from '../components/profile/DataControls.jsx'
import Dossier from '../components/profile/Dossier.jsx'
import HistoryList from '../components/profile/HistoryList.jsx'
import MinigameRecords from '../components/profile/MinigameRecords.jsx'
import StatsGrid from '../components/profile/StatsGrid.jsx'
import TriviaScores from '../components/profile/TriviaScores.jsx'
import Badge from '../components/ui/Badge.jsx'
import { useDossier } from '../hooks/useDossier.js'
import { badgeList } from '../utils/achievements.js'
import { buildStats } from '../utils/progressStats.js'

const SECTIONS = [
  { id: 'estadisticas', title: 'Estadísticas' },
  { id: 'historial', title: 'Historial' },
  { id: 'expediente-minijuegos', title: 'Minijuegos' },
  { id: 'expediente-trivia', title: 'Trivia' },
  { id: 'insignias', title: 'Insignias' },
  { id: 'tus-datos', title: 'Tus datos' },
]

function Section({ id, title, intro, surface, children }) {
  return (
    <section aria-labelledby={id} className={`scroll-mt-18 border-t border-line py-16 lg:py-20 ${surface ? 'bg-surface' : ''}`}>
      <div className="wrap">
        <h2 id={id} className="display text-[clamp(1.9rem,4.5vw,3.25rem)]">{title}</h2>
        {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-steel/85">{intro}</p>}
        {children}
      </div>
    </section>
  )
}

const title = (id) => SECTIONS.find((section) => section.id === id).title

export default function Results() {
  const [data, reload] = useDossier()
  const stats = useMemo(() => data && buildStats(data), [data])
  const badges = useMemo(() => data && badgeList(data.achievements), [data])
  const empty = stats !== null && stats.results + stats.minigamesCompleted + stats.triviaPlays === 0

  return (
    <>
      <SectionPage
        title="Mis resultados"
        badge={<Badge>Expediente de S.H.I.E.L.D.</Badge>}
        intro={
          empty
            ? 'Tu expediente está vacío. Aquí aparecerán tu personaje, tus marcas, tus puntuaciones y tus insignias a medida que juegues.'
            : 'Todo lo que has descubierto y conseguido: tu personaje, tu historial, tus marcas, tus puntuaciones y tus insignias.'
        }
        image="/images/ciudad.webp"
      >
        {data ? <Dossier result={data.results[0]} /> : <div aria-hidden="true" className="mt-9 h-44 animate-pulse rounded-2xl border border-line bg-surface/60" />}
        <nav aria-label="Secciones del expediente" className="mt-7">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {SECTIONS.map(({ id, title: label }) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex min-h-11 items-center text-doom-200 underline decoration-doom-600 underline-offset-4 hover:decoration-doom-200">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </SectionPage>

      {data && (
        <>
          <Section id="estadisticas" title={title('estadisticas')}>
            <StatsGrid stats={stats} />
          </Section>
          <Section id="historial" title={title('historial')} intro="Los personajes que has descubierto, del más reciente al más antiguo." surface>
            <HistoryList results={data.results} />
          </Section>
          <Section id="expediente-minijuegos" title={title('expediente-minijuegos')}>
            <MinigameRecords records={data.minigames} />
          </Section>
          <Section id="expediente-trivia" title={title('expediente-trivia')} surface>
            <TriviaScores records={data.trivia} />
          </Section>
          <Section
            id="insignias"
            title={title('insignias')}
            intro={`${stats.achievements} de ${badges.length} desbloqueadas. Cada insignia se gana una sola vez y no se pierde, salvo que borres tu progreso.`}
          >
            <BadgeGrid badges={badges} />
          </Section>
          <Section id="tus-datos" title={title('tus-datos')} intro="Descarga una copia de tu expediente, recupérala en otro navegador o empieza de cero." surface>
            <DataControls onChange={reload} />
          </Section>
        </>
      )}
    </>
  )
}
