// Ficha de cada minijuego. `measures` dice qué rasgos mide y con cuánto peso frente a los
// demás juegos. `controls.move` es 'horizontal', 'free' o null, y `controls.actions` reparte las
// teclas (códigos de KeyboardEvent; la primera es la que se enseña), el botón del ratón (`mouse`), el del
// mando (`pad`) y los botones táctiles. `auto` ofrece el ataque automático. El juego está en src/games/<id>/.
export const MINIGAMES = [
  {
    id: 'azoteas',
    name: 'Rescate en las azoteas',
    kind: 'Plataformas 2D',
    description: 'Corre, salta, pisa robots y saca a la gente de allí antes de enfrentarte al Rompetorres.',
    length: 'Unos 3 minutos',
    rules: [
      'Salta sobre los robots para destruirlos. Los que llevan pinchos no se pisan.',
      'Golpea desde abajo los bloques con un rayo: el primer poder te da un escudo y el segundo, disparos.',
      'Hay seis civiles repartidos por caminos difíciles. Búscalos.',
      'Tienes tres vidas. Cincuenta fragmentos dan una más.',
    ],
    controls: {
      move: 'horizontal',
      moveKeys: 'A y D o flechas',
      actions: [
        { id: 'poder', name: 'Disparar', icon: 'pulso', keys: ['KeyJ', 'KeyX', 'KeyK'], mouse: 0, pad: 2 },
        { id: 'jump', name: 'Saltar', icon: 'salto', keys: ['Space', 'ArrowUp', 'KeyW', 'KeyZ'], pad: 0 },
      ],
    },
    scoreLabel: 'Puntuación de la misión',
    measures: { empatia: 3, valentia: 2 },
  },
  {
    id: 'dimensiones',
    name: 'Salto dimensional',
    kind: 'Plataformas y puzles 2D',
    description: 'Dos mundos en el mismo sitio. Cambia de uno a otro en pleno salto para abrirte paso.',
    length: 'Hasta 5 minutos',
    rules: [
      'Los bloques verdes solo existen en la dimensión verde y los violetas, en la violeta.',
      'Los campos de energía también: cruza los verdes estando en la violeta, y al revés.',
      'En algunas salas hay que recoger el núcleo para abrir la salida.',
      'Puedes fallar sin límite, pero el reloj sigue corriendo. El cristal de cada sala es un reto extra.',
    ],
    controls: {
      move: 'horizontal',
      moveKeys: 'A y D o flechas',
      actions: [
        { id: 'cambiar', name: 'Cambiar', icon: 'cambio', keys: ['KeyJ', 'KeyX', 'KeyK'], mouse: 0, pad: 2 },
        { id: 'jump', name: 'Saltar', icon: 'salto', keys: ['Space', 'ArrowUp', 'KeyW', 'KeyZ'], pad: 0 },
      ],
    },
    scoreLabel: 'Puntuación',
    measures: { inteligencia: 3, adaptabilidad: 2, creatividad: 1 },
  },
  {
    id: 'bastion',
    name: 'Último bastión',
    kind: 'Defensa y estrategia',
    description: 'Coloca a tu equipo, combina sus poderes y frena seis oleadas de robots.',
    length: 'Unos 4 minutos',
    rules: [
      'Elige una carta y toca una casilla para colocar a ese aliado. Cada uno cuesta energía.',
      'Los generadores dan energía. Cada robot destruido, también.',
      'La tormenta daña a todos los robots de una zona y la cúpula protege a tu equipo unos segundos.',
      'Con Acelerar la partida va al doble de velocidad. Púlsalo otra vez para volver.',
      'Si cinco robots llegan al núcleo, cae el bastión. Cuida a los tuyos: los que sobreviven puntúan.',
    ],
    controls: {
      move: null,
      pointer: 'Elige una carta y toca una casilla',
      moveKeys: 'WASD o flechas para la casilla, Intro o Espacio para colocar y 1 a 5 para las cartas',
      actions: [
        { id: 'rapido', name: 'Acelerar', icon: 'turbo', keys: ['KeyF'], pad: 3 },
        { id: 'tormenta', name: 'Tormenta', icon: 'rayo', keys: ['KeyQ'], pad: 2 },
        { id: 'cupula', name: 'Cúpula', icon: 'escudo', keys: ['KeyE'], pad: 1 },
      ],
      keys: { Enter: 'colocar', Space: 'colocar', Digit1: 'carta-0', Digit2: 'carta-1', Digit3: 'carta-2', Digit4: 'carta-3', Digit5: 'carta-4' },
      pads: { 0: 'colocar', 4: 'anterior', 5: 'siguiente', 12: 'up', 13: 'down', 14: 'left', 15: 'right' },
    },
    scoreLabel: 'Puntuación de la defensa',
    measures: { estrategia: 3, liderazgo: 3, lealtad: 2 },
  },
  {
    id: 'vuelo',
    name: 'Vuelo de combate',
    kind: 'Acción 3D',
    description: 'Cruza la ciudad a toda velocidad entre rascacielos, aros y drones enemigos.',
    length: 'Unos 2 minutos',
    rules: [
      'Vuela por dentro de los aros: cada uno seguido vale más y llena el turbo.',
      'Dispara a los drones. El rayo corrige la puntería si estás cerca de su línea.',
      'Con el turbo atraviesas los obstáculos sin daño.',
      'Aguantas cinco golpes. Al final te espera la nave nodriza.',
    ],
    auto: true,
    controls: {
      move: 'free',
      moveKeys: 'WASD o flechas',
      actions: [
        { id: 'turbo', name: 'Turbo', icon: 'turbo', keys: ['KeyK', 'KeyX', 'ShiftLeft', 'ShiftRight'], mouse: 2, pad: 1 },
        { id: 'fuego', name: 'Disparar', icon: 'pulso', keys: ['Space', 'KeyJ', 'KeyZ'], mouse: 0, pad: 0 },
      ],
    },
    scoreLabel: 'Puntuación del vuelo',
    measures: { valentia: 2, adaptabilidad: 2 },
  },
  {
    id: 'poderes',
    name: 'Arena de poderes',
    kind: 'Combate 3D',
    description: 'Rayos, disco de energía, onda sísmica e impulso. Encadena poderes y arrasa la arena.',
    length: 'Unos 3 minutos',
    rules: [
      'Tus ataques apuntan solos al enemigo más cercano. Tú te mueves y eliges el poder.',
      'Alternar poderes sube el combo más deprisa que repetir el mismo.',
      'El impulso te hace intocable un instante: úsalo para cruzar los ataques.',
      'Son seis oleadas y la última trae al jefe. Los orbes verdes curan.',
    ],
    auto: true,
    controls: {
      move: 'free',
      moveKeys: 'WASD o flechas',
      actions: [
        { id: 'impulso', name: 'Impulso', icon: 'turbo', keys: ['Space', 'ShiftLeft', 'ShiftRight'], mouse: 2, pad: 0 },
        { id: 'onda', name: 'Onda', icon: 'onda', keys: ['KeyL', 'KeyC', 'Digit3'], pad: 3 },
        { id: 'disco', name: 'Disco', icon: 'disco', keys: ['KeyK', 'KeyX', 'Digit2'], pad: 1 },
        { id: 'rayo', name: 'Rayo', icon: 'rayo', keys: ['KeyJ', 'KeyZ', 'Digit1'], mouse: 0, pad: 2 },
      ],
    },
    scoreLabel: 'Puntuación del combate',
    measures: { creatividad: 3, valentia: 1, estrategia: 1 },
  },
].map((game) => ({ ...game, image: `/images/juegos/${game.id}.webp` }))

export const getMinigame = (id) => MINIGAMES.find((game) => game.id === id)
