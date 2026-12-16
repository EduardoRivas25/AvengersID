import assert from 'node:assert/strict'
import test from 'node:test'
import { ATTRIBUTES } from '../data/attributes.js'
import { CHARACTERS } from '../data/characters/index.js'
import { MINIGAMES } from '../data/minigames/index.js'
import { QUESTIONS } from '../data/personality/questions.js'
import { createRooftops, scoreRooftops } from '../games/azoteas/logic.js'
import { createBastion, scoreBastion } from '../games/bastion/logic.js'
import { createDimensions, scoreDimensions } from '../games/dimensiones/logic.js'
import { createArena, scoreArena } from '../games/poderes/logic.js'
import { createFlight, scoreFlight } from '../games/vuelo/logic.js'
import { blendProfile, countedMarks, profileChanges, recalculate } from './minigameProfile.js'
import { addPlay, createPlay, validRecords } from './minigameRecords.js'
import { evaluateAnswers } from './personalityResult.js'
import { createRandom } from './random.js'
import { decodeResult, encodeResult } from './resultCode.js'

const NOW = 1_800_000_000_000
const IDS = ATTRIBUTES.map(({ id }) => id)
const flat = (value) => Object.fromEntries(IDS.map((id) => [id, value]))
// Partida con la misma marca en todos los rasgos que mide el juego, o con las que se indiquen.
const play = (id, score, marks) => {
  const { measures } = MINIGAMES.find((game) => game.id === id)
  return createPlay({ score, summary: '', marks: marks ?? Object.fromEntries(Object.keys(measures).map((key) => [key, score])) }, NOW)
}

const answers = Object.fromEntries(QUESTIONS.map(({ id, options }) => [id, options[0].id]))
const RESULT = { id: 'viejo', date: new Date(NOW).toISOString(), alias: 'Ada', answers, ...evaluateAnswers(answers) }

test('el catálogo tiene cinco juegos completos que cubren los ocho rasgos', () => {
  assert.equal(MINIGAMES.length, 5)
  assert.equal(new Set(MINIGAMES.map(({ id }) => id)).size, 5)
  assert.deepEqual(IDS.filter((id) => !MINIGAMES.some(({ measures }) => measures[id] > 0)), [])
  for (const { id, measures, controls, rules } of MINIGAMES) {
    assert.ok(Object.keys(measures).every((key) => IDS.includes(key)), id)
    assert.ok(rules.length > 0 && controls.actions.length > 0, id)
    const keys = controls.actions.flatMap((action) => action.keys)
    assert.equal(new Set(keys).size, keys.length, `${id} repite teclas`)
  }
})

test('cada juego devuelve justo las marcas que anuncia', () => {
  const outcomes = {
    azoteas: scoreRooftops(createRooftops()),
    dimensiones: scoreDimensions(createDimensions(1)),
    bastion: scoreBastion(createBastion(1)),
    vuelo: scoreFlight(createFlight(1)),
    poderes: scoreArena(createArena(1)),
  }
  for (const { id, measures } of MINIGAMES) {
    const { score, summary, marks } = outcomes[id]
    assert.deepEqual(Object.keys(marks).sort(), Object.keys(measures).sort(), id)
    assert.ok([score, ...Object.values(marks)].every((value) => Number.isInteger(value) && value >= 0 && value <= 100), id)
    assert.ok(summary, id)
  }
})

test('el registro guarda la mejor partida y la última', () => {
  let record = addPlay(undefined, play('vuelo', 50))
  record = addPlay(record, play('vuelo', 80))
  record = addPlay(record, play('vuelo', 30))
  assert.deepEqual([record.plays, record.best.score, record.last.score], [3, 80, 30])
  assert.equal(countedMarks({ vuelo: record }).vuelo.valentia, 80)
})

