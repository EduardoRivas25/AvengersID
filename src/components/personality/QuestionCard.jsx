import { useEffect, useRef } from 'react'
import MemoryChallenge from './MemoryChallenge.jsx'

export default function QuestionCard({ question, value, onAnswer }) {
  const { title, scene, prompt, details, options, type } = question
  const headingRef = useRef(null)

  // Cada pregunta empieza arriba y con el foco en su enunciado.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    headingRef.current.focus({ preventScroll: true })
  }, [])

  return (
    <>
      {title && <p className="mb-4 font-semibold text-doom-200">{title}</p>}
      {scene && <p className="mb-5 text-lg leading-relaxed text-steel/85">{scene}</p>}
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-[clamp(1.5rem,3.6vw,2.4rem)] leading-tight font-bold text-balance outline-none"
      >
        {prompt}
      </h1>
      {details && (
        <ul className="mt-6 grid gap-x-8 gap-y-2 text-steel/90 sm:grid-cols-2">
          {details.map((detail) => (
            <li key={detail} className="border-l-2 border-doom-400 pl-3">{detail}</li>
          ))}
        </ul>
      )}
      {type === 'memory' ? (
        <MemoryChallenge question={question} value={value} onAnswer={onAnswer} />
      ) : (
        <ul className="mt-8 grid gap-3">
          {options.map(({ id, text }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={value === id}
                onClick={() => onAnswer(id)}
                className="min-h-14 w-full rounded-xl border border-line bg-surface/85 px-5 py-4 text-left text-lg leading-snug transition-colors duration-200 hover:border-doom-400 hover:bg-doom-900 active:bg-doom-700 aria-pressed:border-doom-400 aria-pressed:bg-doom-900"
              >
                {text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
