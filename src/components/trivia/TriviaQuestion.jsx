import { ArrowRight, Check, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import StepHeading from '../minigames/shared/StepHeading.jsx'
import Button from '../ui/Button.jsx'
import ProgressBar from '../ui/ProgressBar.jsx'
import TriviaClock from './TriviaClock.jsx'

const OPTION =
  'flex min-h-14 w-full items-center gap-3 rounded-xl border px-5 py-4 text-left text-lg leading-snug transition-colors duration-200'

function optionStyle(option, question, pick) {
  if (!pick) return `${OPTION} border-line bg-surface/85 hover:border-doom-400 hover:bg-doom-900 active:bg-doom-700`
  if (option === question.answer) return `${OPTION} border-doom-400 bg-doom-900 text-white`
  if (option === pick.option) return `${OPTION} border-red-400/70 bg-red-950/70 text-white`
  return `${OPTION} border-line bg-surface/60 text-steel/60`
}

// Una pregunta: opciones y, al responder, si has acertado, la explicación y su fuente.
export default function TriviaQuestion({ category, image, game, onAnswer, onNext, onLeave }) {
  const { round, index, picks, shownAt } = game
  const question = round[index]
  const pick = picks[index]
  const last = index === round.length - 1
  const correct = picks.filter((item) => item.correct).length
  const spent = picks.reduce((sum, { seconds }) => sum + seconds, 0)
  const nextRef = useRef(null)

  usePageTitle(`${category.name}: pregunta ${index + 1} de ${round.length}`)

  // Tras responder, el foco pasa al botón de seguir para continuar con Intro.
  useEffect(() => {
    if (pick) nextRef.current?.focus({ preventScroll: true })
  }, [pick])

  return (
    <section className="relative isolate min-h-svh overflow-hidden">
      <img src={image} alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-30" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-void/80 via-void/75 to-void" />
      <div className="wrap flex min-h-svh flex-col pt-26 pb-12 lg:pt-32">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
          <ProgressBar label="Pregunta" value={index + 1} max={round.length} />
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div className="flex gap-1.5">
              <dt className="text-muted">Aciertos</dt>
              <dd className="font-semibold text-doom-200 tabular-nums">{correct}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-muted">Tiempo</dt>
              <dd className="font-semibold text-doom-200">
                <TriviaClock spent={spent} since={pick ? null : shownAt} />
              </dd>
            </div>
          </dl>

          <div className="flex flex-1 flex-col justify-center py-10">
            <p className="mb-4 font-semibold text-doom-200">{category.name}</p>
            <StepHeading key={question.id}>{question.prompt}</StepHeading>
            <ul className="mt-8 grid gap-3">
              {question.options.map((option) => (
                <li key={option}>
                  <button
                    type="button"
                    disabled={Boolean(pick)}
                    aria-pressed={pick ? pick.option === option : undefined}
                    onClick={() => onAnswer(option)}
                    className={optionStyle(option, question, pick)}
                  >
                    <span className="flex-1">{option}</span>
                    {pick && option === question.answer && <Check aria-label="Respuesta correcta" size={22} className="shrink-0 text-doom-200" />}
                    {pick && option === pick.option && !pick.correct && <X aria-label="Tu respuesta" size={22} className="shrink-0 text-red-300" />}
                  </button>
                </li>
              ))}
            </ul>

            <div aria-live="polite">
              {pick && (
                <div className={`mt-6 rounded-xl border-l-4 bg-surface/90 p-5 ${pick.correct ? 'border-doom-400' : 'border-red-400'}`}>
                  <p className={`text-lg font-semibold ${pick.correct ? 'text-doom-200' : 'text-red-300'}`}>
                    {pick.correct ? 'Correcto.' : `No era esa. La respuesta es: ${question.answer}.`}
                  </p>
                  <p className="mt-2 leading-relaxed text-steel/90">{question.explanation}</p>
                  <p className="mt-2 text-sm text-muted">Fuente: {question.source}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex min-h-12 flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onLeave}
              className="min-h-11 text-muted underline decoration-line underline-offset-4 hover:text-steel hover:decoration-doom-400"
            >
              Abandonar
            </button>
            {pick && (
              <Button ref={nextRef} onClick={onNext} className="ml-auto px-5">
                {last ? 'Ver el resultado' : 'Siguiente'}
                <ArrowRight aria-hidden="true" size={18} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