test('los datos dañados o de juegos desconocidos se ignoran', () => {
  const good = addPlay(undefined, play('vuelo', 50))
  const stored = { vuelo: good, memoria: good, a: 1, azoteas: { best: { score: 500 } }, bastion: null, poderes: { best: good.best } }
  assert.deepEqual(validRecords(stored), { vuelo: good })
  for (const value of [undefined, null, 'x', []]) assert.deepEqual(validRecords(value), {})
})

test('sin minijuegos el perfil no cambia, y cada juego solo mueve lo que mide', () => {
  const profile = flat(60)
  assert.deepEqual(blendProfile(profile, {}), profile)
  const blended = blendProfile(profile, { bastion: { estrategia: 100, liderazgo: 100, lealtad: 100 } })
  assert.equal(blended.liderazgo, 70) // Es el único juego que mide liderazgo: un 25 % completo.
  assert.ok(blended.estrategia > 60 && blended.estrategia < 70)
  for (const id of IDS.filter((id) => !['estrategia', 'liderazgo', 'lealtad'].includes(id))) assert.equal(blended[id], 60)

  const all = Object.fromEntries(MINIGAMES.map(({ id, measures }) => [id, Object.fromEntries(Object.keys(measures).map((key) => [key, 100]))]))
  assert.deepEqual(blendProfile(profile, all), flat(70))
})

test('recalcular crea un resultado nuevo, no toca el anterior y no acumula', () => {
  const records = { bastion: addPlay(undefined, play('bastion', 100)) }
  const before = structuredClone(RESULT)
  const updated = recalculate(RESULT, records, NOW + 1)
  assert.deepEqual(RESULT, before)
  assert.notEqual(updated.id, RESULT.id)
  assert.deepEqual(updated.baseProfile, RESULT.profile)
  assert.equal(recalculate(updated, records, NOW + 2), null)
  assert.equal(recalculate(RESULT, {}, NOW + 2), null)

  // Con una marca nueva se parte otra vez del test, no del resultado ya mezclado.
  const more = { ...records, dimensiones: addPlay(undefined, play('dimensiones', 10)) }
  assert.deepEqual(recalculate(updated, more, NOW + 3).profile, recalculate(RESULT, more, NOW + 3).profile)
  // Sobrevive a guardarse y a viajar en el enlace público.
  assert.equal(recalculate(JSON.parse(JSON.stringify(updated)), records, NOW + 2), null)
  assert.equal(decodeResult(encodeResult(updated)).characterId, updated.characterId)

  const changes = profileChanges(updated)
  assert.deepEqual(changes.find(({ id }) => id === 'liderazgo').games, ['Último bastión'])
  assert.ok(changes.filter(({ games }) => games.length === 0).every(({ before: a, after: b }) => a === b))
})

test('con minijuegos todos los personajes siguen siendo alcanzables', () => {
  const random = createRandom(11)
  const counts = Object.fromEntries(CHARACTERS.map(({ id }) => [id, 0]))
  const total = 4000
  for (let i = 0; i < total; i += 1) {
    const given = Object.fromEntries(QUESTIONS.map(({ id, options }) => {
      const pool = options.flatMap((option) => Array(option.odds ?? 1).fill(option.id))
      return [id, pool[Math.floor(random() * pool.length)]]
    }))
    const records = Object.fromEntries(MINIGAMES.map(({ id, measures }) => {
      const marks = Object.fromEntries(Object.keys(measures).map((key) => [key, 30 + Math.floor(random() * 71)]))
      return [id, addPlay(undefined, play(id, 50, marks))]
    }))
    const result = recalculate({ alias: '', answers: given, ...evaluateAnswers(given) }, records, NOW)
    counts[result.characterId] += 1
    assert.ok(Object.values(result.profile).every((value) => value >= 0 && value <= 100))
  }
  for (const [id, count] of Object.entries(counts)) {
    assert.ok(count > 0, `${id} es inalcanzable`)
    assert.ok(count < total * 0.2, `${id} sale demasiado: ${count}`)
  }
})
