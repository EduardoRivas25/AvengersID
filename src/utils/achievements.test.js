import assert from 'node:assert/strict'
import test from 'node:test'
import { ACHIEVEMENTS } from '../data/achievements.js'
import { createStorage } from '../services/storage/index.js'
import { createEmptyData } from '../services/storage/schema.js'
import { minigameRecord, result, triviaRecord } from '../test/fixtures.js'
import { onAchievement, reportEvent } from '../services/achievements/index.js'
import { badgeList, evaluateAchievements, REVIEW_EVENT } from './achievements.js'
import { buildStats } from './progressStats.js'

const NOW = Date.UTC(2026, 11, 17)
const ids = (list) => list.map(({ id }) => id)
const data = (patch) => ({ ...createEmptyData(), ...patch })

test('el catálogo de insignias está bien formado', () => {
  assert.equal(new Set(ids(ACHIEVEMENTS)).size, ACHIEVEMENTS.length)
  for (const achievement of ACHIEVEMENTS) {
    assert.ok(achievement.name && achievement.description && achievement.icon, achievement.id)
    assert.ok(achievement.events.length > 0 && achievement.events.every((event) => ['test', 'minigame', 'trivia'].includes(event)))
    assert.equal(achievement.test(buildStats(createEmptyData())), false, `${achievement.id} no debe salir sin progreso`)
  }
})

test('el test completado desbloquea su insignia con la fecha del momento', () => {
  const { added, unlocked } = evaluateAchievements('test', data({ results: [result('a')] }), NOW)
  assert.deepEqual(ids(added), ['primer-expediente'])
  assert.deepEqual(unlocked, [{ id: 'primer-expediente', date: new Date(NOW).toISOString() }])
})

test('una insignia se desbloquea una sola vez y conserva su fecha original', () => {
  const first = evaluateAchievements('test', data({ results: [result('a')] }), NOW)
  const again = evaluateAchievements('test', data({ results: [result('b'), result('a')], achievements: first.unlocked }), NOW + 1000)
  assert.deepEqual(again.added, [])
  assert.deepEqual(again.unlocked, first.unlocked)
})

test('cada suceso solo comprueba sus insignias', () => {
  const progress = data({ results: [result('a')], minigames: { azoteas: minigameRecord(95) } })
  assert.deepEqual(ids(evaluateAchievements('minigame', progress, NOW).added), ['primera-mision', 'marca-de-elite'])
  assert.deepEqual(ids(evaluateAchievements('trivia', progress, NOW).added), [])
})

test('el repaso desbloquea lo ganado antes de que existieran las insignias', () => {
  const progress = data({
    results: [result('a', 'iron-man'), result('b', 'thor'), result('c', 'loki', { minigames: { azoteas: 80 } })],
    minigames: { azoteas: minigameRecord(40, 3) },
    trivia: { endgame: { leyenda: triviaRecord(7, 7) }, thor: { recluta: triviaRecord(2, 3) } },
  })
  assert.deepEqual(ids(evaluateAchievements(REVIEW_EVENT, progress, NOW).added), [
    'primer-expediente',
    'variante',
    'perfil-de-campo',
    'primera-mision',
    'archivo-abierto',
    'sin-una-grieta',
    'leyenda-del-archivo',
    'agente-total',
  ])
})

test('las partidas que no se entienden no cuentan para las insignias', () => {
  const progress = data({ minigames: { azoteas: { plays: 1 }, inventado: minigameRecord(99) }, trivia: { endgame: { leyenda: { plays: 'x' } } } })
  assert.deepEqual(evaluateAchievements(REVIEW_EVENT, progress, NOW).added, [])
})

test('las estadísticas resumen el expediente', () => {
  const stats = buildStats(data({
    results: [result('a', 'thor'), result('b', 'iron-man'), result('c', 'thor')],
    minigames: { azoteas: minigameRecord(60, 2), vuelo: { ...minigameRecord(70, 5), best: { score: 70, summary: '', date: '2026-12-02T10:00:00.000Z', marks: { valentia: 70, adaptabilidad: 70 } }, last: { score: 70, summary: '', date: '2026-12-02T10:00:00.000Z', marks: { valentia: 70, adaptabilidad: 70 } } } },
    trivia: { endgame: { recluta: triviaRecord(3, 3, 2), vengador: triviaRecord(3, 5) } },
    achievements: [{ id: 'primer-expediente', date: null }, { id: 'ya-no-existe', date: null }],
  }))
  assert.equal(stats.results, 3)
  assert.equal(stats.characters, 2)
  assert.deepEqual(stats.favorite, { id: 'thor', count: 2 })
  assert.equal(stats.minigamesCompleted, 2)
  assert.equal(stats.minigamePlays, 7)
  assert.equal(stats.bestMinigameScore, 70)
  assert.equal(stats.triviaPlays, 3)
  assert.equal(stats.triviaCategories, 1)
  assert.equal(stats.triviaCorrect, 6)
  assert.equal(stats.triviaQuestions, 8)
  assert.equal(stats.triviaPerfect, 1)
  assert.equal(stats.achievements, 1)
})

test('la lista de insignias marca las ganadas y deja el resto bloqueadas', () => {
  const list = badgeList([{ id: 'archivista', date: '2026-12-01T00:00:00.000Z' }])
  assert.equal(list.length, ACHIEVEMENTS.length)
  assert.deepEqual(list.filter(({ unlocked }) => unlocked).map(({ id, date }) => [id, date]), [['archivista', '2026-12-01T00:00:00.000Z']])
})

test('reportEvent guarda y avisa una sola vez aunque el suceso se repita', async () => {
  const adapter = new Map()
  const store = createStorage({
    read: async (key) => adapter.get(key) ?? null,
    write: async (key, value) => void adapter.set(key, value),
    remove: async (key) => void adapter.delete(key),
  })
  const heard = []
  const stop = onAchievement((achievement) => heard.push(achievement.id))
  store.set('trivia', { endgame: { recluta: triviaRecord(1, 3) } })
  await reportEvent('trivia', { store, now: NOW })
  await reportEvent('trivia', { store, now: NOW + 1 })
  await reportEvent(REVIEW_EVENT, { store, now: NOW + 2, notify: false })
  stop()
  assert.deepEqual(heard, ['archivo-abierto'])
  assert.deepEqual(ids(await store.get('achievements')), ['archivo-abierto'])
})
