import {
  BoxGeometry, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry,
  ShaderMaterial, TorusGeometry,
} from 'three'
import { createRandom } from '../../utils/random.js'
import {
  boltMesh, createEffects, createHeroModel, createPool, createRobotModel, createSky, createStage, neon, orbMesh, TONES,
} from '../engine/stage3d.js'
import { CORES, createFlight, RING, scoreFlight, stepFlight, TRACK } from './logic.js'

const LOOP = 420 // La ciudad se repite cada tantas unidades.
const FOG = '#0a3019'

const FOG_GLSL = `
  vec3 haze(vec3 color, float depth) { return mix(color, fogColor, 1.0 - exp(-pow(depth * 0.0062, 1.7))); }`

// Rascacielos con ventanas encendidas. La tarjeta gráfica los mueve: aquí solo cambia `scroll`.
function createCity() {
  const random = createRandom(12)
  const count = 190
  const geometry = new BoxGeometry(1, 1, 1)
  geometry.translate(0, 0.5, 0)
  const material = new ShaderMaterial({
    uniforms: { scroll: { value: 0 }, fogColor: { value: new Color(FOG) } },
    vertexShader: `
      uniform float scroll; varying vec3 spot; varying vec3 face; varying float depth; varying float seed; varying float tall;
      void main() {
        vec3 center = instanceMatrix[3].xyz;
        vec3 scaled = (instanceMatrix * vec4(position, 0.0)).xyz;
        seed = fract(center.x * 0.137 + center.z * 0.071);
        tall = length(instanceMatrix[1].xyz);
        center.z = mod(center.z + scroll, ${LOOP}.0) - ${LOOP - 30}.0;
        spot = scaled + vec3(seed * 40.0); face = normal;
        vec4 view = viewMatrix * vec4(center + scaled, 1.0);
        depth = -view.z;
        spot.y = scaled.y;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform vec3 fogColor; varying vec3 spot; varying vec3 face; varying float depth; varying float seed; varying float tall;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1)) + seed * 91.0) * 43758.5453); }
      ${FOG_GLSL}
      void main() {
        float side = abs(face.x) > 0.5 ? spot.z : spot.x;
        vec3 color = vec3(0.003, 0.009, 0.006) + vec3(0.004, 0.016, 0.009) * (abs(face.x) * 0.6 + abs(face.z) * 0.3);
        if (abs(face.y) < 0.5) {
          vec2 cell = vec2(side / 1.5, spot.y / 2.1);
          vec2 inside = fract(cell);
          float pane = step(0.2, inside.x) * step(inside.x, 0.82) * step(0.25, inside.y) * step(inside.y, 0.78);
          float lit = hash(floor(cell));
          vec3 tint = lit > 0.93 ? vec3(1.0, 0.62, 0.22) : vec3(0.3, 1.0, 0.48);
          color += pane * step(0.7, lit) * tint * (lit - 0.45) * 1.1 * smoothstep(190.0, 40.0, depth) * smoothstep(2.0, 26.0, depth);
          color += pane * 0.004;
          color += vec3(0.2, 0.95, 0.4) * smoothstep(tall - 0.5, tall - 0.2, spot.y) * 0.8;
        }
        gl_FragColor = vec4(haze(color, depth), 1.0);
      }`,
  })
  const city = new InstancedMesh(geometry, material, count)
  city.frustumCulled = false
  const dummy = new Object3D()
  for (let i = 0; i < count; i += 1) {
    const side = i % 2 ? 1 : -1
    const row = Math.floor(i / 2) % 3
    const width = 9 + random() * 9
    dummy.position.set(side * (17 + row * 17 + width / 2 + random() * 3), -26, (Math.floor(i / 6) * LOOP) / 32 + random() * 6)
    dummy.scale.set(width, 34 + random() * 30 + row * 20, 9 + random() * 4)
    dummy.updateMatrix()
    city.setMatrixAt(i, dummy.matrix)
  }
  return city
}

