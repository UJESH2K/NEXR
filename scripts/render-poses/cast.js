// Everyday people for the MeloWorld scenes.
//
// The base bodies are Quaternius' CC0 "Ultimate Modular Men / Women"
// (people/, see people/LICENSE.txt). Nobody here is a stock body, though: each
// person is assembled from parts (face, hair, top, legs, shoes) of several
// bodies, given their own build and head shape, coloured per part, and dressed
// with generated geometry: kurta, sari, headscarf, turban, beard, glasses...
//
// Everything a person wears ends up in one skinned mesh with vertex colours, so
// it follows any clip. All geometry is authored in "rest space": metres, feet
// near y = 0, facing +z, in the standing pose the files ship with.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const lerp = THREE.MathUtils.lerp
/** Smoothstep that also works when a > b. */
const sstep = (x, a, b) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

export const lib = {}
const FILES = ['suit', 'casual', 'hoodie', 'dress', 'tee', 'explorer', 'anim-m', 'anim-f']
const SEX = { suit: 'm', casual: 'm', hoodie: 'm', dress: 'f', tee: 'f', explorer: 'f' }
const REF = { m: 'casual', f: 'tee' }

export async function loadPeople() {
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  await Promise.all(FILES.map(async (k) => (lib[k] = await loader.loadAsync(`./people/${k}.glb`))))
}

// ── palettes ───────────────────────────────────────────────────────────────
export const SKIN = {
  fair: '#EDBE9C', light: '#E2AC82', wheat: '#CF9468', tan: '#B97B50', brown: '#99603C', deep: '#6E432B',
}
export const CLOTH = {
  cream: '#EFE2CB', terracotta: '#C25F38', teal: '#2F5D57', mustard: '#DE9A2C', denim: '#4F6B85', maroon: '#7E2F35',
  sage: '#8C9C72', espresso: '#49301F', sand: '#CDAA80', charcoal: '#3A3433', white: '#F5EEE2', rust: '#8A4128',
  rose: '#CE8672', navy: '#33445C', olive: '#6B6A3E',
}

// ── baking the source bodies into rest space ───────────────────────────────
const baked = {}
const restBones = {}
function bake(key) {
  if (baked[key]) return baked[key]
  const scene = lib[key].scene
  scene.updateMatrixWorld(true)
  let mesh = null
  scene.traverse((o) => o.isSkinnedMesh && (mesh = o))
  const g = mesh.geometry
  const { bones, boneInverses } = mesh.skeleton
  const sex = SEX[key]
  if (!restBones[sex]) restBones[sex] = Object.fromEntries(bones.map((b) => [b.name, b.matrixWorld.clone()]))
  const mats = bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, boneInverses[i]))
  const { position: P, normal: N, skinIndex: SI, skinWeight: SW, _matid: ID } = g.attributes
  const verts = []
  const p = V(), n = V(), tp = V(), tn = V()
  for (let i = 0; i < P.count; i++) {
    p.fromBufferAttribute(P, i)
    n.fromBufferAttribute(N, i)
    const pos = V(), nor = V(), w = []
    for (let k = 0; k < 4; k++) {
      const wt = SW.getComponent(i, k)
      if (!wt) continue
      const b = SI.getComponent(i, k)
      pos.addScaledVector(tp.copy(p).applyMatrix4(mats[b]), wt)
      nor.addScaledVector(tn.copy(n).transformDirection(mats[b]), wt)
      w.push([bones[b].name, wt])
    }
    w.sort((a, b) => b[1] - a[1])
    verts.push({ p: pos, n: nor.normalize(), w, slot: ID.getX(i) })
  }
  const tris = []
  for (let i = 0; i < g.index.count; i += 3) {
    const t = [0, 1, 2].map((k) => verts[g.index.getX(i + k)])
    tris.push(t)
  }
  return (baked[key] = tris)
}

const headAt = (sex) => V().setFromMatrixPosition(restBones[sex].Head)
const boneAt = (sex, name) => V().setFromMatrixPosition(restBones[sex][name])

/** A growing triangle soup: { p, n, w, c, tag } per vertex. */
class Soup {
  constructor(sex) {
    this.sex = sex
    this.v = []
  }

  /** Copy slots of a source body. `color` is a colour or fn(tri) → colour|null. */
  take(key, slots, color, { tag = 'body', keep = null, grow = 0 } = {}) {
    const from = SEX[key]
    bake(key)
    const d = from === this.sex ? null : headAt(this.sex).sub(headAt(from))
    for (const t of bake(key)) {
      if (!slots.includes(t[0].slot)) continue
      if (keep && !keep(t)) continue
      const c = typeof color === 'function' ? color(t) : color
      if (!c) continue
      const col = new THREE.Color(c)
      for (const v of t) {
        this.v.push({
          p: (d ? v.p.clone().add(d) : v.p.clone()).addScaledVector(v.n, grow),
          n: v.n.clone(),
          w: d ? [['Head', 1]] : v.w,
          c: col,
          tag,
        })
      }
    }
    return this
  }

  /** Add any BufferGeometry, rigid to one bone or weighted by fn(position). */
  geo(geometry, color, weight, tag = 'extra') {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    if (!g.attributes.normal) g.computeVertexNormals()
    const col = new THREE.Color(color)
    for (let i = 0; i < g.attributes.position.count; i++) {
      const p = V().fromBufferAttribute(g.attributes.position, i)
      this.v.push({
        p, n: V().fromBufferAttribute(g.attributes.normal, i),
        w: typeof weight === 'string' ? [[weight, 1]] : weight(p), c: col, tag,
      })
    }
    return this
  }

  /** Ray-castable mesh of some of the soup, for things that lie on a surface. */
  surface(filter) {
    const vs = []
    for (let i = 0; i < this.v.length; i += 3) {
      const t = this.v.slice(i, i + 3)
      if (t.every(filter)) vs.push(...t)
    }
    const pos = new Float32Array(vs.length * 3)
    vs.forEach((v, i) => v.p.toArray(pos, i * 3))
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))
    const ray = new THREE.Raycaster()
    return (o, dir) => {
      ray.set(o, dir.clone().normalize())
      const h = ray.intersectObject(m)[0]
      return h ? { p: h.point, w: vs[h.face.a].w } : null
    }
  }
}

const ell = (x, y, z, rx, ry, rz, seg = 20) => {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7))
  g.scale(rx, ry, rz)
  g.translate(x, y, z)
  g.computeVertexNormals()
  return g
}
const tube = (pts, r, seg = 24, rad = 7) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, rad, false)

// ── build: heavier, slimmer, broader ───────────────────────────────────────
const TORSO = /^(Hips|Abdomen|Torso|Chest|Shoulder|Body)/
const ARM = /^(UpperArm|LowerArm)/
const LEG = /^(UpperLeg|LowerLeg)/
function applyBuild(s, { belly = 0, chest = 0, hips = 0, limbs = 0 }) {
  if (!belly && !chest && !hips && !limbs) return
  // Seams between parts share positions but not normals, so push along an
  // averaged normal or the clothes would split open.
  const acc = new Map()
  const key = (p) => `${Math.round(p.x * 4000)},${Math.round(p.y * 4000)},${Math.round(p.z * 4000)}`
  for (const v of s.v) {
    const k = key(v.p)
    if (!acc.has(k)) acc.set(k, V())
    acc.get(k).add(v.n)
  }
  const hip = boneAt(s.sex, 'Hips').y, chestY = boneAt(s.sex, 'Chest').y
  const mid = lerp(hip, chestY, 0.42)
  const bump = (y, c, r) => Math.exp(-(((y - c) / r) ** 2))
  const cx = boneAt(s.sex, 'Torso').x, cz = boneAt(s.sex, 'Torso').z
  s.v.forEach((v) => {
    let torso = 0, arm = 0, leg = 0
    for (const [b, w] of v.w) {
      if (TORSO.test(b)) torso += w
      else if (ARM.test(b)) arm += w
      else if (LEG.test(b)) leg += w
    }
    const n = acc.get(key(v.p)).clone().normalize()
    const y = v.p.y
    if (torso) {
      const k = belly * bump(y, mid, 0.17) + chest * bump(y, chestY - 0.02, 0.15) + hips * bump(y, hip, 0.12)
      const front = v.p.z > cz ? 1.35 : 0.6
      v.p.x += (v.p.x - cx) * k * torso
      v.p.z += (v.p.z - cz) * k * front * torso
    }
    const l = limbs * (arm * 0.6 + leg * sstep(y, 0.12, 0.45))
    if (l) v.p.addScaledVector(n, l)
    if (leg && hips) v.p.addScaledVector(n, hips * 0.09 * leg * sstep(y, 0.45, 0.85))
  })
}

