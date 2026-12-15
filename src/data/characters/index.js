// Avance del catálogo para la landing. El perfil completo llega en la fase 2.
// Para cambiar una imagen basta con sustituir su archivo en public/characters/.
const character = (id, name, line) => ({ id, name, line, image: `/characters/${id}.webp` })

export const FEATURED_CHARACTERS = [
  character('iron-man', 'Iron Man', 'Para quien ve un problema y ya está construyendo la respuesta.'),
  character('capitan-america', 'Capitán América', 'Para quien se queda de pie cuando lo fácil sería apartarse.'),
  character('thor', 'Thor', 'Para quien aprendió que la fuerza también hay que merecerla.'),
  character('doctor-strange', 'Doctor Strange', 'Para quien mira todas las opciones antes de mover un dedo.'),
  character('hawkeye', 'Hawkeye', 'Para quien no necesita poderes si tiene buena puntería.'),
  character('scarlet-witch', 'Scarlet Witch', 'Para quien siente tanto que puede cambiar la realidad.'),
]
