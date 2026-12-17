import { migrate, SCHEMA_VERSION } from './schema.js'

// Copia de seguridad del expediente en un archivo JSON que se puede volver a importar.
export const BACKUP_APP = 'doomid'
export const BACKUP_MAX_BYTES = 1024 * 1024

export const createBackup = (data, now) => ({
  app: BACKUP_APP,
  version: SCHEMA_VERSION,
  exportedAt: new Date(now).toISOString(),
  data,
})

export const backupFileName = (now) => `expediente-doomid-${new Date(now).toISOString().slice(0, 10)}.json`

// Lee el texto de un archivo de copia. Devuelve { data } con los datos al día o { error } con
// un mensaje para la persona. Acepta copias de versiones anteriores y descarta lo que no entienda.
export function parseBackup(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    return { error: 'El archivo no es una copia válida: no se puede leer.' }
  }
  if (parsed?.app !== BACKUP_APP) return { error: 'Este archivo no es una copia del expediente de esta web.' }
  if (Number.isInteger(parsed.version) && parsed.version > SCHEMA_VERSION) {
    return { error: 'La copia es de una versión más nueva de la web. Recarga la página e inténtalo de nuevo.' }
  }
  const data = migrate({ version: parsed.version, data: parsed.data })
  if (!data) return { error: 'La copia está dañada o incompleta.' }
  return { data }
}