// ── generated clothing ─────────────────────────────────────────────────────
/** Per-bone matrices from rest space to the relaxed, feet-together stance. */
const neutralCache = {}
function neutral(sex) {
  if (neutralCache[sex]) return neutralCache[sex]
  const root = cloneSkinned(lib[REF[sex]].scene)
  const mixer = new THREE.AnimationMixer(root)
  mixer.clipAction(lib[`anim-${sex}`].animations.find((x) => x.name === 'IdleNeutral')).play()
  mixer.setTime(0.3)
  root.updateMatrixWorld(true)
  const out = {}
  for (const n in restBones[sex]) out[n] = root.getObjectByName(n).matrixWorld.clone().multiply(restBones[sex][n].clone().invert())
  return (neutralCache[sex] = out)
}
function blend(sex, w) {
  const N = neutral(sex), m = new THREE.Matrix4()
  m.elements.fill(0)
  const sum = w.reduce((a, x) => a + x[1], 0)
  for (const [b, k] of w) for (let i = 0; i < 16; i++) m.elements[i] += (N[b].elements[i] * k) / sum
  return m
}

/** A tube around hips and legs: kurta hem, sari, long skirt. */
function skirt(s, { top, bottom, color, border = null, borderH = 0.05, flare = 0.02, open = 0, ease = 0.018 }) {
  // Draped in the feet-together stance, where cloth hangs evenly, and only
  // then carried back to rest space through the inverse of its own skinning.
  const legs = s.v.filter((v) => v.w.some(([b]) => LEG.test(b) || b === 'Hips' || b === 'Abdomen') && v.tag !== 'hand' && v.tag !== 'sleeve')
    .map((v) => ({ p: v.p.clone().applyMatrix4(blend(s.sex, v.w)) }))
  const at = (n) => boneAt(s.sex, n).applyMatrix4(neutral(s.sex)[n])
  const kneeY = at('LowerLegL').y
  const c = at('UpperLegL').add(at('UpperLegR')).multiplyScalar(0.5)
  const k2 = at('LowerLegL').add(at('LowerLegR')).multiplyScalar(0.5)
  const SEG = 36, ROWS = Math.max(8, Math.round((top - bottom) / 0.045))
  const rings = []
  let prev = null
  for (let r = 0; r <= ROWS; r++) {
    const y = lerp(top, bottom, r / ROWS)
    const t = sstep(y, 0.95, kneeY)
    const cx = lerp(c.x, k2.x, t), cz = lerp(c.z + 0.05, k2.z + 0.03, t)
    const near = legs.filter((v) => Math.abs(v.p.y - y) < 0.05)
    const ring = []
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a)
      let sup = 0.05
      for (const v of near) sup = Math.max(sup, (v.p.x - cx) * dx + (v.p.z - cz) * dz)
      ring.push(sup)
    }
    // Support function → radius of the convex hull in each direction.
    const support = [...ring]
    for (let i = 0; i < SEG; i++) {
      let rad = Infinity
      for (let j = -8; j <= 8; j++) rad = Math.min(rad, support[(i + j + SEG) % SEG] / Math.cos((j / SEG) * Math.PI * 2))
      ring[i] = rad + ease * sstep(r / ROWS, -0.05, 0.3) + 0.004 + flare * (r / ROWS)
    }
    // Cloth does not follow every bump, and never tucks back in quickly.
    const sm = ring.map((_, i) => (ring[(i + SEG - 1) % SEG] + 2 * ring[i] + ring[(i + 1) % SEG]) / 4)
    if (prev) sm.forEach((v, i) => (sm[i] = Math.max(v, prev[i] * 0.985)))
    prev = sm
    rings.push({ sm, y, cx, cz })
  }
  // Hang in one clean line: smooth the profile from waist to hem, then make
  // sure it never cuts into the body.
  let radii = rings.map((q) => [...q.sm])
  for (let pass = 0; pass < 6; pass++) radii = radii.map((row, r) => row.map((v, i) => (r === 0 ? v : (radii[r - 1][i] + 2 * v + radii[Math.min(ROWS, r + 1)][i]) / 4)))
  rings.forEach((q, r) => {
    rings[r] = radii[r].map((v, i) => {
      const a = (i / SEG) * Math.PI * 2, rad = Math.max(v, q.sm[i] - 0.012)
      const fold = r / ROWS > 0.2 ? Math.sin(a * 9) * 0.004 * (r / ROWS) : 0
      return V(q.cx + Math.sin(a) * (rad + fold), q.y, q.cz + Math.cos(a) * (rad + fold))
    })
  })
  const weight = (p) => {
    const mx = lerp(c.x, k2.x, sstep(p.y, 0.95, kneeY))
    const L = sstep(p.x, mx - 0.13, mx + 0.13)
    const hip = sstep(p.y, 0.7, 1.0)
    const low = 1 - sstep(p.y, kneeY - 0.1, kneeY + 0.06)
    const up = 1 - hip
    return [
      ['Hips', hip], ['UpperLegL', up * (1 - low) * L], ['UpperLegR', up * (1 - low) * (1 - L)],
      ['LowerLegL', up * low * L], ['LowerLegR', up * low * (1 - L)],
    ].filter((w) => w[1] > 0.01).sort((a, b) => b[1] - a[1]).slice(0, 4)
  }
  const strip = (r0, r1, col, off) => {
    const pos = [], idx = []
    for (let r = r0; r <= r1; r++) for (const p of rings[r]) pos.push(p.x, p.y, p.z)
    for (let r = 0; r < r1 - r0; r++) for (let i = 0; i < SEG; i++) {
      if (open && r + r0 > 1 && (i === Math.round(SEG * 0.25) || i === Math.round(SEG * 0.75)) && rings[r + r0][0].y < open) continue
      const a = r * SEG + i, b = r * SEG + ((i + 1) % SEG)
      idx.push(a, a + SEG, b, b, a + SEG, b + SEG)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    // Weights are decided in the draped stance, so remember them per vertex.
    const A = g.attributes.position, wm = new Map()
    for (let i = 0; i < A.count; i++) {
      const p = V().fromBufferAttribute(A, i), w = weight(p)
      p.applyMatrix4(blend(s.sex, w).invert())
      A.setXYZ(i, p.x, p.y, p.z)
      wm.set(V().fromBufferAttribute(A, i).toArray().join(), w)
    }
    g.setIndex(idx)
    g.computeVertexNormals()
    s.geo(g, col, (p) => wm.get(p.toArray().join()), 'cloth')
  }
  const b = border ? Math.max(1, Math.round(borderH / ((top - bottom) / ROWS))) : 0
  strip(0, ROWS - b, color)
  if (b) strip(ROWS - b, ROWS, border)
}

