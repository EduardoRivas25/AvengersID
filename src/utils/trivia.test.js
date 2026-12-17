import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTriviaBank } from '../../scripts/trivia-bank.js'
import { CHARACTERS } from '../data/characters/index.js'
import { DIFFICULTIES } from '../data/difficulties.js'
import {
  addTriviaPlay, createRound, createTriviaPlay, formatSeconds, publishedQuestions, rankFor, validTriviaRecords,
} from './trivia.js'
import { bankErrors, categoryErrors, questionErrors } from './triviaBank.js'

const NOW = 1_800_000_000_000
const bank = await loadTriviaBank()
const categories = bank.map(({ category }) => category)
const characterIds = CHARACTERS.map(({ id }) => id)

const question = (overrides = {}) => ({
  id: 'x-01',
  level: 'recluta',
  prompt: '¿Pregunta?',
  options: ['A', 'B', 'C', 'D'],
  answer: 'A',
  explanation: 'Porque sí.',
  source: 'Película (2000), escena',
  reviewed: true,
  ...overrides,
})

test('el banco de preguntas pasa el validador', () => {
  assert.deepEqual(bankErrors(categories, characterIds), [])
})

test('cada archivo está en su carpeta según su tipo', () => {
  for (const { file, folder, category } of bank) {
    assert.equal(folder === 'peliculas' ? 'pelicula' : 'personaje', category.type, file)
  }
})

test('el validador detecta los fallos de una pregunta', () => {
  assert.deepEqual(questionErrors(question()), [])
  assert.match(questionErrors(question({ options: ['A', 'B', 'C'] })).join(), /4 opciones/)
  assert.match(questionErrors(question({ options: ['A', 'B', 'C', 'Á '] })).join(), /duplicadas/)
  assert.match(questionErrors(question({ answer: 'E' })).join(), /no está entre las opciones/)
  assert.match(questionErrors(question({ options: ['A', 'A', 'C', 'D'] })).join(), /más de una opción correcta/)
  assert.match(questionErrors(question({ explanation: ' ' })).join(), /explicación/)
  assert.match(questionErrors(question({ source: undefined })).join(), /fuente/)
  assert.match(questionErrors(question({ reviewed: 'sí' })).join(), /reviewed/)
  assert.match(questionErrors(question({ level: 'experto' })).join(), /dificultad/)
  assert.match(questionErrors(question({ prompt: 'Sin interrogación' })).join(), /no es una pregunta/)
})

test('el validador exige preguntas revisadas suficientes en cada dificultad', () => {
  const category = { ...categories[0], questions: categories[0].questions.map((q, i) => (i < 3 ? { ...q, reviewed: false } : q)) }
  assert.match(categoryErrors(category, characterIds).join(), /recluta: 2 preguntas revisadas de 3/)
  const repeated = { ...categories[0], questions: [...categories[0].questions, categories[0].questions[0]] }
  assert.match(categoryErrors(repeated, characterIds).join(), /id repetido/)
})

test('una partida tiene las preguntas de su dificultad, sin repetir, y es reproducible', () => {
  for (const category of categories) {
    for (const { id, questions } of DIFFICULTIES) {
      const round = createRound(category, id, 42)
      assert.equal(round.length, questions)
      assert.equal(new Set(round.map((q) => q.id)).size, questions)
      const pool = new Set(publishedQuestions(category, id).map((q) => q.id))
      for (const q of round) {
        assert.ok(pool.has(q.id))
        assert.equal(q.options.length, 4)
        assert.ok(q.options.includes(q.answer))
      }
      assert.deepEqual(createRound(category, id, 42), round)
    }
  }
})

test('las preguntas sin revisar no se publican', () => {
  const category = { questions: [question(), question({ id: 'x-02', reviewed: false })] }
  assert.deepEqual(publishedQuestions(category, 'recluta').map(({ id }) => id), ['x-01'])
})

test('la mejor partida es la de más aciertos y, si empatan, la más rápida', () => {
  const first = createTriviaPlay({ correct: 3, total: 5, seconds: 40.4 }, NOW)
  assert.equal(first.seconds, 40)
  let record = addTriviaPlay(undefined, first)
  assert.equal(record.plays, 1)
  record = addTriviaPlay(record, createTriviaPlay({ correct: 2, total: 5, seconds: 10 }, NOW))
  assert.equal(record.best, first)
  const faster = createTriviaPlay({ correct: 3, total: 5, seconds: 30 }, NOW)
  record = addTriviaPlay(record, faster)
  assert.equal(record.best, faster)
  record = addTriviaPlay(record, createTriviaPlay({ correct: 3, total: 5, seconds: 30 }, NOW))
  assert.equal(record.best, faster)
  assert.equal(record.plays, 4)
})

test('solo se leen los registros de categorías y dificultades que existen', () => {
  const play = createTriviaPlay({ correct: 4, total: 5, seconds: 20 }, NOW)
  const good = { plays: 1, best: play, last: play }
  const stored = {
    endgame: { recluta: good, experto: good, leyenda: { plays: 1, best: { correct: 9, total: 5 }, last: play } },
    borrada: { recluta: good },
    thor: 'roto',
  }
  assert.deepEqual(validTriviaRecords(stored, ['endgame', 'thor']), { endgame: { recluta: good } })
  assert.deepEqual(validTriviaRecords(undefined, ['endgame']), {})
})

test('rango y formato de tiempo', () => {
  assert.equal(rankFor(15, 15).title, 'Memoria del fin del mundo')
  assert.equal(rankFor(8, 10).title, 'Guardián del archivo')
  assert.equal(rankFor(5, 10).title, 'Agente de campo')
  assert.equal(rankFor(0, 5).title, 'Superviviente')
  assert.equal(formatSeconds(42.4), '42 s')
  assert.equal(formatSeconds(65), '1:05')
})
