import { History } from 'lucide-react'
import { Link } from 'react-router'
import { getCharacter } from '../../data/characters/index.js'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Panel from '../ui/Panel.jsx'
import { formatDate } from './format.js'

export default function HistoryList({ results }) {
  if (results.length === 0) {
    return (
      <EmptyState icon={History} title="Historial vacío" className="mt-8" action={<Button to="/descubre" variant="outline">Hacer el test</Button>}>
        Cada vez que completes el test se guardará aquí. Puedes repetirlo cuando quieras: los resultados anteriores no se pierden.
      </EmptyState>
    )
  }
  return (
    <Panel as="ol" className="mt-8 divide-y divide-line overflow-hidden">
      {results.map(({ id, characterId, compatibility, alias, date, minigames }) => {
        const { name, image } = getCharacter(characterId)
        return (
          <li key={id}>
            <Link
              to="/descubre"
              state={{ resultId: id }}
              className="flex items-center gap-4 p-4 transition-colors -outline-offset-2 hover:bg-doom-900"
            >
              <img src={image} alt="" width="54" height="72" loading="lazy" className="h-18 w-13.5 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-semibold">{name}</span>
                <span className="block text-sm break-words text-muted">
                  {alias && `${alias}, `}
                  {formatDate(date)}
                  {minigames && ', con minijuegos'}
                </span>
              </span>
              <span className="text-xl font-semibold text-doom-200 tabular-nums">
                {compatibility}%<span className="sr-only"> de compatibilidad</span>
              </span>
            </Link>
          </li>
        )
      })}
    </Panel>
  )
}
