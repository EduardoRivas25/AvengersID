import { ATTRIBUTES } from '../data/attributes.js'

// Los rasgos que definen a un personaje pesan más en la comparación que el resto.
export const TOP_ATTRIBUTE_WEIGHT = 1.5

// Distancia euclídea ponderada y normalizada: 0 es un perfil idéntico y 1 el opuesto total.
function profileDistance(profile, character) {
  let sum = 0
  let total = 0
  for (const { id } of ATTRIBUTES) {
    const weight = character.topAttributes.includes(id) ? TOP_ATTRIBUTE_WEIGHT : 1
    sum += weight * ((profile[id] - character.profile[id]) / 100) ** 2
    total += weight
  }
  return Math.sqrt(sum / total)
}

// Todos los personajes, del más al menos compatible, con su porcentaje entero de 0 a 100.
// Se ordena por la distancia sin redondear; si empata, manda el orden del catálogo.
export function rankCharacters(profile, characters) {
  return characters
    .map((character) => ({ id: character.id, distance: profileDistance(profile, character) }))
    .sort((a, b) => a.distance - b.distance)
    .map(({ id, distance }) => ({ id, compatibility: Math.round(100 * (1 - distance)) }))
}
