import { QUESTIONS } from '../data/personality/questions.js'
import { evaluateAnswers, validAnswers } from './personalityResult.js'

export const ALIAS_MAX = 20

// status: 'loading' | 'intro' | 'question' | 'result'
// justFinished distingue la primera revelación de volver a abrir un resultado guardado.
export const initialTest = {
  status: 'loading',
  alias: '',
  index: 0,
  answers: {},
  result: null,
  last: null,
  justFinished: false,
}

const cleanAlias = (alias) => (typeof alias === 'string' ? alias.trim().slice(0, ALIAS_MAX) : '')

// Estado del test como función pura: recibe las fechas de fuera y no toca el almacenamiento.
export function testReducer(state, action) {
  switch (action.type) {
    case 'loaded': {
      const { progress, results, resultId } = action
      const last = results[0] ?? null
      const answers = validAnswers(progress?.answers)
      const pending = QUESTIONS.findIndex(({ id }) => !(id in answers))
      const limit = pending === -1 ? QUESTIONS.length - 1 : pending
      const index = Number.isInteger(progress?.index) ? Math.min(Math.max(progress.index, 0), limit) : limit
      const requested = results.find(({ id }) => id === resultId) ?? null
      return {
        ...state,
        status: requested ? 'result' : 'intro',
        alias: cleanAlias(progress?.alias ?? last?.alias),
        index,
        answers,
        result: requested,
        last,
      }
    }
    case 'start':
      return { ...state, status: 'question', alias: cleanAlias(action.alias), index: 0, answers: {}, result: null }
    case 'resume':
      return { ...state, status: 'question', alias: cleanAlias(action.alias) }
    case 'answer': {
      // Una tarjeta que se está yendo de la pantalla no puede responder por la siguiente.
      if (state.status !== 'question' || QUESTIONS[state.index].id !== action.questionId) return state
      const answers = { ...state.answers, [action.questionId]: action.optionId }
      if (state.index < QUESTIONS.length - 1) return { ...state, answers, index: state.index + 1 }
      const result = {
        id: action.now.toString(36),
        date: new Date(action.now).toISOString(),
        alias: state.alias,
        answers,
        ...evaluateAnswers(answers),
      }
      return { ...state, status: 'result', answers, result, last: result, justFinished: true }
    }
    case 'back':
      return state.status === 'question' && state.index > 0 ? { ...state, index: state.index - 1 } : state
    case 'showLast':
      return state.last ? { ...state, status: 'result', result: state.last, justFinished: false } : state
    default:
      return state
  }
}