/** A strip of cloth lying on the body. path: [[x,y,z],[nx,ny,nz]] control points. */
function ribbon(s, path, width, color, { lift = 0.008, border = null, steps = 44, thick = true, gather = null } = {}) {
  const hit = s.surface((v) => !['hand', 'extra', 'hair', 'drape', 'face', 'eye', 'ribbon'].includes(v.tag) && !v.w.some(([b]) => /Lower|Wrist/.test(b) && b.includes('Arm')))
  const cp = new THREE.CatmullRomCurve3(path.map((q) => V(...q[0])), false, 'centripetal')
  const cn = new THREE.CatmullRomCurve3(path.map((q) => V(...q[1])), false, 'centripetal')
  const ACROSS = 6
  const rows = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const p = cp.getPoint(t), n = cn.getPoint(t).normalize()
    const tan = cp.getTangent(t)
    const side = V().crossVectors(tan, n).normalize()
    const w = width * (gather ? gather(t) : 1)
    const row = []
    for (let j = 0; j <= ACROSS; j++) {
      const q = p.clone().addScaledVector(side, (j / ACROSS - 0.5) * w)
      const h = hit(q.clone().addScaledVector(n, 0.35), n.clone().negate())
      const ok = h && h.p.distanceTo(q) < 0.22
      row.push({ p: ok ? h.p.clone().addScaledVector(n, lift) : null, q, w: ok ? h.w : null })
    }
    rows.push(row)
  }
  // Fill misses from neighbours so the cloth bridges gaps.
  for (const row of rows) {
    const good = row.filter((x) => x.p)
    if (!good.length) continue
    const depth = good.reduce((a, x) => a + x.p.clone().sub(x.q).length() * Math.sign(x.p.clone().sub(x.q).dot(V(0, 0, 1)) || 1), 0) / good.length
    row.forEach((x, j) => {
      if (x.p) return
      let best = good[0], bd = 99
      row.forEach((y, k) => y.w && Math.abs(k - j) < bd && ((bd = Math.abs(k - j)), (best = y)))
      x.p = x.q.clone().add(best.p.clone().sub(best.q))
      x.w = best.w
      void depth
    })
  }
  const use = rows.filter((r) => r[0].p)
  // Light smoothing along the strip.
  for (let k = 0; k < 2; k++) for (let i = 1; i < use.length - 1; i++) for (let j = 0; j <= ACROSS; j++)
    use[i][j].p.lerp(use[i - 1][j].p.clone().add(use[i + 1][j].p).multiplyScalar(0.5), 0.4)
  const wmap = new Map()
  const emit = (j0, j1, col) => {
    const pos = [], idx = [], n = j1 - j0 + 1
    use.forEach((r) => { for (let j = j0; j <= j1; j++) { pos.push(r[j].p.x, r[j].p.y, r[j].p.z); wmap.set(r[j].p.toArray().map((x) => Math.fround(x)).join(), r[j].w) } })
    for (let i = 0; i < use.length - 1; i++) for (let j = 0; j < n - 1; j++) {
      const a = i * n + j
      idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    s.geo(g, col, (p) => wmap.get(p.toArray().join()) || [['Chest', 1]], 'ribbon')
  }
  if (border) {
    emit(0, 1, border)
    emit(1, ACROSS, color)
  } else emit(0, ACROSS, color)
}

// ── faces ──────────────────────────────────────────────────────────────────
const FACE = {
  m: { x: 0.004, eyeY: 1.653, eye: 0.046, brow: 1.68, mouth: 1.576, r: 1 },
  f: { x: -0.0135, eyeY: 1.642, eye: 0.0435, brow: 1.667, mouth: 1.564, r: 1.08 },
}
function face(s, { skin, hair, brow, smile = 1, lips = null, lash = false, eyes = '#2A1A12', closed = false, browLift = 0 }) {
  const F = FACE[s.sex]
  const hit = s.surface((v) => v.tag === 'face')
  const on = (x, y, lift) => {
    const h = hit(V(F.x + x, y, 0.6), V(0, 0, -1))
    return h ? h.p.add(V(0, 0, lift)) : V(F.x + x, y, 0.2)
  }
  const dark = new THREE.Color(brow || hair || '#2A1C14')
  if (!brow) dark.multiplyScalar(0.8)
  for (const k of [-1, 1]) {
    const e = on(k * F.eye * 0.93, F.eyeY, 0)
    if (closed) {
      const pts = [-1, -0.4, 0.4, 1].map((u) => on(k * F.eye * 0.93 + u * 0.013, F.eyeY - 0.004 + (1 - u * u) * -0.006, 0.0015))
      s.geo(tube(pts, 0.0022, 12), eyes, 'Head', 'eye')
    } else {
      s.geo(ell(e.x, e.y, e.z - 0.0015, 0.0172 * F.r, 0.0142 * F.r, 0.0052), '#FBF3E8', 'Head', 'eye')
      s.geo(ell(e.x - k * 0.0015, e.y - 0.0003, e.z + 0.0005, 0.0108 * F.r, 0.0128 * F.r, 0.0058), eyes, 'Head', 'eye')
      s.geo(ell(e.x - k * 0.0015 + 0.0035, e.y + 0.0045, e.z + 0.0055, 0.003, 0.0033, 0.0018, 8), '#FFFFFF', 'Head', 'eye')
      if (lash || s.sex === 'f') {
        const pts = [-1.05, -0.4, 0.4, 1.15].map((u) => on(k * F.eye * 0.93 + k * u * 0.017, F.eyeY + 0.0125 - u * u * 0.005, 0.0035))
        s.geo(tube(pts, 0.0021, 12), '#23150E', 'Head', 'eye')
      }
    }
    const b = [-1, -0.35, 0.35, 1].map((u) => on(k * F.eye * 0.98 + k * u * 0.0205, F.brow + browLift + (1 - u * u) * 0.0055 - (u > 0 ? u * 0.003 : 0), 0.0015))
    s.geo(tube(b, s.sex === 'm' ? 0.0042 : 0.0029, 14), dark, 'Head', 'eye')
  }
  const lip = lips || `#${new THREE.Color(skin).multiply(new THREE.Color('#D9867C')).getHexString()}`
  const w = 0.0245 * (smile > 0.5 ? 1.1 : 0.9)
  const m = [-1, -0.55, 0, 0.55, 1].map((u) => on(u * w, F.mouth + (u * u - 0.45) * 0.0105 * smile, 0.0012))
  s.geo(tube(m, 0.0034, 20), lip, 'Head', 'eye')
  if (smile > 1.2) {
    // An open smile: a pale crescent between the lips.
    const t = [-0.75, -0.35, 0, 0.35, 0.75].map((u) => on(u * w, F.mouth + 0.0045 + (u * u - 0.45) * 0.0085 * smile, 0.0014))
    s.geo(tube(t, 0.0033, 16), '#FFF6EA', 'Head', 'eye')
  }
}

