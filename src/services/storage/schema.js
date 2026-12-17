export const SCHEMA_VERSION = 2

export const createEmptyData = () => ({
  results: [], // Resultados del test, del más reciente al más antiguo.
  personality: null, // Test a medias: { alias, index, answers }.
  minigames: {}, // Por juego: { plays, best, last }.
  trivia: {}, // Por categoría y dificultad: { plays, best, last }.
  achievements: [], // Insignias desbloqueadas: { id, date }, por orden de llegada.
  settings: {}, // Ajustes de los minijuegos: sonido, dificultad, teclas.
})

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const isDate = (value) => typeof value === 'string' && !Number.isNaN(Date.parse(value))
const isPercent = (value) => Number.isFinite(value) && value >= 0 && value <= 100

// Un resultado del test tiene que poder pintarse entero: tarjeta, rasgos y alternativas.
function isResult(result) {
  if (!isObject(result)) return false
  const { id, characterId, compatibility, date, alias, topAttributes, alternatives, profile } = result
  return (
    typeof id === 'string' && id !== '' &&
    typeof characterId === 'string' &&
    isPercent(compatibility) &&
    isDate(date) &&
    (alias === undefined || typeof alias === 'string') &&
    Array.isArray(topAttributes) && topAttributes.every((attribute) => typeof attribute === 'string') &&
    Array.isArray(alternatives) &&
    alternatives.every((other) => isObject(other) && typeof other.id === 'string' && isPercent(other.compatibility)) &&
    isObject(profile) && Object.values(profile).every(Number.isFinite)
  )
}

// Insignias guardadas: sin repetir y con fecha si se conoce. Acepta el formato antiguo, una lista de ids.
export function normalizeUnlocked(stored) {
  if (!Array.isArray(stored)) return []
  const seen = new Set()
  const unlocked = []
  for (const entry of stored) {
    const id = typeof entry === 'string' ? entry : entry?.id
    if (typeof id !== 'string' || id === '' || seen.has(id)) continue
    seen.add(id)
    unlocked.push({ id, date: isDate(entry?.date) ? entry.date : null })
  }
  return unlocked
}

// Deja cada sección con la forma que espera la app. Lo que no se entiende se descarta sección a
// sección, para no perder el resto del progreso por un solo dato roto.
export function sanitize(data) {
  const ids = new Set()
  const results = (Array.isArray(data?.results) ? data.results : []).filter((result) => {
    if (!isResult(result) || ids.has(result.id)) return false
    ids.add(result.id)
    return true
  })
  return {
    results,
    personality: isObject(data?.personality) ? data.personality : null,
    minigames: isObject(data?.minigames) ? data.minigames : {},
    trivia: isObject(data?.trivia) ? data.trivia : {},
    achievements: normalizeUnlocked(data?.achievements),
    settings: isObject(data?.settings) ? data.settings : {},
  }
}

// migrations[n] convierte los datos de la versión n a la n + 1.
export const migrations = {
  // Versión 2 (fase 6): las insignias pasan de ids sueltos a { id, date }.
  1: (data) => ({ ...data, achievements: normalizeUnlocked(data.achievements) }),
}

// Devuelve los datos al día, o null si no se pueden interpretar.
export function migrate(stored, steps = migrations, target = SCHEMA_VERSION) {
  if (!stored || !Number.isInteger(stored.version) || stored.version < 1 || stored.version > target) return null
  if (!isObject(stored.data)) return null

  let { data } = stored
  for (let version = stored.version; version < target; version += 1) {
    if (!steps[version]) return null
    data = steps[version](data)
  }
  return sanitize({ ...createEmptyData(), ...data })
}
