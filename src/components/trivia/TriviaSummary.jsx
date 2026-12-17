import { Check, RotateCcw, X } from 'lucide-react'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { formatSeconds, getLevel, isBetter, rankFor } from '../../utils/trivia.js'
import StepHeading from '../minigames/shared/StepHeading.jsx'
import Button from '../ui/Button.jsx'
import CountUp from '../ui/CountUp.jsx'
import Panel from '../ui/Panel.jsx'

function comparison(play, previous) {
  if (!previous) return 'Es tu primera marca en esta dificultad.'
  const { best } = previous
  const before = `${best.correct} de ${best.total} en ${formatSeconds(best.seconds)}`
  if (isBetter(play, best)) return `Nueva mejor marca. La anterior era ${before}.`
  return `Tu mejor marca sigue siendo ${before}.`
}

// Resultado de la partida: aciertos, tiempo, rango y el repaso de cada pregunta.
export default function TriviaSummary({ category, image, game, onRestart, onLeave }) {
  const { play, previous, round, picks, level } = game
  const rank = rankFor(play.correct, play.total)
  const { name } = getLevel(level)
  usePageTitle(`${category.name}: ${play.correct} de ${play.total}`)

  return (
    <section className="relative isolate overflow-hidden">
      <img src={image} alt="" className="absolute inset-0 -z-20 h-svh w-full object-cover opacity-30" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-void/70 via-void/85 to-void" />
      <div className="wrap grid gap-10 pt-28 pb-16 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:pb-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <StepHeading>{category.name}</StepHeading>
          <p className="mt-2 text-lg text-doom-200">{name}</p>
          <p className="mt-6 flex items-baseline gap-3">
            <CountUp value={play.correct} className="font-tech text-7xl font-bold text-doom-400 tabular-nums lg:text-8xl" />
            <span className="text-xl text-muted">de {play.total}</span>
          </p>
          <p className="mt-2 text-steel/85">Tiempo: <span className="tabular-nums">{formatSeconds(play.seconds)}</span></p>
          <p className="mt-5 text-2xl font-semibold">{rank.title}</p>
          <p className="mt-1 text-steel/85">{rank.text}</p>
          <p className="mt-4 text-steel/85">{comparison(play, previous)}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <Button onClick={onRestart}>
              <RotateCcw aria-hidden="true" size={18} />
              Repetir
            </Button>
            <Button variant="outline" onClick={onLeave}>Cambiar de dificultad</Button>
            <Button to="/trivia" variant="outline">Otra categoría</Button>
          </div>
        </div>

        <Panel className="p-5 backdrop-blur-md sm:p-6">
          <h2 className="text-xl font-semibold">Repaso</h2>
          <ol className="mt-4 divide-y divide-line">
            {round.map((question, index) => {
              const pick = picks[index]
              return (
                <li key={question.id} className="flex gap-3 py-4">
                  {pick.correct ? (
                    <Check aria-label="Acierto" size={22} className="mt-0.5 shrink-0 text-doom-400" />
                  ) : (
                    <X aria-label="Fallo" size={22} className="mt-0.5 shrink-0 text-red-400" />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold">{question.prompt}</p>
                    {!pick.correct && <p className="mt-1 text-sm text-red-300">Respondiste: {pick.option}</p>}
                    <p className="mt-1 text-sm text-doom-200">Respuesta: {question.answer}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{question.explanation}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </Panel>
      </div>
    </section>
  )
}