const EXTRA = {
  glasses(s, { color = '#3A2418', r = 0.026, round = true }) {
    const F = FACE[s.sex], hit = s.surface((v) => v.tag === 'face')
    const z = (hit(V(F.x + F.eye, F.eyeY, 0.6), V(0, 0, -1))?.p.z ?? 0.2) + 0.014
    for (const k of [-1, 1]) {
      const g = new THREE.TorusGeometry(r, 0.0032, 8, round ? 28 : 4, Math.PI * 2)
      if (!round) g.rotateZ(Math.PI / 4), g.scale(1.25, 0.95, 1)
      g.translate(F.x + k * F.eye * 0.98, F.eyeY - 0.002, z)
      s.geo(g, color, 'Head')
      s.geo(tube([V(F.x + k * (F.eye + r - 0.002), F.eyeY + 0.004, z), V(F.x + k * 0.092, F.eyeY + 0.004, z - 0.035), V(F.x + k * 0.1, F.eyeY + 0.002, 0.1)], 0.003, 12), color, 'Head')
    }
    s.geo(tube([V(F.x - F.eye + r, F.eyeY + 0.004, z), V(F.x, F.eyeY + 0.008, z + 0.003), V(F.x + F.eye - r, F.eyeY + 0.004, z)], 0.003, 8), color, 'Head')
  },
  bun(s, { color, y = 0, z = 0, r = 0.052 }) {
    const h = headAt(s.sex)
    s.geo(ell(h.x, h.y + 0.155 + y, h.z - 0.135 + z, r, r * 0.92, r * 0.9, 16), color, 'Head', 'hair')
    const g = new THREE.TorusGeometry(r * 0.72, r * 0.2, 6, 18)
    g.translate(h.x, h.y + 0.15 + y, h.z - 0.1 + z)
    s.geo(g, new THREE.Color(color).multiplyScalar(0.8), 'Head', 'hair')
  },
  longHair(s, { color, length = 0.3, width = 0.1 }) {
    // A soft fall of hair behind the shoulders, following head then chest.
    const h = headAt(s.sex)
    const pos = [], idx = [], A = 14, R = 12
    for (let r = 0; r <= R; r++) {
      const t = r / R, y = h.y + 0.13 - t * (length + 0.13)
      const w = width * (0.95 + 0.25 * Math.sin(t * 2.4)) * (1 - 0.35 * t ** 5)
      const d = lerp(0.075, 0.034, sstep(t, 0.1, 0.6)) * (1 - 0.5 * t ** 6)
      const cz = h.z - 0.045 - 0.045 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5) - 0.01 * t
      for (let a = 0; a < A; a++) {
        const th = (a / A) * Math.PI * 2
        pos.push(h.x + Math.sin(th) * w, y + Math.cos(th) * 0.006, cz + Math.cos(th) * d)
      }
    }
    for (let r = 0; r < R; r++) for (let a = 0; a < A; a++) {
      const i = r * A + a, j = r * A + ((a + 1) % A)
      idx.push(i, i + A, j, j, i + A, j + A)
    }
    const c0 = pos.length / 3
    const last = R * A
    pos.push(h.x, h.y - length - 0.02, h.z - 0.1)
    for (let a = 0; a < A; a++) idx.push(last + a, c0, last + ((a + 1) % A))
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    s.geo(g, color, (p) => { const k = sstep(p.y, h.y - 0.12, h.y + 0.05); return [['Head', k], ['Chest', 1 - k]] }, 'hair')
  },
  braid(s, { color, tie = '#C25F38', side = 1 }) {
    const h = headAt(s.sex)
    const pts = [V(h.x + side * 0.03, h.y + 0.03, h.z - 0.09), V(h.x + side * 0.09, h.y - 0.06, h.z - 0.055), V(h.x + side * 0.11, h.y - 0.13, h.z + 0.045), V(h.x + side * 0.09, h.y - 0.25, h.z + 0.125), V(h.x + side * 0.085, h.y - 0.37, h.z + 0.115)]
    const c = new THREE.CatmullRomCurve3(pts), N = 11
    for (let i = 0; i <= N; i++) {
      const p = c.getPoint(i / N), r = 0.027 * (1 - 0.35 * (i / N))
      const k = sstep(p.y, h.y - 0.1, h.y + 0.02)
      const zig = (i % 2 ? 1 : -1) * 0.006
      s.geo(ell(p.x + zig, p.y, p.z, r, r * 1.05, r * 0.85, 10), i === N - 1 ? tie : color, () => [['Head', k], ['Chest', 1 - k]].filter((w) => w[1] > 0), 'hair')
    }
  },
  curls(s, { color, size = 1, seed = 3 }) {
    const h = headAt(s.sex)
    let q = seed
    const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647)
    const N = 90
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 1.35, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996
      const d = V(Math.cos(a) * r, y, Math.sin(a) * r)
      if (d.z > 0.35 && d.y < 0.5) continue
      if (d.z > 0.05 && d.y < -0.1) continue
      const k = 0.034 * size * (0.85 + rnd() * 0.4)
      s.geo(ell(h.x + d.x * 0.112 * size, h.y + 0.135 + d.y * 0.115 * size, h.z + 0.005 + d.z * 0.122 * size, k, k, k, 9), color, 'Head', 'hair')
    }
  },
  turban(s, { color }) {
    const h = headAt(s.sex), y0 = h.y + 0.165, dark = new THREE.Color(color).multiplyScalar(0.86)
    s.geo(ell(h.x, y0 + 0.03, h.z + 0.004, 0.112, 0.098, 0.13, 24), dark, 'Head', 'hair')
    // Overlapping wraps that cross in a soft V over the forehead.
    for (let i = 0; i < 4; i++) for (const k of [-1, 1]) {
      const g = new THREE.TorusGeometry(1, 0.2, 9, 44)
      g.rotateX(Math.PI / 2)
      const w = 1 - i * i * 0.028
      g.scale(0.107 * w, 0.115, 0.122 * w)
      g.rotateX(-0.2 - i * 0.05)
      g.rotateZ(k * (0.34 - i * 0.03))
      g.translate(h.x, y0 - 0.002 + i * 0.022, h.z + 0.008 - i * 0.004)
      s.geo(g, new THREE.Color(color).multiplyScalar(k > 0 ? 1 : 0.9), 'Head', 'hair')
    }
  },
  scarf(s, { color }) {
    // Headscarf: a soft shell with an oval opening for the face, and a drape.
    const h = headAt(s.sex), c = V(h.x, h.y + 0.105, h.z + 0.008), F = FACE[s.sex]
    const pos = [], idx = [], A = 44, R = 22
    const mid = V(0, F.eyeY - 0.036 - c.y, 1)
    // Rays spread from the back of the head to the rim of the face opening.
    for (let r = 0; r <= R; r++) for (let a = 0; a <= A; a++) {
      const th = (a / A) * Math.PI * 2, t = r / R
      const pol = lerp(Math.PI, 0.62 + 0.01 * Math.max(0, Math.cos(th)) + 0.1 * Math.max(0, -Math.cos(th)), t)
      const d = V(Math.sin(pol) * Math.sin(th) * 0.9, Math.sin(pol) * Math.cos(th) * 1.12, Math.cos(pol))
      if (t > 0.999) d.multiplyScalar(0.985)
      // Fuller at the temples, where the face is widest; the last ring turns
      // inward so the edge always meets the skin.
      const f = (1 + 0.075 * Math.abs(Math.sin(2 * th)) * sstep(t, 0.55, 0.95)) * (r === R ? 0.9 : 1)
      const e = V(d.x * 0.136 * f, d.y * 0.135 * f + mid.y * 0.6, d.z * 0.143 * f)
      pos.push(c.x + e.x, c.y + e.y, c.z + e.z)
    }
    for (let r = 0; r < R; r++) for (let a = 0; a < A; a++) {
      const i = r * (A + 1) + a
      idx.push(i, i + A + 1, i + 1, i + 1, i + A + 1, i + A + 2)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    s.geo(g, color, 'Head', 'hair')
    // Drape over neck and shoulders, longer at the front, with soft folds.
    const prof = [[0.088, 0.05], [0.094, 0.0], [0.098, -0.045], [0.118, -0.08], [0.148, -0.11], [0.17, -0.15], [0.176, -0.19], [0.17, -0.215], [0.155, -0.215]]
    const L = new THREE.LatheGeometry(new THREE.SplineCurve(prof.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(26), 56)
    const P = L.attributes.position
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i), a = Math.atan2(P.getX(i), P.getZ(i)), w = sstep(y, -0.03, -0.2), f = Math.max(0, Math.cos(a))
      const fold = 1 + (Math.sin(a * 5 + y * 60) * 0.022 + Math.sin(a * 9 - y * 30) * 0.012) * w
      P.setXYZ(i, P.getX(i) * fold * lerp(1, 0.97, w), y - 0.085 * w * f * f, P.getZ(i) * fold * lerp(1.05, 0.78, w) + lerp(0.012, 0.004, w))
    }
    L.computeVertexNormals()
    L.translate(h.x, h.y - 0.012, h.z)
    s.geo(L, color, (p) => { const k = sstep(p.y, h.y - 0.1, h.y + 0.03); return [['Head', k], ['Chest', 1 - k]].filter((w) => w[1] > 0) }, 'drape')
  },
  beard(s, { color, full = 0 }) {
    s.take('casual', [5], color, { tag: 'hair' })
    if (!full) return
    const h = headAt('m')
    // Fuller: a rounded volume under the jaw that leaves the mouth clear.
    const g = new THREE.SphereGeometry(1, 28, 18)
    const P = g.attributes.position
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i), y = P.getY(i), z = P.getZ(i)
      if (z > 0 && y > 0.1) z *= 1 - (y - 0.1) * 0.5
      const tp = 1 - 0.28 * Math.max(0, -y) - 0.1 * Math.max(0, y)
      P.setXYZ(i, x * 0.072 * tp, y * (y < 0 ? 0.05 * (1 + full * 0.55) : 0.034), z * 0.068 * tp)
    }
    g.translate(h.x, h.y - 0.004, h.z + 0.06)
    g.computeVertexNormals()
    s.geo(g, color, 'Head', 'hair')
    const F = FACE.m, hit = s.surface((v) => v.tag === 'face')
    const pts = [-1, -0.5, 0, 0.5, 1].map((u) => { const q = hit(V(F.x + u * 0.033, F.mouth + 0.016 - u * u * 0.009, 0.6), V(0, 0, -1)); return q.p.add(V(0, 0, 0.002)) })
    s.geo(tube(pts, 0.0062, 18), color, 'Head', 'hair')
  },
  backpack(s, { color, strap = null }) {
    const scarf = s.v.some((v) => v.tag === 'drape')
    const c = boneAt(s.sex, 'Chest'), t = boneAt(s.sex, 'Torso')
    const y = lerp(t.y, c.y, 0.45)
    const box = (w, h, d, r) => {
      const g = new THREE.BoxGeometry(w, h, d, 8, 10, 6), P = g.attributes.position
      for (let i = 0; i < P.count; i++) {
        const p = V().fromBufferAttribute(P, i), q = p.clone().clamp(V(-w / 2 + r, -h / 2 + r, -d / 2 + r), V(w / 2 - r, h / 2 - r, d / 2 - r))
        p.sub(q).normalize().multiplyScalar(r).add(q)
        P.setXYZ(i, p.x, p.y, p.z)
      }
      g.computeVertexNormals()
      return g
    }
    const back = s.surface((v) => v.tag !== 'extra')(V(c.x, y, -0.6), V(0, 0, 1))?.p.z ?? -0.06
    s.geo(box(0.29, 0.4, 0.15, 0.05).translate(c.x, y + 0.01, back - 0.066), color, 'Chest')
    s.geo(box(0.22, 0.17, 0.07, 0.03).translate(c.x, y - 0.075, back - 0.145), new THREE.Color(color).multiplyScalar(0.85), 'Chest')
    s.geo(new THREE.TorusGeometry(0.03, 0.008, 6, 14).translate(c.x, y + 0.215, back - 0.05), new THREE.Color(color).multiplyScalar(0.7), 'Chest')
    const sx = s.sex === 'm' ? 0.105 : 0.085
    for (const k of [-1, 1]) {
      ribbon(s, [
        [[c.x + k * sx * 0.9, c.y + 0.02, back], [0, 0.35, -1]], [[c.x + k * sx, c.y + 0.12, c.z - 0.035], [0, 1, -0.3]],
        [[c.x + k * sx, c.y + 0.1, c.z + 0.07], [0, 0.6, 1]], [[c.x + k * sx * 1.05, c.y - 0.02, c.z + 0.1], [0, 0, 1]],
        ...(scarf ? [] : [[[c.x + k * sx * 1.12, c.y - 0.13, c.z + 0.08], [k * 0.15, 0, 1]]]),
      ], 0.042, strap || new THREE.Color(color).multiplyScalar(0.78), { lift: 0.01, steps: 26 })
    }
  },
  dupatta(s, { color, border }) {
    // A long scarf looped at the front, ends down the back.
    const c = boneAt(s.sex, 'Chest')
    for (const k of [-1, 1]) {
      ribbon(s, [
        [[c.x + k * 0.085, c.y - 0.12, c.z - 0.1], [0, 0, -1]], [[c.x + k * 0.082, c.y + 0.07, c.z - 0.07], [0, 0.5, -1]],
        [[c.x + k * 0.078, c.y + 0.125, c.z], [0, 1, 0]], [[c.x + k * 0.07, c.y + 0.06, c.z + 0.09], [0, 0.4, 1]],
        [[c.x + k * 0.072, c.y - 0.08, c.z + 0.12], [0, 0, 1]], [[c.x + k * 0.078, c.y - 0.22, c.z + 0.1], [0, 0, 1]],
        [[c.x + k * 0.082, c.y - 0.33, c.z + 0.09], [0, 0, 1]],
      ], 0.072, color, { lift: 0.022, border, steps: 34 })
    }
  },
  pallu(s, { color, border }) {
    // Sari drape: right hip, across the front, over the left shoulder, down the back.
    const c = boneAt(s.sex, 'Chest'), h = boneAt(s.sex, 'Hips')
    ribbon(s, [
      [[h.x - 0.15, h.y + 0.05, h.z - 0.02], [-1, 0, 0.1]], [[h.x - 0.09, h.y + 0.11, h.z + 0.08], [-0.6, 0, 1]],
      [[c.x - 0.01, c.y - 0.16, c.z + 0.1], [0, 0, 1]], [[c.x + 0.055, c.y - 0.02, c.z + 0.11], [0.1, 0.1, 1]],
      [[c.x + 0.09, c.y + 0.085, c.z + 0.06], [0.1, 0.8, 0.8]], [[c.x + 0.09, c.y + 0.11, c.z - 0.02], [0.1, 1, -0.3]],
      [[c.x + 0.08, c.y + 0.0, c.z - 0.12], [0, 0.1, -1]], [[c.x + 0.075, c.y - 0.2, c.z - 0.12], [0, 0, -1]],
      [[h.x + 0.08, h.y - 0.02, h.z - 0.14], [0, 0, -1]],
    ], 0.17, color, { border, lift: 0.014, steps: 60, gather: (t) => 1.15 - 0.45 * Math.exp(-(((t - 0.52) / 0.2) ** 2)) })
  },
  neckScarf(s, { color }) {
    const n = boneAt(s.sex, 'Neck')
    for (let i = 0; i < 2; i++) {
      const g = new THREE.TorusGeometry(0.079 + i * 0.008, 0.026, 10, 30)
      g.rotateX(Math.PI / 2 + 0.22 - i * 0.12)
      g.translate(n.x, n.y + 0.024 - i * 0.026, n.z + 0.006)
      s.geo(g, i ? new THREE.Color(color).multiplyScalar(0.88) : color, 'Neck')
    }
    ribbon(s, [[[n.x + 0.035, n.y - 0.02, n.z + 0.09], [0, 0.2, 1]], [[n.x + 0.045, n.y - 0.1, n.z + 0.1], [0, 0, 1]], [[n.x + 0.05, n.y - 0.24, n.z + 0.1], [0, 0, 1]]], 0.055, new THREE.Color(color).multiplyScalar(0.92), { lift: 0.014, steps: 16 })
  },
  collar(s, { color }) {
    const n = boneAt(s.sex, 'Neck')
    for (const k of [-1, 1]) {
      const g = new THREE.BoxGeometry(0.052, 0.034, 0.008)
      g.rotateZ(k * -0.55); g.rotateX(-0.45); g.rotateY(k * 0.35)
      g.translate(n.x + k * 0.031, n.y + 0.005, n.z + 0.088)
      s.geo(g, color, 'Chest')
    }
  },
  placket(s, { color, len = 0.17 }) {
    const n = boneAt(s.sex, 'Chest')
    ribbon(s, [[[n.x, n.y + 0.12, n.z + 0.1], [0, 0, 1]], [[n.x, n.y + 0.03, n.z + 0.1], [0, 0, 1]], [[n.x, n.y + 0.12 - len, n.z + 0.1], [0, 0, 1]]], 0.026, color, { lift: 0.007, steps: 12 })
  },
  headset(s, { color = '#F3EADB', strap = '#3A2A20', up = false }) {
    // `up` parks it on the forehead.
    const first = s.v.length
    // VR headset: rounded visor, dark front plate, strap.
    const h = headAt(s.sex), F = FACE[s.sex]
    const pos = new THREE.SphereGeometry(1, 28, 20), P = pos.attributes.position
    const sq = (v, p) => Math.sign(v) * Math.abs(v) ** p
    const block = (rx, ry, rz) => { const g = pos.clone(), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) Q.setXYZ(i, sq(P.getX(i), 0.45) * rx, sq(P.getY(i), 0.45) * ry, sq(P.getZ(i), 0.55) * rz); g.computeVertexNormals(); return g }
    s.geo(block(0.094, 0.049, 0.05).translate(F.x, F.eyeY + 0.002, h.z + 0.128), color, 'Head')
    s.geo(block(0.083, 0.038, 0.012).translate(F.x, F.eyeY + 0.002, h.z + 0.176), '#2B2320', 'Head')
    s.geo(new THREE.TorusGeometry(1, 0.13, 8, 40).rotateX(Math.PI / 2).scale(0.112, 0.13, 0.128).translate(h.x, F.eyeY + 0.008, h.z + 0.01), strap, 'Head')
    if (up) {
      const q = EUL(-0.42, 0, 0), o = V(h.x, F.eyeY, h.z)
      for (const v of s.v.slice(first)) {
        v.p.sub(o).multiplyScalar(1.07).applyQuaternion(q).add(o).add(V(0, 0.035, 0.004))
        v.n.applyQuaternion(q)
      }
    }
  },
  earrings(s, { color = '#E0A33A' }) {
    const h = headAt(s.sex), F = FACE[s.sex]
    for (const k of [-1, 1]) s.geo(ell(F.x + k * 0.097, h.y + 0.045, h.z + 0.02, 0.006, 0.011, 0.006, 8), color, 'Head')
  },
  bindi(s) {
    const F = FACE[s.sex], q = s.surface((v) => v.tag === 'face')(V(F.x, F.brow + 0.008, 0.6), V(0, 0, -1))
    if (q) s.geo(ell(q.p.x, q.p.y, q.p.z, 0.0042, 0.0042, 0.002, 10), '#8E1F22', 'Head')
  },
}

