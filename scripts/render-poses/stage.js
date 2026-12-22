// The MeloWorld set: renderer, dusk sky, terrain, trees, rocks, light.
// Shared by world.js (scenes) and people.js (cutouts, step illustrations).
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// ── palette ────────────────────────────────────────────────────────────────
export const C = {
  cream: '#F4EBDD',
  sand: '#D8B993',
  apricot: '#FFC08A',
  orange: '#FF7901',
  espresso: '#24150C',
  rock: '#8A5233',
  rockDark: '#5E3520',
  rockLight: '#B07446',
  green: '#7E8A58',
  greenDark: '#5F6B43',
  teal: '#2F5D57',
  wood: '#7A4A2A',
}

// Dusk ground: deep warm browns in the foreground, as on the home page.
export const DUSK_GROUND = ['#7A4A2E', '#6E4128', '#86553A', '#704630']
export const DUSK_GRASS = ['#6E6A3C', '#787243', '#65623A']


export const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: true, premultipliedAlpha: false })
renderer.setPixelRatio(1)
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.9
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)
window.__renderer = renderer // for debugging from the console

// ── seeded randomness so every run produces the same images ────────────────
let seed = 1
export const setSeed = (n) => (seed = n)
export const rand = () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const rr = (a, b) => a + (b - a) * rand()

// ── helpers ────────────────────────────────────────────────────────────────
export const std = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, flatShading: true, ...extra })

export function facet(geo, amount) {
  // Jitter the vertices of a closed geometry without tearing it, then split
  // it back into flat-shaded faces.
  geo.deleteAttribute('normal')
  geo.deleteAttribute('uv')
  const g = mergeVertices(geo)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(i, p.getX(i) + rr(-amount, amount), p.getY(i) + rr(-amount, amount), p.getZ(i) + rr(-amount, amount))
  }
  const out = g.toNonIndexed()
  out.computeVertexNormals()
  return out
}

export function shadowed(obj, cast = true, receive = true) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast
      o.receiveShadow = receive
    }
  })
  return obj
}

export function radialTexture(stops) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (const [o, col] of stops) grad.addColorStop(o, col)
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export const blobTex = radialTexture([
  [0, 'rgba(36,21,12,0.62)'],
  [0.45, 'rgba(36,21,12,0.34)'],
  [1, 'rgba(36,21,12,0)'],
])
export function contactShadow(x, z, r = 0.55, y = 0.012) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 2, r * 2),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, toneMapped: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.set(x, y, z)
  m.renderOrder = 1
  return m
}

export function glowSprite(color, size, opacity = 1, depthTest = false) {
  // Small additive glow. Drawn colour-to-black on an opaque canvas with the
  // gradient ending well inside the quad: black adds nothing under additive
  // blending, so the sprite's edges can never show.
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, 256, 256)
  const solid = color.replace(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/, (_, r, gg, b, a) =>
    `rgb(${(r * a) | 0},${(gg * a) | 0},${(b * a) | 0})`)
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 120)
  grad.addColorStop(0, solid)
  grad.addColorStop(0.2, solid)
  grad.addColorStop(1, '#000')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: t,
      transparent: true,
      opacity,
      depthWrite: false,
      depthTest,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      fog: false,
    }),
  )
  s.scale.setScalar(size)
  return s
}

// ── sky with a big soft sun ───────────────────────────────────────────────
export function sky(scene, { sunDir, zenith = '#E0743A', horizon = '#FFC08A', ground = '#F0AE7A', sunSize = 0.035, glow = 0.55 }) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      zenith: { value: new THREE.Color(zenith) },
      horizon: { value: new THREE.Color(horizon) },
      ground: { value: new THREE.Color(ground) },
      sun: { value: new THREE.Color('#FFF4DF') },
      sunDir: { value: sunDir.clone().normalize() },
      sunSize: { value: sunSize },
      glow: { value: glow },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 zenith, horizon, ground, sun, sunDir;
      uniform float sunSize, glow;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = h > 0.0 ? mix(horizon, zenith, pow(h, 0.55)) : mix(horizon, ground, pow(-h, 0.4));
        float a = acos(clamp(dot(d, normalize(sunDir)), -1.0, 1.0));
        col += sun * glow * exp(-a * 3.2) * 0.55;
        col += sun * glow * exp(-a * 12.0) * 0.6;
        col = mix(col, sun, smoothstep(sunSize * 1.08, sunSize * 0.92, a));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const m = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), mat)
  m.frustumCulled = false
  m.renderOrder = -10
  scene.add(m)
}

