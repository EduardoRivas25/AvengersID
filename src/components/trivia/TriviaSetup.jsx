import { ArrowRight } from 'lucide-react'
import { DIFFICULTIES } from '../../data/difficulties.js'
import { formatSeconds } from '../../utils/trivia.js'
import SectionPage from '../layout/SectionPage.jsx'
import Button from '../ui/Button.jsx'
import Panel from '../ui/Panel.jsx'

const bestText = (record) =>
  record ? `Mejor: ${record.best.correct} de ${record.best.total} en ${formatSeconds(record.best.seconds)}` : 'Sin jugar'

// Elección de dificultad, con la mejor marca de cada una.
export default function TriviaSetup({ category, image, imageClassName, level, records, onLevel, onStart }) {
  return (
    <SectionPage title={category.name} intro={category.description} image={image} imageClassName={imageClassName}>
      <Panel className="mt-8 p-6 backdrop-blur-md">
        <fieldset>
          <legend className="text-lg font-semibold">Dificultad</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {DIFFICULTIES.map(({ id, name, questions }) => (
              <label
                key={id}
                className="flex min-h-12 cursor-pointer flex-col justify-center rounded-lg border border-line bg-void/60 px-4 py-3 transition-colors hover:border-doom-200 has-checked:border-doom-200 has-checked:bg-doom-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-doom-200 sm:text-center"
              >
                <input type="radio" name="dificultad" value={id} checked={level === id} onChange={() => onLevel(id)} className="sr-only" />
                <span className="font-semibold">{name}</span>
                <span className="text-sm text-steel/80">{questions} preguntas</span>
                <span className="text-sm text-doom-200 tabular-nums">{bestText(records[id])}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <ul className="mt-6 grid gap-2 text-steel/90">
          <li className="border-l-2 border-doom-400 pl-3">Cuatro opciones por pregunta y una sola correcta.</li>
          <li className="border-l-2 border-doom-400 pl-3">Tras cada respuesta verás la explicación y de qué escena sale.</li>
          <li className="border-l-2 border-doom-400 pl-3">El reloj solo corre mientras piensas. Con los mismos aciertos, gana el menor tiempo.</li>
        </ul>
      </Panel>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-4">
        <Button onClick={onStart}>
          Empezar
          <ArrowRight aria-hidden="true" size={18} className="transition-transform group-hover:translate-x-1" />
        </Button>
        <Button to="/trivia" variant="outline">Elegir otra categoría</Button>
      </div>
    </SectionPage>
  )
}
