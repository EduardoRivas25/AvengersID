import { readdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

export const TRIVIA_FOLDERS = ['peliculas', 'personajes']
const ROOT = new URL('../src/data/trivia/', import.meta.url)

// Carga todas las categorías tal como las encuentra la web: un archivo por categoría.
export async function loadTriviaBank() {
  const categories = []
  for (const folder of TRIVIA_FOLDERS) {
    const dir = new URL(`${folder}/`, ROOT)
    const files = (await readdir(dir)).filter((file) => file.endsWith('.js') && !file.endsWith('.test.js')).sort()
    for (const file of files) {
      const { default: category } = await import(pathToFileURL(new URL(file, dir).pathname).href)
      categories.push({ file: `${folder}/${file}`, folder, category })
    }
  }
  return categories
}
