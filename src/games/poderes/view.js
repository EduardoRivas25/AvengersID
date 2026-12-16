import {
  AdditiveBlending, AmbientLight, BoxGeometry, Color, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, OctahedronGeometry,
  PlaneGeometry, RingGeometry, ShaderMaterial, TorusGeometry, Vector3,
} from 'three'
import {
  createEffects, createHeroModel, createPool, createRobotModel, createSky, createStage, neon, orbMesh, TONES,
} from '../engine/stage3d.js'
import { ARENA, createArena, FOES, HEALTH, POWERS, scoreArena, stepArena, WAVES } from './logic.js'

const POWER_TONE = { rayo: TONES.cyan, disco: TONES.amber, onda: TONES.violet, impulso: TONES.mint }

// Suelo circular con dibujo hexagonal que se ilumina alrededor del héroe y con las ondas.
function createFloor() {
  const material = new ShaderMaterial({
    uniforms: { time: { value: 0 }, hero: { value: new Vector3() }, pulse: { value: new Vector3(0, 0, 99) } },
    vertexShader: 'varying vec3 spot; void main() { vec4 world = modelMatrix * vec4(position, 1.0); spot = world.xyz; gl_Position = projectionMatrix * viewMatrix * world; }',
    fragmentShader: `
      uniform float time; uniform vec3 hero; uniform vec3 pulse; varying vec3 spot;
      float hexagon(vec2 p) {
        const vec2 s = vec2(1.0, 1.7320508);
        vec4 c = floor(vec4(p, p - vec2(0.5, 1.0)) / s.xyxy) + 0.5;
        vec4 h = vec4(p - c.xy * s, p - (c.zw + 0.5) * s);
        vec2 q = abs(dot(h.xy, h.xy) < dot(h.zw, h.zw) ? h.xy : h.zw);
        return 0.5 - max(dot(q, s * 0.5), q.x);
      }
      void main() {
        float r = length(spot.xz);
        float edge = smoothstep(0.05, 0.015, hexagon(spot.xz / 1.7));
        float near = exp(-distance(spot.xz, hero.xz) * 0.42);
        float wave = smoothstep(0.9, 0.0, abs(distance(spot.xz, pulse.xy) - pulse.z)) * smoothstep(9.0, 2.0, pulse.z);
        vec3 green = vec3(0.12, 0.85, 0.32);
        vec3 color = vec3(0.008, 0.022, 0.014) + green * edge * (0.07 + near * 0.75);
        color += green * near * 0.05;
        color += vec3(0.5, 0.25, 1.0) * wave * (0.35 + edge * 2.0);
        for (int i = 1; i < 4; i++) color += green * smoothstep(0.06, 0.0, abs(r - float(i) * 4.0)) * 0.35;
        float sweep = fract((atan(spot.x, spot.z) + time * 0.25) / 6.2831853);
        color += green * smoothstep(0.93, 1.0, sweep) * 0.05;
        gl_FragColor = vec4(color, 1.0);
      }`,
  })
  const floor = new Mesh(new CylinderGeometry(ARENA + 0.8, ARENA - 1, 1.6, 72), material)
  floor.position.y = -0.8
  return floor
}

// Cinta de luz quebrada entre varios puntos.
function createBolts(scene) {
  const bolts = []
  const material = neon(TONES.cyan, 2.6)
  const geometry = new BoxGeometry(0.09, 0.09, 1)
  const parts = createPool(scene, () => new Mesh(geometry, material))
  const point = new Vector3()
  return {
    add(points) {
      bolts.push({ points, life: 0.14 })
    },
    draw(dt) {
      const pieces = []
      for (const bolt of bolts) {
        bolt.life -= dt
        if (bolt.life <= 0) continue
        for (let i = 1; i < bolt.points.length; i += 1) {
          const [a, b] = [bolt.points[i - 1], bolt.points[i]]
          const steps = Math.max(2, Math.round(a.distanceTo(b) * 1.1))
          let from = a
          for (let n = 1; n <= steps; n += 1) {
            const to = a.clone().lerp(b, n / steps)
            if (n < steps) to.add(point.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.75))
            pieces.push([from, to])
            from = to
          }
        }
      }
      while (bolts.length > 0 && bolts[0].life <= 0) bolts.shift()
      parts(pieces, (mesh, [from, to]) => {
        mesh.position.lerpVectors(from, to, 0.5)
        mesh.lookAt(to)
        mesh.scale.z = from.distanceTo(to)
      })
    },
  }
}

