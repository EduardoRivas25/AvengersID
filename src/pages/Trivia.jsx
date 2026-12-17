import { Clapperboard, UserRound } from 'lucide-react'
import SectionPage from '../components/layout/SectionPage.jsx'
import CategoryGrid from '../components/trivia/CategoryGrid.jsx'
import Button from '../components/ui/Button.jsx'
import Panel from '../components/ui/Panel.jsx'
import { DIFFICULTIES } from '../data/difficulties.js'
import { CHARACTER_CATEGORIES, MOVIE_CATEGORIES } from '../data/trivia/index.js'
import { useTriviaRecords } from '../hooks/useTrivia.js'

export default function Trivia() {
  const [records] = useTriviaRecords()

  return (
    <>
      <SectionPage
        title="Trivia Marvel"
        intro="El archivo lo recuerda todo. Elige una película o un personaje, y una dificultad. Cada respuesta llega con su explicación y la escena de la que sale."
        image="/images/archivo.webp"
      >
        <Panel as="ul" className="mt-9 divide-y divide-line px-6 backdrop-blur-md">
          {DIFFICULTIES.map(({ id, name, questions }) => (
            <li key={id} className="flex items-baseline justify-between gap-4 py-4">
              <span className="text-lg font-semibold">{name}</span>
              <span className="text-muted">{questions} preguntas</span>
            </li>
          ))}
        </Panel>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-4">
          <Button href="#peliculas">
            <Clapperboard aria-hidden="true" size={18} />
            Por película
          </Button>
          <Button href="#personajes" variant="outline">
            <UserRound aria-hidden="true" size={18} />
            Por personaje
          </Button>
        </div>
      </SectionPage>

      <section aria-labelledby="peliculas" className="scroll-mt-18 border-t border-line py-16 lg:py-24">
        <div className="wrap">
          <h2 id="peliculas" className="display text-[clamp(1.9rem,4.5vw,3.5rem)]">Por película</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-steel/85">
            Antes de entrar en cada una verás un aviso de spoilers.
          </p>
          <CategoryGrid categories={MOVIE_CATEGORIES} records={records} />
        </div>
      </section>

      <section aria-labelledby="personajes" className="scroll-mt-18 border-t border-line bg-surface py-16 lg:py-24">
        <div className="wrap">
          <h2 id="personajes" className="display text-[clamp(1.9rem,4.5vw,3.5rem)]">Por personaje</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-steel/85">
            Preguntas de todas sus películas. Llegarán más personajes.
          </p>
          <CategoryGrid categories={CHARACTER_CATEGORIES} records={records} />
        </div>
      </section>
    </>
  )
}
