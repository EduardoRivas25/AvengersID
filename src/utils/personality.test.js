import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { ATTRIBUTES } from '../data/attributes.js'
import { CHARACTERS } from '../data/characters/index.js'
import { QUESTIONS } from '../data/personality/questions.js'
import { rankCharacters } from './compatibility.js'
import { evaluateAnswers, validAnswers } from './personalityResult.js'
import { initialTest, testReducer } from './personalityTest.js'

const IDS = ATTRIBUTES.map(({ id }) => id)

// Generador con semilla para que las pruebas sean siempre iguales.
function seeded(seed) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2 ** 32
  }
}

function randomAnswers(random) {
  return Object.fromEntries(
    QUESTIONS.map(({ id, options }) => {
      const pool = options.flatMap((option) => Array(option.odds ?? 1).fill(option.id))
      return [id, pool[Math.floor(random() * pool.length)]]
    }),
  )
}

test('el catálogo está completo', () => {
  assert.equal(CHARACTERS.length, 15)
  assert.equal(new Set(CHARACTERS.map(({ id }) => id)).size, 15)
  for (const character of CHARACTERS) {
    for (const field of ['name', 'line', 'description', 'personality', 'quote', 'color']) {
      assert.ok(character[field], `${character.id} sin ${field}`)
    }
    assert.ok(character.titles.length > 0)
    assert.deepEqual(Object.keys(character.profile), IDS)
    assert.ok(Object.values(character.profile).every((value) => value >= 0 && value <= 100))
    assert.equal(character.topAttributes.length, 3)
    assert.ok(existsSync(new URL(`../../public${character.image}`, import.meta.url)), `falta ${character.image}`)
  }
})

test('las preguntas son válidas y no nombran a ningún personaje', () => {
  assert.equal(new Set(QUESTIONS.map(({ id }) => id)).size, QUESTIONS.length)
  for (const question of QUESTIONS) {
    assert.equal(new Set(question.options.map(({ id }) => id)).size, question.options.length)
    for (const { weights } of question.options) assert.ok(Object.keys(weights).every((id) => IDS.includes(id)))
    const text = JSON.stringify(question)
    for (const { name } of CHARACTERS) assert.ok(!text.includes(name), `${question.id} menciona a ${name}`)
  }
})

test('un perfil idéntico al de un personaje da ese personaje con 100 %', () => {
  for (const { id, profile } of CHARACTERS) {
    assert.deepEqual(rankCharacters(profile, CHARACTERS)[0], { id, compatibility: 100 })
  }
})

test('los porcentajes se mantienen entre 0 y 100 en perfiles extremos', () => {
  const extreme = { topAttributes: IDS.slice(0, 3), profile: Object.fromEntries(IDS.map((id) => [id, 100])) }
  const opposite = Object.fromEntries(IDS.map((id) => [id, 0]))
  assert.equal(rankCharacters(opposite, [{ id: 'x', ...extreme }])[0].compatibility, 0)
})

test('resultados coherentes, deterministas y con todos los personajes alcanzables', () => {
  const random = seeded(7)
  const total = 5000
  const counts = Object.fromEntries(CHARACTERS.map(({ id }) => [id, 0]))
  for (let i = 0; i < total; i += 1) {
    const answers = randomAnswers(random)
    const result = evaluateAnswers(answers)
    counts[result.characterId] += 1
    assert.deepEqual(evaluateAnswers({ ...answers }), result)

    const values = [result.compatibility, ...result.alternatives.map(({ compatibility }) => compatibility)]
    assert.equal(values.length, 3)
    assert.ok(values.every((value) => Number.isInteger(value) && value >= 0 && value <= 100))
    assert.ok(values[0] >= values[1] && values[1] >= values[2])
    assert.equal(new Set([result.characterId, ...result.alternatives.map(({ id }) => id)]).size, 3)
    assert.ok(Object.values(result.profile).every((value) => value >= 0 && value <= 100))
  }
  for (const [id, count] of Object.entries(counts)) {
    assert.ok(count > 0, `${id} es inalcanzable`)
    assert.ok(count < total * 0.2, `${id} sale demasiado: ${count}`)
  }
})

test('el flujo registra cada respuesta, permite volver e ignora pulsaciones tardías', () => {
  let state = testReducer(initialTest, { type: 'loaded', progress: null, results: [] })
  state = testReducer(state, { type: 'start', alias: '  Ada  ' })
  assert.equal(state.alias, 'Ada')

  const [first, second] = QUESTIONS
  state = testReducer(state, { type: 'answer', questionId: first.id, optionId: 'a' })
  assert.equal(state.index, 1)
  assert.equal(testReducer(state, { type: 'answer', questionId: first.id, optionId: 'b' }), state)

  state = testReducer(state, { type: 'answer', questionId: second.id, optionId: 'b' })
  state = testReducer(testReducer(state, { type: 'back' }), { type: 'back' })
  assert.equal(state.index, 0)
  state = testReducer(state, { type: 'answer', questionId: first.id, optionId: 'c' })
  assert.deepEqual(state.answers, { [first.id]: 'c', [second.id]: 'b' })

  for (const { id, options } of QUESTIONS.slice(1)) {
    state = testReducer(state, { type: 'answer', questionId: id, optionId: options[0].id, now: 1_800_000_000_000 })
  }
  assert.equal(state.status, 'result')
  assert.equal(Object.keys(state.result.answers).length, QUESTIONS.length)
  assert.equal(state.result.answers[first.id], 'c')
  assert.equal(state.last, state.result)
})

test('un test a medias se retoma y descarta respuestas que ya no existen', () => {
  const [first, second] = QUESTIONS
  assert.deepEqual(validAnswers({ [first.id]: 'a', [second.id]: 'zzz', inventada: 'a' }), { [first.id]: 'a' })
  assert.deepEqual(validAnswers(undefined), {})

  const progress = { alias: 'Ada', index: 9, answers: { [first.id]: 'a' } }
  const state = testReducer(initialTest, { type: 'loaded', progress, results: [] })
  assert.equal(state.status, 'intro')
  assert.equal(state.index, 1)
})
