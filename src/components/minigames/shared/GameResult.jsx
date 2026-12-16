import { RotateCcw } from 'lucide-react'
import { ATTRIBUTE_NAMES } from '../../../data/attributes.js'
import { usePageTitle } from '../../../hooks/usePageTitle.js'
import Button from '../../ui/Button.jsx'
import CountUp from '../../ui/CountUp.jsx'
import Panel from '../../ui/Panel.jsx'
import StepHeading from './StepHeading.jsx'

function comparison(play, previous) {
  if (!previous) return 'Es tu primera marca en este juego.'
  if (play.score > previous.best.score) return `Nueva mejor marca. La anterior era ${previous.best.score}.`
  return `Tu mejor marca sigue siendo ${previous.best.score}.`
}

// `previous` es el registro que había antes de esta partida.
export default function GameResult({ game, play, previous, record, onStart }) {
  usePageTitle(`${game.name}: ${play.score} de 100`)
  const { marks } = record.best

  return (
    <section className="relative isolate overflow-hidden">
      <img src={game.image} alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-35" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-void/70 via-void/75 to-void" />
      <div className="wrap grid gap-10 pt-28 pb-16 lg:min-h-svh lg:grid-cols-2 lg:items-center lg:gap-16 lg:pb-20">
        <div>
          <StepHeading>{game.name}</StepHeading>
          <p className="mt-6 text-lg text-steel/85">{game.scoreLabel}</p>
          <p className="flex items-baseline gap-3">
            <CountUp value={play.score} className="font-tech text-7xl font-bold text-doom-400 tabular-nums lg:text-8xl" />
            <span className="text-xl text-muted">de 100</span>
          </p>
          <p className="mt-5 text-xl font-semibold">{play.summary}</p>
          <p className="mt-2 text-steel/85">{comparison(play, previous)}</p>
        </div>

        <div>
          <Panel className="p-6 backdrop-blur-md lg:p-8">
            <h2 className="text-xl font-semibold">Tus marcas para el perfil</h2>
            <dl className="mt-5 grid gap-4">
              {Object.entries(marks).map(([id, value]) => (
                <div key={id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt>{ATTRIBUTE_NAMES[id]}</dt>
                    <dd className="font-semibold text-doom-200 tabular-nums">{value}</dd>
                  </div>
                  <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-doom-400" style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm leading-relaxed text-muted">
              Cuenta tu mejor partida, así que volver a jugar nunca te resta.
            </p>
          </Panel>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <Button to="/minijuegos#perfil">Ver cómo cambia mi perfil</Button>
            <Button variant="outline" onClick={onStart}>
              <RotateCcw aria-hidden="true" size={18} />
              Jugar otra vez
            </Button>
            <Button to="/minijuegos" variant="outline">Elegir otro juego</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
