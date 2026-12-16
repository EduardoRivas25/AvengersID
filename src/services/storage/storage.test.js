import assert from 'node:assert/strict'
import test from 'node:test'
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
  await Promise.all([storage.set('results', [{ id: '1' }]), storage.set('personality', { index: 3 })])
  const data = await storage.load()
  assert.deepEqual(data.results, [{ id: '1' }])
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
  const add = (id) => storage.update('results', (results) => [...results, id])
  const [, second] = await Promise.all([add('1'), add('2')])
  assert.deepEqual(second, ['1', '2'])
  assert.deepEqual(await storage.get('results'), ['1', '2'])
})
