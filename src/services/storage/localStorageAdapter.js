// Adaptador de bajo nivel. Un futuro adaptador de Supabase debe ofrecer los mismos métodos.
// Si el navegador bloquea LocalStorage, los datos viven en memoria hasta cerrar la pestaña.
const memory = new Map()

export const localStorageAdapter = {
  async read(key) {
    try {
      return memory.get(key) ?? globalThis.localStorage.getItem(key)
    } catch {
      return memory.get(key) ?? null
    }
  },
  async write(key, value) {
    try {
      globalThis.localStorage.setItem(key, value)
      memory.delete(key)
    } catch {
      memory.set(key, value)
    }
  },
  async remove(key) {
    memory.delete(key)
    try {
      globalThis.localStorage.removeItem(key)
    } catch {
      // Sin acceso a LocalStorage no hay nada más que borrar.
    }
  },
}