// ── assembling a person ────────────────────────────────────────────────────
const isUpper = (t) => ARM.test(t[0].w[0][0]) && ARM.test(t[1].w[0][0]) && ARM.test(t[2].w[0][0])

function assemble(spec) {
  const s = new Soup(spec.sex)
  const k = spec.colors
  const m = spec.sex === 'm'
  bake(REF[spec.sex])
  bake(REF.m); bake(REF.f)
  // Face and neck
  s.take(m ? 'casual' : 'tee', [4], k.skin, { tag: 'face' })
  // The ears end in a point; soften them.
  const hx = FACE[spec.sex].x
  for (const v of s.v) {
    const d = Math.abs(v.p.x - hx) - 0.084
    if (d > 0) { v.p = v.p.clone(); v.p.x -= Math.sign(v.p.x - hx) * d * 0.55; v.p.z += d * 0.9; if (v.p.y > 1.64) v.p.y -= (v.p.y - 1.64) * 0.6 }
  }
  if (m) s.take('casual', [5], new THREE.Color(k.skin).multiplyScalar(spec.stubble ?? 1), { tag: 'face' })
  // Hair
  const HAIR = { swoop: ['suit', [7]], spiky: ['hoodie', [7]], updo: ['dress', [1]], bob: ['tee', [5]], crop: ['explorer', [9]] }
  if (spec.hair === 'balding') {
    const y = headAt('f').y + 0.162
    s.take('explorer', [9], k.hair, { tag: 'hair', grow: 0.004, keep: (t) => Math.max(...t.map((v) => v.p.y)) < y })
    // The shaved cap ends where the skull is bare, so close it with skin.
    const h = headAt(spec.sex)
    s.geo(ell(h.x, h.y + 0.137, h.z + 0.008, 0.0925, 0.099, 0.108, 28), k.skin, 'Head', 'face')
  } else if (spec.hair && HAIR[spec.hair]) s.take(HAIR[spec.hair][0], HAIR[spec.hair][1], k.hair, { tag: 'hair' })
  // Top
  const sleeve = (t) => (spec.sleeves === 'long' && isUpper(t) ? k.sleeve || k.top : k.skin)
  const arm = { tag: 'hand' }
  if (spec.top === 'jacket') {
    s.take('suit', [2], k.top).take('suit', [3], k.shirt).take('suit', [4], k.tie || k.shirt).take('suit', [5], k.skin, arm)
  } else if (spec.top === 'hoodie') s.take('hoodie', [8], k.top).take('hoodie', [9], k.skin, arm)
  else if (spec.top === 'dress') s.take('dress', [4], k.top).take('dress', [5], k.belt || k.top).take('dress', [3], sleeve, arm)
  else s.take(m ? 'casual' : 'tee', m ? [2] : [0], k.top).take(m ? 'casual' : 'tee', m ? [3] : [1], sleeve, arm)
  // Legs and shoes
  if (spec.legs === 'shorts') s.take('hoodie', [3], k.bottom).take('hoodie', [2], k.skin).take('hoodie', [0], k.sole).take('hoodie', [1], k.shoes)
  else if (spec.legs === 'dress') s.take('dress', [9], k.skirt || k.top, { tag: 'cloth', keep: spec.skirt ? () => false : null }).take('dress', [8], k.leg || k.skin).take('dress', [6], k.skin).take('dress', [7], k.shoes)
  else if (m) {
    s.take(spec.top === 'jacket' ? 'suit' : 'casual', spec.top === 'jacket' ? [0] : [9], spec.skirt ? (t) => (t[0].p.y > 0.7 ? spec.skirt.color : k.bottom) : k.bottom)
    s.take('casual', [0], k.sole || '#F0E6D6').take('casual', [1], k.shoes)
  } else {
    // Anything worn over the trousers also hides their waistband.
    s.take('tee', [8], spec.skirt ? (t) => (t[0].p.y > 0.76 ? (spec.skirt.color) : k.bottom) : k.bottom).take('tee', [2], k.skin).take('tee', [3], k.shoes)
  }
  // A women's top hangs a touch proud of the waistband, so it stays outside
  // the trousers when she sits.
  if (!m && spec.top !== 'dress') {
    const topHex = new THREE.Color(k.top).getHex()
    for (const v of s.v) if (v.tag === 'body' && v.p.y > 1.04 && v.p.y < 1.2 && v.c.getHex() === topHex) v.p = v.p.clone().addScaledVector(v.n, 0.011 * sstep(v.p.y, 1.2, 1.08))
  }
  // Drop a long sleeve slightly away from the arm so it reads as cloth.
  if (spec.sleeves === 'long') {
    const skin = new THREE.Color(k.skin).getHex()
    const sl = s.v.filter((v) => v.tag === 'hand' && v.c.getHex() !== skin)
    const acc = new Map(), key = (p) => p.toArray().map((x) => Math.round(x * 4000)).join()
    for (const v of sl) acc.set(key(v.p), (acc.get(key(v.p)) || V()).add(v.n))
    for (const v of sl) {
      const n = acc.get(key(v.p)).clone().normalize()
      v.p = v.p.clone().addScaledVector(n, 0.005)
      v.tag = 'sleeve'
    }
  }
  applyBuild(s, spec.build || {})
  if (spec.skirt && spec.legs === 'dress') s.take('tee', [8], (t) => (t[0].p.y > 0.6 ? spec.skirt.color : null))
  if (spec.skirt) skirt(s, spec.skirt)
  face(s, { skin: k.skin, hair: k.hair, ...(spec.face || {}) })
  for (const [name, o] of Object.entries(spec.extras || {})) EXTRA[name](s, o === true ? {} : o)
  // Head shape
  const hd = spec.head || {}
  const H = headAt(spec.sex)
  const [hw, hh, hdp] = [(hd.w ?? 1) * (hd.s ?? 1), (hd.h ?? 1) * (hd.s ?? 1), (hd.d ?? 1) * (hd.s ?? 1)]
  for (const v of s.v) {
    const w = v.w.find(([b]) => b === 'Head')?.[1] ?? 0
    if (!w) continue
    v.p.set(lerp(v.p.x, H.x + (v.p.x - H.x) * hw, w), lerp(v.p.y, H.y + (v.p.y - H.y) * hh, w), lerp(v.p.z, H.z + (v.p.z - H.z) * hdp, w))
  }
  return s
}

