// Banco de preguntas del test. `weights` es interno: la interfaz no lo muestra nunca.
// kind: 'situation' (situaciones), 'story' (decisiones narrativas) o 'skill' (retos de habilidad).
// `odds` (opcional) indica lo habitual que es una respuesta frente a las demás; por defecto, 1.
export const QUESTIONS = [
  {
    id: 'portal',
    kind: 'situation',
    prompt: 'Un portal se abre sobre el centro de la ciudad y tu equipo está a diez minutos. ¿Qué haces primero?',
    options: [
      { id: 'a', text: 'Saco a la gente de la calle, puerta por puerta.', weights: { empatia: 2, valentia: 1 } },
      { id: 'b', text: 'Busco qué lo mantiene abierto. Si entiendo la fuente, puedo cerrarlo.', weights: { inteligencia: 2, creatividad: 1 } },
      { id: 'c', text: 'Coordino a la policía y a los voluntarios que ya están allí.', weights: { liderazgo: 2, estrategia: 1 } },
      { id: 'd', text: 'Llamo la atención de lo que salga y ya veré cómo sigo.', weights: { adaptabilidad: 2, valentia: 1 } },
    ],
  },
  {
    id: 'traje',
    kind: 'situation',
    prompt: 'Te dejan una noche en un laboratorio lleno de tecnología alienígena. ¿En qué la empleas?',
    options: [
      { id: 'a', text: 'Mezclo piezas que nadie ha mezclado antes, a ver qué sale.', weights: { creatividad: 2, adaptabilidad: 1 } },
      { id: 'b', text: 'Desmonto un aparato hasta comprender cada parte.', weights: { inteligencia: 2, estrategia: 1 } },
      { id: 'c', text: 'Preparo algo que proteja a mi equipo en la próxima misión.', weights: { lealtad: 2, empatia: 1 } },
      { id: 'd', text: 'Pruebo en persona el aparato más peligroso.', weights: { valentia: 2, creatividad: 1 } },
    ],
  },
  {
    id: 'companero',
    kind: 'situation',
    prompt: 'Un compañero ha ocultado un error que puso en riesgo la misión. Solo tú lo sabes.',
    options: [
      { id: 'a', text: 'Hablo con él a solas y le ayudo a contarlo.', weights: { empatia: 2, liderazgo: 1 } },
      { id: 'b', text: 'Le cubro. Ya lo arreglaremos entre los dos.', weights: { lealtad: 2, valentia: 1 } },
      { id: 'c', text: 'Reviso el fallo y cambio el protocolo para que no se repita.', weights: { estrategia: 2, inteligencia: 1 } },
      { id: 'd', text: 'Me guardo la información. Puede hacerme falta.', weights: { adaptabilidad: 2, estrategia: 1 } },
    ],
  },
  {
    id: 'plan-roto',
    kind: 'situation',
    prompt: 'El plan se rompe a los treinta segundos de empezar. ¿Cuál es tu reacción?',
    options: [
      { id: 'a', text: 'Sonrío. La parte divertida empieza ahora.', weights: { adaptabilidad: 2, creatividad: 1 } },
      { id: 'b', text: 'Activo el plan B. Y el C, por si acaso.', weights: { estrategia: 2, inteligencia: 1 } },
      { id: 'c', text: 'Doy órdenes claras para que nadie se bloquee.', weights: { liderazgo: 2, lealtad: 1 } },
      { id: 'd', text: 'Avanzo. Pararse es peor.', weights: { valentia: 2, adaptabilidad: 1 } },
    ],
  },
  {
    id: 'villano',
    kind: 'situation',
    prompt: 'El villano se detiene y te ofrece hablar. ¿Qué haces?',
    options: [
      { id: 'a', text: 'Le escucho. Quiero saber qué le ha traído hasta aquí.', weights: { empatia: 2, inteligencia: 1 } },
      { id: 'b', text: 'Le sigo el juego mientras preparo mi jugada.', weights: { creatividad: 2, estrategia: 1 } },
      { id: 'c', text: 'Le dejo claro que de aquí no pasa.', weights: { valentia: 2, liderazgo: 1 } },
      { id: 'd', text: 'No respondo hasta consultarlo con los míos.', weights: { lealtad: 2, estrategia: 1 } },
    ],
  },
  {
    id: 'nave',
    kind: 'situation',
    prompt: 'Vuestra nave cae sobre un planeta desconocido. Todos te miran.',
    options: [
      { id: 'a', text: 'Reparto tareas y marco un punto de encuentro.', weights: { liderazgo: 2, adaptabilidad: 1 } },
      { id: 'b', text: 'Convierto los restos en algo que vuele, o casi.', weights: { creatividad: 2, inteligencia: 1 } },
      { id: 'c', text: 'Compruebo cómo está cada persona antes que la nave.', weights: { empatia: 2, lealtad: 1 } },
      { id: 'd', text: 'Salgo a explorar antes de que anochezca.', weights: { valentia: 2, adaptabilidad: 1 } },
    ],
  },
  {
    id: 'infiltracion',
    kind: 'situation',
    prompt: 'Hay que entrar en una fortaleza vigilada. ¿Qué papel pides?',
    options: [
      { id: 'a', text: 'Infiltrarme con otra identidad.', weights: { adaptabilidad: 2, estrategia: 1 } },
      { id: 'b', text: 'Entrar por la puerta principal, haciendo ruido.', weights: { valentia: 2, creatividad: 1 } },
      { id: 'c', text: 'Anular los sistemas desde dentro de la red.', weights: { inteligencia: 2, creatividad: 1 } },
      { id: 'd', text: 'Cubrir la retirada hasta que salga el último.', weights: { lealtad: 2, valentia: 1 } },
    ],
  },
  {
    id: 'orden',
    kind: 'situation',
    prompt: 'Recibes una orden que te parece injusta. ¿Cómo respondes?',
    options: [
      { id: 'a', text: 'Me niego en voz alta y asumo las consecuencias.', weights: { valentia: 2, liderazgo: 1 } },
      { id: 'b', text: 'Pienso en a quién va a hacer daño y actúo por esas personas.', weights: { empatia: 2, lealtad: 1 } },
      { id: 'c', text: 'La cumplo a mi manera, que no es la que esperaban.', weights: { creatividad: 2, adaptabilidad: 1 } },
      { id: 'd', text: 'Reúno pruebas y convenzo a los demás de cambiarla.', weights: { liderazgo: 2, inteligencia: 1 } },
    ],
  },
  {
    id: 'noche',
    kind: 'situation',
    prompt: 'Es la noche antes de la gran batalla. ¿Dónde te encuentran?',
    options: [
      { id: 'a', text: 'Delante del mapa, repasando cada movimiento.', weights: { estrategia: 2, liderazgo: 1 } },
      { id: 'b', text: 'Con mi gente, sin hablar de mañana.', weights: { lealtad: 2, empatia: 1 } },
      { id: 'c', text: 'En el taller, terminando una última idea.', weights: { creatividad: 2, inteligencia: 1 } },
      { id: 'd', text: 'Leyendo todo lo que se sabe del enemigo.', weights: { inteligencia: 2, estrategia: 1 } },
    ],
  },
  {
    id: 'artefacto',
    kind: 'situation',
    prompt: 'Encuentras un artefacto capaz de conceder un solo deseo. ¿Qué haces con él?',
    options: [
      { id: 'a', text: 'Lo estudio antes de decidir nada. Siempre hay un precio.', weights: { inteligencia: 2, empatia: 1 } },
      { id: 'b', text: 'Lo escondo donde nadie pueda usarlo, yo incluido.', weights: { estrategia: 2, lealtad: 1 } },
      { id: 'c', text: 'Lo uso para devolver algo a quien lo perdió todo.', weights: { empatia: 2, creatividad: 1 } },
      { id: 'd', text: 'Busco la trampa en las reglas y pido algo mejor.', weights: { adaptabilidad: 2, creatividad: 1 } },
    ],
  },
  {
    id: 'nuevo',
    kind: 'situation',
    prompt: 'Llega alguien nuevo al equipo, con mucho poder y poco control.',
    options: [
      { id: 'a', text: 'Le entreno y le doy una responsabilidad real.', weights: { liderazgo: 2, empatia: 1 } },
      { id: 'b', text: 'Le defiendo cuando los demás dudan.', weights: { lealtad: 2, valentia: 1 } },
      { id: 'c', text: 'Diseño una forma de canalizar ese poder.', weights: { inteligencia: 2, creatividad: 1 } },
      { id: 'd', text: 'Cambio nuestra forma de trabajar para que encaje.', weights: { adaptabilidad: 2, liderazgo: 1 } },
    ],
  },
  {
    id: 'victoria',
    kind: 'situation',
    prompt: 'Habéis ganado. La ciudad celebra y alguien te acerca un micrófono.',
    options: [
      { id: 'a', text: 'Nombro a quienes no salen en las fotos.', weights: { lealtad: 2, liderazgo: 1 } },
      { id: 'b', text: 'Pregunto qué barrio necesita ayuda ahora mismo.', weights: { empatia: 2, adaptabilidad: 1 } },
      { id: 'c', text: 'Ya no estoy. Salí por detrás hace un rato.', weights: { estrategia: 2, adaptabilidad: 1 } },
      { id: 'd', text: 'Digo unas palabras para que la gente no pierda el ánimo.', weights: { liderazgo: 2, valentia: 1 } },
    ],
  },

  {
    id: 'estacion-1',
    kind: 'story',
    title: 'La última estación, primera parte',
    scene:
      'Una estación de S.H.I.E.L.D. pierde altura sobre el océano. Las luces fallan y quedan dos cápsulas de escape para tres grupos de personas.',
    prompt: 'El mando está vacío y alguien tiene que decidir.',
    options: [
      { id: 'a', text: 'Tomo el mando y organizo la evacuación por turnos.', weights: { liderazgo: 3, estrategia: 1 } },
      { id: 'b', text: 'Intento fabricar una tercera cápsula con un módulo de carga.', weights: { creatividad: 3, inteligencia: 1 } },
      { id: 'c', text: 'Me quedo con el grupo que no cabe. No van a estar solos.', weights: { empatia: 2, valentia: 2 } },
    ],
  },
  {
    id: 'estacion-2',
    kind: 'story',
    title: 'La última estación, segunda parte',
    scene:
      'Una voz pide ayuda por radio desde la sala del reactor. Es un agente que os traicionó hace un año. La puerta se cerrará en dos minutos.',
    prompt: '¿Qué haces con esa llamada?',
    options: [
      { id: 'a', text: 'Voy a por él. Ya hablaremos de lo demás si salimos.', weights: { valentia: 2, empatia: 2 } },
      { id: 'b', text: 'Primero los míos. Si sobra tiempo, vuelvo.', weights: { lealtad: 3, estrategia: 1 } },
      { id: 'c', text: 'Le guío por radio y, a cambio, me da los códigos del reactor.', weights: { estrategia: 2, adaptabilidad: 2 } },
    ],
  },
  {
    id: 'estacion-3',
    kind: 'story',
    title: 'La última estación, final',
    scene:
      'La estación va a caer. Puedes desviarla hacia mar abierto, pero para eso hay que apagar el sistema que la mantiene en el aire.',
    prompt: 'Queda una oportunidad.',
    options: [
      { id: 'a', text: 'Calculo el ángulo exacto y la apago en el segundo justo.', weights: { inteligencia: 3, estrategia: 1 } },
      { id: 'b', text: 'La apago ya y piloto la caída como pueda.', weights: { adaptabilidad: 3, valentia: 1 } },
      { id: 'c', text: 'Pido a cada uno que haga su parte. Juntos llegamos.', weights: { lealtad: 2, liderazgo: 2 } },
    ],
  },

  {
    id: 'secuencia',
    kind: 'skill',
    title: 'Reto de lógica',
    prompt: 'Una cerradura muestra esta serie: 2, 3, 5, 9, 17. ¿Qué número la abre?',
    options: [
      { id: 'a', text: '25', weights: { adaptabilidad: 1 } },
      { id: 'b', text: '31', weights: { adaptabilidad: 1 } },
      { id: 'c', text: '33', weights: { inteligencia: 3, estrategia: 1 }, odds: 3 },
      { id: 'd', text: '34', weights: { inteligencia: 1 } },
    ],
  },
  {
    id: 'memoria',
    kind: 'skill',
    type: 'memory',
    title: 'Reto de memoria',
    prompt: 'Mira qué casillas se encienden y repítelas en el mismo orden.',
    sequence: [4, 0, 5, 7, 2],
    // El id de cada opción es el número de aciertos seguidos.
    options: [
      { id: '0', weights: { valentia: 1 } },
      { id: '1', weights: { valentia: 1 } },
      { id: '2', weights: { adaptabilidad: 1 } },
      { id: '3', weights: { adaptabilidad: 1, inteligencia: 1 } },
      { id: '4', weights: { adaptabilidad: 2, inteligencia: 1 } },
      { id: '5', weights: { adaptabilidad: 2, inteligencia: 2 }, odds: 6 },
    ],
  },
  {
    id: 'ruta',
    kind: 'skill',
    title: 'Reto táctico',
    prompt:
      'Te quedan 10 unidades de energía y hay que rescatar a tanta gente como puedas. Cada zona se visita una sola vez. ¿Qué ruta eliges?',
    details: [
      'Puerto: cuesta 6 y salva a 11 personas',
      'Hospital: cuesta 5 y salva a 9 personas',
      'Escuela: cuesta 4 y salva a 7 personas',
      'Puente: cuesta 1 y salva a 1 persona',
    ],
    options: [
      { id: 'a', text: 'Puerto y escuela', weights: { estrategia: 3, inteligencia: 1 }, odds: 3 },
      { id: 'b', text: 'Hospital, escuela y puente', weights: { estrategia: 1, empatia: 1 } },
      { id: 'c', text: 'Puerto y puente', weights: { valentia: 1 } },
      { id: 'd', text: 'Hospital y puente', weights: { empatia: 1 } },
    ],
  },
]
