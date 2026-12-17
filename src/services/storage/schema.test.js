import assert from 'node:assert/strict'
import test from 'node:test'
import { result } from '../../test/fixtures.js'
import { migrate, normalizeUnlocked, sanitize, SCHEMA_VERSION } from './schema.js'

test('un resultado roto se descarta sin perder los demás', () => {
  const data = sanitize({
    results: [result('a'), { id: 'b', characterId: 'thor' }, null, 'texto', result('c', 'thor', { compatibility: 140 })],
  })
  assert.deepEqual(data.results.map(({ id }) => id), ['a'])
})

test('los resultados repetidos se quedan una sola vez', () => {
  assert.equal(sanitize({ results: [result('a'), result('a')] }).results.length, 1)
})

test('una sección con un tipo inesperado vuelve a su valor vacío', () => {
  const data = sanitize({ results: 'nada', personality: [1], minigames: [], trivia: 5, achievements: {}, settings: null })
  assert.deepEqual(data, { results: [], personality: null, minigames: {}, trivia: {}, achievements: [], settings: {} })
})

test('las insignias del formato antiguo se convierten y no se repiten', () => {
  assert.deepEqual(normalizeUnlocked(['a', 'a', { id: 'b', date: '2026-12-01T00:00:00.000Z' }, { id: 3 }, '']), [
    { id: 'a', date: null },
    { id: 'b', date: '2026-12-01T00:00:00.000Z' },
  ])
})

test('los datos de la versión 1 se migran a la actual', () => {
  const data = migrate({ version: 1, data: { results: [result('a')], achievements: ['primer-expediente'] } })
  assert.equal(SCHEMA_VERSION, 2)
  assert.deepEqual(data.achievements, [{ id: 'primer-expediente', date: null }])
  assert.equal(data.results.length, 1)
  assert.deepEqual(data.settings, {})
})

test('una versión futura, una versión inválida o datos sin objeto no se interpretan', () => {
  assert.equal(migrate({ version: SCHEMA_VERSION + 1, data: {} }), null)
  assert.equal(migrate({ version: 0, data: {} }), null)
  assert.equal(migrate({ version: '1', data: {} }), null)
  assert.equal(migrate({ version: 1, data: [] }), null)
  assert.equal(migrate(null), null)
})
