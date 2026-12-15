import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { getCharacter } from '../../data/characters/index.js'
import { QUESTIONS } from '../../data/personality/questions.js'
import { ALIAS_MAX } from '../../utils/personalityTest.js'
import SectionPage from '../layout/SectionPage.jsx'
import Button from '../ui/Button.jsx'

const TEXT_LINK =
  'min-h-11 text-left text-doom-200 underline decoration-doom-600 underline-offset-4 hover:decoration-doom-200'

export default function TestIntro({ test, dispatch }) {
  const [alias, setAlias] = useState(test.alias)
  const pending = Object.keys(test.answers).length > 0
  const last = getCharacter(test.last?.characterId)

  const submit = (event) => {
    event.preventDefault()
    dispatch({ type: pending ? 'resume' : 'start', alias })
  }

  return (
    <SectionPage
      title="Descubre tu personaje"
      intro={`${QUESTIONS.length} situaciones, decisiones y retos. Responde lo que harías de verdad: no hay respuestas buenas ni malas, solo las tuyas.`}
      image="/images/hero.webp"
      imageClassName="object-[78%_center]"
    >
      <form onSubmit={submit} className="mt-9 max-w-md">
        <label htmlFor="alias" className="font-medium">
          Tu alias <span className="text-muted">(opcional)</span>
        </label>
        <input
          id="alias"
          value={alias}
          onChange={(event) => setAlias(event.target.value)}
          maxLength={ALIAS_MAX}
          autoComplete="off"
          className="mt-2 block min-h-12 w-full rounded-xl border border-muted/50 bg-void/70 px-4 text-lg text-white backdrop-blur-sm focus:border-doom-400"
        />
        <p className="mt-2 text-sm text-muted">
          Se guarda solo en este navegador, igual que tus respuestas. Aparecerá en tu tarjeta y en el enlace a tu
          resultado si los compartes.
        </p>
        <Button type="submit" className="mt-7 w-full sm:w-auto">
          {pending ? `Continuar en la pregunta ${test.index + 1}` : 'Empezar el test'}
          <ArrowRight aria-hidden="true" size={18} className="transition-transform group-hover:translate-x-1" />
        </Button>
      </form>
      <div className="mt-5 flex flex-col items-start gap-x-7 sm:flex-row">
        {pending && (
          <button type="button" onClick={() => dispatch({ type: 'start', alias })} className={TEXT_LINK}>
            Empezar de cero
          </button>
        )}
        {last && (
          <button type="button" onClick={() => dispatch({ type: 'showLast' })} className={TEXT_LINK}>
            Ver mi último resultado: {last.name}
          </button>
        )}
      </div>
    </SectionPage>
  )
}
