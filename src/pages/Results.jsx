import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import SectionPage from '../components/layout/SectionPage.jsx'
import Button from '../components/ui/Button.jsx'
import Panel from '../components/ui/Panel.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import { getCharacter } from '../data/characters/index.js'
import { MINIGAMES } from '../data/minigames.js'
import { storage } from '../services/storage/index.js'

const formatDate = new Intl.DateTimeFormat('es', { dateStyle: 'long' })

export default function Results() {
  const [data, setData] = useState(null)

  useEffect(() => {
    let active = true
    storage.load().then((loaded) => {
      if (active) setData(loaded)
    })
    return () => {
      active = false
    }
  }, [])

  // Se ignoran los resultados de personajes que ya no estén en el catálogo.
  const results = (data?.results ?? []).filter(({ characterId }) => getCharacter(characterId))
  const empty = data !== null && results.length === 0

  return (
    <SectionPage
      title="Mis resultados"
      intro={
        empty
          ? 'Tu expediente está vacío. Aquí aparecerán tu personaje, tus marcas y tus insignias a medida que juegues.'
          : 'Los personajes que has descubierto, del más reciente al más antiguo.'
      }
      image="/images/ciudad.webp"
    >
      {results.length > 0 && (
        <Panel as="ul" className="mt-9 max-h-96 divide-y divide-line overflow-y-auto backdrop-blur-md">
          {results.map(({ id, characterId, compatibility, alias, date }) => {
            const { name, image } = getCharacter(characterId)
            return (
              <li key={id}>
                <Link
                  to="/descubre"
                  state={{ resultId: id }}
                  className="flex items-center gap-4 p-4 transition-colors -outline-offset-2 hover:bg-doom-900"
                >
                  <img src={image} alt="" width="54" height="72" className="h-18 w-13.5 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold">{name}</span>
                    <span className="block text-sm break-words text-muted">
                      {alias && `${alias}, `}
                      {formatDate.format(new Date(date))}
                    </span>
                  </span>
                  <span className="text-xl font-semibold text-doom-200 tabular-nums">{compatibility}%</span>
                </Link>
              </li>
            )
          })}
        </Panel>
      )}
      <Panel className="mt-5 p-6 backdrop-blur-md">
        <ProgressBar
          label="Minijuegos completados"
          value={Object.keys(data?.minigames ?? {}).length}
          max={MINIGAMES.length}
        />
        <p className="mt-5 text-sm leading-relaxed text-muted">
          Tu progreso se guarda solo en este navegador. Si borras sus datos, también se borra el expediente.
        </p>
      </Panel>
      <Button to="/descubre" className="mt-7">{results.length > 0 ? 'Repetir el test' : 'Descubrir mi personaje'}</Button>
    </SectionPage>
  )
}
