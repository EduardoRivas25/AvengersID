import { topAttributes } from '../../utils/scoring.js'
import ironMan from './personaje-iron-man.js'
import capitanAmerica from './personaje-capitan-america.js'
import thor from './personaje-thor.js'
import hulk from './personaje-hulk.js'
import blackWidow from './personaje-black-widow.js'
import hawkeye from './personaje-hawkeye.js'
import spiderMan from './personaje-spider-man.js'
import doctorStrange from './personaje-doctor-strange.js'
import scarletWitch from './personaje-scarlet-witch.js'
import loki from './personaje-loki.js'
import samWilson from './personaje-sam-wilson.js'
import starLord from './personaje-star-lord.js'
import rocket from './personaje-rocket.js'
import vision from './personaje-vision.js'
import blackPanther from './personaje-black-panther.js'
import antMan from './personaje-ant-man.js'

// Para añadir un personaje: crea su archivo, impórtalo y súmalo a la lista.
// El prefijo «personaje-» evita los bloqueadores de anuncios: EasyPrivacy filtra «/hawkeye.js».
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
  antMan,
].map((character) => ({
  ...character,
  image: `/characters/${character.id}.webp`,
  topAttributes: topAttributes(character.profile),
}))

export const getCharacter = (id) => CHARACTERS.find((character) => character.id === id)

// Avance del catálogo para la landing.
export const FEATURED_CHARACTERS = [
  'iron-man', 'spider-man', 'capitan-america', 'hulk', 'black-widow',
  'thor', 'ant-man', 'doctor-strange', 'hawkeye', 'scarlet-witch',
].map(getCharacter)
