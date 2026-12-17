import { UserRoundSearch } from 'lucide-react'
import { getCharacter } from '../../data/characters/index.js'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Panel from '../ui/Panel.jsx'
import { formatDate } from './format.js'

// Ficha principal: el último personaje descubierto.
export default function Dossier({ result }) {
  if (!result) {
    return (
      <EmptyState
        icon={UserRoundSearch}
        title="Sin personaje asignado"
        className="mt-9 backdrop-blur-md"
        action={<Button to="/descubre">Descubrir mi personaje</Button>}
      >
        Responde el test y aquí quedará tu personaje, con su compatibilidad y la fecha en que lo descubriste.
      </EmptyState>
    )
  }

  const { name, image } = getCharacter(result.characterId)
  return (
    <Panel className="mt-9 flex flex-col gap-5 p-5 backdrop-blur-md sm:flex-row sm:items-center sm:p-6">
      <img src={image} alt="" width="900" height="1200" className="aspect-[3/4] w-28 shrink-0 rounded-xl object-cover object-top sm:w-32" />
      <div className="min-w-0">
        <p className="font-tech text-xs tracking-[0.2em] text-doom-200 uppercase">Personaje descubierto</p>
        <p className="mt-1 text-3xl font-semibold">{name}</p>
        <p className="mt-1 text-lg text-doom-200 tabular-nums">{result.compatibility}% de compatibilidad</p>
        <p className="mt-1 text-sm break-words text-muted">
          {result.alias && `${result.alias}, `}
          {formatDate(result.date)}
          {result.minigames && ', con minijuegos'}
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button to="/descubre" state={{ resultId: result.id }}>Ver mi resultado</Button>
          <Button to="/descubre" variant="outline">Repetir el test</Button>
        </div>
      </div>
    </Panel>
  )
}