// Avenida con líneas de luz que corren hacia la cámara.
function createAvenue() {
  const material = new ShaderMaterial({
    uniforms: { scroll: { value: 0 }, fogColor: { value: new Color(FOG) } },
    vertexShader: `
      varying vec3 spot; varying float depth;
      void main() { vec4 world = modelMatrix * vec4(position, 1.0); spot = world.xyz; vec4 view = viewMatrix * world; depth = -view.z; gl_Position = projectionMatrix * view; }`,
    fragmentShader: `
      uniform float scroll; uniform vec3 fogColor; varying vec3 spot; varying float depth;
      ${FOG_GLSL}
      void main() {
        float z = spot.z - scroll;
        float lane = smoothstep(0.35, 0.0, abs(abs(spot.x) - 11.0));
        float dash = smoothstep(0.25, 0.0, abs(abs(spot.x) - 3.8)) * step(0.5, fract(z / 14.0));
        float cross = smoothstep(0.03, 0.0, abs(fract(z / 28.0) - 0.5)) * 0.35;
        float car = smoothstep(0.5, 0.0, abs(spot.x - 7.0)) * smoothstep(0.9, 1.0, fract((z + scroll * 0.4) / 36.0));
        float back = smoothstep(0.5, 0.0, abs(spot.x + 7.0)) * smoothstep(0.9, 1.0, fract(-(z - scroll * 0.5) / 44.0));
        vec3 color = vec3(0.002, 0.006, 0.004) + vec3(0.2, 1.0, 0.42) * (lane * 0.8 + dash * 0.35 + cross * 0.5) + vec3(1.0, 0.72, 0.35) * car * 1.6 + vec3(1.0, 0.25, 0.12) * back * 1.6;
        gl_FragColor = vec4(haze(color, depth), 1.0);
      }`,
  })
  const mesh = new Mesh(new PlaneGeometry(160, 500), material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(0, -8, -200)
  return mesh
}

export function createGame({ canvas, input, sound, seed, calm, difficulty, auto = false, world = createFlight(seed, difficulty) }) {
  const stage = createStage(canvas, { fov: 64, fog: 0.0075, background: FOG })
  const { scene, camera } = stage
  const sky = createSky({ moon: [0.2, 0.3, -1] })
  const city = createCity()
  const avenue = createAvenue()
  scene.add(sky.mesh, city, avenue)

  const hero = createHeroModel()
  const flyer = new Group()
  flyer.add(hero.group)
  // Volando va tumbado hacia delante, con los brazos por delante.
  hero.group.rotation.x = -Math.PI / 2 + 0.16
  hero.group.position.set(0, 0.2, 1.3)
  hero.head.rotation.x = 1.1
  hero.arms.forEach((arm, i) => arm.rotation.set(3.0, 0, i ? -0.16 : 0.16))
  scene.add(flyer)
  // Dos compañeros vuelan a los lados: solo acompañan, ni chocan ni disparan.
  const wing = ['brisa', 'urdimbre'].map((name, i) => {
    const ally = createHeroModel(name)
    ally.group.rotation.x = -Math.PI / 2 + 0.16
    ally.head.rotation.x = 1.1
    ally.arms.forEach((arm, side) => arm.rotation.set(side === i ? 3 : 0.2, 0, side ? -0.16 : 0.16))
    const tail = new Mesh(new CylinderGeometry(0.06, 0.01, 2.4, 8), neon(i ? TONES.violet : TONES.cyan, 1.8))
    tail.position.y = -1.9
    ally.group.add(tail)
    scene.add(ally.group)
    return ally
  })
  const shell = orbMesh('#1c6f80', 1.9)
  shell.material.transparent = true
  shell.material.wireframe = true
  scene.add(shell)
  const trails = [-1, 1].map((side) => {
    const mesh = new Mesh(new CylinderGeometry(0.07, 0.01, 1, 8), neon(TONES.mint, 2))
    mesh.geometry.rotateX(Math.PI / 2)
    mesh.geometry.translate(0, 0, 0.5)
    mesh.position.set(side * 0.16, 0, 1.7)
    flyer.add(mesh)
    return mesh
  })

  const effects = createEffects(scene, calm)
  const ringGeometry = new TorusGeometry(RING, 0.17, 10, 44)
  const ringTones = { near: neon(TONES.mint, 2), far: neon(TONES.green, 1.3) }
  const wallGeometry = new BoxGeometry(1, 1, 1)
  const wallMaterial = new MeshStandardMaterial({ color: '#33443a', roughness: 0.55, metalness: 0.35, emissive: '#1c0a06' })
  const edge = neon(TONES.danger, 1.5)
  const rings = createPool(scene, () => new Mesh(ringGeometry, ringTones.far))
  const walls = createPool(scene, () => {
    const group = new Group()
    group.add(new Mesh(wallGeometry, wallMaterial))
    for (let i = 0; i < 4; i += 1) group.add(new Mesh(wallGeometry, edge))
    return group
  })
  const drones = createPool(scene, () => {
    const { group, parts } = createRobotModel('dron')
    group.userData.parts = parts
    return group
  })
  const shots = createPool(scene, () => boltMesh(TONES.mint, 2.2, 0.1))
  const bolts = createPool(scene, () => orbMesh(TONES.danger, 0.42))
  const streaks = createPool(scene, () => new Mesh(new BoxGeometry(0.03, 0.03, 7), neon(TONES.mint, 0.8)))
  const wind = Array.from({ length: calm ? 0 : 34 }, (_, i) => ({ x: Math.sin(i * 7.3) * 13, y: ((i * 3.7) % 15) - 1, z: (i * 11.3) % 130 }))
  const ship = createRobotModel('nodriza')
  ship.group.visible = false
  const cores = Array.from({ length: CORES }, () => orbMesh(TONES.danger, 1.15))
  for (const core of cores) ship.group.add(core)
  scene.add(ship.group)
  const reticle = new Mesh(new TorusGeometry(0.7, 0.045, 6, 4), neon(TONES.mint, 1.6))
  reticle.material.side = DoubleSide
  scene.add(reticle)

  let banner = { text: 'Cruza los aros y dispara a los drones', life: 4 }
  let shake = 0
  let time = 0
  const say = (text, life = 2) => {
    banner = { text, life }
  }
  const depth = (z) => -(z - world.distance)

  const react = {
    shot: () => sound.play('shot'),
    bolt: () => sound.play('bolt'),
    deny: () => {
      sound.play('deny')
      say('Turbo sin carga', 0.9)
    },
    ring: ({ x, y, z, streak }) => {
      sound.play('ring')
      effects.ring(x, y, depth(z), 4.4, TONES.mint, { flat: false })
      effects.burst(x, y, depth(z), { count: 18, speed: 11, size: 0.45 })
      if (streak > 2) say(`${streak} aros seguidos`, 1)
    },
    kill: ({ x, y, z }) => {
      sound.play('boom')
      shake = Math.max(shake, 0.25)
      effects.burst(x, y, depth(z), { count: 34, color: TONES.amber, speed: 14, size: 1.5 })
      effects.ring(x, y, depth(z), 5, TONES.amber, { flat: false })
      effects.light(x, y, depth(z), TONES.amber, 260)
    },
    hurt: ({ x, y }) => {
      sound.play('hurt')
      shake = 0.8
      effects.burst(x, y, 0, { count: 30, color: TONES.danger, speed: 9 })
      effects.light(x, y, 2, TONES.danger, 200)
    },
    crash: ({ x, y }) => {
      sound.play('lose')
      effects.burst(x, y, 0, { count: 90, color: TONES.danger, speed: 15, size: 1.8, life: 1.2 })
      say('Te han derribado', 3)
    },
    turbo: ({ x, y }) => {
      sound.play('dash')
      effects.ring(x, y, 0, 5, TONES.cyan, { flat: false })
      say('Turbo', 0.9)
    },
    smash: ({ x, y, z }) => {
      sound.play('boom')
      shake = 0.6
      effects.burst(x, y, depth(z), { count: 50, color: TONES.cyan, speed: 16, size: 1.5 })
    },
    boss: () => {
      sound.play('warn')
      say('Nave nodriza: destruye sus tres núcleos', 3.5)
    },
    coreHit: ({ x, y, z }) => {
      sound.play('bump')
      effects.burst(x, y, depth(z) + 1, { count: 5, color: TONES.amber, speed: 8 })
    },
    coreDown: ({ x, y, z }) => {
      sound.play('boom')
      shake = 0.5
      effects.burst(x, y, depth(z), { count: 60, color: TONES.danger, speed: 18, size: 2, life: 1 })
      effects.ring(x, y, depth(z), 8, TONES.danger, { flat: false })
      effects.light(x, y, depth(z) + 3, TONES.danger, 500)
    },
    bossDown: ({ x, y, z }) => {
      sound.play('win')
      shake = 1
      for (const radius of [10, 18, 28]) effects.ring(x, y, depth(z), radius, TONES.amber, { flat: false, life: 0.5 + radius / 25 })
      effects.burst(x, y, depth(z), { count: 200, color: TONES.amber, speed: 30, size: 3, life: 1.8 })
      effects.light(x, y, depth(z) + 8, TONES.amber, 1500)
      say('Nave nodriza destruida', 3)
    },
    escape: () => {
      sound.play('win')
      say('La nave se retira. La ciudad está a salvo', 3)
    },
  }

  const inView = ({ z }) => z > world.distance - 8 && z < world.distance + 230

  function placeWall(group, wall) {
    const [w, h] = [wall.x1 - wall.x0, wall.y1 - wall.y0]
    group.position.set((wall.x0 + wall.x1) / 2, (wall.y0 + wall.y1) / 2, depth(wall.z))
    const [body, ...edges] = group.children
    body.scale.set(w, h, 1.6)
    edges.forEach((item, i) => {
      const side = i < 2 ? -1 : 1
      if (i % 2) item.scale.set(0.1, h, 0.1)
      else item.scale.set(w, 0.1, 0.1)
      item.position.set(i % 2 ? (side * w) / 2 : 0, i % 2 ? 0 : (side * h) / 2, 0.84)
    })
  }

  return {
    adaptive: true,
    resize: stage.resize,
    step(dt) {
      time += dt
      const { x, y } = input.axis()
      const before = world.distance
      stepFlight(world, { x, y, fire: input.down('fuego'), turbo: input.take('turbo'), auto }, dt)
      for (const event of world.events) react[event.type](event)
      world.events.length = 0
      banner.life -= dt
      shake = Math.max(0, shake - dt * 1.8)
      effects.step(dt, (world.distance - before) / dt)
    },
    draw(elapsed) {
      const { distance, speed, boss } = world
      const alive = world.phase !== 'lost'
      sky.material.uniforms.time.value = time
      city.material.uniforms.scroll.value = distance % LOOP
      avenue.material.uniforms.scroll.value = distance % 5544 // Múltiplo de todas las repeticiones del suelo.

      flyer.visible = alive && !(world.safe > 0 && !world.boosting && Math.floor(time * 10) % 2 === 0)
      flyer.position.set(world.x, world.y + Math.sin(time * 2.6) * 0.08, 0)
      flyer.rotation.set(world.vy * 0.028, -world.vx * 0.014, -world.vx * 0.045)
      hero.flap(time, 0.04 + speed / 420)
      wing.forEach((ally, i) => {
        const side = i ? 1 : -1
        ally.group.visible = alive
        ally.group.position.set(side * (10.5 + Math.sin(time * 0.7 + i) * 0.8), 7.5 + Math.sin(time * 1.1 + i * 2) * 1.2, -11 + Math.sin(time * 0.5 + i) * 2)
        ally.group.rotation.z = Math.sin(time * 0.7 + i) * 0.25
        ally.flap(time + i, 0.2)
      })
      for (const trail of trails) trail.scale.set(1, 1, (world.boosting ? 5 : 1.7) + Math.sin(time * 40) * 0.3)
      shell.visible = alive && world.boosting
      shell.position.copy(flyer.position)
      shell.rotation.set(time * 2, time * 3, 0)

      rings(world.rings.filter((ring) => inView(ring) && !ring.done), (mesh, ring) => {
        mesh.position.set(ring.x, ring.y, depth(ring.z))
        mesh.rotation.z = time
        mesh.material = ring.z - distance < 60 ? ringTones.near : ringTones.far
      })
      walls(world.walls.filter((wall) => inView(wall) && !wall.broken), placeWall)
      drones(world.drones.filter((drone) => drone.alive && inView(drone)), (group, drone) => {
        group.position.set(drone.x, drone.y, depth(drone.z))
        group.rotation.set(0, (world.x - drone.x) * 0.04, Math.sin(time * 1.3 + drone.phase) * 0.3)
        for (const part of group.userData.parts) part.rotation.z = time * 6
      })
      shots(world.shots, (mesh, shot) => mesh.position.set(shot.x, shot.y, depth(shot.z)))
      bolts(world.bolts, (mesh, bolt) => {
        mesh.position.set(bolt.x, bolt.y, depth(bolt.z))
        mesh.scale.setScalar(1 + Math.sin(time * 25) * 0.15)
      })
      streaks(wind, (mesh, { x, y, z }) => {
        mesh.position.set(x, y, ((z + distance * 1.3) % 130) - 118)
        mesh.scale.z = speed / 45
      })

      ship.group.visible = Boolean(boss) && !boss.down
      if (boss) {
        ship.group.position.set(boss.x, boss.y, depth(boss.z))
        ship.parts[0].rotation.z = time
        boss.cores.forEach((core, i) => {
          cores[i].visible = core.health > 0
          cores[i].position.set(core.offset, -0.6, 5.5)
          cores[i].scale.setScalar(core.hurt > 0 ? 1.35 : 1 + Math.sin(time * 5 + i) * 0.08)
        })
      }
      reticle.visible = alive
      reticle.position.set(world.x + world.vx * 0.12, world.y + world.vy * 0.12, -22)
      reticle.rotation.z = time

      const jolt = calm ? 0 : shake
      camera.position.set(
        world.x * 0.8 + (Math.random() - 0.5) * jolt,
        world.y * 0.82 + 3.5 + (Math.random() - 0.5) * jolt,
        world.boosting ? 9 : 7.4,
      )
      camera.lookAt(world.x * 0.82, world.y * 0.86 + 0.1, -26)
      if (!calm) camera.rotation.z -= world.vx * 0.0035
      effects.draw()
      stage.render(elapsed)
    },
    hud() {
      const { health, passed, kills, turbo, boss, distance, boosting } = world
      return {
        hearts: { value: health, max: world.maxHealth, label: 'Resistencia' },
        stats: [
          { label: 'Aros', value: passed },
          { label: 'Drones', value: kills },
        ],
        meter: { label: 'Turbo', value: Math.round(turbo * 50) / 50 },
        progress: boss ? null : Math.round(Math.min(1, distance / TRACK) * 200) / 200,
        boss: boss && !boss.down ? { name: 'Nave nodriza', value: boss.cores.reduce((sum, core) => sum + core.health, 0) / (CORES * world.coreHealth) } : null,
        banner: banner.life > 0 ? banner.text : null,
        actions: { turbo: { active: boosting, disabled: !boosting && turbo < 0.3 }, fuego: { active: auto } },
      }
    },
    outcome: () => (world.phase !== 'playing' && world.ending === 0 ? scoreFlight(world) : null),
    dispose: stage.dispose,
  }
}
