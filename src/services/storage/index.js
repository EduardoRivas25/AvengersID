import { localStorageAdapter } from './localStorageAdapter.js'
import { createEmptyData, migrate, SCHEMA_VERSION } from './schema.js'

const KEY = 'who-are-you:progress'

export function createStorage(adapter = localStorageAdapter) {
  // Las escrituras van en fila para que dos seguidas no se pisen.
  let queue = Promise.resolve()

  async function load() {
    const raw = await adapter.read(KEY)
    if (raw === null) return createEmptyData()
    try {
      const data = migrate(JSON.parse(raw))
      if (data) return data
    } catch {
      // JSON corrupto: se trata igual que una versión desconocida.
    }
    // Se guarda una copia de lo que no se pudo leer antes de empezar de cero.
    await adapter.write(`${KEY}:backup`, raw)
    await adapter.remove(KEY)
    return createEmptyData()
  }

  return {
    load,
    async get(section) {
      return (await load())[section]
    },
    set(section, value) {
      const write = queue.then(async () => {
        const data = { ...(await load()), [section]: value }
        await adapter.write(KEY, JSON.stringify({ version: SCHEMA_VERSION, data }))
      })
      queue = write.catch(() => {})
      return write
    },
    clear: () => adapter.remove(KEY),
  }
}

export const storage = createStorage()
