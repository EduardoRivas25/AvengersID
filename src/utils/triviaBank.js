import { DIFFICULTIES } from '../data/difficulties.js'

export const CATEGORY_TYPES = ['pelicula', 'personaje']
export const OPTION_COUNT = 4

const LEVELS = new Map(DIFFICULTIES.map(({ id, questions }) => [id, questions]))
const isText = (value) => typeof value === 'string' && value.trim() !== ''

// Dos opciones que solo cambian en mayúsculas, tildes o espacios cuentan como la misma.
const normalize = (text) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase()

// Errores de una pregunta, cada uno como texto legible.
export function questionErrors(question) {
  const errors = []
  const { id, level, prompt, options, answer, explanation, source, reviewed } = question ?? {}
  if (!isText(id)) errors.push('falta el id')
  if (!LEVELS.has(level)) errors.push(`dificultad desconocida: ${level}`)
  if (!isText(prompt)) errors.push('falta el enunciado')
  else if (!prompt.trim().endsWith('?')) errors.push('el enunciado no es una pregunta')

  if (!Array.isArray(options) || options.length !== OPTION_COUNT) {
    errors.push(`debe tener ${OPTION_COUNT} opciones`)
  } else {
    if (!options.every(isText)) errors.push('hay opciones vacías')
    else if (new Set(options.map(normalize)).size !== options.length) errors.push('hay opciones duplicadas')
    const correct = options.filter((option) => option === answer).length
    if (correct !== 1) errors.push(correct === 0 ? 'la respuesta no está entre las opciones' : 'hay más de una opción correcta')
  }

  if (!isText(explanation)) errors.push('falta la explicación')
  if (!isText(source)) errors.push('falta la fuente')
  if (typeof reviewed !== 'boolean') errors.push('falta el campo reviewed (true o false)')
  return errors
}

// Errores de una categoría. `characterIds` son los personajes del catálogo.
export function categoryErrors(category, characterIds = []) {
  const errors = []
  const { id, type, name, description, spoilers, characterId, questions } = category ?? {}
  if (!isText(id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) errors.push(`id no válido: ${id}`)
  if (!CATEGORY_TYPES.includes(type)) errors.push(`tipo desconocido: ${type}`)
  if (!isText(name)) errors.push('falta el nombre')
  if (!isText(description)) errors.push('falta la descripción')
  if (!isText(spoilers)) errors.push('falta el aviso de spoilers')
  if (type === 'pelicula' && !Number.isInteger(category.year)) errors.push('falta el año de la película')
  if (type === 'personaje' && !characterIds.includes(characterId)) errors.push(`personaje desconocido: ${characterId}`)
  if (!Array.isArray(questions)) return [...errors, 'faltan las preguntas']

  const ids = new Set()
  const prompts = new Set()
  for (const question of questions) {
    const label = question?.id ?? '(sin id)'
    for (const error of questionErrors(question)) errors.push(`${label}: ${error}`)
    if (ids.has(question?.id)) errors.push(`${label}: id repetido`)
    ids.add(question?.id)
    if (isText(question?.prompt)) {
      if (prompts.has(normalize(question.prompt))) errors.push(`${label}: enunciado repetido`)
      prompts.add(normalize(question.prompt))
    }
  }

  // Cada dificultad saca preguntas distintas, así que necesita las suyas revisadas.
  for (const [level, needed] of LEVELS) {
    const ready = questions.filter((question) => question?.level === level && question.reviewed === true).length
    if (ready < needed) errors.push(`${level}: ${ready} preguntas revisadas de ${needed} necesarias`)
  }
  return errors
}

// Errores de todo el banco: los de cada categoría, con su id delante, y los ids repetidos.
export function bankErrors(categories, characterIds = []) {
  const errors = []
  const categoryIds = new Set()
  const questionIds = new Set()
  for (const category of categories) {
    const label = category?.id ?? '(sin id)'
    for (const error of categoryErrors(category, characterIds)) errors.push(`${label}: ${error}`)
    if (categoryIds.has(category?.id)) errors.push(`${label}: categoría repetida`)
    categoryIds.add(category?.id)
    for (const question of category?.questions ?? []) {
      if (question?.id && questionIds.has(question.id)) errors.push(`${label}: ${question.id} está también en otra categoría`)
      questionIds.add(question?.id)
    }
  }
  return errors
}