// ── terrain ────────────────────────────────────────────────────────────────
export function terrain(scene, { flatRadius = 16, hill = 1, sand = DUSK_GROUND, grass = DUSK_GRASS } = {}) {
  // Wide, mostly flat ground that only starts to roll well behind the action,
  // so the horizon and sky stay in frame.
  const g = new THREE.PlaneGeometry(700, 700, 160, 160)
  g.rotateX(-Math.PI / 2)
  const p = g.attributes.position
  const ph = [rr(0, 6), rr(0, 6), rr(0, 6), rr(0, 6)]
  const noise = (x, z) =>
    Math.sin(x * 0.03 + ph[0]) * Math.cos(z * 0.035 + ph[1]) +
    0.5 * Math.sin(x * 0.08 + z * 0.05 + ph[2]) +
    0.3 * Math.cos(z * 0.11 - x * 0.04 + ph[3])
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)
    const r = Math.hypot(x, z)
    const k = THREE.MathUtils.smoothstep(r, flatRadius, flatRadius + 60)
    if (r > flatRadius) {
      p.setX(i, x + rr(-0.6, 0.6))
      p.setZ(i, z + rr(-0.6, 0.6))
    }
    p.setY(i, (noise(x, z) * 2.2 + 1.6) * k * hill + rr(-0.12, 0.12) * THREE.MathUtils.smoothstep(r, 8, 30) - 0.03)
  }
  const geo = g.toNonIndexed()
  geo.computeVertexNormals()
  const pos = geo.attributes.position
  const col = new Float32Array(pos.count * 3)
  const tmp = new THREE.Color()
  for (let f = 0; f < pos.count / 3; f++) {
    const x = pos.getX(f * 3), z = pos.getZ(f * 3)
    const r = Math.hypot(x, z)
    const gr = r > 14 && noise(x * 2.2 + 40, z * 2.2) > 0.55
    const set = gr ? grass : sand
    // Near the action the ground stays one calm tone; variety grows with distance.
    tmp.set(r < 12 ? sand[0] : set[Math.floor(rand() * set.length)])
    for (let v = 0; v < 3; v++) tmp.toArray(col, f * 9 + v * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }))
  m.receiveShadow = true
  scene.add(m)
  return m
}

export function tufts(scene, n, rmin, rmax, avoid = 3) {
  // Small low-poly bushes and pebbles to give the ground some life.
  for (let i = 0; i < n; i++) {
    const a = rr(0, Math.PI * 2), r = rr(rmin, rmax)
    const x = Math.cos(a) * r, z = Math.sin(a) * r
    if (Math.hypot(x, z) < avoid) continue
    if (rand() < 0.6) {
      const b = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(rr(0.18, 0.4), 0), 0.06), std(rand() < 0.5 ? C.green : '#97A066'))
      b.position.set(x, 0.08, z)
      b.scale.y = 0.7
      shadowed(b)
      scene.add(b)
    } else {
      rock(scene, x, z, rr(0.12, 0.25), rand() < 0.5 ? C.rock : C.rockLight, -0.05)
    }
  }
}

export function plateau(scene, { radius = 6.5, height = 0.7, x = 0, z = 0, top = '#8E5A38', side = C.rock } = {}) {
  // A faceted rock shelf the group stands on, echoing the home page's rock.
  const g = new THREE.CylinderGeometry(radius, radius * 1.12, height, 11, 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    if (y < height / 2 - 1e-4) {
      p.setX(i, p.getX(i) * rr(0.93, 1.07))
      p.setZ(i, p.getZ(i) * rr(0.93, 1.07))
      p.setY(i, y + rr(-0.08, 0.08))
    }
  }
  const geo = g.toNonIndexed()
  geo.computeVertexNormals()
  const col = new Float32Array(geo.attributes.position.count * 3)
  const a = new THREE.Color(top), b = new THREE.Color(side), bd = new THREE.Color(C.rockDark), t = new THREE.Color()
  const n = geo.attributes.normal
  for (let f = 0; f < col.length / 9; f++) {
    const up = n.getY(f * 3) > 0.9
    t.copy(up ? a : rand() < 0.5 ? b : bd)
    if (up) t.offsetHSL(0, 0, rr(-0.02, 0.02))
    for (let v = 0; v < 3; v++) t.toArray(col, f * 9 + v * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }))
  m.position.set(x, -height / 2, z)
  shadowed(m, false, true)
  scene.add(m)
  return m
}

