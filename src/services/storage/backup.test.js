import assert from 'node:assert/strict'
import test from 'node:test'
import { result } from '../../test/fixtures.js'
import { backupFileName, createBackup, parseBackup } from './backup.js'
import { createEmptyData } from './schema.js'

const NOW = Date.UTC(2026, 11, 17, 12)

test('una copia exportada se vuelve a importar igual', () => {
  const data = { ...createEmptyData(), results: [result('a')], achievements: [{ id: 'primer-expediente', date: '2026-12-01T00:00:00.000Z' }] }
  const parsed = parseBackup(JSON.stringify(createBackup(data, NOW)))
  assert.deepEqual(parsed, { data })
})

test('el archivo lleva la fecha en el nombre', () => {
  assert.equal(backupFileName(NOW), 'expediente-doomid-2026-12-17.json')
})

test('una copia de la versión 1 se migra al importarla', () => {
  const parsed = parseBackup(JSON.stringify({ app: 'doomid', version: 1, data: { achievements: ['archivista'] } }))
  assert.deepEqual(parsed.data.achievements, [{ id: 'archivista', date: null }])
})

test('se rechazan archivos que no son copias o no se pueden leer', () => {
  assert.ok(parseBackup('{roto').error)
  assert.ok(parseBackup(JSON.stringify({ version: 2, data: {} })).error)
  assert.ok(parseBackup(JSON.stringify({ app: 'doomid', version: 2, data: 'x' })).error)
  assert.match(parseBackup(JSON.stringify({ app: 'doomid', version: 99, data: {} })).error, /más nueva/)
})
