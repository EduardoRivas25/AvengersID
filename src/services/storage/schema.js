export const SCHEMA_VERSION = 1

export const createEmptyData = () => ({
  results: [], // Resultados del test, del más reciente al más antiguo.
  personality: null, // Test a medias: { alias, index, answers }.
  minigames: {}, // Por juego: { plays, best, last }.
  trivia: {},
  achievements: [],
  settings: {}, // { muted }: si los juegos van sin sonido.
})

// migrations[n] convierte los datos de la versión n a la n + 1.
export const migrations = {}

// Devuelve los datos al día, o null si no se pueden interpretar.
export function migrate(stored, steps = migrations, target = SCHEMA_VERSION) {
  if (!stored || !Number.isInteger(stored.version) || stored.version > target) return null
  if (!stored.data || typeof stored.data !== 'object' || Array.isArray(stored.data)) return null

  let { data } = stored
  for (let version = stored.version; version < target; version += 1) {
    if (!steps[version]) return null
    data = steps[version](data)
  }
  return { ...createEmptyData(), ...data }
}
