import { CHARACTERS } from '../characters/index.js'

// Para añadir una categoría basta con crear su archivo en peliculas/ o personajes/: se carga sola.
// Antes de publicarla, pasa el validador con `npm run trivia:validar`.
const movies = Object.values(import.meta.glob('./peliculas/*.js', { eager: true, import: 'default' }))
const characters = Object.values(import.meta.glob('./personajes/*.js', { eager: true, import: 'default' }))

const characterOrder = (category) => CHARACTERS.findIndex(({ id }) => id === category.characterId)

// Las películas, por orden de estreno, y los personajes, en el orden del catálogo.
export const MOVIE_CATEGORIES = [...movies].sort((a, b) => a.year - b.year)
export const CHARACTER_CATEGORIES = [...characters]
  .sort((a, b) => characterOrder(a) - characterOrder(b))
  .map((category) => ({ ...category, image: CHARACTERS[characterOrder(category)].image }))

export const TRIVIA_CATEGORIES = [...MOVIE_CATEGORIES, ...CHARACTER_CATEGORIES]
export const getTriviaCategory = (id) => TRIVIA_CATEGORIES.find((category) => category.id === id)