export function createGame({ canvas, input, sound, seed, calm, difficulty, auto = false, world = createArena(seed, difficulty) }) {
  const stage = createStage(canvas, { fov: 48, fog: 0.006, background: '#03100a' })
  const { scene, camera } = stage
  const sky = createSky({ moon: [-0.35, 0.16, -1], horizon: '#1d6b39' })
  const floor = createFloor()
  scene.add(sky.mesh, floor)

  const rim = new Mesh(new TorusGeometry(ARENA + 0.75, 0.09, 8, 96), neon(TONES.green, 1.7))
  rim.rotation.x = Math.PI / 2
  scene.add(rim)
  const stone = new MeshStandardMaterial({ color: '#25382d', roughness: 0.6, metalness: 0.4 })
  const crystal = neon(TONES.green, 1.5)
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + 0.4
    const pillar = new Group()
    const shaft = new Mesh(new CylinderGeometry(0.5, 0.75, 4.4, 6), stone)
    shaft.position.y = 1.2
    const gem = new Mesh(new OctahedronGeometry(0.5), crystal)
    gem.position.y = 4.3
    pillar.add(shaft, gem)
    pillar.position.set(Math.sin(angle) * (ARENA + 2.4), 0, Math.cos(angle) * (ARENA + 2.4))
    // Los dos que quedarían delante de la cámara estorban.
    pillar.visible = Math.cos(angle) < 0.6 && Math.cos(angle) > -0.1
    scene.add(pillar)
  }
  // Rocas flotantes alrededor
  const rocks = Array.from({ length: 22 }, (_, i) => {
    const rock = new Mesh(new OctahedronGeometry(1 + (i % 4) * 0.8, 1), stone)
    const angle = i * 2.4
    const reach = 24 + ((i * 7) % 26)
    rock.position.set(Math.sin(angle) * reach, -9 + ((i * 5) % 15), Math.cos(angle) * reach - 8)
    rock.rotation.set(i, i * 2, 0)
    scene.add(rock)
    return rock
  })

  const hero = createHeroModel()
  hero.group.scale.setScalar(1.25)
  scene.add(hero.group)
  scene.add(new AmbientLight('#cfe8d8', 1.3))
  // El resto del equipo acompaña desde el borde, en proyecciones de luz.
  const team = ['brisa', 'cantil', 'urdimbre', 'savia'].map((name, i) => {
    const ally = createHeroModel(name)
    const angle = Math.PI + [-1.12, -0.72, 0.72, 1.12][i]
    ally.group.scale.setScalar(1.7)
    ally.group.position.set(Math.sin(angle) * (ARENA + 2.6), 0.2, Math.cos(angle) * (ARENA + 2.6))
    ally.group.rotation.y = angle
    const base = new Mesh(new CylinderGeometry(1.1, 0.7, 0.5, 6), stone)
    base.position.set(ally.group.position.x, -0.1, ally.group.position.z)
    scene.add(ally.group, base)
    return ally
  })
  const halo = new Mesh(new RingGeometry(0.75, 0.86, 40), new MeshBasicMaterial({ color: TONES.mint, side: DoubleSide, transparent: true, opacity: 0.8 }))
  halo.rotation.x = -Math.PI / 2
  scene.add(halo)
  const ghosts = createPool(scene, () => {
    const mesh = new Mesh(new CylinderGeometry(0.34, 0.2, 1.7, 8), new MeshBasicMaterial({ color: TONES.mint, transparent: true, blending: AdditiveBlending, depthWrite: false }))
    return mesh
  })
  let trail = []

  const disc = new Group()
  disc.add(new Mesh(new TorusGeometry(0.62, 0.11, 8, 32), neon(TONES.amber, 2)))
  disc.add(new Mesh(new CylinderGeometry(0.5, 0.5, 0.06, 24).rotateX(Math.PI / 2), stone))
  disc.add(new Mesh(new OctahedronGeometry(0.2), neon(TONES.amber, 2.2)))
  for (const part of disc.children) part.rotation.x += Math.PI / 2
  scene.add(disc)

  const effects = createEffects(scene, calm)
  const lightnings = createBolts(scene)
  const shots = createPool(scene, () => orbMesh(TONES.danger, 0.27))
  const orbs = createPool(scene, () => orbMesh(TONES.mint, 0.32))
  // Círculo que avisa de dónde va a caer un golpe y columna por la que llegan los robots.
  const warnings = createPool(scene, () => {
    const mesh = new Mesh(new RingGeometry(0.93, 1, 48), new MeshBasicMaterial({ color: TONES.danger, transparent: true, side: DoubleSide, depthWrite: false }))
    mesh.rotation.x = -Math.PI / 2
    return mesh
  })
  const beams = createPool(scene, () => new Mesh(
    new CylinderGeometry(0.5, 0.5, 5, 18, 1, true),
    new MeshBasicMaterial({ color: new Color(TONES.danger).multiplyScalar(0.8), transparent: true, blending: AdditiveBlending, side: DoubleSide, depthWrite: false }),
  ))
  const bars = createPool(scene, () => {
    const group = new Group()
    const back = new Mesh(new PlaneGeometry(1.3, 0.13), new MeshBasicMaterial({ color: '#050706' }))
    const fill = new Mesh(new PlaneGeometry(1.24, 0.08), new MeshBasicMaterial({ color: TONES.danger }))
    fill.position.z = 0.01
    group.add(back, fill)
    return group
  })
  const models = new Map() // Modelo de cada enemigo vivo.
  // Se montan al cargar los que pueden coincidir en pantalla, para que no haya tirones al aparecer.
  const spare = Object.fromEntries(Object.entries({ bot: 6, lanza: 3, bruto: 2, jefe: 1 }).map(([type, count]) => [type, Array.from({ length: count }, () => createRobotModel(type))]))
  stage.warm(Object.values(spare).flat().map(({ group }) => group))

  let banner = { text: 'Alterna poderes para subir el combo', life: 3.5 }
  const eye = new Vector3(0, 16, 17)
  let shake = 0
  let pulse = 99
  let freeze = 0
  let stride = 0
  let time = 0
  const say = (text, life = 2) => {
    banner = { text, life }
  }

  const react = {
    bolt: ({ x, z, path }) => {
      sound.play('thunder')
      const start = new Vector3(x + Math.sin(world.facing) * 0.7, 1.5, z + Math.cos(world.facing) * 0.7)
      lightnings.add([start, ...path.map((spot) => new Vector3(spot.x, 0.9, spot.z))])
      effects.light(x, 2, z, TONES.cyan, 16)
    },
    disc: () => sound.play('shield'),
    catch: () => sound.play('bump'),
    slam: ({ x, z, radius }) => {
      sound.play('boom')
      shake = 0.55
      pulse = 0
      floor.material.uniforms.pulse.value.set(x, z, 0)
      effects.ring(x, 0.3, z, radius, TONES.violet)
      effects.ring(x, 0.9, z, radius * 0.75, TONES.violet, { life: 0.4 })
      effects.burst(x, 0.5, z, { count: 46, color: TONES.violet, speed: 13, gravity: 9 })
      effects.light(x, 3, z, TONES.violet, 110)
    },
    dash: ({ x, z }) => {
      sound.play('dash')
      effects.ring(x, 0.2, z, 2, TONES.mint, { life: 0.35 })
    },
    hit: ({ x, z, power }) => {
      if (power === 'disco' || power === 'impulso') {
        sound.play('stomp')
        freeze = 0.03
      }
      effects.burst(x, 1, z, { count: power === 'rayo' ? 5 : 14, color: POWER_TONE[power], speed: 8, life: 0.4 })
    },
    kill: ({ x, z, foe }) => {
      const big = foe === 'jefe' ? 5 : foe === 'bruto' ? 2 : 1
      sound.play('boom')
      shake = Math.max(shake, 0.14 * big)
      if (big > 1) freeze = 0.07
      effects.burst(x, 1, z, { count: 22 * big, color: TONES.amber, speed: 9 + big * 2, size: 1 + big * 0.3, gravity: 12, life: 0.8 })
      effects.ring(x, 0.6, z, 1.7 * big, TONES.amber)
      effects.light(x, 2, z, TONES.amber, 70 * big)
    },
    foeShot: () => sound.play('bolt'),
    foeHit: ({ x, z, foe, radius }) => {
      if (foe === 'bot') return
      sound.play('boom')
      shake = Math.max(shake, 0.35)
      effects.ring(x, 0.2, z, radius, TONES.danger)
      effects.burst(x, 0.3, z, { count: 18, color: TONES.danger, speed: 9, gravity: 10 })
    },
    windup: ({ foe }) => foe === 'jefe' && sound.play('warn'),
    hurt: ({ x, z }) => {
      sound.play('hurt')
      shake = 0.5
      effects.burst(x, 1.2, z, { count: 22, color: TONES.danger, speed: 8 })
      effects.light(x, 2, z, TONES.danger, 90)
    },
    down: ({ x, z }) => {
      sound.play('lose')
      effects.burst(x, 1.2, z, { count: 80, speed: 12, life: 1.3 })
      say('Has caído', 3)
    },
    heal: ({ x, z }) => {
      sound.play('coin')
      effects.burst(x, 1, z, { count: 16, speed: 4, gravity: -6 })
    },
    arrive: () => {},
    boss: ({ x, z }) => {
      sound.play('warn')
      shake = 0.6
      effects.ring(x, 0.3, z, 6, TONES.danger, { life: 1 })
      say('Nadir entra en la arena', 2.5)
    },
    wave: ({ number }) => {
      sound.play('ring')
      if (number < WAVES.length) say(`Oleada ${number} de ${WAVES.length}`)
      else say('Oleada final', 1.4)
    },
    win: ({ x, z }) => {
      sound.play('win')
      for (const radius of [4, 8, 12]) effects.ring(x, 0.3, z, radius, TONES.mint, { life: radius / 9 })
      effects.burst(x, 1.5, z, { count: 140, speed: 14, life: 1.8, gravity: 5 })
      say('La arena es tuya', 3)
    },
  }

  function modelFor(foe) {
    if (!models.has(foe.id)) {
      const model = spare[foe.type].pop() ?? createRobotModel(foe.type)
      scene.add(model.group)
      models.set(foe.id, { model, type: foe.type })
    }
    return models.get(foe.id).model
  }

  function drawHero() {
    const { x, z, vx, vz, dash, attack } = world
    const speed = Math.hypot(vx, vz)
    const visible = world.phase !== 'lost' && !(world.safe > 0.15 && world.time > 1 && Math.floor(time * 10) % 2 === 0)
    hero.group.visible = visible
    hero.group.position.set(x, 0, z)
    hero.group.rotation.y = world.facing + Math.PI
    const swing = Math.sin(stride * 1.15) * Math.min(1, speed / 6)
    hero.legs.forEach((leg, i) => {
      leg.rotation.x = dash > 0 ? -0.9 : swing * (i ? 0.95 : -0.95)
    })
    const aim = attack > 0 ? Math.min(1, attack * 2) : 0
    hero.arms[0].rotation.set(swing * 0.8 * (1 - aim) + aim * 1.5, 0, -0.15)
    hero.arms[1].rotation.set(-swing * 0.8 * (1 - aim) + aim * 1.6, 0, 0.15)
    hero.body.rotation.x = dash > 0 ? -0.75 : -Math.min(0.22, speed / 40)
    hero.body.position.y = 1 + Math.abs(Math.cos(stride * 1.15)) * Math.min(0.08, speed / 90)
    hero.flap(time, Math.min(1, speed / 11))
    halo.position.set(x, 0.04, z)
    halo.material.opacity = 0.45 + Math.sin(time * 5) * 0.15

    if (dash > 0 && !calm) trail.push({ x, z, life: 0.3 })
    trail = trail.filter(({ life }) => life > 0)
    ghosts(trail, (mesh, ghost) => {
      mesh.position.set(ghost.x, 1, ghost.z)
      mesh.material.opacity = ghost.life * 0.55
    })
  }

  function drawFoes() {
    const alive = new Set(world.foes.map(({ id }) => id))
    for (const [id, { model, type }] of models) {
      if (alive.has(id)) continue
      scene.remove(model.group)
      spare[type].push(model)
      models.delete(id)
    }
    for (const foe of world.foes) {
      const { group, parts, flash } = modelFor(foe)
      if (foe.type === 'bot' || foe.type === 'lanza') group.scale.setScalar(1.25)
      const lift = foe.windup > 0 ? Math.sin((1 - foe.windup / FOES[foe.type].windup) * Math.PI) * 0.35 : 0
      group.position.set(foe.x, foe.arriving > 0 ? foe.arriving * 7 : lift, foe.z)
      group.rotation.y = foe.facing
      group.rotation.x = foe.windup > 0 && foe.type !== 'lanza' ? -0.25 : 0
      parts.forEach((leg, i) => {
        leg.rotation.x = foe.moving ? Math.sin(time * 11 + foe.id + i * Math.PI) * 0.6 : 0
      })
      flash(foe.hurt > 0)
    }
    beams(world.foes.filter(({ arriving }) => arriving > 0), (mesh, foe) => {
      mesh.position.set(foe.x, 2.5, foe.z)
      mesh.scale.set(FOES[foe.type].radius * 1.6, 1, FOES[foe.type].radius * 1.6)
      mesh.material.opacity = Math.min(0.3, foe.arriving * 0.5)
    })
    warnings(world.foes.filter(({ windup, type, turn }) => windup > 0 && type !== 'lanza' && !(type === 'jefe' && turn % 2 === 1)), (mesh, foe) => {
      const { reach, windup } = FOES[foe.type]
      mesh.position.set(foe.x, 0.05, foe.z)
      mesh.scale.setScalar((reach + 0.5) * (0.35 + 0.65 * (1 - foe.windup / windup)))
      mesh.material.opacity = 0.9
    })
    bars(world.foes.filter(({ health, max, type, arriving }) => health < max && type !== 'jefe' && arriving <= 0), (group, foe) => {
      group.position.set(foe.x, foe.type === 'bruto' ? 3.3 : 2, foe.z)
      group.quaternion.copy(camera.quaternion)
      const value = Math.max(0.01, foe.health / foe.max)
      group.children[1].scale.x = value
      group.children[1].position.x = -0.62 * (1 - value)
    })
  }

  return {
    adaptive: true,
    resize(width, height, ratio) {
      stage.resize(width, height, ratio)
      // En vertical la cámara se aleja para que quepa el ancho de la arena.
      if (width < height) eye.set(0, 21, 17)
      else eye.set(0, 12.5, 13.5)
    },
    step(dt) {
      if (freeze > 0) {
        freeze -= dt
        return
      }
      time += dt
      const { x, y } = input.axis()
      const taps = { disco: input.take('disco'), onda: input.take('onda'), impulso: input.take('impulso') }
      stepArena(world, { x, y, rayo: input.down('rayo') || input.take('rayo'), ...taps, auto }, dt)
      for (const event of world.events) react[event.type](event)
      world.events.length = 0
      stride += Math.hypot(world.vx, world.vz) * dt
      pulse += dt * 16
      banner.life -= dt
      shake = Math.max(0, shake - dt * 1.6)
      for (const ghost of trail) ghost.life -= dt
      effects.step(dt)
    },
    draw(elapsed) {
      const { uniforms } = floor.material
      uniforms.time.value = time
      uniforms.hero.value.set(world.x, 0, world.z)
      uniforms.pulse.value.z = pulse
      sky.material.uniforms.time.value = time
      rocks.forEach((rock, i) => {
        rock.rotation.y = time * 0.08 + i
      })
      drawHero()
      drawFoes()
      disc.visible = Boolean(world.disc)
      if (world.disc) {
        disc.position.set(world.disc.x, 1.1, world.disc.z)
        disc.rotation.y = time * 22
      }
      shots(world.bolts, (mesh, bolt) => mesh.position.set(bolt.x, 1, bolt.z))
      orbs(world.orbs, (mesh, orb) => {
        mesh.position.set(orb.x, 0.8 + Math.sin(time * 3 + orb.x) * 0.15, orb.z)
        mesh.rotation.y = time * 2
        mesh.scale.setScalar(orb.life < 2 ? 0.6 + Math.sin(time * 14) * 0.25 : 1)
      })
      team.forEach((ally, i) => {
        ally.group.position.y = 0.25 + Math.sin(time * 1.6 + i) * 0.08
        ally.arms[i % 2].rotation.x = 2.6 + Math.sin(time * 4 + i * 2) * 0.25
        ally.flap(time + i, 0.15)
      })
      lightnings.draw(elapsed)

      const jolt = calm ? 0 : shake
      camera.position.set(
        world.x * 0.75 + eye.x + (Math.random() - 0.5) * jolt,
        eye.y + (Math.random() - 0.5) * jolt,
        world.z * 0.75 + eye.z,
      )
      camera.lookAt(world.x * 0.77, 0.6, world.z * 0.77 + (eye.y > 18 ? 2.5 : 0))
      effects.draw()
      stage.render(elapsed)
    },
    hud() {
      const boss = world.foes.find(({ type }) => type === 'jefe')
      const cooldown = (id) => Math.round((world.cooldowns[id] / POWERS[id].cooldown) * 25) / 25
      return {
        stats: [
          { label: 'Oleada', value: `${Math.max(1, world.wave + 1)}/${WAVES.length}` },
          { label: 'Robots', value: `${world.kills}/${world.total}` },
          { label: 'Combo', value: `×${world.combo}` },
        ],
        meter: { label: 'Vida', value: world.health / HEALTH },
        boss: boss ? { name: 'Nadir', value: Math.round(Math.max(0, boss.health / boss.max) * 100) / 100 } : null,
        banner: banner.life > 0 ? banner.text : null,
        actions: {
          rayo: { active: auto },
          disco: { cooldown: cooldown('disco') },
          onda: { cooldown: cooldown('onda') },
          impulso: { cooldown: cooldown('impulso') },
        },
      }
    },
    outcome: () => (world.phase !== 'playing' && world.ending === 0 ? scoreArena(world) : null),
    dispose() {
      for (const model of Object.values(spare).flat()) scene.add(model.group)
      stage.dispose()
    },
  }
}
