// Física de plataformas. La unidad es la casilla y `y` crece hacia abajo.
// Un cuerpo es { x, y, w, h, vx, vy }, con x e y en su esquina superior izquierda.
export const EMPTY = 0
export const SOLID = 1
export const ONE_WAY = 2 // Solo frena al caer desde arriba.

const EPS = 1e-4

// `tileAt(columna, fila)` devuelve EMPTY, SOLID u ONE_WAY. Tras mover, el cuerpo indica si pisa
// suelo (`grounded`), contra qué lado choca (`wall`) y qué casilla golpeó con la cabeza (`bump`).
export function moveBody(body, tileAt, dt) {
  body.wall = 0
  body.bump = null

  body.x += body.vx * dt
  if (body.vx !== 0) {
    const side = Math.sign(body.vx)
    const column = Math.floor(side > 0 ? body.x + body.w - EPS : body.x + EPS)
    for (let row = Math.floor(body.y + EPS); row <= Math.floor(body.y + body.h - EPS); row += 1) {
      if (tileAt(column, row) !== SOLID) continue
      body.x = side > 0 ? column - body.w : column + 1
      body.vx = 0
      body.wall = side
      break
    }
  }

  const feet = body.y + body.h
  body.y += body.vy * dt
  body.grounded = false
  const first = Math.floor(body.x + EPS)
  const last = Math.floor(body.x + body.w - EPS)
  if (body.vy >= 0) {
    const row = Math.floor(body.y + body.h + EPS)
    for (let column = first; column <= last; column += 1) {
      const tile = tileAt(column, row)
      if (tile !== SOLID && !(tile === ONE_WAY && feet <= row + EPS * 2 && !body.dropping)) continue
      body.y = row - body.h
      body.vy = 0
      body.grounded = true
      break
    }
  } else {
    const row = Math.floor(body.y + EPS)
    let closest = Infinity
    for (let column = first; column <= last; column += 1) {
      if (tileAt(column, row) !== SOLID) continue
      const distance = Math.abs(column + 0.5 - body.x - body.w / 2)
      if (distance < closest) {
        closest = distance
        body.bump = { column, row }
      }
    }
    if (body.bump) {
      body.y = row + 1
      body.vy = 0
    }
  }
}

export const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

export const HERO = {
  run: 8.6,
  accel: 62,
  airAccel: 44,
  friction: 58,
  gravity: 52,
  jump: 20.4, // Unas cuatro casillas de altura si se mantiene pulsado.
  cut: 0.42, // Soltar pronto el botón recorta el salto.
  fall: 23,
  coyote: 0.09, // Margen para saltar justo después de salirse del borde.
  buffer: 0.12, // Margen para pulsar salto justo antes de aterrizar.
}

export const createHero = (x, y) => ({
  x: x - 0.35, y: y - 1.3, w: 0.7, h: 1.3, vx: 0, vy: 0,
  facing: 1, grounded: false, coyote: 0, buffer: 0, jumping: false, dropping: 0, stride: 0,
})

const approach = (value, target, amount) =>
  value < target ? Math.min(target, value + amount) : Math.max(target, value - amount)

// Un paso del héroe. `control` es { x, down, jump, hold }: jump es la pulsación y hold, si sigue
// pulsado. Devuelve true si acaba de despegar.
export function stepHero(hero, control, tileAt, dt) {
  const direction = Math.abs(control.x) < 0.25 ? 0 : control.x
  const rate = direction === 0 ? HERO.friction : hero.grounded ? HERO.accel : HERO.airAccel
  hero.vx = approach(hero.vx, direction * HERO.run, rate * dt)
  if (direction !== 0) hero.facing = Math.sign(direction)

  hero.coyote = hero.grounded ? HERO.coyote : Math.max(0, hero.coyote - dt)
  hero.buffer = control.jump ? HERO.buffer : Math.max(0, hero.buffer - dt)
  hero.dropping = Math.max(0, hero.dropping - dt)
  if (control.down && hero.grounded) hero.dropping = 0.16

  let jumped = false
  if (hero.buffer > 0 && hero.coyote > 0) {
    hero.vy = -HERO.jump
    hero.buffer = 0
    hero.coyote = 0
    hero.jumping = true
    jumped = true
  }
  if (hero.jumping && !control.hold && hero.vy < 0) {
    hero.vy *= HERO.cut
    hero.jumping = false
  }
  if (hero.vy >= 0) hero.jumping = false
  hero.vy = Math.min(HERO.fall, hero.vy + HERO.gravity * dt)

  moveBody(hero, tileAt, dt)
  if (hero.grounded) hero.stride += Math.abs(hero.vx) * dt
  return jumped
}
