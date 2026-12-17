import { Gamepad2 } from 'lucide-react'
import { Link } from 'react-router'
import { MINIGAMES } from '../../data/minigames/index.js'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Panel from '../ui/Panel.jsx'
import ProgressBar from '../ui/ProgressBar.jsx'
import { formatShortDate } from './format.js'

export default function MinigameRecords({ records }) {
  const completed = Object.keys(records).length
  return (
    <>
      <Panel className="mt-8 p-6">
        <ProgressBar label="Minijuegos completados" value={completed} max={MINIGAMES.length} />
      </Panel>
      {completed === 0 ? (
        <EmptyState icon={Gamepad2} title="Ninguna misión terminada" className="mt-5" action={<Button to="/minijuegos" variant="outline">Ir a los minijuegos</Button>}>
          Termina una partida de cualquiera de los cinco y aquí verás tu mejor marca, la última y cuántas veces has jugado.
        </EmptyState>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {MINIGAMES.map(({ id, name, kind, image }) => {
            const record = records[id]
            return (
              <li key={id}>
                <Link
                  to={`/minijuegos/${id}`}
                  className={`flex h-full items-center gap-4 rounded-2xl border p-4 transition-colors hover:bg-doom-900 ${record ? 'border-line bg-surface' : 'border-dashed border-line'}`}
                >
                  <img src={image} alt="" width="1200" height="675" loading="lazy" className={`aspect-square w-16 shrink-0 rounded-md object-cover ${record ? '' : 'opacity-40 grayscale'}`} />
                  <span className="min-w-0">
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-sm text-muted">{kind}</span>
                    {record ? (
                      <span className="mt-1 block text-sm text-doom-200 tabular-nums">
                        Mejor: {record.best.score} · Última: {record.last.score} · {record.plays} {record.plays === 1 ? 'partida' : 'partidas'}
                        <span className="block text-muted">Mejor marca del {formatShortDate(record.best.date)}</span>
                      </span>
                    ) : (
                      <span className="mt-1 block text-sm text-muted">Sin jugar</span>
                    )}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
