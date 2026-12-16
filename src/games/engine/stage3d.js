// Base común de los juegos en 3D: escena con resplandor, héroe, robots y efectos. Todos los
// modelos se construyen aquí con formas básicas: no hay archivos que descargar.
import {
  AdditiveBlending, BackSide, BoxGeometry, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide,
  FogExp2, Group, HalfFloatType, HemisphereLight, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, OctahedronGeometry, PerspectiveCamera, PlaneGeometry, PointLight, Scene, ShaderMaterial, SphereGeometry, TetrahedronGeometry,
  TorusGeometry, Vector2, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const TONES = { green: '#3ddc63', mint: '#8dffa8', danger: '#ff5a36', amber: '#ffb84d', cyan: '#5fe3ff', violet: '#a57bff', white: '#ffffff' }

// Junta en una sola malla las piezas fijas de un mismo grupo que comparten material: menos
// órdenes de dibujo. Las piezas de `keep` se mueven por su cuenta y se quedan como están.
export function compact(root, keep = []) {
  for (const group of [root, ...root.children.filter(({ isGroup }) => isGroup)]) {
    if (group !== root) compact(group, keep)
  }
  const shared = new Map()
  for (const item of root.children) {
    if (!item.isMesh || item.children.length > 0 || keep.includes(item)) continue
    shared.set(item.material, [...(shared.get(item.material) ?? []), item])
  }
  for (const [material, meshes] of shared) {
    if (meshes.length < 2) continue
    const parts = meshes.map((mesh) => {
      mesh.updateMatrix()
      const part = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
      mesh.geometry.dispose()
      return part.applyMatrix4(mesh.matrix)
    })
    root.remove(...meshes)
    root.add(new Mesh(mergeGeometries(parts), material))
    for (const part of parts) part.dispose()
  }
}

export function createStage(canvas, { fov = 62, fog = 0.012, background = '#04100a' } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  const scene = new Scene()
  scene.background = new Color(background)
  scene.fog = new FogExp2(background, fog)
  const camera = new PerspectiveCamera(fov, 1, 0.1, 700)
  scene.add(new HemisphereLight('#b9ffd0', '#0a1a10', 1.5))
  const key = new DirectionalLight('#e8fff0', 2.4)
  key.position.set(-6, 14, 8)
  scene.add(key)

  // En móviles se empieza con menos nitidez: la pantalla es pequeña y apenas se nota.
  const mobile = window.matchMedia('(pointer: coarse)').matches
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: mobile ? 2 : 4 })
  const composer = new EffectComposer(renderer, target)
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.42, 0.35, 0.8)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  let size = { width: 1, height: 1, ratio: 1 }
  let quality = mobile ? 0.85 : 1
  let slow = 0
  let measured = 0
  const apply = () => {
    const ratio = Math.max(0.6, Math.min(size.ratio, 1.75) * quality)
    renderer.setPixelRatio(ratio)
    renderer.setSize(size.width, size.height, false)
    composer.setPixelRatio(ratio)
    composer.setSize(size.width, size.height)
  }

  return {
    scene, camera,
    resize(width, height, ratio) {
      size = { width, height, ratio }
      camera.aspect = width / height
      // En vertical se abre el ángulo para no perder los lados.
      camera.fov = width < height ? Math.min(86, fov * 1.32) : fov
      camera.updateProjectionMatrix()
      apply()
    },
    // `elapsed` son los segundos desde el fotograma anterior: si el equipo va justo, baja la nitidez.
    render(elapsed) {
      if (elapsed > 0) {
        measured += 1
        if (elapsed > 0.021) slow += 1
        if (measured >= 60) {
          if (slow > 15 && quality > 0.5) {
            quality -= 0.15
            if (quality < 0.6) bloom.enabled = false
            apply()
          }
          measured = 0
          slow = 0
        }
      }
      composer.render()
    },
    // Prepara los materiales de lo que aún no ha salido, para que no haya tirones al aparecer.
    warm(groups) {
      scene.add(...groups)
      renderer.compile(scene, camera)
      scene.remove(...groups)
    },
    dispose() {
      scene.traverse((item) => {
        item.geometry?.dispose()
        for (const material of [item.material].flat()) material?.dispose()
      })
      bloom.dispose()
      composer.dispose()
      target.dispose()
      renderer.dispose()
    },
  }
}

