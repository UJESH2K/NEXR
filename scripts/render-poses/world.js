// The MeloWorld scenes. Driven by world.py through window.renderScene(name).
// People come from cast.js, the set from stage.js, furniture from props.js.
// The mascot (common.js) appears in 'one-on-one' only: she is the guide.
import * as THREE from 'three'
import { loadCharacter, makeAvatar, findBone } from './common.js'
import { loadPeople, makePerson, lookAt, CLOTH } from './cast.js'
import {
  C, renderer, setSeed, rr, std, facet, shadowed, contactShadow, glowSprite, terrain, tufts, rock, tree,
  floatingIsland, mountains, lights, fireplace, beyondTexture, base, camera, sky,
} from './stage.js'
import * as P from './props.js'

const V = (...a) => new THREE.Vector3(...a)
const mesh = (g, m) => new THREE.Mesh(g, m)

// ── placing people ─────────────────────────────────────────────────────────
/**
 * put(scene, 'meera', { x, z, y, face: [x, z] | yaw, seat, ...pose })
 * `seat` is the height of what they sit on; the person is raised to match.
 */
function put(scene, id, { x = 0, z = 0, y = 0, face = null, yaw = 0, seat = null, shadow = true, ...pose }) {
  const p = makePerson(id, pose)
  p.position.set(x, seat === null ? y : y + seat - p.userData.seat, z)
  p.rotation.y = face ? Math.atan2(face[0] - x, face[1] - z) + yaw : yaw
  p.updateMatrixWorld(true)
  scene.add(p)
  if (shadow) scene.add(contactShadow(x, z, seat === null ? 0.42 : 0.55, y + 0.012))
  return p
}
const eyes = (p) => p.userData.bone('Head').getWorldPosition(V()).add(V(0, 0.1, 0)).toArray()
/** Everyone listed looks at the target person or point. */
const watch = (target, people, o) => { const t = Array.isArray(target) ? target : eyes(target); people.forEach((p) => lookAt(p, t, o)) }

let mascotGltf = null
async function mascot(scene, { pose = 0, x = 0, z = 0, y = 0, face, yaw = 0, height = 1.7 }) {
  mascotGltf ??= await loadCharacter()
  const a = await makeAvatar(mascotGltf, { variant: 1, pose })
  const g = new THREE.Group()
  g.add(a)
  a.updateMatrixWorld(true)
  a.traverse((o) => o.isSkinnedMesh && o.skeleton.update())
  const box = new THREE.Box3().setFromObject(a, true)
  const top = findBone(a, 'mixamorig:HeadTop_End').getWorldPosition(V()).y
  const k = height / (top - box.min.y)
  a.scale.setScalar(k)
  a.position.y = -box.min.y * k
  g.position.set(x, y, z)
  g.rotation.y = face ? Math.atan2(face[0] - x, face[1] - z) + yaw : yaw
  shadowed(g)
  scene.add(g, contactShadow(x, z, 0.42, y + 0.012))
  return g
}

// ── recurring poses ────────────────────────────────────────────────────────
// Directions are in the person's own frame: x = their left, y = up, z = ahead.
const STAND = (t = 0.3) => ({ clip: 'IdleNeutral', t })
const SIT = (t = 0.3) => ({ clip: 'SitIdle', t })
/** Merge arm presets: { aim, palm, grip } each. */
const arms = (...a) => a.reduce((o, x) => ({ aim: { ...o.aim, ...x.aim }, palm: { ...o.palm, ...x.palm }, grip: { ...o.grip, ...x.grip } }), { aim: {}, palm: {}, grip: {} })
const both = (f) => arms(f('L', 1), f('R', -1))
const one = (side, k, up, low, palm, grip) => ({
  aim: { [`UpperArm${side}`]: [up[0] * k, up[1], up[2]], [`LowerArm${side}`]: [low[0] * k, low[1], low[2]] },
  palm: palm ? { [side]: [palm[0] * k, palm[1], palm[2]] } : {},
  grip: grip ? { [side]: grip } : {},
})
const S = { L: 1, R: -1 }
const down = (q) => one(q, S[q], [0.24, -0.97, 0.02], [0.1, -0.94, 0.3])
const open = (q) => one(q, S[q], [0.36, -0.88, 0.28], [0.4, 0.12, 0.9], [-0.2, 1, 0.15], 0.1)
const offer = (q) => one(q, S[q], [0.36, -0.8, 0.45], [0.18, 0.5, 0.85], [-0.4, 0.8, 0.3], 0.12)
const heart = (q) => one(q, S[q], [0.6, -0.77, 0.16], [-0.8, 0.44, 0.42], [0, 0, -1], 0.2)
const hip = (q) => one(q, S[q], [0.8, -0.58, -0.2], [-0.8, -0.58, 0.16], [-0.6, -0.3, -0.7], 0.5)
const cup = (q) => one(q, S[q], [0.36, -0.92, 0.15], [-0.08, 0.32, 0.94], [-1, 0.05, 0.1], 0.7)
const knee = (q) => one(q, S[q], [0.2, -0.9, 0.35], [0.0, -0.32, 0.95], [0, -1, 0], 0.25)
const chin = (q) => one(q, S[q], [0.22, -0.72, 0.62], [-0.3, 0.86, 0.38], [-0.3, 0.2, -0.9], 0.9)

function dusk(o = {}) {
  const sunDir = o.sunDir || V(0.02, 0.06, -1)
  const scene = base({ sunDir, sunSize: 0.07, glow: 0.95, ...o.sky })
  terrain(scene)
  mountains(scene, 16, 150)
  lights(scene, { sunDir, sunColor: '#FFB070', sunIntensity: 2.0, shadowSize: 6, fill: 1.0, hemi: 1.0, key: [-3, 3.2, 6, 1.0], ...o.lights })
  return scene
}

/** Put a thing in someone's hand; offset is in world units from the knuckles. */
function hold(scene, person, side, obj, off = [0, 0, 0], rot = [0, 0, 0]) {
  person.updateMatrixWorld(true)
  obj.position.copy(person.userData.bone(`Middle2${side}`).getWorldPosition(V())).add(V(...off))
  obj.rotation.set(...rot)
  scene.add(obj)
  return obj
}