const geoCache = new Map()
const personMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, side: THREE.DoubleSide })
export const setPersonMaterial = (fn) => fn(personMaterial)

function buildGeometry(id, extra) {
  const key = id + JSON.stringify(extra || {})
  if (geoCache.has(key)) return geoCache.get(key)
  const base = CAST[id]
  const spec = extra ? { ...base, ...extra, colors: { ...base.colors, ...extra.colors }, extras: { ...base.extras, ...extra.extras } } : base
  for (const n of Object.keys(spec.extras || {})) if (!spec.extras[n]) delete spec.extras[n]
  const s = assemble(spec)
  const names = Object.keys(restBones[spec.sex])
  const ix = Object.fromEntries(names.map((n, i) => [n, i]))
  const N = s.v.length
  const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3)
  const si = new Uint16Array(N * 4), sw = new Float32Array(N * 4)
  s.v.forEach((v, i) => {
    v.p.toArray(pos, i * 3)
    v.n.toArray(nor, i * 3)
    v.c.toArray(col, i * 3)
    const sum = v.w.reduce((a, w) => a + w[1], 0) || 1
    v.w.slice(0, 4).forEach(([b, w], k) => { si[i * 4 + k] = ix[b]; sw[i * 4 + k] = w / sum })
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4))
  g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4))
  geoCache.set(key, g)
  return g
}

