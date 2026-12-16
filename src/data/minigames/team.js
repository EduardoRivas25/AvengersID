// Personajes propios de los minijuegos. Su aspecto está en src/games/engine/figures.js (2D) y stage3d.js (3D).
export const TEAM = [
  { id: 'faro', name: 'Faro', role: 'Luz y escudo', text: 'Guía al equipo y guarda energía en el arco de su casco. Es a quien manejas.' },
  { id: 'brisa', name: 'Brisa', role: 'Puntería', text: 'Dispara flechas de aire comprimido y nunca se queda quieta.' },
  { id: 'cantil', name: 'Cantil', role: 'Resistencia', text: 'Mitad persona, mitad acantilado. Si está delante, no pasa nadie.' },
  { id: 'urdimbre', name: 'Urdimbre', role: 'Hechizos', text: 'Teje hilos de energía que atrapan y frenan a los robots.' },
  { id: 'savia', name: 'Savia', role: 'Curación', text: 'Hace brotar vida hasta en el cemento y mantiene a todos en pie.' },
  { id: 'nadir', name: 'Nadir', role: 'El villano', text: 'Un eclipse con voluntad propia. Partió un mundo y viene a por el siguiente.' },
].map((member) => ({ ...member, image: `/images/juegos/equipo/${member.id}.webp` }))