export function rock(scene, x, z, s = 1, color = C.rock, y = 0) {
  const m = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(1, 1), 0.22), std(color))
  m.scale.set(s * rr(0.9, 1.4), s * rr(0.6, 1.0), s * rr(0.9, 1.3))
  m.rotation.y = rr(0, Math.PI)
  m.position.set(x, y + s * 0.25, z)
  shadowed(m)
  scene.add(m)
  return m
}

export function tree(scene, x, z, s = 1, kind = 'round', leaf = null) {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 1.8, 6), std(C.wood))
  trunk.position.y = 0.9
  g.add(trunk)
  if (kind === 'pine') {
    const col = leaf || (rand() < 0.5 ? C.green : C.greenDark)
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(facet(new THREE.ConeGeometry(1.15 - i * 0.28, 1.5, 7), 0.06), std(col))
      c.position.y = 1.7 + i * 0.75
      g.add(c)
    }
  } else {
    const cols = leaf ? [leaf] : [C.green, C.greenDark, '#93995F']
    for (let i = 0; i < 3; i++) {
      const r = rr(0.75, 1.05)
      const c = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(r, 0), 0.12), std(cols[i % cols.length]))
      c.position.set(rr(-0.45, 0.45), 2.2 + rr(0, 0.7), rr(-0.4, 0.4))
      g.add(c)
    }
  }
  g.scale.setScalar(s)
  g.position.set(x, 0, z)
  g.rotation.y = rr(0, Math.PI * 2)
  shadowed(g)
  scene.add(g)
  return g
}

export function floatingIsland(scene, x, y, z, s = 1) {
  const g = new THREE.Group()
  const base = new THREE.Mesh(facet(new THREE.ConeGeometry(1.6, 2.4, 8), 0.18), std(C.rock))
  base.rotation.x = Math.PI
  base.position.y = -1.2
  g.add(base)
  const top = new THREE.Mesh(facet(new THREE.CylinderGeometry(1.65, 1.6, 0.3, 8), 0.06), std('#C9925E'))
  g.add(top)
  for (let i = 0; i < 2; i++) {
    const t = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(0.5, 0), 0.08), std(i ? C.green : C.greenDark))
    t.position.set(rr(-0.8, 0.8), 0.46, rr(-0.6, 0.6))
    g.add(t)
  }
  g.scale.setScalar(s)
  g.position.set(x, y, z)
  g.rotation.y = rr(0, 6)
  scene.add(g)
}

export function mountains(scene, n = 14, dist = 150, spread = Math.PI * 1.3, center = Math.PI) {
  // Layered faceted ridges, soft and low, each layer further into the haze.
  const layers = [
    { d: dist * 0.45, h: [3, 6], cols: ['#6B3D24', '#5E3520'] },
    { d: dist * 0.8, h: [6, 11], cols: ['#8A5233', '#7E4A2E'] },
    { d: dist * 1.3, h: [10, 18], cols: ['#A8683F', '#9C603A'] },
  ]
  for (const L of layers) {
    for (let i = 0; i < n; i++) {
      const a = center - spread / 2 + (spread * (i + rr(-0.3, 0.3))) / (n - 1)
      const h = rr(...L.h)
      const m = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(1, 1), 0.12), std(L.cols[i % 2]))
      m.scale.set(h * rr(2.6, 4.2), h, h * rr(1.6, 2.4))
      const d = L.d + rr(-L.d * 0.1, L.d * 0.15)
      m.position.set(Math.sin(a) * d, -h * 0.3, Math.cos(a) * d)
      m.rotation.y = rr(0, 6)
      scene.add(m)
    }
  }
}

export function lights(scene, { sunDir, sunColor = '#FFC28A', sunIntensity = 2.6, shadowSize = 9, target = [0, 0, 0], fill = 0.7, hemi = 1.1, key = null, sunHeight = 0.5 }) {
  scene.add(new THREE.HemisphereLight('#FFD7B0', '#5A3320', hemi))
  scene.add(new THREE.AmbientLight('#FFE3C8', 0.25))
  const sun = new THREE.DirectionalLight(sunColor, sunIntensity)
  // The light comes from the sun's direction but higher than the painted
  // disc, so shadows stay a readable length.
  const ld = new THREE.Vector3(sunDir.x, Math.max(sunDir.y, sunHeight), sunDir.z).normalize()
  sun.position.copy(ld.multiplyScalar(40)).add(new THREE.Vector3(...target))
  sun.target.position.set(...target)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  const s = sun.shadow.camera
  s.left = s.bottom = -shadowSize
  s.right = s.top = shadowSize
  s.near = 1
  s.far = 90
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.02
  sun.shadow.radius = 4
  scene.add(sun, sun.target)
  // Soft warm fill from the camera side so faces are not lost in backlight.
  const f = new THREE.DirectionalLight('#FFE6CF', fill)
  f.position.set(target[0] - sunDir.x * 30, 18, target[2] - sunDir.z * 30 + 10)
  f.target.position.set(...target)
  scene.add(f, f.target)
  // An extra low, warm key for faces: [x, y, z, strength].
  if (key) {
    const k = new THREE.DirectionalLight('#FFDDB8', key[3])
    k.position.set(target[0] + key[0], key[1], target[2] + key[2])
    k.target.position.set(...target)
    scene.add(k, k.target)
  }
}

