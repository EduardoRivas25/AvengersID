import { useParams } from 'react-router'
import SectionPage from '../components/layout/SectionPage.jsx'
import Button from '../components/ui/Button.jsx'
import { ATTRIBUTE_NAMES } from '../data/attributes.js'
import { getCharacter } from '../data/characters/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { decodeResult } from '../utils/resultCode.js'
import { resultTitle } from '../utils/resultTitle.js'

const formatDate = new Intl.DateTimeFormat('es', { dateStyle: 'long' })

function InvalidLink() {
  return (
    <SectionPage
      title="Este enlace no lleva a ningún resultado"
      intro="Puede que se haya cortado al copiarlo. Pide que te lo envíen de nuevo o descubre tu propio personaje."
      image="/images/ciudad.webp"
    >
      <Button to="/descubre" className="mt-9">Hacer el test</Button>
    </SectionPage>
  )
}

function SharedResult({ result }) {
  const character = getCharacter(result.characterId)
  const { alias, compatibility, topAttributes, date } = result
  usePageTitle(alias ? `${alias} es ${character.name}` : character.name)

  return (
    <section className="bg-[radial-gradient(70%_60%_at_25%_40%,var(--color-doom-900),transparent)]">
      <div className="wrap grid gap-10 pt-26 pb-16 lg:min-h-svh lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16 lg:pt-28 lg:pb-20">
        <img
          src={character.image}
          alt=""
          width="900"
          height="1200"
          className="mx-auto aspect-3/4 w-full max-w-sm rounded-2xl border border-line object-cover lg:max-w-none"
        />
        <div>
          <h1>
            <span className="block text-xl wrap-anywhere text-steel/85">
              {alias ? `El personaje de ${alias} es` : 'Su personaje es'}
            </span>{' '}
            <span className="display text-metal mt-2 block pb-1 text-[clamp(2.5rem,7vw,5.25rem)]">{character.name}</span>
          </h1>
          <p className="mt-2 text-xl font-semibold text-doom-200">{resultTitle(character, topAttributes)}</p>
          <p className="mt-6 flex items-baseline gap-3">
            <span className="font-tech text-6xl font-bold text-doom-400 lg:text-7xl">{compatibility}%</span>
            <span className="text-lg text-steel/85">de compatibilidad</span>
          </p>
          <div className="mt-7 max-w-2xl text-lg leading-relaxed text-steel/90">
            <p>{character.description}</p>
            <p className="mt-5 border-l-2 border-doom-400 pl-5 text-xl font-medium text-steel">{character.quote}</p>
            <p className="mt-6">
              Sus rasgos más fuertes:{' '}
              <strong className="text-white">{topAttributes.map((id) => ATTRIBUTE_NAMES[id]).join(', ')}</strong>
            </p>
            <p className="mt-2 text-sm text-muted">
              Resultado {result.id.toUpperCase()}, del {formatDate.format(new Date(date))}
            </p>
          </div>
          <h2 className="mt-9 text-xl font-semibold">¿Y tú, quién serías?</h2>
          <Button to="/descubre" className="mt-4">Descubrir mi personaje</Button>
        </div>
      </div>
    </section>
  )
}

// El resultado se reconstruye a partir del propio enlace, sin servidor.
export default function PublicResult() {
  const { codigo } = useParams()
  const result = decodeResult(codigo)
  return result ? <SharedResult result={result} /> : <InvalidLink />
}
