import { localStorageAdapter } from './localStorageAdapter.js'
import { createEmptyData, migrate, sanitize, SCHEMA_VERSION } from './schema.js'

export const STORAGE_KEY = 'who-are-you:progress'

export function createStorage(adapter = localStorageAdapter) {
  const KEY = STORAGE_KEY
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

  const save = (data) => adapter.write(KEY, JSON.stringify({ version: SCHEMA_VERSION, data }))

  // Pone una tarea en la fila: lee, cambia y escribe en el mismo turno.
  function enqueue(task) {
    const run = queue.then(task)
    queue = run.catch(() => {})
    return run
  }

  // Cambia una sección a partir de su valor actual y devuelve el nuevo. `change` recibe también
  // todos los datos, ya al día, por si el cambio depende de otras secciones (como las insignias).
  function update(section, change) {
    return enqueue(async () => {
      const data = await load()
      const value = change(data[section], data)
      await save({ ...data, [section]: value })
      return value
    })
  }

  return {
    load,
    async get(section) {
      return (await load())[section]
    },
    set: (section, value) => update(section, () => value),
    update,
    // Sustituye todo el progreso, por ejemplo al importar una copia. Devuelve lo guardado.
    replace: (data) =>
      enqueue(async () => {
        const clean = sanitize(data)
        await save(clean)
        return clean
      }),
    // Borra el progreso pero conserva los ajustes de los juegos (sonido, dificultad y teclas).
    clearProgress: () =>
      enqueue(async () => {
        const { settings } = await load()
        await save({ ...createEmptyData(), settings })
      }),
    clear: () => enqueue(() => adapter.remove(KEY)),
  }
}

export const storage = createStorage()
