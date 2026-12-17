// Comprueba el banco de preguntas de la trivia: npm run trivia:validar
import { CHARACTERS } from '../src/data/characters/index.js'
import { bankErrors } from '../src/utils/triviaBank.js'
import { loadTriviaBank } from './trivia-bank.js'

const bank = await loadTriviaBank()
const categories = bank.map(({ category }) => category)
const errors = bankErrors(categories, CHARACTERS.map(({ id }) => id))

for (const { file, category } of bank) {
  const reviewed = category.questions.filter(({ reviewed }) => reviewed).length
  console.log(`${file}: ${reviewed} de ${category.questions.length} preguntas revisadas`)
}

if (errors.length > 0) {
  console.error(`\n${errors.length} errores:`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exitCode = 1
} else {
  console.log(`\nBanco correcto: ${categories.length} categorías.`)
}
