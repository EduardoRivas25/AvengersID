import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { QUESTIONS } from '../../data/personality/questions.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import Button from '../ui/Button.jsx'
import ProgressBar from '../ui/ProgressBar.jsx'
import QuestionCard from './QuestionCard.jsx'

const BACKDROPS = {
  situation: '/images/archivo.webp',
  story: '/images/ciudad.webp',
  skill: '/images/cubo.webp',
}

export default function QuestionView({ test, dispatch }) {
  const question = QUESTIONS[test.index]
  const value = test.answers[question.id]
  const answer = (optionId) =>
    dispatch({ type: 'answer', questionId: question.id, optionId, now: Date.now() })

  usePageTitle(`Pregunta ${test.index + 1} de ${QUESTIONS.length}`)

  return (
    <section className="relative isolate min-h-svh overflow-hidden">
      <AnimatePresence>
        <motion.img
          key={question.kind}
          src={BACKDROPS[question.kind]}
          alt=""
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.45 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-void/80 via-void/70 to-void" />
      <div className="wrap flex min-h-svh flex-col pt-26 pb-12 lg:pt-32">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
          <ProgressBar label="Pregunta" value={test.index + 1} max={QUESTIONS.length} />
          <div className="flex flex-1 flex-col justify-center py-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={question.id}
                initial={{ opacity: 0, x: 36 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -36 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <QuestionCard question={question} value={value} onAnswer={answer} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex min-h-12 items-center justify-between gap-4">
            {test.index > 0 && (
              <Button variant="outline" onClick={() => dispatch({ type: 'back' })} className="px-5">
                <ArrowLeft aria-hidden="true" size={18} />
                Anterior
              </Button>
            )}
            {value !== undefined && (
              <Button onClick={() => answer(value)} className="ml-auto px-5">
                {test.index === QUESTIONS.length - 1 ? 'Ver mi resultado' : 'Siguiente'}
                <ArrowRight aria-hidden="true" size={18} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