// Cúpula de cielo con degradado, estrellas y luna.
export function createSky({ top = '#010503', middle = '#072613', horizon = '#237a43', moon = [0.28, 0.34, -1] } = {}) {
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new Color(top) }, middle: { value: new Color(middle) }, horizon: { value: new Color(horizon) },
      moon: { value: new Object3D().position.set(...moon).normalize() }, time: { value: 0 },
    },
    vertexShader: 'varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 top; uniform vec3 middle; uniform vec3 horizon; uniform vec3 moon; uniform float time; varying vec3 dir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec3 d = normalize(dir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 color = mix(horizon * 0.5, middle, smoothstep(0.0, 0.2, h));
        color = mix(color, top, smoothstep(0.15, 0.75, h));
        color = mix(color, vec3(0.001, 0.007, 0.004), smoothstep(0.0, 0.3, -d.y));
        vec2 grid = vec2(atan(d.x, d.z) * 60.0, d.y * 70.0);
        float star = step(0.985, hash(floor(grid))) * smoothstep(0.45, 0.0, length(fract(grid) - 0.5));
        color += star * smoothstep(0.1, 0.4, abs(d.y)) * smoothstep(-0.75, -0.45, d.y) * 0.9;
        float cloud = sin(d.x * 4.0 + time * 0.05) * sin(d.z * 5.0 - time * 0.04) * sin(d.y * 6.0 + d.x * 3.0);
        color += vec3(0.02, 0.16, 0.08) * max(0.0, cloud) * smoothstep(0.1, 0.5, -d.y);
        float band = sin(d.x * 5.0 + time * 0.12) * 0.07 + 0.36;
        color += vec3(0.1, 0.5, 0.22) * exp(-pow((d.y - band) * 11.0, 2.0)) * 0.22;
        // Grieta del cielo, que late despacio.
        float path = 0.3 + d.x * 0.16 + sin(d.x * 9.0) * 0.022 + sin(d.x * 23.0 + 1.0) * 0.014 + abs(fract(d.x * 6.0) - 0.5) * 0.03;
        float reach = smoothstep(0.95, 0.2, abs(d.x + 0.15)) * step(d.z, 0.0);
        float gap = abs(d.y - path);
        color += vec3(1.0, 0.42, 0.22) * (smoothstep(0.013 * reach, 0.0, gap) * 1.1 + exp(-gap * 26.0) * 0.28 * (0.85 + 0.15 * sin(time))) * reach;
        float m = distance(d, moon);
        // Otro mundo, partido en dos y con el núcleo encendido.
        float cut = d.x - moon.x - 0.02 + sin((d.y - moon.y) * 42.0) * 0.012 + sin((d.y - moon.y) * 95.0) * 0.005;
        float disc = smoothstep(0.142, 0.135, m);
        float core = exp(-abs(cut) * 85.0) * disc;
        float land = smoothstep(0.1, 0.5, sin(d.x * 31.0 + 1.0) * sin(d.y * 37.0) + 0.5 * sin(d.x * 70.0) * sin(d.y * 55.0));
        vec3 globe = mix(vec3(0.5, 0.82, 0.62), vec3(0.14, 0.4, 0.25), land) * (0.75 - (d.x - moon.x) * 3.2 + (d.y - moon.y) * 2.0);
        color = mix(color, globe * smoothstep(0.004, 0.016, abs(cut)), disc) + vec3(1.0, 0.5, 0.25) * core * 1.1 + vec3(1.0, 0.45, 0.25) * exp(-m * 11.0) * 0.2;
        gl_FragColor = vec4(color, 1.0);
      }`,
  })
  const mesh = new Mesh(new SphereGeometry(420, 32, 20), material)
  mesh.frustumCulled = false
  return { mesh, material }
}

const standard = (color, options) => new MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.45, ...options })
export const neon = (color, power = 2) => new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) })

const add = (parent, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) => {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(...position)
  mesh.rotation.set(...rotation)
  parent.add(mesh)
  return mesh
}

// Héroe articulado de unas dos unidades de alto, mirando hacia -z, con el origen en los pies.
const LOOKS = {
  faro: { suit: '#cfe3d6', dark: '#3f6b50', light: TONES.mint, cape: '#2fbf57' },
  brisa: { suit: '#3f8c9c', dark: '#1b4c58', light: TONES.cyan, cape: '#2b8fa3' },
  cantil: { suit: '#a9763a', dark: '#5a3a1a', light: TONES.amber, cape: '#8a5526' },
  urdimbre: { suit: '#7d52b0', dark: '#3d2560', light: TONES.violet, cape: '#6a3fa8' },
  savia: { suit: '#d5e2d8', dark: '#66796c', light: '#b8ffc8', cape: '#dfeae2' },
}

// Lo que distingue la silueta de cada héroe, igual que en los juegos en 2D.
const CRESTS = {
  faro: (head, suit, light) => add(head, new TorusGeometry(0.3, 0.025, 6, 24, Math.PI * 0.75), light, [0, 0.03, 0], [0, Math.PI / 2, 0.45]),
  brisa(head, suit) {
    for (let i = 0; i < 3; i += 1) add(head, new ConeGeometry(0.06, 0.7 - i * 0.1, 6), suit, [(i - 1) * 0.1, 0.14, 0.4], [1.9 + i * 0.12, 0, 0])
  },
  cantil(head, suit) {
    for (const [x, y, size] of [[-0.46, -0.32, 0.24], [0.46, -0.32, 0.24], [-0.08, 0.2, 0.13], [0.09, 0.19, 0.14]]) add(head, new IcosahedronGeometry(size, 0), suit, [x, y, 0])
  },
  urdimbre(head, suit, light) {
    for (let i = 0; i < 3; i += 1) add(head, new TorusGeometry(0.4, 0.016, 5, 30, 4.6), light, [0, 0, 0], [1.2 + i * 0.5, i * 1.1, i])
  },
  savia(head, suit, light) {
    for (const side of [-1, 1]) {
      add(head, new CylinderGeometry(0.02, 0.035, 0.4, 6), suit, [side * 0.16, 0.32, 0], [0, 0, side * -0.35])
      add(head, new CylinderGeometry(0.015, 0.025, 0.22, 6), suit, [side * 0.28, 0.34, 0], [0, 0, side * -1.1])
      for (const [x, y] of [[0.23, 0.53], [0.39, 0.4]]) add(head, new OctahedronGeometry(0.055), light, [side * x, y, 0])
    }
  },
}

export function createHeroModel(name = 'faro') {
  const look = LOOKS[name]
  const group = new Group()
  const body = new Group()
  body.position.y = 1
  group.add(body)
  const suit = standard(look.suit)
  const dark = standard(look.dark, { roughness: 0.6 })
  const light = neon(look.light, 1.9)

  const torso = add(body, new CapsuleGeometry(0.27, 0.38, 6, 14), suit, [0, 0.32, 0])
  torso.scale.set(1.15, 1, 0.78)
  add(body, new CylinderGeometry(0.27, 0.22, 0.2, 14), dark, [0, 0, 0])
  add(body, new OctahedronGeometry(0.12), light, [0, 0.42, -0.24])
  const head = new Group()
  head.position.y = 0.9
  body.add(head)
  add(head, new SphereGeometry(0.2, 18, 14), suit)
  add(head, new BoxGeometry(0.3, 0.07, 0.12), light, [0, 0.02, -0.13])
  CRESTS[name](head, suit, light)

  const limb = (x, y, length, radius, material, parent = body) => {
    const joint = new Group()
    joint.position.set(x, y, 0)
    parent.add(joint)
    add(joint, new CapsuleGeometry(radius, length, 4, 10), material, [0, -length / 2 - radius * 0.4, 0])
    return joint
  }
  const arms = [-1, 1].map((side) => limb(side * 0.4, 0.55, 0.46, 0.1, suit))
  for (const arm of arms) add(arm, new SphereGeometry(0.12, 10, 8), light, [0, -0.62, 0])
  const legs = [-1, 1].map((side) => limb(side * 0.15, -0.05, 0.66, 0.125, dark))
  for (const leg of legs) {
    add(leg, new CapsuleGeometry(0.135, 0.16, 4, 10), suit, [0, -0.72, 0])
    add(leg, new CapsuleGeometry(0.1, 0.14, 4, 8), suit, [0, -0.86, -0.08], [Math.PI / 2, 0, 0])
  }

  const cloth = new PlaneGeometry(0.8, 1.35, 5, 8)
  cloth.translate(0, -0.675, 0)
  const rest = cloth.attributes.position.array.slice()
  const cape = add(body, cloth, standard(look.cape, { side: DoubleSide, metalness: 0.1, roughness: 0.7, emissive: new Color(look.cape).multiplyScalar(0.22) }), [0, 0.62, 0.22], [0, Math.PI, 0])

  compact(group, [cape])
  let frame = 0
  return {
    group, body, head, arms, legs, cape,
    // `spread` abre la tela según lo deprisa que se mueva.
    flap(time, spread) {
      const { array } = cloth.attributes.position
      for (let i = 0; i < array.length; i += 3) {
        const depth = -rest[i + 1] / 1.35
        array[i] = rest[i] * (1 + depth * 0.5)
        array[i + 2] = -Math.sin(time * 9 - depth * 4.5 + rest[i] * 2) * depth * (0.07 + spread * 0.12) - depth * depth * spread * 0.9
      }
      cloth.attributes.position.needsUpdate = true
      if ((frame += 1) % 3 === 0) cloth.computeVertexNormals()
    },
  }
}

// Robots de la arena y drones del vuelo. Miran hacia +z.
export function createRobotModel(type) {
  const group = new Group()
  const metal = standard('#7d9186', { metalness: 0.75, roughness: 0.34 })
  const dark = standard('#26332c', { metalness: 0.6 })
  const danger = type === 'bruto' || type === 'jefe' || type === 'nodriza'
  const eye = neon(danger ? TONES.danger : TONES.amber, 2.2)
  const parts = []

  if (type === 'dron') {
    const core = add(group, new SphereGeometry(0.62, 18, 14), metal)
    core.scale.y = 0.72
    add(group, new SphereGeometry(0.3, 14, 10), eye, [0, 0, 0.42])
    parts.push(add(group, new TorusGeometry(1.05, 0.09, 8, 28), dark, [0, 0, 0], [Math.PI / 2, 0, 0]))
    parts.push(add(group, new TorusGeometry(1.05, 0.035, 6, 28), eye, [0, 0.1, 0], [Math.PI / 2, 0, 0]))
    for (const side of [-1, 1]) add(group, new BoxGeometry(0.5, 0.08, 0.26), metal, [side * 0.8, 0, 0])
  } else if (type === 'nodriza') {
    const hull = add(group, new SphereGeometry(7, 36, 18), metal)
    hull.scale.set(1.5, 0.34, 0.9)
    add(group, new SphereGeometry(3.2, 24, 14), dark, [0, 1.6, 0]).scale.y = 0.7
    parts.push(add(group, new TorusGeometry(9.2, 0.16, 8, 64), eye, [0, 0, 0], [Math.PI / 2, 0, 0]))
    for (const side of [-1, 1]) add(group, new ConeGeometry(1.1, 7, 4), dark, [side * 8.4, 0, 1.6], [Math.PI / 2, 0, 0])
  } else if (type === 'jefe') {
    // Nadir: un manto de esquirlas con un eclipse por rostro.
    group.scale.setScalar(1.7)
    const shard = standard('#4a2c3c', { metalness: 0.5, roughness: 0.4, flatShading: true })
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2
      add(group, new ConeGeometry(0.28, 2 + (i % 3) * 0.3, 4), i % 2 ? shard : dark, [Math.sin(angle) * 0.5, 1.15, Math.cos(angle) * 0.5], [Math.cos(angle) * 0.3 + Math.PI, 0, Math.sin(angle) * 0.3])
    }
    add(group, new SphereGeometry(0.5, 24, 18), new MeshBasicMaterial({ color: '#060305' }), [0, 2.65, 0])
    add(group, new TorusGeometry(0.56, 0.05, 8, 40), neon(TONES.amber, 2), [0, 2.65, 0])
    add(group, new BoxGeometry(0.06, 0.6, 0.05), neon('#ffe6c0', 2), [0, 2.65, 0.49], [0, 0, 0.12])
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2
      const reach = 0.78 + (i % 3) * 0.08
      add(group, new ConeGeometry(0.05, 0.25 + (i % 3) * 0.16, 5), eye, [Math.cos(angle) * reach, 2.65 + Math.sin(angle) * reach, 0], [0, 0, angle - Math.PI / 2])
    }
    for (const side of [-1, 1]) {
      for (let i = -1; i <= 1; i += 1) add(group, new ConeGeometry(0.08, 0.55, 4), shard, [side * 1.2 + i * 0.16, 1.5, 0.3], [0.3, 0, -i * 0.35])
      add(group, new OctahedronGeometry(0.12), eye, [side * 1.2, 1.25, 0.35])
    }
  } else {
    const size = { bot: 1, lanza: 1, bruto: 1.7 }[type]
    group.scale.setScalar(size)
    const body = add(group, new SphereGeometry(0.52, 18, 14), type === 'lanza' ? dark : metal, [0, 0.85, 0])
    body.scale.set(1, 0.92, 0.9)
    add(group, new BoxGeometry(0.62, 0.22, 0.3), dark, [0, 0.95, 0.32])
    for (const side of [-1, 1]) {
      add(group, new SphereGeometry(0.075, 10, 8), eye, [side * 0.14, 0.95, 0.48])
      const leg = new Group()
      leg.position.set(side * 0.26, 0.5, 0)
      group.add(leg)
      add(leg, new CapsuleGeometry(0.1, 0.26, 4, 8), dark, [0, -0.2, 0])
      add(leg, new BoxGeometry(0.24, 0.1, 0.34), metal, [0, -0.42, 0.06])
      parts.push(leg)
    }
    if (danger) {
      for (const [x, tilt] of [[-0.3, 0.5], [0, 0], [0.3, -0.5]]) add(group, new ConeGeometry(0.11, 0.46, 8), eye, [x, 1.45 - Math.abs(x) * 0.4, 0], [0, 0, tilt])
      for (const side of [-1, 1]) add(group, new CapsuleGeometry(0.15, 0.42, 4, 8), metal, [side * 0.68, 0.72, 0.1], [0.3, 0, side * 0.3])
    } else if (type === 'lanza') {
      add(group, new CylinderGeometry(0.09, 0.13, 0.7, 10), metal, [0.5, 0.85, 0.3], [Math.PI / 2, 0, 0])
      add(group, new SphereGeometry(0.11, 10, 8), eye, [0.5, 0.85, 0.68])
    } else {
      add(group, new CylinderGeometry(0.02, 0.02, 0.36, 6), metal, [-0.2, 1.46, 0], [0, 0, 0.2])
      add(group, new SphereGeometry(0.06, 8, 6), eye, [-0.24, 1.65, 0])
    }
  }
  compact(group, parts)
  return {
    group, parts,
    // Destello blanco al recibir un golpe.
    flash(on) {
      metal.emissive.set(on ? '#7a5a4a' : '#000000')
      dark.emissive.set(on ? '#7a5a4a' : '#000000')
    },
  }
}

// Chispas, ondas y destellos, con un número fijo de piezas que se reutilizan.
export function createEffects(scene, calm) {
  const MAX = 420
  const dummy = new Object3D()
  const tint = new Color()
  const sparks = new InstancedMesh(
    new TetrahedronGeometry(0.16),
    new MeshBasicMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false }),
    MAX,
  )
  sparks.frustumCulled = false
  const list = Array.from({ length: MAX }, () => ({ life: 0, max: 1 }))
  dummy.scale.setScalar(0)
  dummy.updateMatrix()
  for (let i = 0; i < MAX; i += 1) {
    sparks.setMatrixAt(i, dummy.matrix)
    sparks.setColorAt(i, tint)
  }
  scene.add(sparks)

  const rings = Array.from({ length: 12 }, () => {
    const mesh = new Mesh(
      new TorusGeometry(1, 0.045, 6, 48),
      new MeshBasicMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false }),
    )
    mesh.visible = false
    scene.add(mesh)
    return { mesh, life: 0, max: 1, radius: 1 }
  })
  const flash = new PointLight('#ffffff', 0, 40, 1.6)
  scene.add(flash)
  let cursor = 0
  let ringCursor = 0

  return {
    burst(x, y, z, { count = 16, color = TONES.mint, speed = 8, size = 1, life = 0.6, gravity = 0, drift = [0, 0, 0] } = {}) {
      const total = calm ? Math.ceil(count / 4) : count
      for (let i = 0; i < total; i += 1) {
        const angle = Math.random() * Math.PI * 2
        const up = Math.random() * 2 - 1
        const flat = Math.sqrt(1 - up * up)
        const force = speed * (0.3 + Math.random() * 0.7)
        const duration = life * (0.5 + Math.random() * 0.5)
        Object.assign(list[cursor], {
          x, y, z, color, size, gravity, life: duration, max: duration,
          vx: Math.cos(angle) * flat * force + drift[0], vy: up * force + drift[1], vz: Math.sin(angle) * flat * force + drift[2],
        })
        cursor = (cursor + 1) % MAX
      }
    },
    ring(x, y, z, radius, color, { flat = true, life = 0.5 } = {}) {
      const ring = rings[ringCursor]
      ringCursor = (ringCursor + 1) % rings.length
      Object.assign(ring, { life, max: life, radius })
      ring.mesh.position.set(x, y, z)
      ring.mesh.rotation.x = flat ? Math.PI / 2 : 0
      ring.mesh.material.color.set(color).multiplyScalar(1.8)
      ring.mesh.visible = true
    },
    light(x, y, z, color, power = 120) {
      flash.position.set(x, y, z)
      flash.color.set(color)
      flash.intensity = calm ? power / 4 : power
    },
    step(dt, flow = 0) {
      for (const p of list) {
        if (p.life <= 0) continue
        p.life -= dt
        p.vy -= p.gravity * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += (p.vz + flow) * dt
      }
      for (const ring of rings) {
        if (!ring.mesh.visible) continue
        ring.life -= dt
        const t = 1 - Math.max(0, ring.life / ring.max)
        ring.mesh.scale.setScalar(Math.max(0.01, ring.radius * (1 - (1 - t) ** 3)))
        ring.mesh.material.opacity = 1 - t
        ring.mesh.position.z += flow * dt
        ring.mesh.visible = ring.life > 0
      }
      flash.intensity *= Math.max(0, 1 - dt * 9)
    },
    // Una vez por fotograma: solo dibuja las chispas vivas.
    draw() {
      let count = 0
      for (const p of list) {
        if (p.life <= 0) continue
        dummy.position.set(p.x, p.y, p.z)
        dummy.rotation.set(p.x * 3, p.y * 3, p.life * 12)
        dummy.scale.setScalar((p.life / p.max) * p.size)
        dummy.updateMatrix()
        sparks.setMatrixAt(count, dummy.matrix)
        sparks.setColorAt(count, tint.set(p.color).multiplyScalar(1.8))
        count += 1
      }
      sparks.count = count
      if (count === 0) return
      sparks.instanceMatrix.needsUpdate = true
      sparks.instanceColor.needsUpdate = true
    },
  }
}

// Reserva de piezas iguales (disparos, aros, orbes): enseña tantas como elementos haya.
export function createPool(scene, build) {
  const items = []
  return (list, place) => {
    while (items.length < list.length) {
      const item = build()
      scene.add(item)
      items.push(item)
    }
    items.forEach((item, i) => {
      item.visible = i < list.length
      if (item.visible) place(item, list[i], i)
    })
  }
}

export const boltMesh = (color, length = 1.1, radius = 0.12) => {
  const mesh = new Mesh(new CapsuleGeometry(radius, length, 4, 8), neon(color, 2.4))
  mesh.geometry.rotateX(Math.PI / 2)
  return mesh
}

export const orbMesh = (color, radius = 0.35) => new Mesh(new IcosahedronGeometry(radius, 1), neon(color, 2.1))