export function fireplace(x, z, s = 1) {
  const fire = new THREE.Group()
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2
    const st = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(0.11, 0), 0.025), std('#5A3826'))
    st.position.set(Math.cos(a) * 0.38, 0.06, Math.sin(a) * 0.38)
    fire.add(st)
  }
  for (let i = 0; i < 3; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.6, 6), std('#3E2414'))
    log.rotation.z = Math.PI / 2 - 0.25
    log.rotation.y = (i / 3) * Math.PI * 2
    log.position.y = 0.12
    fire.add(log)
  }
  const flameCols = ['#F26A0A', '#FF8A24', '#FFA646', '#FFC878']
  for (let i = 0; i < 7; i++) {
    const hgt = (i < 2 ? rr(0.5, 0.62) : rr(0.22, 0.4))
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(i < 2 ? 0.11 : rr(0.05, 0.09), hgt, 5),
      new THREE.MeshBasicMaterial({ color: flameCols[i % 4], toneMapped: false }),
    )
    const a = rr(0, 6.28), r = i < 2 ? 0.03 : rr(0.06, 0.13)
    f.position.set(Math.cos(a) * r, 0.12 + hgt / 2, Math.sin(a) * r)
    f.rotation.set(rr(-0.2, 0.2), rr(0, 3), rr(-0.2, 0.2))
    fire.add(f)
  }
  const glow = glowSprite('rgba(255,140,60,0.7)', 1.3, 0.38)
  glow.position.y = 0.35
  fire.add(glow)
  const pl = new THREE.PointLight('#FF9040', 6, 6, 2)
  pl.position.y = 0.6
  fire.add(pl)
  fire.add(contactShadow(0, 0, 0.6))
  fire.position.set(x, 0, z)
  fire.scale.setScalar(s)
  return fire
}

export function beyondTexture() {
  // A second, smaller world seen through the portal: cream-to-green sky,
  // green rolling hills and floating islands.
  const saved = seed
  seed = 99
  const sunDir = new THREE.Vector3(0.3, 0.25, -1)
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog('#E9E2C8', 20, 160)
  sky(scene, { sunDir, zenith: '#6E9A86', horizon: '#F4EBDD', ground: '#E9E2C8', sunSize: 0.05, glow: 0.7 })
  terrain(scene, { flatRadius: 6, hill: 1.6, sand: ['#8FA06A', '#9AAA72', '#86985F'], grass: ['#6F8A58', '#7C9662'] })
  scene.add(new THREE.HemisphereLight('#FFF1DC', '#4A5A3A', 1.2))
  const sun = new THREE.DirectionalLight('#FFE7C4', 2.2)
  sun.position.set(10, 20, -10)
  scene.add(sun)
  for (const [x, y, z, k] of [[-9, 9, -40, 2.4], [12, 13, -55, 3], [2, 6, -28, 1.4]]) floatingIsland(scene, x, y, z, k)
  for (const [x, z] of [[-4, -14], [5, -18], [-8, -24], [9, -30]]) tree(scene, x, z, 1.6, rand() < 0.5 ? 'pine' : 'round')
  const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 1500)
  cam.position.set(0, 3.2, 0)
  cam.lookAt(0, 5, -40)
  const rt = new THREE.WebGLRenderTarget(1024, 1024, { samples: 4 })
  renderer.setRenderTarget(rt)
  renderer.render(scene, cam)
  renderer.setRenderTarget(null)
  seed = saved
  return rt.texture
}

export function base({ sunDir, fogNear = 25, fogFar = 260, fogColor = '#F0AE7A', ...skyOpts }) {
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(fogColor, fogNear, fogFar)
  sky(scene, { sunDir, ...skyOpts })
  return scene
}

export function camera(pos, look, fov = 35, aspect = 1.6) {
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.1, 1500)
  cam.position.set(...pos)
  cam.lookAt(...look)
  return cam
}

