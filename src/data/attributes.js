// El orden también desempata: si dos atributos valen lo mismo, gana el que va antes.
export const ATTRIBUTES = [
  { id: 'inteligencia', name: 'Inteligencia' },
  { id: 'liderazgo', name: 'Liderazgo' },
  { id: 'estrategia', name: 'Estrategia' },
  { id: 'valentia', name: 'Valentía' },
  { id: 'empatia', name: 'Empatía' },
  { id: 'creatividad', name: 'Creatividad' },
  { id: 'lealtad', name: 'Lealtad' },
  { id: 'adaptabilidad', name: 'Adaptabilidad' },
]

export const ATTRIBUTE_NAMES = Object.fromEntries(ATTRIBUTES.map(({ id, name }) => [id, name]))
