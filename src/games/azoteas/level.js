// Nivel de Rescate en las azoteas. La unidad es la casilla, con `y` hacia abajo.
// La distancia entre azoteas está pensada para el salto del héroe: hasta 5 casillas de hueco y 3 de subida.
export const LEVEL = {
  width: 232,
  height: 18,
  start: [4, 13],
  goal: 226,
  arena: [198, 228], // Entre estas columnas se lucha con el jefe.
  // [columna, ancho, fila de arriba]
  roofs: [
    [0, 16, 13], [19, 10, 12], [32, 14, 13], [49, 8, 11], [60, 16, 13],
    [80, 6, 13], [95, 7, 12], [106, 12, 13], [121, 7, 10], [132, 20, 13],
    [156, 12, 12], [171, 8, 10], [183, 9, 13], [196, 36, 13],
  ],
  // Pasarelas que se atraviesan desde abajo: [columna, fila, ancho]
  ledges: [
    [7, 10, 3], [11, 7, 4], [33, 10, 3], [37, 7, 5], [62, 10, 3], [66, 7, 3], [70, 5, 5],
    [99, 4, 4], [102, 16, 4], [139, 10, 4], [144, 7, 4], [149, 4, 4], [158, 9, 3], [175, 7, 3],
    [183, 10, 2], [189, 6, 4], [204, 10, 3], [214, 10, 3],
  ],
  // Cajas macizas: [columna, fila, ancho, alto]
  crates: [[27, 10, 2, 2], [41, 11, 2, 2], [43, 9, 2, 4], [74, 11, 2, 2], [124, 8, 2, 2], [165, 10, 2, 2]],
  // Bloques que se golpean desde abajo: [columna, fila, contenido]
  blocks: [
    [22, 8, 'roto'], [23, 8, 'poder'], [24, 8, 'roto'],
    [52, 7, 'energia'], [53, 7, 'poder'], [54, 7, 'energia'],
    [109, 9, 'roto'], [110, 9, 'poder'], [111, 9, 'roto'], [112, 9, 'energia'],
    [162, 8, 'energia'], [163, 8, 'poder'], [164, 8, 'energia'],
    [187, 9, 'poder'], [210, 9, 'poder'],
  ],
  // Rejillas electrificadas sobre una azotea: [columna, ancho]
  sparks: [[70, 2], [114, 2], [136, 2], [143, 3], [160, 2]],
  // Plataformas móviles: [columna, fila, ancho, recorrido en x, recorrido en y, segundos]
  movers: [[87, 13, 3, 5, 0, 4.4], [96.5, 11, 2.5, 0, -6, 5], [168.2, 11, 2.4, 0, -3, 4]],
  // [tipo, columna]. Los voladores llevan además su fila.
  enemies: [
    ['walker', 13], ['walker', 25], ['walker', 36], ['walker', 39], ['flyer', 47, 10], ['walker', 55],
    ['walker', 64], ['spiker', 68], ['flyer', 78, 10], ['turret', 84], ['flyer', 92, 9],
    ['walker', 99], ['spiker', 108], ['walker', 112], ['flyer', 119, 8], ['turret', 126],
    ['walker', 134], ['spiker', 140], ['walker', 148], ['flyer', 154, 9], ['turret', 159], ['walker', 164],
    ['walker', 173], ['flyer', 181, 7], ['spiker', 186], ['walker', 190],
  ],
  // Civiles: [columna, fila del suelo que pisan]
  civilians: [[13, 7], [72, 5], [101, 4], [104, 16], [151, 4], [191, 6]],
  // Fragmentos en línea o en arco: [columna, fila, cantidad, arco]
  shards: [
    [7, 9, 3], [16, 10, 3, true], [20, 11, 4], [29, 9, 3, true], [33, 9, 3], [37, 6, 5], [46, 9, 3, true],
    [57, 8, 3, true], [62, 9, 3], [66, 6, 3], [76, 10, 4, true], [87, 10, 6], [95, 8, 1], [97, 5, 1],
    [102, 13, 4], [107, 11, 3], [118, 8, 3, true], [122, 9, 2], [128, 8, 4, true], [139, 9, 4], [144, 6, 4],
    [152, 9, 4, true], [158, 8, 3], [171, 9, 4], [175, 6, 3], [179, 8, 4, true], [184, 12, 3], [192, 10, 4, true],
    [204, 9, 3], [214, 9, 3],
  ],
  checkpoints: [49, 80, 106, 132, 156, 197],
  boss: 218,
}
