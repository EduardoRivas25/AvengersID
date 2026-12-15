import { topAttributes } from '../../utils/scoring.js'
import ironMan from './iron-man.js'
import capitanAmerica from './capitan-america.js'
import thor from './thor.js'
import hulk from './hulk.js'
import blackWidow from './black-widow.js'
import hawkeye from './hawkeye.js'
import spiderMan from './spider-man.js'
import doctorStrange from './doctor-strange.js'
import scarletWitch from './scarlet-witch.js'
import loki from './loki.js'
import samWilson from './sam-wilson.js'
import starLord from './star-lord.js'
import rocket from './rocket.js'
import vision from './vision.js'
import blackPanther from './black-panther.js'

// Para añadir un personaje: crea su archivo, impórtalo y súmalo a la lista.
// El orden de la lista desempata cuando dos personajes quedan a la misma distancia.
// Para cambiar una imagen basta con sustituir su archivo en public/characters/.
export const CHARACTERS = [
  ironMan,
  capitanAmerica,
  thor,
  hulk,
  blackWidow,
  hawkeye,
  spiderMan,
  doctorStrange,
  scarletWitch,
  loki,
  samWilson,
  starLord,
  rocket,
  vision,
  blackPanther,
].map((character) => ({
  ...character,
  image: `/characters/${character.id}.webp`,
  topAttributes: topAttributes(character.profile),
}))

export const getCharacter = (id) => CHARACTERS.find((character) => character.id === id)

// Avance del catálogo para la landing.
export const FEATURED_CHARACTERS = [
  'iron-man', 'capitan-america', 'thor', 'doctor-strange', 'hawkeye', 'scarlet-witch',
].map(getCharacter)