// ── posing ─────────────────────────────────────────────────────────────────
const NEXT = { UpperArm: 'LowerArm', LowerArm: 'Wrist', Wrist: 'Middle1', UpperLeg: 'LowerLeg', LowerLeg: 'Foot' }
const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _w = new THREE.Quaternion()

/** Rotate a bone by a rotation given in the person's own frame. */
function turn(root, bone, q) {
  root.updateMatrixWorld(true)
  root.getWorldQuaternion(_w)
  const world = _w.clone().multiply(q).multiply(_w.clone().invert())
  bone.parent.getWorldQuaternion(_p)
  bone.getWorldQuaternion(_q)
  bone.quaternion.copy(_p.invert().multiply(world.multiply(_q)))
  bone.updateMatrixWorld(true)
}

function EUL(x, y, z) {
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))
}

/**
 * A posed person facing +z with feet at y = 0.
 *   clip, t        which clip, and where in it (seconds)
 *   aim            { UpperArmL: [x,y,z], LowerArmR: [...] } directions in the person's frame
 *                  (x = their left, y = up, z = forward)
 *   head           [pitch, yaw, tilt] added to the clip, radians
 *   bend, twist    torso lean forward and turn
 *   wear           extra accessories for this appearance, e.g. { headset: true }
 */
export function makePerson(id, { clip = 'Idle', t = 0, aim = {}, head = null, bend = 0, twist = 0, lean = 0, wear = null, spec = null, legs = null, palm = {}, grip = {}, material = null } = {}) {
  const c = CAST[id]
  const over = wear || spec ? { ...(spec || {}), extras: wear || {} } : null
  const geometry = buildGeometry(id, over)
  const src = lib[REF[c.sex]].scene
  const root = cloneSkinned(src)
  let old = null
  root.traverse((o) => o.isSkinnedMesh && (old = o))
  old.parent.remove(old)
  const names = Object.keys(restBones[c.sex])
  const mesh = new THREE.SkinnedMesh(geometry, material || personMaterial)
  const group = new THREE.Group()
  group.add(root, mesh)
  group.updateMatrixWorld(true)
  mesh.bind(new THREE.Skeleton(names.map((n) => root.getObjectByName(n)), names.map((n) => restBones[c.sex][n].clone().invert())), new THREE.Matrix4())
  mesh.frustumCulled = false
  mesh.castShadow = mesh.receiveShadow = true
  const mixer = new THREE.AnimationMixer(root)
  const a = lib[`anim-${c.sex}`].animations.find((x) => x.name === clip)
  if (!a) throw new Error(`no clip ${clip}`)
  mixer.clipAction(a).play()
  mixer.setTime(Math.min(t, a.duration - 0.01))
  const B = (n) => root.getObjectByName(n)
  if (legs) {
    // Lower body from another clip, so a talking gesture can stand naturally.
    const keep = ['Body', 'Hips', ...['L', 'R'].flatMap((q) => ['UpperLeg', 'LowerLeg', 'Foot', 'PT'].map((n) => n + q))]
    const top = {}
    root.traverse((o) => o.isBone && !keep.includes(o.name) && (top[o.name] = o.quaternion.clone()))
    mixer.stopAllAction()
    mixer.clipAction(lib[`anim-${c.sex}`].animations.find((x) => x.name === legs)).play()
    mixer.setTime(0.3)
    for (const n in top) B(n).quaternion.copy(top[n])
  }
  group.updateMatrixWorld(true)
  if (bend || twist || lean) for (const n of ['Abdomen', 'Torso', 'Chest']) turn(root, B(n), EUL(bend / 3, twist / 3, lean / 3))
  const posture = c.stoop || 0
  if (posture) { turn(root, B('Chest'), EUL(posture, 0, 0)); turn(root, B('Head'), EUL(-posture * 0.7, 0, 0)) }
  const order = ['UpperLegL', 'UpperLegR', 'LowerLegL', 'LowerLegR', 'UpperArmL', 'UpperArmR', 'LowerArmL', 'LowerArmR', 'WristL', 'WristR']
  for (const n of order) {
    if (!aim[n]) continue
    const side = n.slice(-1), kind = n.slice(0, -1)
    const b = B(n), child = B(NEXT[kind] + side)
    group.updateMatrixWorld(true)
    const from = child.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize()
    // Feet hang off the root in this rig, so carry them along with the leg.
    const foot = kind.endsWith('Leg') ? B(`Foot${side}`) : null
    const shin = B(`LowerLeg${side}`)
    const rel = foot && shin.matrixWorld.clone().invert().multiply(foot.matrixWorld)
    turn(root, b, new THREE.Quaternion().setFromUnitVectors(from, V(...aim[n]).normalize()))
    if (foot) {
      const m = foot.parent.matrixWorld.clone().invert().multiply(shin.matrixWorld.clone().multiply(rel))
      m.decompose(foot.position, foot.quaternion, foot.scale)
    }
  }
  for (const side of ['L', 'R']) {
    const at = (n) => { group.updateMatrixWorld(true); return B(n + side).getWorldPosition(V()) }
    const palmNormal = () => {
      const f = at('Middle1').sub(at('Wrist')).normalize()
      const n = at('Index2').sub(at('Pinky2')).cross(f).normalize()
      return { f, n: side === 'L' ? n.negate() : n }
    }
    if (palm[side]) {
      // Roll the hand about the forearm until the palm faces the wanted way.
      const { f, n } = palmNormal()
      const flat = (v) => v.addScaledVector(f, -v.dot(f)).normalize()
      const from = flat(n), to = flat(V(...palm[side]))
      const ang = Math.atan2(V().crossVectors(from, to).dot(f), from.dot(to))
      turn(root, B(`Wrist${side}`), new THREE.Quaternion().setFromAxisAngle(f, ang))
    }
    if (grip[side]) {
      const { f, n } = palmNormal()
      const ax = V().crossVectors(f, n).normalize()
      for (const k of ['Index', 'Middle', 'Ring', 'Pinky']) for (const j of [1, 2, 3]) turn(root, B(`${k}${j}${side}`), new THREE.Quaternion().setFromAxisAngle(ax, grip[side] * [0.35, 1, 0.9][j - 1]))
    }
  }
  if (head) { turn(root, B('Neck'), EUL(head[0] * 0.4, head[1] * 0.4, (head[2] || 0) * 0.4)); turn(root, B('Head'), EUL(head[0] * 0.6, head[1] * 0.6, (head[2] || 0) * 0.6)) }
  group.scale.setScalar(c.height)
  group.updateMatrixWorld(true)
  mesh.skeleton.update()
  group.userData = { id, mesh, root, bone: B, seat: (c.sex === 'm' ? 0.44 : 0.436) * c.height }
  return group
}

/** Turn a placed person's head and neck toward a world point (clamped). */
export function lookAt(person, target, { max = 1.1, amount = 1 } = {}) {
  const { root, bone, mesh } = person.userData
  person.updateMatrixWorld(true)
  const h = person.worldToLocal(bone('Head').getWorldPosition(V()))
  const p = person.worldToLocal(V(...target))
  const d = p.sub(h.add(V(0, 0.1, 0)))
  // Where the head points now, so clips that already turn it are respected.
  const f = V(0, 0, 1)
  const yaw = THREE.MathUtils.clamp(Math.atan2(d.x, d.z) - Math.atan2(f.x, f.z), -max, max) * amount
  const pitch = THREE.MathUtils.clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.5, 0.5) * amount
  turn(root, bone('Neck'), EUL(pitch * 0.35, yaw * 0.4, 0))
  turn(root, bone('Head'), EUL(pitch * 0.65, yaw * 0.6, 0))
  person.updateMatrixWorld(true)
  mesh.skeleton.update()
}