function interior(scene, { x0 = -3, x1 = 3, z0 = -2.4, z1 = 4, h = 2.8, wall = '#C98F62', floor = '#8A5636', window: win = null, left = true, right = false } = {}) {
  // Plank floor, back wall with one wide opening, optional side walls.
  const n = Math.round((z1 - z0) / 0.24)
  const tone = [floor, new THREE.Color(floor).multiplyScalar(0.92), new THREE.Color(floor).multiplyScalar(1.07)]
  for (let i = 0; i < n; i++) {
    const p = mesh(new THREE.BoxGeometry(x1 - x0, 0.06, 0.232), P.soft(tone[i % 3]))
    p.position.set((x0 + x1) / 2, -0.028, z0 + 0.12 + i * 0.24)
    p.receiveShadow = true
    scene.add(p)
  }
  const m = P.soft(wall, { roughness: 0.95 })
  const slab = (w, hh, d, x, y, z) => { const b = mesh(new THREE.BoxGeometry(w, hh, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b }
  const T = 0.16
  if (win) {
    const [a, b, lo, hi] = win
    slab(a - x0, h, T, (x0 + a) / 2, h / 2, z0)
    slab(x1 - b, h, T, (x1 + b) / 2, h / 2, z0)
    if (lo > 0) slab(b - a, lo, T, (a + b) / 2, lo / 2, z0)
    if (hi < h) slab(b - a, h - hi, T, (a + b) / 2, (h + hi) / 2, z0)
    const fr = P.soft('#4A2E1C')
    const bar = (w, hh, x, y) => { const o = mesh(P.roundBox(w, hh, 0.2, 0.015), fr); o.position.set(x, y, z0); scene.add(shadowed(o)) }
    bar(b - a + 0.1, 0.07, (a + b) / 2, lo); bar(b - a + 0.1, 0.07, (a + b) / 2, hi)
    bar(0.07, hi - lo, a, (lo + hi) / 2); bar(0.07, hi - lo, b, (lo + hi) / 2)
    const k = Math.max(1, Math.round((b - a) / 1.3))
    for (let i = 1; i < k; i++) bar(0.045, hi - lo, a + ((b - a) * i) / k, (lo + hi) / 2)
  } else slab(x1 - x0, h, T, (x0 + x1) / 2, h / 2, z0)
  if (left) slab(T, h, z1 - z0, x0, h / 2, (z0 + z1) / 2)
  if (right) slab(T, h, z1 - z0, x1, h / 2, (z0 + z1) / 2)
}
function rug(scene, x, z, r, colors = ['#B5583A', '#E8CFA6', '#2F5D57'], sx = 1) {
  colors.forEach((c, i) => {
    const m = mesh(new THREE.CylinderGeometry(r * (1 - i * 0.13), r * (1 - i * 0.13), 0.012, 56), P.soft(c, { roughness: 1 }))
    m.position.set(x, 0.006 + i * 0.003, z)
    m.scale.x = sx
    m.receiveShadow = true
    scene.add(m)
  })
}
function shelf(scene, x, y, z, w = 1.1) {
  scene.add(shadowed(P.at(mesh(P.roundBox(w, 0.04, 0.22, 0.01), P.soft('#6B4228')), x, y, z)))
  const cols = [CLOTH.terracotta, CLOTH.cream, CLOTH.teal, CLOTH.mustard, CLOTH.maroon, CLOTH.sage]
  let cx = x - w / 2 + 0.1
  while (cx < x + w / 2 - 0.3) {
    const hh = rr(0.17, 0.26), t = rr(0.03, 0.05)
    scene.add(shadowed(P.at(mesh(P.roundBox(t, hh, 0.16, 0.005), P.soft(cols[Math.floor(rr(0, 6))])), cx, y + 0.02 + hh / 2, z)))
    cx += t + 0.006
  }
  const pl = P.plant(0.42, '#E8CFA6')
  pl.position.set(x + w / 2 - 0.13, y + 0.02, z)
  scene.add(pl)
}

const SCENES = {
  // ── A. the world ─────────────────────────────────────────────────────────
  gathering() {
    setSeed(11)
    const scene = dusk({ lights: { key: [-2.5, 3, 6, 1.25] } })
    scene.add(fireplace(0, 0.05, 1.05))
    const seatLog = (x, z, len) => { const l = P.logSeat(len, 0.42); l.position.set(x, 0, z); l.rotation.y = Math.atan2(-x, -z); scene.add(l) }
    seatLog(-1.35, -0.98, 1.4)
    seatLog(1.6, -0.82, 0.95)
    seatLog(-2.0, 0.78, 0.85)
    // Bodies face the fire but are opened a little toward the camera.
    const F = [0, 0]
    const lakshmi = put(scene, 'lakshmi', { x: -1.72, z: -0.62, face: F, yaw: -0.42, seat: 0.42, ...SIT(), ...arms(knee('L'), cup('R')) })
    const george = put(scene, 'george', { x: -1.0, z: -1.36, face: F, yaw: -0.12, seat: 0.42, ...SIT(0.9), ...arms(knee('L'), open('R')) })
    const amara = put(scene, 'amara', { x: -0.22, z: -1.75, face: F, yaw: 0.05, ...STAND(), ...arms(offer('L'), open('R')) })
    const harpreet = put(scene, 'harpreet', { x: 0.72, z: -1.62, face: F, yaw: 0.2, ...STAND(0.8), ...arms(heart('R'), down('L')) })
    const fatima = put(scene, 'fatima', { x: 1.6, z: -0.82, face: F, yaw: 0.5, seat: 0.42, ...SIT(0.6), ...arms(cup('L'), knee('R')) })
    const chair = P.wheelchair()
    const dev = put(scene, 'dev', { x: 1.84, z: 0.55, face: F, yaw: 0.72, seat: 0.495, ...SIT(1.2), ...arms(open('L'), knee('R')) })
    chair.position.set(1.84, 0, 0.55)
    chair.rotation.y = dev.rotation.y
    scene.add(chair)
    const arjun = put(scene, 'arjun', { x: -2.0, z: 0.78, face: F, yaw: -0.68, seat: 0.42, ...SIT(0.9), ...both((q) => one(q, S[q], [0.22, -0.78, 0.58], [-0.3, -0.05, 0.95], [-0.6, 0.2, 0], 0.4)), bend: 0.1 })
    watch(amara, [george, harpreet, fatima], { amount: 0.85 })
    lookAt(lakshmi, eyes(dev), { amount: 0.7 }); lookAt(arjun, eyes(dev), { amount: 0.75 })
    lookAt(dev, eyes(arjun), { amount: 0.8 }); lookAt(amara, eyes(dev), { amount: 0.8 })
    hold(scene, fatima, 'L', P.mug(CLOTH.terracotta), [-0.03, -0.04, 0.02])
    hold(scene, lakshmi, 'R', P.mug(CLOTH.teal), [0.02, -0.04, 0.02])
    tufts(scene, 46, 4, 20, 3.4)
    rock(scene, -3.6, -2.7, 0.5, C.rockDark)
    rock(scene, 3.5, -2.9, 0.42, C.rock)
    tree(scene, -6, -9, 1.5, 'pine', C.greenDark)
    tree(scene, -9, -14, 1.4)
    tree(scene, 8, -14, 1.6)
    floatingIsland(scene, -17, 8.5, -70, 2.0)
    floatingIsland(scene, 25, 11, -85, 2.4)
    return { scene, cam: camera([0.0, 1.55, 6.5], [0, 0.92, -0.35], 27.5) }
  },

  async 'one-on-one'() {
    // The one scene with NEXR's guide: she leads, three people listen.
    setSeed(23)
    const scene = dusk({ sunDir: V(-0.55, 0.07, -1), lights: { key: [-2, 3, 6, 1.2] } })
    const t = new THREE.Group()
    t.add(P.at(mesh(facet(new THREE.CylinderGeometry(0.16, 0.27, 2.9, 7), 0.02), std(C.wood)), 0, 1.45, 0))
    for (const [x, y, z, r, col] of [[0, 3.3, 0, 1.2, C.green], [1.05, 3.0, 0.2, 0.9, C.greenDark], [-0.95, 3.1, -0.2, 0.95, '#93995F'], [0.3, 3.9, -0.3, 0.85, C.greenDark], [-1.6, 2.8, 0.4, 0.6, C.green]]) t.add(P.at(mesh(facet(new THREE.IcosahedronGeometry(r, 0), 0.1), std(col)), x, y, z))
    t.position.set(2.15, 0, -2.6)
    scene.add(shadowed(t))
    rug(scene, -0.15, -0.1, 1.75, ['#B5583A', '#E3C598', '#9C4B33'])
    const g = [0.98, -0.3]
    await mascot(scene, { pose: 0, x: g[0], z: g[1], face: [-1.2, 1.5], yaw: 0.05 })
    // Seated in an arc and opened toward the camera, so we see them listen.
    const cushion = (x, z, c) => scene.add(shadowed(P.at(mesh(P.roundBox(0.5, 0.42, 0.5, 0.12), P.soft(c)), x, 0.21, z, 0.4)))
    cushion(-0.3, -1.35, CLOTH.teal); cushion(-1.12, -0.8, CLOTH.mustard); cushion(-1.6, 0.15, CLOTH.cream)
    const people = [
      put(scene, 'elena', { x: -0.3, z: -1.35, face: g, yaw: -0.75, seat: 0.42, ...SIT(), ...both(knee) }),
      put(scene, 'ravi', { x: -1.12, z: -0.8, face: g, yaw: -0.6, seat: 0.42, ...SIT(0.9), ...arms(knee('L'), cup('R')) }),
      put(scene, 'kenji', { x: -1.6, z: 0.15, face: g, yaw: -0.75, seat: 0.42, ...SIT(1.4), ...arms(knee('L'), open('R')) }),
    ]
    hold(scene, people[1], 'R', P.mug(CLOTH.cream), [0.0, -0.04, 0.02])
    watch([g[0], 1.6, g[1]], people, { amount: 0.62 })
    tufts(scene, 40, 3.6, 18, 3.2)
    rock(scene, -3.4, -2.2, 0.45, C.rockDark)
    tree(scene, -6.5, -10, 1.5, 'pine', C.greenDark)
    floatingIsland(scene, -14, 11, -72, 1.8)
    return { scene, cam: camera([-0.15, 1.45, 5.3], [-0.2, 0.96, -0.4], 28) }
  },

  play() {
    setSeed(37)
    const scene = dusk({ sunDir: V(-0.45, 0.08, -1), lights: { key: [2, 3.4, 6, 1.2] } })
    const shiny = (color, k = 0.3) => P.soft(color, { emissive: color, emissiveIntensity: k, roughness: 0.5 })
    const stone = (x, y, z, r = 0.44) => scene.add(shadowed(P.at(mesh(facet(new THREE.CylinderGeometry(r, r * 0.82, 0.18, 7), 0.02), std('#A86A40')), x, y - 0.09, z, x * 3)))
    stone(1.05, 0.28, -0.35, 0.5); stone(1.75, 0.68, -0.95); stone(2.35, 1.12, -1.7); stone(2.75, 1.6, -2.6); stone(2.7, 2.1, -3.6)
    scene.add(contactShadow(1.05, -0.35, 0.6))
    const tara = put(scene, 'tara', { x: -1.0, z: -0.25, yaw: 0.35, ...STAND(), aim: { UpperArmL: [0.35, 0.95, 0.25], LowerArmL: [0.05, 1, 0.15], UpperArmR: [-0.75, 0.05, 0.35], LowerArmR: [-0.5, 0.55, 0.5], UpperLegR: [-0.18, -0.95, -0.3], LowerLegR: [-0.05, -0.6, -0.8] }, palm: { L: [0, 0.6, 0.8], R: [0, 0.4, 0.9] }, head: [-0.35, 0.1, 0], lean: 0.08 })
    const hand = tara.userData.bone('Middle1L').getWorldPosition(V())
    const kenji = put(scene, 'kenji', { x: 1.05, z: -0.35, y: 0.28, yaw: -0.5, clip: 'Walk', t: 0.35, shadow: false, aim: { UpperArmL: [0.85, -0.25, 0.2], LowerArmL: [0.8, 0.35, 0.3], UpperArmR: [-0.85, -0.3, 0.1], LowerArmR: [-0.8, 0.3, 0.35] }, palm: { L: [0, -1, 0.2], R: [0, -1, 0.2] } })
    const nisha = put(scene, 'nisha', { x: 0.0, z: -1.1, yaw: -0.15, ...STAND(0.6), ...both((q) => one(q, S[q], [0.5, -0.6, 0.55], [0.15, 0.85, 0.5], [-0.3, 0, 1], 0.1)) })
    const ball = mesh(new THREE.IcosahedronGeometry(0.19, 1), shiny(C.orange))
    ball.position.copy(hand).add(V(0.12, 0.36, 0.05))
    scene.add(shadowed(ball))
    watch(ball.position.toArray(), [nisha], { max: 0.9 })
    lookAt(kenji, eyes(tara), { amount: 0.45 })
    for (const [col, x, y, z, r, ry] of [[C.teal, 0.42, 2.55, -1.9, 0.36, 0.25], [C.apricot, 1.55, 2.3, -2.4, 0.3, -0.5], [C.orange, -2.15, 1.75, -1.6, 0.36, 0.6]]) {
      const ring = mesh(new THREE.TorusGeometry(r, 0.055, 12, 44), shiny(col, 0.4))
      ring.position.set(x, y, z)
      ring.rotation.set(0.25, ry, 0.1)
      scene.add(shadowed(ring))
    }
    for (const [col, x, y, z, r] of [[C.cream, -0.02, 2.02, -1.3, 0.09], [C.teal, -1.78, 0.78, 0.1, 0.14], [CLOTH.mustard, -0.55, 2.35, -1.6, 0.11]]) scene.add(shadowed(P.at(mesh(new THREE.IcosahedronGeometry(r, 1), shiny(col)), x, y, z)))
    tufts(scene, 40, 3.5, 20, 3)
    tree(scene, -5.5, -9, 1.5, 'pine', C.greenDark)
    tree(scene, 8, -15, 1.6)
    return { scene, cam: camera([0.1, 1.25, 5.5], [0.12, 1.2, -0.5], 29) }
  },

  bubble() {
    setSeed(41)
    const scene = dusk({ sunDir: V(0.45, 0.06, -1), lights: { shadowSize: 8, key: [-2, 3, 6, 1.2] } })
    const R = 2.0
    const domeMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { tint: { value: new THREE.Color('#FFE2BF') }, rim: { value: new THREE.Color('#FFB878') } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: `uniform vec3 tint, rim; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4); gl_FragColor = vec4(mix(tint,rim,f*.6), .035+f*.55);
        #include <colorspace_fragment>
        }`,
    })
    const dome = mesh(new THREE.SphereGeometry(R, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.56), domeMat)
    dome.position.y = 0.3
    dome.renderOrder = 5
    scene.add(dome)
    const ring = mesh(new THREE.TorusGeometry(R * 0.988, 0.035, 10, 110), P.lit('#FFD3A0'))
    ring.rotation.x = Math.PI / 2
    ring.position.y = 0.02
    scene.add(ring)
    rug(scene, 0, 0, 1.94, ['#9A6440', '#A66E47'])
    const inner = new THREE.PointLight('#FFC890', 5, 5, 2)
    inner.position.set(0, 1.95, 0.6)
    scene.add(inner)
    for (const [x, c] of [[-0.62, CLOTH.teal], [0.62, CLOTH.mustard]]) scene.add(shadowed(P.at(mesh(P.roundBox(0.52, 0.42, 0.52, 0.12), P.soft(c)), x, 0.21, 0.05)))
    const a = put(scene, 'imran', { x: -0.62, z: 0.05, face: [0.3, 1.0], seat: 0.42, ...SIT(0.5), ...arms(open('L'), knee('R')) })
    const b = put(scene, 'lakshmi', { x: 0.62, z: 0.05, face: [-0.3, 1.0], seat: 0.42, ...SIT(), ...arms(knee('L'), cup('R')) })
    hold(scene, b, 'R', P.mug(CLOTH.cream), [0.0, -0.04, 0.02])
    lookAt(a, eyes(b), { amount: 0.6 }); lookAt(b, eyes(a), { amount: 0.6 })
    // Other people in the world, outside and unhurried.
    const o1 = put(scene, 'arjun', { x: -3.0, z: -3.3, face: [-2.2, -2.2], ...STAND(1.1), ...arms(open('R'), down('L')), wear: { backpack: { color: CLOTH.terracotta } } })
    const o2 = put(scene, 'fatima', { x: -2.15, z: -3.5, face: [-2.8, -2.5], ...STAND(), ...arms(hip('L'), down('R')) })
    lookAt(o1, eyes(o2), { amount: 0.5 }); lookAt(o2, eyes(o1), { amount: 0.5 })
    put(scene, 'george', { x: 2.05, z: -3.5, yaw: -0.8, clip: 'Walk', t: 0.35 })
    put(scene, 'amara', { x: 2.75, z: -3.7, yaw: -0.75, clip: 'Walk', t: 1.0 })
    tufts(scene, 40, 3.2, 20, 2.8)
    tree(scene, -7, -10, 1.5, 'pine', C.greenDark)
    tree(scene, 7.5, -13, 1.6)
    floatingIsland(scene, -13, 9.5, -70, 2.0)
    return { scene, cam: camera([0.15, 1.3, 5.6], [0, 1.02, -0.5], 29) }
  },

  language() {
    setSeed(53)
    const scene = dusk({ sunDir: V(-0.42, 0.07, -1), lights: { key: [2, 3, 6, 1.2] } })
    const cam = camera([0, 1.4, 5.0], [0, 1.3, -0.4], 32.5)
    const a = put(scene, 'elena', { x: -0.95, z: -0.25, face: [-0.35, 0.9], ...STAND(0.4), ...arms(offer('L'), hip('R')) })
    const b = put(scene, 'harpreet', { x: 0.05, z: -0.95, yaw: -0.05, ...STAND(0.9), ...arms(open('L'), open('R')) })
    const c = put(scene, 'nisha', { x: 1.0, z: -0.2, face: [0.45, 0.95], ...STAND(0.6), ...arms(heart('L'), down('R')) })
    lookAt(a, eyes(b), { amount: 0.42 }); lookAt(b, eyes(c), { amount: 0.5 }); lookAt(c, eyes(b), { amount: 0.42 })
    for (const [p, col, dx, dy, tail] of [[a, C.apricot, -0.32, 0.36, 1], [b, C.cream, 0.02, 0.38, -1], [c, '#3C7A72', 0.36, 0.42, -1]]) {
      const e = eyes(p), s = P.speechBubble(col, 0.62, 0.4, tail)
      s.position.set(e[0] + dx, e[1] + dy + 0.12, e[2] + 0.05)
      s.lookAt(cam.position.x, s.position.y, cam.position.z)
      s.rotateY(dx > 0.1 ? -0.2 : dx < -0.1 ? 0.2 : 0)
      scene.add(shadowed(s, true, false))
    }
    tufts(scene, 40, 3.2, 20, 3)
    rock(scene, -3.0, -2.6, 0.45, C.rockDark)
    tree(scene, -5.8, -10, 1.5, 'pine', C.greenDark)
    tree(scene, 11, -18, 1.8, 'pine', C.greenDark)
    return { scene, cam }
  },

  arrive() {
    setSeed(67)
    const scene = dusk({ sunDir: V(-0.75, 0.07, -1), lights: { shadowSize: 7, key: [-2.5, 3, 6, 1.1], target: [0, 0, -0.5] } })
    const pt = P.portal(beyondTexture(), { r: 1.3 })
    pt.position.set(1.15, 0, -0.9)
    pt.rotation.y = -0.62
    scene.add(pt)
    const halo = glowSprite('rgba(255,180,110,0.8)', 1, 0.45, true)
    halo.scale.set(4.6, 3.2, 1)
    halo.position.set(1.9, 1.7, -2.6)
    scene.add(halo)
    const pl = new THREE.PointLight('#FFC58A', 7, 6, 2)
    pl.position.set(0.7, 1.6, 0.1)
    scene.add(pl)
    for (let i = 0; i < 6; i++) {
      const st = mesh(facet(new THREE.CylinderGeometry(0.3, 0.34, 0.1, 7), 0.02), std(i % 2 ? '#A86A40' : C.rockLight))
      st.position.set(-2.6 + i * 0.62, 0.02 + i * 0.012, 0.75 - i * 0.18)
      st.rotation.y = i * 1.3
      scene.add(shadowed(st, false, true))
    }
    const e = put(scene, 'tara', {
      x: -0.4, z: 0.2, y: 0.07, yaw: 0.85, clip: 'Walk', t: 0.42,
      aim: { UpperArmL: [0.2, -0.55, 0.8], LowerArmL: [0.05, 0.3, 0.95], UpperArmR: [-0.2, -0.95, -0.25], LowerArmR: [-0.05, -0.8, 0.45] },
      palm: { L: [-0.2, -0.2, 1] }, spec: { face: { smile: 1.4 } },
      wear: { backpack: { color: CLOTH.mustard } },
    })
    lookAt(e, [1.3, 1.7, 1.0], { amount: 0.8 })
    for (let i = 0; i < 16; i++) {
      const a = rr(0, Math.PI * 2), r = rr(1.5, 1.95)
      const m = mesh(new THREE.OctahedronGeometry(rr(0.015, 0.03), 0), P.lit('#FFE6C0'))
      m.position.set(1.15 + Math.cos(a) * r * 0.85, 1.6 + Math.sin(a) * r * 0.8, -0.7 + rr(-0.2, 0.7))
      if (m.position.y > 0.25) scene.add(m)
    }
    tufts(scene, 40, 3.0, 20, 2.8)
    rock(scene, -2.7, -1.8, 0.4, C.rockDark)
    tree(scene, -5.2, -8.5, 1.5, 'pine', C.greenDark)
    tree(scene, 6.6, -9, 1.5)
    floatingIsland(scene, -11, 11, -60, 1.7)
    return { scene, cam: camera([0.1, 1.35, 5.75], [0.26, 1.42, -0.4], 32) }
  },

  // ── B. one person's story ────────────────────────────────────────────────
  alone() {
    setSeed(71)
    // Cool, drained light: the only scene without the sun.
    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog('#98908C', 6, 30)
    sky(scene, { sunDir: V(0, 0.4, -1), zenith: '#737B87', horizon: '#A69C95', ground: '#98908C', sunSize: 0.0001, glow: 0 })
    for (let i = -9; i <= 9; i++) for (let j = -12; j < 6; j++) {
      const t = mesh(P.roundBox(1.16, 0.05, 1.16, 0.02, 2), P.soft(['#6E6560', '#675E5A', '#746A64'][Math.abs(i * 7 + j * 3) % 3], { roughness: 1 }))
      t.position.set(i * 1.2, -0.025, j * 1.2)
      t.receiveShadow = true
      scene.add(t)
    }
    const under = mesh(new THREE.PlaneGeometry(120, 120), P.soft('#5E5551', { roughness: 1 }))
    under.rotation.x = -Math.PI / 2
    under.position.y = -0.03
    scene.add(under)
    for (const [x, z, w, h] of [[-7.5, -13, 5, 7.5], [-2.2, -16, 4.4, 10], [3.2, -15, 4.8, 8], [8.4, -12.5, 5, 9.5]]) {
      const b = mesh(new THREE.BoxGeometry(w, h, 3), std('#6F6762'))
      b.position.set(x, h / 2, z)
      scene.add(b)
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) scene.add(P.at(mesh(new THREE.BoxGeometry(w * 0.13, 0.7, 0.05), std('#5A5552')), x + (c - 1.5) * w * 0.22, 1.6 + r * 1.5, z + 1.51))
    }
    scene.add(new THREE.HemisphereLight('#C3CCD8', '#5A4C45', 1.9))
    const key = new THREE.DirectionalLight('#D3DCE8', 1.5)
    key.position.set(-4, 8, 6)
    key.castShadow = true
    key.shadow.mapSize.set(4096, 4096)
    Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 })
    key.shadow.normalBias = 0.02
    key.shadow.radius = 6
    scene.add(key)
    // The crowd is desaturated; she keeps her colour.
    const muted = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide })
    muted.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float g_ = dot(diffuseColor.rgb, vec3(.3,.59,.11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(g_)*vec3(.98,1.,1.06), .62)*.85;') }
    const walk = (id, x, z, yaw, t, o = {}) => put(scene, id, { x, z, yaw, clip: 'Walk', t, material: muted, ...o })
    walk('harpreet', -1.28, 1.35, 1.75, 0.35)
    walk('kenji', 1.42, 1.25, -1.45, 1.0, { wear: { backpack: { color: '#5B4A40' } } })
    walk('amara', -2.0, -0.6, 2.7, 0.1)
    walk('george', 1.65, -0.75, 2.4, 0.7)
    walk('elena', -0.95, -1.7, -1.9, 0.5)
    walk('imran', 0.72, -2.1, 1.5, 1.1)
    walk('fatima', 2.7, -2.4, -2.2, 0.3)
    walk('ravi', -2.6, -2.9, 1.2, 0.8)
    walk('nisha', -0.2, -4.0, 2.8, 0.2)
    walk('tara', 1.9, -4.4, -0.9, 0.9)
    walk('arjun', -1.7, -5.2, -2.6, 0.6)
    put(scene, 'meera', { x: 0, z: 0.1, yaw: 0.08, ...STAND(0.4), spec: { face: { smile: -0.55, browLift: 0.001 } }, aim: { UpperArmL: [0.2, -0.97, 0.12], LowerArmL: [-0.08, -0.95, 0.3], UpperArmR: [-0.3, -0.93, 0.1], LowerArmR: [0.88, 0.12, 0.4] }, palm: { R: [0.1, 0, -1] }, grip: { R: 0.45, L: 0.3 }, head: [0.12, 0.12, 0.08], bend: 0.08 })
    const spot = new THREE.SpotLight('#FFE3C2', 34, 9, 0.2, 0.9, 2)
    spot.position.set(-0.7, 3.3, 4.6)
    spot.target.position.set(0, 0.95, 0)
    scene.add(spot, spot.target)
    return { scene, cam: camera([0, 1.75, 6.6], [0, 0.98, -0.4], 30, 1), size: [1200, 1200], exposure: 0.95 }
  },

  hesitate() {
    setSeed(83)
    const sunDir = V(-0.9, 0.02, -1)
    const scene = base({ sunDir, zenith: '#4A4550', horizon: '#A87B66', ground: '#6A5148', glow: 0.25, sunSize: 0.0001, fogColor: '#7A6058', fogNear: 14, fogFar: 90 })
    terrain(scene, { sand: ['#4A3B35', '#443630', '#50403A'], grass: ['#474637', '#4C4A3A'] })
    scene.add(new THREE.HemisphereLight('#A3ACC4', '#4A3A36', 1.7))
    const cool = new THREE.DirectionalLight('#AFC0DC', 2.0)
    cool.position.set(-3, 4, 7)
    scene.add(cool)
    // House front: wall in the z = 0 plane, one wide opening, room behind.
    const wall = P.soft('#7B5A48', { roughness: 0.95 }), trim = P.soft('#3E2819')
    const slab = (w, h, d, x, y, z, m = wall) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b) }
    const [a, b, top] = [0.02, 2.75, 2.3]
    slab(3.2, 4, 0.2, a - 1.6, 2, 0); slab(2, 4, 0.2, b + 1, 2, 0); slab(b - a, 1.7, 0.2, (a + b) / 2, top + 0.85, 0)
    for (const x of [a, b]) slab(0.09, top + 0.05, 0.3, x, top / 2, 0, trim)
    slab(b - a + 0.1, 0.09, 0.3, (a + b) / 2, top, 0, trim)
    slab(b - a + 0.5, 0.1, 0.8, (a + b) / 2, 0.02, 0.35, P.soft('#6A4A38'))
    const aw = mesh(P.roundBox(b - a + 0.5, 0.07, 0.75, 0.02), P.soft('#8E4A33'))
    aw.position.set((a + b) / 2, top + 0.2, 0.35)
    aw.rotation.x = 0.25
    scene.add(shadowed(aw))
    // Warm room
    const warm = P.soft('#E0A56C', { roughness: 1, emissive: '#C7763A', emissiveIntensity: 0.22 })
    slab(5, 3, 0.1, 1.4, 1.5, -3.2, warm); slab(0.1, 3, 3.2, -0.6, 1.5, -1.6, warm); slab(0.1, 3, 3.2, 3.6, 1.5, -1.6, warm)
    slab(4.4, 0.08, 3.2, 1.4, 0.0, -1.6, P.soft('#A9683E'))
    shelf(scene, 2.35, 1.55, -3.03, 1.0)
    const frame = (x, y, w, h, c) => { scene.add(P.at(mesh(P.roundBox(w, h, 0.04, 0.01), P.soft('#6B4228')), x, y, -3.12), P.at(mesh(new THREE.BoxGeometry(w - 0.08, h - 0.08, 0.02), P.soft(c)), x, y, -3.095)) }
    frame(0.42, 1.72, 0.34, 0.42, '#EBCB9C'); frame(0.86, 1.8, 0.26, 0.3, '#7E9A8A')
    const tz = -1.55, tx = 1.38
    scene.add(P.at(P.roundTable(0.55, 0.66, '#8A5636'), tx, 0.04, tz))
    scene.add(P.at(P.pendant(1.98, 9, 0.21), tx, 0, tz))
    const glow = new THREE.PointLight('#FFB46C', 12, 7, 2)
    glow.position.set(1.3, 1.9, -0.7)
    glow.castShadow = true
    glow.shadow.mapSize.set(2048, 2048)
    glow.shadow.normalBias = 0.03
    scene.add(glow)
    const sit = (id, x, z, o) => { const c = P.chair('#7A4A2C', 0.44); c.position.set(x, 0.04, z); c.rotation.y = Math.atan2(tx - x, tz - z); scene.add(c); return put(scene, id, { x, z, y: 0.04, face: [tx, tz], seat: 0.44, ...o }) }
    const mum = sit('nisha', 0.62, -1.95, { ...SIT(0.7), ...arms(offer('L'), knee('R')) })
    const dad = sit('ravi', 2.2, -1.85, { ...SIT(0.5), ...arms(offer('L'), offer('R')) })
    const gran = sit('lakshmi', 1.42, -2.42, { ...SIT(1.0), ...arms(heart('L'), knee('R')) })
    watch(dad, [mum, gran]); lookAt(dad, eyes(mum))
    for (const [x, z, c] of [[tx - 0.22, tz + 0.18, CLOTH.cream], [tx + 0.24, tz + 0.1, CLOTH.terracotta], [tx + 0.02, tz - 0.28, CLOTH.mustard]]) scene.add(P.at(P.mug(c), x, 0.7, z))
    const bowl = mesh(new THREE.SphereGeometry(0.12, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), P.soft(CLOTH.teal, { side: THREE.DoubleSide }))
    bowl.position.set(tx, 0.82, tz)
    scene.add(bowl)
    // Light spilling out over the step.
    const spill = new THREE.SpotLight('#FFAE66', 30, 9, 0.62, 0.8, 2)
    spill.position.set(1.4, 2.2, -1.2)
    spill.target.position.set(0.4, 0, 2.6)
    scene.add(spill, spill.target)
    const m = put(scene, 'meera', { x: -0.52, z: 1.05, yaw: 0.62, ...STAND(0.5), spec: { face: { smile: -0.35, browLift: 0.002 } }, aim: { UpperArmR: [-0.3, -0.94, 0.12], LowerArmR: [0.62, 0.36, 0.55], UpperArmL: [0.1, -0.98, 0.06], LowerArmL: [-0.15, -0.95, 0.28] }, palm: { R: [0.4, 0, -0.9] }, grip: { R: 0.55, L: 0.2 }, bend: 0.05 })
    lookAt(m, [1.4, 1.35, 2.6], { amount: 0.8 })
    const face = new THREE.SpotLight('#DCE4F4', 16, 8, 0.12, 1, 2)
    face.position.set(-0.4, 1.9, 5.4)
    face.target.position.set(-0.45, 1.45, 1.05)
    scene.add(face, face.target)
    const pl = P.plant(1.1, '#6E4433', 'tall')
    pl.position.set(3.0, 0, 0.55)
    scene.add(pl)
    return { scene, cam: camera([0.0, 1.42, 6.5], [0.52, 1.16, -0.4], 27.5, 1), size: [1200, 1200], exposure: 1.0 }
  },

  relief() {
    setSeed(97)
    const sunDir = V(-0.02, 0.115, -1)
    const scene = base({ sunDir, sunSize: 0.075, glow: 0.62, fogNear: 10, fogFar: 170, fogColor: '#F2AE7A', zenith: '#E8743A', horizon: '#FFC48E' })
    const valley = new THREE.Group()
    terrain(valley)
    mountains(valley, 16, 150)
    valley.position.y = -5.5
    scene.add(valley)
    lights(scene, { sunDir, sunColor: '#FFC080', sunIntensity: 2.4, shadowSize: 5, fill: 0.9, hemi: 1.25, key: [-4, 2.6, 4.5, 2.1], target: [0, 1.2, 0] })
    // The ledge: a faceted shelf high above the valley.
    const ledge = (x, y, z, w, h, d, c, j = 0.07) => { const m = mesh(facet(new THREE.BoxGeometry(w, h, d, 4, 3, 3), j), std(c)); m.position.set(x, y, z); scene.add(shadowed(m)); return m }
    ledge(0.12, -0.2, -0.62, 2.7, 0.36, 1.42, '#C98352', 0.025)
    ledge(0.1, -1.35, -0.85, 2.35, 2.0, 1.35, '#6B3D24', 0.09)
    ledge(-0.45, -3.4, -1.1, 2.7, 2.6, 1.7, '#5E3520', 0.12); ledge(1.0, -3.0, -1.3, 1.9, 2.4, 1.6, '#74442A', 0.12)
    const me = put(scene, 'meera', { x: -0.44, z: 0, yaw: 0.02, seat: 0, shadow: false, ...SIT(0.6), spec: { face: { smile: 1.5 } }, aim: { UpperLegL: [0.12, -0.12, 1], LowerLegL: [0.02, -1, 0.12], UpperLegR: [-0.14, -0.12, 1], LowerLegR: [-0.05, -1, -0.12], ...offer('L').aim, UpperArmR: [-0.38, -0.9, -0.3], LowerArmR: [-0.1, -0.98, -0.12] }, palm: offer('L').palm, bend: -0.1 })
    const fr = put(scene, 'arjun', { x: 0.52, z: 0.02, yaw: -0.42, seat: 0, shadow: false, ...SIT(0.3), aim: { UpperLegL: [0.1, -0.1, 1], LowerLegL: [0, -1, 0.25], UpperLegR: [-0.12, -0.12, 1], LowerLegR: [0.05, -1, -0.2], UpperArmL: [0.4, -0.88, -0.32], LowerArmL: [0.12, -0.98, -0.1], ...offer('R').aim }, palm: offer('R').palm, grip: { R: 0.15 } })
    lookAt(me, eyes(fr), { amount: 0.36 }); lookAt(fr, eyes(me), { amount: 0.72 })
    for (const [x, z, s] of [[-1.0, -0.95, 0.9], [1.12, -0.7, 0.75]]) { const b = mesh(facet(new THREE.IcosahedronGeometry(0.17 * s, 0), 0.03), std(C.green)); b.position.set(x, 0.03, z); b.scale.y = 0.75; scene.add(shadowed(b)) }
    tree(valley, -7.5, -14, 1.7, 'pine', C.greenDark).position.y = 0.4
    floatingIsland(scene, 12, 9, -60, 1.7)
    return { scene, cam: camera([-0.45, 0.95, 5.45], [0.04, 0.7, -0.4], 31, 1), size: [1200, 1200], exposure: 0.95 }
  },

  // ── C. pages ─────────────────────────────────────────────────────────────
  workplace() {
    setSeed(101)
    const scene = dusk({ sunDir: V(0.12, 0.07, -1), lights: { shadowSize: 5, sunIntensity: 1.6, key: [-1, 3, 6, 1.5], fill: 0.9, hemi: 1.15 } })
    interior(scene, { x0: -2.9, x1: 3.1, z0: -1.75, z1: 4, h: 2.75, wall: '#C68B5E', window: [-1.5, 2.2, 0.55, 2.35], right: true })
    rug(scene, 0.05, 0.15, 1.45, ['#E3C598', '#B5583A', '#E9D3AC'], 1.25)
    scene.add(P.at(P.sofa(CLOTH.teal, 1.75), -1.25, 0, -0.42, 0.62))
    scene.add(P.at(P.armchair('#C9713F'), 0.92, 0, -0.95, -0.42))
    scene.add(P.at(P.armchair('#D9A05F'), 1.72, 0, 0.62, -1.05))
    scene.add(P.at(P.roundTable(0.42, 0.4), 0.1, 0, 0.35))
    const nisha = put(scene, 'nisha', { x: -1.5, z: -0.06, yaw: 0.85, seat: 0.43, ...SIT(0.9), ...arms(offer('L'), knee('R')) })
    const kenji = put(scene, 'kenji', { x: -0.92, z: -0.58, yaw: 0.5, seat: 0.43, ...SIT(0.4), ...both(knee) })
    const george = put(scene, 'george', { x: 0.9, z: -0.9, yaw: -0.38, seat: 0.43, ...SIT(1.2), ...arms(knee('L'), cup('R')) })
    const tara = put(scene, 'tara', { x: 1.68, z: 0.64, yaw: -0.85, seat: 0.43, ...SIT(0.6), ...arms(open('L'), knee('R')) })
    watch(nisha, [kenji, george, tara], { amount: 0.6 }); lookAt(nisha, eyes(tara), { amount: 0.22 })
    hold(scene, george, 'R', P.mug(CLOTH.teal), [0.0, -0.04, 0.02])
    scene.add(P.at(P.mug(CLOTH.cream), -0.08, 0.4, 0.2), P.at(P.mug(CLOTH.terracotta), 0.3, 0.4, 0.5), P.at(P.book(CLOTH.mustard), 0.12, 0.416, 0.32, 0.4))
    scene.add(P.at(P.plant(1.05, '#E3C598', 'tall'), 2.5, 0, -1.15), P.at(P.floorLamp(1.62, 5), -2.4, 0, -1.2))
    shelf(scene, -2.2, 1.95, -1.55, 0.95)
    tree(scene, -4.5, -8, 1.3, 'pine', C.greenDark)
    tree(scene, 4.6, -12, 1.3)
    floatingIsland(scene, 6, 6.5, -70, 1.4)
    return { scene, cam: camera([-0.05, 1.45, 5.1], [0.05, 0.95, -0.3], 31) }
  },

  campus() {
    setSeed(113)
    const scene = dusk({ sunDir: V(-0.5, 0.09, -1), lights: { shadowSize: 6, key: [2.5, 3.4, 6, 1.35], hemi: 1.1 } })
    const N = 6, rise = 0.21, run = 0.38
    for (let i = 0; i < N; i++) {
      const d = run * (N - i) + 3
      const s = mesh(P.roundBox(9.5, rise, d, 0.018, 3), P.soft(['#D9B88C', '#D0AD80', '#DDBE95'][i % 3], { roughness: 0.95 }))
      s.position.set(0, rise * (i + 0.5), 0.6 - i * run - d / 2)
      scene.add(shadowed(s))
    }
    const top = N * rise
    // A low hall with arches at the top.
    const wall = P.soft('#C98F62')
    for (let i = -3; i <= 3; i++) {
      scene.add(shadowed(P.at(mesh(P.roundBox(0.34, 2.3, 0.34, 0.04), wall), i * 1.35, top + 1.15, -3.6)))
      if (i < 3) { const ar = mesh(new THREE.TorusGeometry(0.62, 0.12, 8, 24, Math.PI), wall); ar.position.set(i * 1.35 + 0.675, top + 1.62, -3.6); scene.add(shadowed(ar)) }
    }
    scene.add(shadowed(P.at(mesh(P.roundBox(9.4, 0.42, 0.7, 0.05), P.soft('#B5774C')), 0, top + 2.45, -3.6)))
    // Sitting on the third step, feet on the first.
    const sz = 0.6 - 2 * run - 0.03
    const LEGS = { UpperLegL: [0.14, -0.06, 1], LowerLegL: [0.02, -1, 0.3], UpperLegR: [-0.14, -0.06, 1], LowerLegR: [-0.02, -1, 0.22] }
    const seated = (o) => ({ ...o, aim: { ...o.aim, ...LEGS } })
    const a = put(scene, 'arjun', { x: -1.12, z: sz, yaw: 0.42, seat: rise * 3, ...SIT(1.2), shadow: false, ...seated(arms(offer('L'), knee('R'))) })
    const f = put(scene, 'fatima', { x: -0.28, z: sz, yaw: -0.1, seat: rise * 3, ...SIT(0.4), shadow: false, ...seated(both((q) => one(q, S[q], [0.24, -0.93, 0.25], [-0.25, -0.02, 0.96], [-0.5, 0.8, 0], 0.4))) })
    const k = put(scene, 'kenji', { x: 0.8, z: 1.0, yaw: -0.42, ...STAND(0.5), wear: { backpack: { color: CLOTH.terracotta } }, ...arms(open('R'), down('L')) })
    const t = put(scene, 'tara', { x: 1.55, z: 0.6 - run / 2, y: rise, yaw: -0.4, ...STAND(0.9), wear: { backpack: { color: CLOTH.mustard } }, ...arms(one('L', 1, [0.24, -0.96, 0.05], [-0.72, 0.1, 0.62], [-0.2, 0.5, -0.8], 0.5), down('R')) })
    watch(a, [f, k, t], { amount: 0.5 }); lookAt(a, eyes(k), { amount: 0.6 })
    const stack = P.group(P.book(CLOTH.maroon, 0.2, 0.035, 0.26), P.at(P.book(CLOTH.teal, 0.19, 0.03, 0.25), 0.005, 0.034, 0))
    stack.rotation.set(Math.PI / 2 - 0.1, 0, 0)
    const bh = P.group(stack)
    hold(scene, t, 'L', bh, [0.03, 0.06, -0.055], [0, -0.4, 0])
    const lap = P.book(CLOTH.mustard, 0.22, 0.03, 0.28)
    const lw = f.userData.bone('WristL').getWorldPosition(V()).add(f.userData.bone('WristR').getWorldPosition(V())).multiplyScalar(0.5)
    lap.position.set(lw.x, lw.y + 0.03, lw.z + 0.1)
    lap.rotation.set(0.45, -0.1, 0)
    scene.add(lap)
    const bag = P.group(mesh(P.roundBox(0.3, 0.38, 0.17, 0.07), P.soft(CLOTH.teal)), P.at(mesh(P.roundBox(0.22, 0.17, 0.08, 0.035), P.soft('#264B46')), 0, -0.07, 0.09), P.at(mesh(new THREE.TorusGeometry(0.045, 0.011, 8, 20), P.soft('#264B46')), 0, 0.2, 0))
    scene.add(shadowed(P.at(bag, -1.74, rise * 3 + 0.19, sz - 0.16, 0.35)))
    scene.add(P.at(P.book(CLOTH.terracotta), 0.2, rise * 3 + 0.016, sz - 0.16, 0.5), P.at(P.book(CLOTH.cream), 0.21, rise * 3 + 0.046, sz - 0.16, 0.2))
    for (const [x, z, s] of [[-3.7, -0.4, 1.25], [3.9, -0.9, 1.35]]) { tree(scene, x, z, s); scene.add(shadowed(P.at(mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.4, 9), std('#B5774C')), x, 0.2, z))) }
    tree(scene, -7, -8, 1.8, 'pine', C.greenDark)
    tufts(scene, 24, 4, 14, 4)
    return { scene, cam: camera([0.15, 1.4, 5.5], [0.1, 1.05, -0.3], 30) }
  },

  therapy() {
    setSeed(127)
    const scene = dusk({ sunDir: V(-0.18, 0.07, -1), lights: { shadowSize: 5, sunIntensity: 1.5, key: [1.5, 3, 6, 1.25], fill: 0.8, hemi: 1.05 } })
    interior(scene, { x0: -3.1, x1: 3.1, z0: -1.7, z1: 4, h: 2.75, wall: '#BE8258', window: [-1.05, 0.95, 0.85, 2.3], floor: '#7E4C30' })
    rug(scene, 0, 0.1, 1.4, ['#2F5D57', '#E3C598', '#35675F'], 1.25)
    const A = [-0.95, -0.1], B = [0.98, 0.0]
    scene.add(P.at(P.armchair('#D9A05F'), A[0], 0, A[1], 0.75), P.at(P.armchair('#B5583A'), B[0], 0, B[1], -0.72))
    // George is the therapist on the page's cutouts, so he is here too.
    const th = put(scene, 'george', { x: A[0] + 0.05, z: A[1] + 0.05, yaw: 0.6, seat: 0.43, ...SIT(0.8), ...arms(open('L'), knee('R')), bend: 0.1 })
    const cl = put(scene, 'dev', { x: B[0] - 0.04, z: B[1] + 0.05, yaw: -0.62, seat: 0.43, ...SIT(0.4), wear: { headset: true }, ...arms(knee('L'), one('R', -1, [0.3, -0.7, 0.62], [0.05, 0.35, 0.92], [0, -1, 0.3], 0.15)), head: [-0.12, 0.05, 0], bend: -0.06 })
    lookAt(th, eyes(cl), { amount: 0.55 })
    hold(scene, th, 'R', P.book(CLOTH.cream, 0.17, 0.02, 0.23), [0.03, -0.03, 0.0], [0.15, 0.8, 0])
    scene.add(P.at(P.stool('#8A5636', 0.46, 0.17), 0.02, 0, -0.75), P.at(P.mug(CLOTH.cream), -0.04, 0.46, -0.72), P.at(P.plant(0.4, '#E3C598'), 0.07, 0.46, -0.82))
    scene.add(P.at(P.floorLamp(1.62, 6), -1.95, 0, -0.85), P.at(P.plant(1.05, '#E3C598', 'tall'), 2.15, 0, -1.1), P.at(P.plant(0.85, '#8E4A33'), -2.6, 0, -0.3))
    shelf(scene, -1.95, 1.98, -1.5, 1.0)
    scene.add(P.at(mesh(P.roundBox(0.5, 0.62, 0.04, 0.012), P.soft('#5A3620')), 1.72, 1.92, -1.6), P.at(mesh(new THREE.BoxGeometry(0.42, 0.54, 0.02), P.soft('#E9C792')), 1.72, 1.92, -1.575))
    const sunP = mesh(new THREE.CircleGeometry(0.11, 32), P.soft('#D9723A'))
    sunP.position.set(1.72, 1.98, -1.56)
    scene.add(sunP)
    tree(scene, 1.2, -8, 1.25)
    return { scene, cam: camera([0.02, 1.35, 4.75], [0.02, 0.92, -0.3], 30) }
  },

  'vr-practice'() {
    setSeed(139)
    const scene = dusk({ sunDir: V(-0.3, 0.06, -1), lights: { shadowSize: 6, sunIntensity: 1.5, key: [-1.5, 3, 6, 1.35], fill: 0.75, hemi: 1.0 } })
    interior(scene, { x0: -3.4, x1: 4.2, z0: -2.7, z1: 4, h: 3.2, wall: '#A96E4A', floor: '#6E4128', window: [-2.4, 0.3, 0.7, 2.6] })
    const st = mesh(P.roundBox(2.3, 0.24, 2.2, 0.05), P.soft('#C98A4E'))
    st.position.set(-0.75, 0.12, -0.15)
    scene.add(shadowed(st))
    const edge = mesh(P.roundBox(2.34, 0.03, 2.24, 0.012), P.lit('#FFC98C'))
    edge.position.set(-0.75, 0.03, -0.15)
    scene.add(edge)
    const sp = put(scene, 'imran', { x: -0.42, z: -0.12, y: 0.24, yaw: 0.82, ...STAND(0.4), wear: { headset: true }, ...arms(offer('L'), open('R')) })
    const cl = put(scene, 'nisha', { x: -1.38, z: 0.02, y: 0.24, yaw: 0.72, ...STAND(0.5), ...arms(one('L', 1, [0.25, -0.75, 0.6], [0.05, 0.3, 0.95], [-0.3, 0.9, 0], 0.1), one('R', -1, [0.3, -0.94, 0.05], [-0.7, 0.2, 0.6], [-0.2, 0.4, -0.9], 0.4)) })
    lookAt(cl, eyes(sp), { amount: 0.6 })
    // The simulated audience: soft, see-through figures of light.
    const ghost = new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, depthWrite: false,
      uniforms: { a: { value: new THREE.Color('#5FB8A6') }, b: { value: new THREE.Color('#F1FFF6') } },
      vertexShader: `#include <common>
        #include <skinning_pars_vertex>
        varying vec3 vN; varying vec3 vV;
        void main(){
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 mv = modelViewMatrix*vec4(transformed,1.); vN = normalize(normalMatrix*objectNormal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 a, b; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6); gl_FragColor = vec4(mix(a,b,.25+f*.75), .5+f*.4);
        #include <colorspace_fragment>
        }`,
    })
    // Depth first, colour second: each figure is see-through without showing
    // its own insides.
    const solid = new THREE.MeshBasicMaterial({ colorWrite: false })
    const seats = [['fatima', 1.3, 1.1, 0.42, 0.2], ['george', 1.88, -0.1, 0.42, 1.0], ['tara', 1.22, -1.2, 0.42, 0.6], ['amara', 2.55, 0.45, 0.6, 0.1], ['ravi', 2.62, -0.7, 0.6, 0.8]]
    const poses = [both(knee), arms(knee('L'), chin('R')), arms(heart('L'), knee('R')), arms(open('L'), knee('R')), both(knee)]
    seats.forEach(([id, x, z, h, t], i) => {
      const p = put(scene, id, { x, z, face: [-0.42, 0.5], seat: h, ...SIT(t), ...poses[i], material: ghost, shadow: false })
      lookAt(p, eyes(sp), { amount: 0.6 })
      const m = p.userData.mesh, d = m.clone()
      d.material = solid
      d.bind(m.skeleton, m.bindMatrix)
      d.frustumCulled = false
      d.renderOrder = 2
      m.renderOrder = 3
      m.castShadow = d.castShadow = m.receiveShadow = false
      p.add(d)
      const c = mesh(P.roundBox(0.46, h, 0.46, 0.1), new THREE.MeshBasicMaterial({ color: '#9AD6C6', transparent: true, opacity: 0.3, toneMapped: false }))
      c.position.set(x, h / 2, z)
      c.rotation.y = p.rotation.y
      c.renderOrder = 1
      scene.add(c)
    })
    const pool = contactShadow(2.0, -0.05, 2.0, 0.012)
    pool.material = pool.material.clone()
    pool.material.color.set('#FFFFFF')
    const pc = document.createElement('canvas')
    pc.width = pc.height = 256
    const px = pc.getContext('2d'), pg = px.createRadialGradient(128, 128, 0, 128, 128, 127)
    pg.addColorStop(0, 'rgba(190,240,222,0.5)'); pg.addColorStop(0.6, 'rgba(160,220,200,0.24)'); pg.addColorStop(1, 'rgba(160,220,200,0)')
    px.fillStyle = pg
    px.fillRect(0, 0, 256, 256)
    pool.material.map = new THREE.CanvasTexture(pc)
    pool.material.map.colorSpace = THREE.SRGBColorSpace
    scene.add(pool)
    const gl = new THREE.PointLight('#BFEBDD', 4, 5, 2)
    gl.position.set(1.7, 1.2, 0)
    scene.add(gl)
    scene.add(P.at(P.plant(1.05, '#E3C598', 'tall'), -2.5, 0, -1.7), P.at(P.pendant(2.5, 5, 0.18), -0.75, 0, -0.9))
    return { scene, cam: camera([0.45, 1.5, 5.7], [0.45, 1.05, -0.4], 31) }
  },
}

window.ready = loadPeople().then(() => Object.keys(SCENES))

window.renderScene = async (name, scale = 2) => {
  const { scene, cam, size = [1600, 1000], exposure = 0.9 } = await SCENES[name]()
  renderer.setSize(size[0] * scale, size[1] * scale, false)
  renderer.toneMappingExposure = exposure
  cam.aspect = size[0] / size[1]
  cam.updateProjectionMatrix()
  renderer.render(scene, cam)
  renderer.render(scene, cam)
  const url = renderer.domElement.toDataURL('image/png')
  scene.traverse((o) => o.geometry && !o.isSkinnedMesh && o.geometry.dispose())
  return url
}
