import { ATTRIBUTES } from '../data/attributes.js'

// Peso de cada tipo de pregunta en el perfil del test.
export const SOURCE_WEIGHTS = { situation: 0.6, story: 0.2, skill: 0.2 }

// Peso de los minijuegos frente al test cuando se han jugado todos los que miden un atributo.
// El reparto entre preguntas no cambia, así que jugar solo mueve los atributos que se miden.
export const MINIGAME_WEIGHT = 0.25

const IDS = ATTRIBUTES.map(({ id }) => id)
const clamp = (value) => Math.min(100, Math.max(0, value))
const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length

const points = (option, attribute) => option?.weights[attribute] ?? 0

// Media y varianza de los puntos que reparte una pregunta en un atributo.
function questionStats({ options }, attribute) {
  const total = options.reduce((sum, { odds = 1 }) => sum + odds, 0)
  const moment = (power) =>
    options.reduce((sum, option) => sum + (option.odds ?? 1) * points(option, attribute) ** power, 0) / total
  const mean = moment(1)
  return { mean, variance: moment(2) - mean ** 2, max: Math.max(...options.map((o) => points(o, attribute))) }
}

// Fracción (0 a 1) de los puntos posibles que consiguió la persona en un atributo, junto con
// la fracción media y la desviación que se esperan del propio cuestionario.
function attributeRatio(answers, questions, attribute) {
  let score = 0
  let mean = 0
  let variance = 0
  let used = 0

  for (const [source, weight] of Object.entries(SOURCE_WEIGHTS)) {
    const group = questions.filter(({ kind }) => kind === source)
    const stats = group.map((question) => questionStats(question, attribute))
    const max = stats.reduce((sum, stat) => sum + stat.max, 0)
    if (max === 0) continue // Este tipo de pregunta no mide el atributo.

    const earned = group.reduce(
      (sum, { id, options }) => sum + points(options.find((option) => option.id === answers[id]), attribute),
      0,
    )
    used += weight
    score += (weight * earned) / max
    mean += (weight * stats.reduce((sum, stat) => sum + stat.mean, 0)) / max
    variance += stats.reduce((sum, stat) => sum + stat.variance, 0) * (weight / max) ** 2
  }

  if (used === 0) return { score: 0, mean: 0, deviation: 0 }
  return { score: score / used, mean: mean / used, deviation: Math.sqrt(variance) / used }
}

// Media y desviación de cada atributo en el catálogo: la escala a la que se lleva a la persona.
export function catalogScale(characters) {
  return Object.fromEntries(
    IDS.map((id) => {
      const values = characters.map(({ profile }) => profile[id])
      const mean = average(values)
      return [id, { mean, deviation: Math.sqrt(average(values.map((value) => (value - mean) ** 2))) }]
    }),
  )
}

// Perfil de 0 a 100 por atributo a partir de las respuestas ({ [idPregunta]: idOpción }).
// Nadie puede sumar en todo a la vez, así que los puntos brutos quedan muy por debajo de los
// perfiles del catálogo. Por eso cada atributo se expresa en la escala del catálogo: quien
// responde «como la media» obtiene la media, y a partir de ahí sube o baja.
export function buildProfile(answers, questions, scale) {
  return Object.fromEntries(
    IDS.map((id) => {
      const { score, mean, deviation } = attributeRatio(answers, questions, id)
      const distance = deviation > 0 ? (score - mean) / deviation : 0
      return [id, Math.round(clamp(scale[id].mean + distance * scale[id].deviation))]
    }),
  )
}

// Los atributos más altos de un perfil. Los empates siguen el orden de ATTRIBUTES.
export function topAttributes(profile, count = 3) {
  return [...IDS].sort((a, b) => profile[b] - profile[a]).slice(0, count)
}