// ── the cast ───────────────────────────────────────────────────────────────
const H = { black: '#241A17', dark: '#33211A', brown: '#5A3823', auburn: '#8A4526', grey: '#A9A199', silver: '#CFC8BE', salt: '#6E6660' }
const C = CLOTH
export const CAST = {
  // The person the story follows. Mustard kurti, terracotta dupatta, braid.
  meera: {
    sex: 'f', height: 0.94, hair: 'updo', sleeves: 'long', build: {}, head: { w: 1.02, s: 1.06 },
    skirt: { top: 1.12, bottom: 0.47, color: C.mustard, border: '#B9731F', borderH: 0.035, flare: 0.045 },
    colors: { skin: SKIN.tan, hair: H.black, top: C.mustard, bottom: C.cream, shoes: C.espresso },
    extras: { longHair: { color: H.black, length: 0.27, width: 0.098 }, dupatta: { color: C.terracotta, border: '#E9B25E' }, earrings: true },
    face: { smile: 1 },
  },
  arjun: {
    sex: 'm', height: 0.97, hair: 'spiky', top: 'hoodie', build: { chest: -0.03 }, head: { s: 1.05, w: 0.98 },
    colors: { skin: SKIN.brown, hair: H.black, top: C.sage, bottom: C.denim, shoes: C.cream, sole: '#FFFFFF' },
    face: { smile: 1.3 },
  },
  lakshmi: {
    sex: 'f', height: 0.87, hair: 'updo', build: { belly: 0.2, chest: 0.1, hips: 0.16, limbs: 0.008 }, stoop: 0.1, head: { s: 1.05, w: 1.07 },
    colors: { skin: SKIN.tan, hair: H.silver, top: '#8E3A3C', bottom: C.maroon, shoes: C.espresso },
    skirt: { top: 1.08, bottom: 0.07, color: C.maroon, border: '#E3B062', borderH: 0.07, flare: 0.025 },
    extras: { bun: { color: H.silver, y: -0.03 }, pallu: { color: '#8B343A', border: '#E3B062' }, glasses: { color: '#5A3A24' }, bindi: true, earrings: true },
    face: { brow: '#9C938A', smile: 1.1 },
  },
  harpreet: {
    sex: 'm', height: 1.0, top: 'jacket', build: { chest: 0.07, belly: 0.1, limbs: 0.006 }, head: { s: 1.05, w: 1.04 },
    colors: { skin: SKIN.wheat, hair: H.dark, top: C.navy, shirt: C.cream, bottom: C.sand, shoes: C.espresso, sole: C.espresso },
    extras: { turban: { color: C.terracotta }, beard: { color: H.dark, full: 0.9 } },
    face: { smile: 1 },
  },
  fatima: {
    sex: 'f', height: 0.95, sleeves: 'long', build: { hips: 0.04, chest: 0.02 }, head: { s: 1.05 },
    colors: { skin: SKIN.light, hair: H.dark, top: C.cream, bottom: C.espresso, shoes: C.rust },
    skirt: { top: 1.14, bottom: 0.42, color: C.cream, border: '#DCC7A3', borderH: 0.04, flare: 0.05 },
    extras: { scarf: { color: C.teal } },
    face: { smile: 1.1 },
  },
  ravi: {
    sex: 'm', height: 0.93, hair: 'balding', sleeves: 'long', stubble: 0.94, build: { belly: 0.36, chest: 0.16, hips: 0.18, limbs: 0.012 }, head: { s: 1.05, w: 1.09 },
    colors: { skin: SKIN.brown, hair: H.salt, top: C.sage, bottom: C.cream, shoes: C.espresso, sole: '#6A4A34' },
    skirt: { top: 1.02, bottom: 0.47, color: C.sage, flare: 0.03, border: '#78875F', borderH: 0.04 },
    extras: { glasses: { color: '#2E211B', round: false, r: 0.027 }, placket: { color: '#78875F' } },
    face: { smile: 1.2, brow: '#4A413C' },
  },
  amara: {
    sex: 'f', height: 0.99, top: 'dress', legs: 'dress', build: { hips: 0.08, chest: 0.04 }, head: { s: 1.05 },
    skirt: { top: 1.1, bottom: 0.44, color: C.terracotta, flare: 0.08 },
    colors: { skin: SKIN.deep, hair: '#1E1512', top: C.terracotta, belt: C.espresso, skirt: C.terracotta, shoes: C.cream },
    extras: { curls: { color: '#241815', size: 1.12 }, earrings: { color: '#E9B44A' } },
    face: { smile: 1.35, lips: '#8E3E36' },
  },
  kenji: {
    sex: 'm', height: 0.95, hair: 'swoop', top: 'jacket', build: { chest: -0.05, belly: -0.05, limbs: -0.003 }, head: { s: 1.05, w: 1.03 },
    colors: { skin: SKIN.light, hair: '#1D1918', top: C.denim, shirt: C.white, bottom: C.charcoal, shoes: C.cream, sole: '#FFFFFF' },
    face: { smile: 1 },
  },
  dev: {
    sex: 'm', height: 0.96, hair: 'swoop', build: { chest: 0.05, limbs: 0.003 }, head: { s: 1.05 },
    colors: { skin: SKIN.tan, hair: H.black, top: C.maroon, bottom: C.navy, shoes: C.mustard, sole: '#FFFFFF' },
    extras: { beard: { color: '#33231B' } },
    face: { smile: 1.3 },
  },
  elena: {
    sex: 'f', height: 0.97, hair: 'bob', sleeves: 'long', build: { chest: -0.02 }, head: { s: 1.05, w: 0.98 },
    colors: { skin: SKIN.fair, hair: H.auburn, top: C.cream, bottom: C.teal, shoes: C.rust },
    extras: { neckScarf: { color: C.mustard } },
    face: { smile: 1, brow: '#6B3A22', eyes: '#3E4A3A' },
  },
  george: {
    sex: 'm', height: 0.96, hair: 'swoop', top: 'jacket', stoop: 0.12, build: { belly: 0.17, chest: 0.03, hips: 0.05 }, head: { s: 1.05, w: 1.03 },
    colors: { skin: SKIN.fair, hair: H.silver, top: C.mustard, shirt: C.white, bottom: C.espresso, shoes: C.rust, sole: C.espresso },
    extras: { beard: { color: H.silver, full: 0.35 }, glasses: { color: '#6B4A30' } },
    face: { brow: '#B5ABA0', smile: 1 },
  },
  nisha: {
    sex: 'f', height: 0.91, hair: 'updo', sleeves: 'long', build: { belly: 0.2, chest: 0.15, hips: 0.24, limbs: 0.012 }, head: { s: 1.05, w: 1.08 },
    colors: { skin: SKIN.brown, hair: H.dark, top: C.teal, bottom: C.espresso, shoes: C.espresso },
    skirt: { top: 1.13, bottom: 0.3, color: '#A9553A', flare: 0.05 },
    extras: { longHair: { color: H.dark, length: 0.2, width: 0.1 }, glasses: { color: '#C98A3A', r: 0.028 } },
    face: { smile: 1.2 },
  },
  imran: {
    sex: 'm', height: 1.03, hair: 'swoop', sleeves: 'long', build: { chest: -0.05, belly: -0.06, limbs: -0.002 }, head: { s: 1.02, w: 0.95, h: 1.03 },
    colors: { skin: SKIN.wheat, hair: H.brown, top: C.cream, bottom: '#D9C4A2', shoes: C.rust, sole: C.espresso },
    skirt: { top: 1.02, bottom: 0.43, color: C.cream, flare: 0.03, border: C.teal, borderH: 0.04 },
    extras: { placket: { color: C.teal } },
    face: { smile: 1 },
  },
  tara: {
    sex: 'f', height: 0.89, hair: 'crop', build: { chest: -0.03, hips: -0.02 }, head: { s: 1.06 },
    colors: { skin: SKIN.brown, hair: H.black, top: C.rose, bottom: C.denim, shoes: C.white },
    extras: { earrings: { color: '#F0D9A8' } },
    face: { smile: 1.3 },
  },
}
