import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import SectionPage from '../../layout/SectionPage.jsx'
import Button from '../../ui/Button.jsx'
import Panel from '../../ui/Panel.jsx'
import GameOptions from './GameOptions.jsx'
import KeySettings from './KeySettings.jsx'

// En móviles y tabletas no hay teclas que cambiar: basta con saber qué hace cada botón.
const TOUCH = () => window.matchMedia('(pointer: coarse)').matches

const MOUSE = ['izquierdo', 'central', 'derecho']
const mouseHelp = ({ actions }) =>
  actions
    .filter(({ mouse }) => mouse !== undefined)
    .sort((a, b) => a.mouse - b.mouse)
    .map(({ name, mouse }) => `${name}, botón ${MOUSE[mouse]}`)
    .join('; ')

function Controls({ controls, keys, onKeys }) {
  const { move, moveKeys, pointer, actions } = controls
  const [touch] = useState(TOUCH)
  const mouse = mouseHelp(controls)
  return (
    <>
      <h2 className="mt-7 text-lg font-semibold">Controles</h2>
      {touch ? (
        <p className="mt-2 leading-relaxed text-steel/90">
          {pointer ? `${pointer}. ` : 'Muévete con el pulgar izquierdo. '}
          A la derecha tienes los botones: {actions.map(({ name }) => name.toLowerCase()).join(', ')}.
        </p>
      ) : (
        <>
          <p className="mt-2 leading-relaxed text-steel/90">
            {pointer && `${pointer}. `}
            {move ? 'Moverse' : 'Con teclado'}: <strong>{moveKeys}</strong>.
          </p>
          <p className="mt-1 mb-3 text-steel/90">Pulsa una acción para cambiar su tecla:</p>
          <KeySettings controls={controls} keys={keys} onChange={onKeys} />
          <p className="mt-2 text-sm text-muted">
            {mouse && `Con el ratón: ${mouse}. `}
            También puedes usar un mando de consola. Escape pausa la partida.
          </p>
        </>
      )}
    </>
  )
}

export default function GameIntro({ game, record, options: { settings, keys, onChange, onKeys }, onStart }) {
  return (
    <SectionPage title={game.name} intro={game.description} image={game.image}>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-4">
        <Button onClick={onStart}>
          Jugar
          <ArrowRight aria-hidden="true" size={18} className="transition-transform group-hover:translate-x-1" />
        </Button>
        <Button to="/minijuegos" variant="outline">Ver todos los minijuegos</Button>
      </div>
      <Panel className="mt-8 p-6 backdrop-blur-md">
        <GameOptions game={game} settings={settings} onChange={onChange} />
        <h2 className="mt-7 text-lg font-semibold">Cómo se juega</h2>
        <ul className="mt-4 grid gap-3 text-steel/90">
          {game.rules.map((rule) => (
            <li key={rule} className="border-l-2 border-doom-400 pl-3 leading-relaxed">{rule}</li>
          ))}
        </ul>
        <Controls controls={game.controls} keys={keys} onKeys={onKeys} />
        <p className="mt-5 text-sm text-muted">
          {game.length}.{' '}
          {record
            ? `Tu mejor marca es ${record.best.score} de 100, en ${record.plays} ${record.plays === 1 ? 'partida' : 'partidas'}.`
            : 'Todavía no has jugado.'}
        </p>
      </Panel>
    </SectionPage>
  )
}
