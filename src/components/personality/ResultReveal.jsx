import { animate, motion, useReducedMotion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ATTRIBUTE_NAMES } from '../../data/attributes.js'
import { getCharacter } from '../../data/characters/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { resultTitle } from '../../utils/resultTitle.js'
import CardPanel from '../cards/CardPanel.jsx'
import ProfileChanges from '../minigames/ProfileChanges.jsx'
import Button from '../ui/Button.jsx'

const EASE = [0.16, 1, 0.3, 1]
const SCAN = 1.9

function Percentage({ value, delay }) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (reduced) return undefined
    const controls = animate(0, value, {
      duration: 1.4,
      delay,
      ease: 'easeOut',
      onUpdate: (current) => setShown(Math.round(current)),
    })
    return () => controls.stop()
  }, [value, delay, reduced])

  return (
    <p>
      <span className="sr-only">{value}% de compatibilidad</span>
      <span aria-hidden="true" className="flex items-baseline gap-3">
        <span className="font-tech text-6xl font-bold text-doom-400 tabular-nums lg:text-7xl">
          {reduced ? value : shown}%
        </span>
        <span className="text-lg text-steel/85">de compatibilidad</span>
      </span>
    </p>
  )
}

function MinigamesSection({ result }) {
  return (
    <section aria-labelledby="minijuegos" className="border-t border-line">
      <div className="wrap py-16 lg:py-20">
        <h2 id="minijuegos" className="display text-[clamp(1.7rem,3.6vw,2.75rem)]">
          {result.minigames ? 'Lo que cambiaron los minijuegos' : 'Los minijuegos también cuentan'}
        </h2>
        {result.minigames ? (
          <ProfileChanges result={result} className="mt-9" />
        ) : (
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-steel/85">
            Este resultado sale solo de tus respuestas. Juega y comprueba si tu perfil aguanta bajo presión.
          </p>
        )}
        <Button to="/minijuegos" variant="outline" className="mt-9">Ir a los minijuegos</Button>
      </div>
    </section>
  )
}

// `instant` omite la espera inicial al volver a ver un resultado ya revelado.
export default function ResultReveal({ result, instant, onRestart }) {
  const headingRef = useRef(null)
  const cardRef = useRef(null)
  const reduced = useReducedMotion()
  const character = getCharacter(result.characterId)
  const start = instant || reduced ? 0 : SCAN
  const rise = (delay) => ({
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: start + delay, ease: EASE },
  })

  usePageTitle(`Tu personaje es ${character.name}`)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    headingRef.current.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[radial-gradient(70%_60%_at_25%_40%,var(--color-doom-900),transparent)]">
        <div className="wrap grid gap-10 pt-26 pb-16 lg:min-h-svh lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16 lg:pt-28 lg:pb-20">
          <div className="relative mx-auto aspect-3/4 w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-void lg:max-w-none">
            <motion.img
              src={character.image}
              alt=""
              width="900"
              height="1200"
              initial={{ opacity: start ? 0.25 : 0, filter: start ? 'brightness(0.25) blur(14px)' : 'brightness(1) blur(0px)' }}
              animate={{ opacity: 1, filter: 'brightness(1) blur(0px)' }}
              transition={{ duration: 1, delay: start, ease: EASE }}
              className="size-full object-cover"
            />
            {start > 0 && (
              <motion.div
                aria-hidden="true"
                initial={{ top: '0%', opacity: 1 }}
                animate={{ top: '100%', opacity: [1, 1, 0] }}
                transition={{ duration: SCAN, ease: 'easeInOut' }}
                className="absolute inset-x-0 h-0.5 bg-doom-200 shadow-[0_0_30px_6px_var(--color-doom-400)]"
              />
            )}
          </div>

          <div>
            <motion.div {...rise(0)}>
              <h1 ref={headingRef} tabIndex={-1} className="outline-none">
                <span className="block text-xl wrap-anywhere text-steel/85">
                  {result.alias ? `${result.alias}, tu personaje es` : 'Tu personaje es'}
                </span>{' '}
                <span className="display text-metal mt-2 block pb-1 text-[clamp(2.5rem,7vw,5.25rem)]">{character.name}</span>
              </h1>
              <p className="mt-2 text-xl font-semibold text-doom-200">{resultTitle(character, result.topAttributes)}</p>
            </motion.div>

            <motion.div {...rise(0.35)} className="mt-6">
              <Percentage value={result.compatibility} delay={start + 0.35} />
            </motion.div>

            <motion.div {...rise(0.7)} className="mt-7 max-w-2xl text-lg leading-relaxed">
              <p className="text-steel/90">{character.description} {character.personality}</p>
              <p className="mt-5 border-l-2 border-doom-400 pl-5 text-xl font-medium">{character.quote}</p>
              <p className="mt-6 text-steel/90">
                Tus rasgos más fuertes:{' '}
                <strong className="text-white">
                  {result.topAttributes.map((id) => ATTRIBUTE_NAMES[id]).join(', ')}
                </strong>
              </p>
            </motion.div>

            <motion.div {...rise(1.05)} className="mt-9">
              <h2 className="text-xl font-semibold">También te pareces a</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {result.alternatives.map(({ id, compatibility }) => {
                  const { name, image } = getCharacter(id)
                  return (
                    <li key={id} className="flex items-center gap-4 rounded-2xl border border-line bg-surface/85 p-3">
                      <img src={image} alt="" width="72" height="96" className="h-24 w-18 rounded-lg object-cover" />
                      <div>
                        <h3 className="text-lg font-semibold">{name}</h3>
                        <p className="text-doom-200 tabular-nums">{compatibility}% de compatibilidad</p>
                      </div>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
                <Button onClick={() => cardRef.current.scrollIntoView()}>Conseguir mi tarjeta</Button>
                <Button variant="outline" onClick={onRestart}>
                  <RotateCcw aria-hidden="true" size={18} />
                  Repetir el test
                </Button>
                <Button to="/resultados" variant="outline">Ver mis resultados</Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      <CardPanel ref={cardRef} result={result} />
      <MinigamesSection result={result} />
    </>
  )
}
