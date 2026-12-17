import { CircleHelp } from 'lucide-react'
import { DIFFICULTIES } from '../../data/difficulties.js'
import { TRIVIA_CATEGORIES } from '../../data/trivia/index.js'
import { formatSeconds } from '../../utils/trivia.js'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Panel from '../ui/Panel.jsx'

const SHORT_GAMES = `Las partidas son cortas: ${DIFFICULTIES.map(({ name, questions }) => `${name}, ${questions} preguntas`).join('; ')}.`

export default function TriviaScores({ records }) {
  const played = TRIVIA_CATEGORIES.filter(({ id }) => records[id])
  return (
    <>
      <p className="mt-4 max-w-2xl text-steel/85">{SHORT_GAMES} Se guarda la mejor marca de cada dificultad.</p>
      {played.length === 0 ? (
        <EmptyState icon={CircleHelp} title="El archivo espera" className="mt-8" action={<Button to="/trivia" variant="outline">Jugar a la trivia</Button>}>
          Elige una película o un personaje y una dificultad. Tus aciertos y tu tiempo aparecerán aquí.
        </EmptyState>
      ) : (
        <Panel tabIndex={0} role="region" aria-label="Puntuaciones de trivia" className="mt-8 overflow-x-auto -outline-offset-2">
          <table className="w-full min-w-lg text-left">
            <caption className="sr-only">Mejor marca por categoría y dificultad</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Categoría</th>
                {DIFFICULTIES.map(({ id, name, questions }) => (
                  <th key={id} scope="col" className="px-5 py-3 font-medium">
                    {name} <span className="font-normal">({questions})</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-t border-line">
              {played.map(({ id, name }) => (
                <tr key={id}>
                  <th scope="row" className="px-5 py-3 font-semibold">{name}</th>
                  {DIFFICULTIES.map((level) => {
                    const record = records[id][level.id]
                    return (
                      <td key={level.id} className="px-5 py-3 tabular-nums">
                        {record ? (
                          <>
                            <span className={record.best.correct === record.best.total ? 'text-doom-400' : 'text-doom-200'}>
                              {record.best.correct}/{record.best.total}
                            </span>
                            <span className="text-sm text-muted"> en {formatSeconds(record.best.seconds)}</span>
                          </>
                        ) : (
                          <span className="text-muted">—<span className="sr-only">Sin jugar</span></span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </>
  )
}
