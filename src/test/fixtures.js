// Datos de ejemplo para las pruebas: un resultado del test y partidas con la forma real.
export const result = (id, characterId = 'iron-man', extra = {}) => ({
  id,
  characterId,
  compatibility: 82,
  date: '2026-12-01T10:00:00.000Z',
  alias: 'Tony',
  answers: {},
  alternatives: [{ id: 'thor', compatibility: 75 }],
  topAttributes: ['inteligencia', 'creatividad'],
  profile: { inteligencia: 90, creatividad: 80 },
  ...extra,
})

const play = (score, marks) => ({ score, summary: '', marks, date: '2026-12-02T10:00:00.000Z' })

export const minigameRecord = (score, plays = 1) => ({
  plays,
  best: play(score, { empatia: score, valentia: score }),
  last: play(score, { empatia: score, valentia: score }),
})

const triviaPlay = (correct, total) => ({ correct, total, seconds: 40, date: '2026-12-03T10:00:00.000Z' })

export const triviaRecord = (correct, total, plays = 1) => ({
  plays,
  best: triviaPlay(correct, total),
  last: triviaPlay(correct, total),
})
