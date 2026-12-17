import assert from 'node:assert/strict'
import test from 'node:test'
import { result } from '../../test/fixtures.js'
import { createStorage } from './index.js'

function memoryAdapter(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    data,
    read: async (key) => data.get(key) ?? null,
    write: async (key, value) => void data.set(key, value),
    remove: async (key) => void data.delete(key),
  }
}

test('dos escrituras simultáneas en secciones distintas no se pisan', async () => {
  const storage = createStorage(memoryAdapter())
  await Promise.all([storage.set('results', [result('1')]), storage.set('personality', { index: 3 })])
  const data = await storage.load()
  assert.deepEqual(data.results, [result('1')])
  assert.deepEqual(data.personality, { index: 3 })
})

test('los datos guardados en la fase 1 siguen siendo válidos', async () => {
  const old = JSON.stringify({ version: 1, data: { results: [], minigames: { a: 1 }, trivia: {}, achievements: [] } })
  const data = await createStorage(memoryAdapter({ 'who-are-you:progress': old })).load()
  assert.deepEqual(data.minigames, { a: 1 })
  assert.equal(data.personality, null)
})

test('un JSON corrupto empieza de cero y conserva una copia', async () => {
  const adapter = memoryAdapter({ 'who-are-you:progress': '{roto' })
  assert.deepEqual((await createStorage(adapter).load()).results, [])
  assert.equal(adapter.data.get('who-are-you:progress:backup'), '{roto')
})

test('dos cambios simultáneos en la misma sección se suman', async () => {
  const storage = createStorage(memoryAdapter())
  const add = (id) => storage.update('results', (results) => [...results, result(id)])
  const [, second] = await Promise.all([add('1'), add('2')])
  assert.deepEqual(second.map(({ id }) => id), ['1', '2'])
  assert.deepEqual((await storage.get('results')).map(({ id }) => id), ['1', '2'])
})

test('una sección corrupta no borra el resto del progreso', async () => {
  const stored = JSON.stringify({ version: 2, data: { results: 'roto', settings: { muted: true }, achievements: [{ id: 'x', date: null }] } })
  const adapter = memoryAdapter({ 'who-are-you:progress': stored })
  const data = await createStorage(adapter).load()
  assert.deepEqual(data.results, [])
  assert.deepEqual(data.settings, { muted: true })
  assert.deepEqual(data.achievements, [{ id: 'x', date: null }])
  assert.equal(adapter.data.has('who-are-you:progress:backup'), false)
})

test('los datos de una versión más nueva empiezan de cero y conservan una copia', async () => {
  const future = JSON.stringify({ version: 99, data: {} })
  const adapter = memoryAdapter({ 'who-are-you:progress': future })
  assert.deepEqual((await createStorage(adapter).load()).results, [])
  assert.equal(adapter.data.get('who-are-you:progress:backup'), future)
})

test('lo que se guarda sobrevive a otra instancia (recargar la página)', async () => {
  const adapter = memoryAdapter()
  await createStorage(adapter).set('trivia', { endgame: {} })
  assert.deepEqual(await createStorage(adapter).get('trivia'), { endgame: {} })
})

test('update entrega también todos los datos al día', async () => {
  const storage = createStorage(memoryAdapter())
  storage.set('results', [result('1')])
  const seen = await storage.update('achievements', (_value, data) => data.results.length)
  assert.equal(seen, 1)
})

test('borrar el progreso conserva los ajustes de los juegos', async () => {
  const storage = createStorage(memoryAdapter())
  await storage.set('settings', { muted: true })
  await storage.set('achievements', [{ id: 'x', date: null }])
  await storage.clearProgress()
  const data = await storage.load()
  assert.deepEqual(data.settings, { muted: true })
  assert.deepEqual(data.achievements, [])
})

test('replace sustituye todo y limpia lo que no entiende', async () => {
  const storage = createStorage(memoryAdapter())
  await storage.set('settings', { muted: true })
  await storage.replace({ results: 'roto', achievements: ['a'] })
  const data = await storage.load()
  assert.deepEqual(data.settings, {})
  assert.deepEqual(data.achievements, [{ id: 'a', date: null }])
})
