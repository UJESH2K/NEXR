// Furniture and small things for the MeloWorld scenes. Units are metres.
import * as THREE from 'three'
import { C, std, facet, shadowed, glowSprite, rr } from './stage.js'

const mesh = (g, m) => new THREE.Mesh(g, m)
export const soft = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...extra })
export const lit = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false })
export const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o }
export const group = (...a) => { const g = new THREE.Group(); g.add(...a); return g }

/** A box with properly rounded edges. */
export function roundBox(w, h, d, r = 0.04, seg = 5) {
  r = Math.min(r, w / 2, h / 2, d / 2)
  const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2)
  const P = g.attributes.position, p = new THREE.Vector3(), q = new THREE.Vector3()
  // Pull the grid toward the edges, so corners are round and faces flat.
  for (let i = 0; i < P.count; i++) {
    p.fromBufferAttribute(P, i)
    const f = (v, s) => { const t = Math.abs(v / (s / 2)); const e = s / 2 - r; return Math.sign(v) * (t < 0.2 ? (t / 0.2) * e : e + ((t - 0.2) / 0.8) * r) }
    p.set(f(p.x, w), f(p.y, h), f(p.z, d))
    q.set(THREE.MathUtils.clamp(p.x, -w / 2 + r, w / 2 - r), THREE.MathUtils.clamp(p.y, -h / 2 + r, h / 2 - r), THREE.MathUtils.clamp(p.z, -d / 2 + r, d / 2 - r))
    p.sub(q)
    if (p.lengthSq() > 1e-12) p.normalize().multiplyScalar(r)
    p.add(q)
    P.setXYZ(i, p.x, p.y, p.z)
  }
  g.computeVertexNormals()
  return g
}

export function logSeat(len = 1.4, top = 0.4) {
  const r = 0.2
  const g = new THREE.Group()
  const bark = mesh(facet(new THREE.CylinderGeometry(r, r * 1.05, len, 9, 3), 0.012), std('#5A3620'))
  bark.rotation.z = Math.PI / 2
  g.add(bark)
  for (const k of [-1, 1]) {
    const cap = mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.02, 9), std('#C08A58'))
    cap.rotation.z = Math.PI / 2
    cap.position.x = k * (len / 2 + 0.003)
    g.add(cap)
  }
  g.position.y = top - r
  return shadowed(group(g))
}

export function wheelchair() {
  // Seat top at 0.49. Faces +z, hips over the origin.
  const g = new THREE.Group()
  const frame = soft('#3B4A52', { roughness: 0.45, metalness: 0.3 }), rubber = soft('#2A2220'), pad = soft('#2F5D57'), rim = soft('#D9C8AE', { metalness: 0.4, roughness: 0.4 })
  const bar = (a, b, r = 0.014, m = frame) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A)
    const o = mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), m)
    o.position.copy(A).add(B).multiplyScalar(0.5)
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
    return o
  }
  for (const k of [-1, 1]) {
    const w = new THREE.Group()
    w.add(mesh(new THREE.TorusGeometry(0.3, 0.022, 10, 44), rubber), mesh(new THREE.TorusGeometry(0.262, 0.009, 8, 40), rim))
    const hr = mesh(new THREE.TorusGeometry(0.275, 0.009, 8, 40), rim)
    hr.position.z = k * 0.035
    w.add(hr, mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12).rotateX(Math.PI / 2), frame))
    for (let i = 0; i < 10; i++) { const s = mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.53, 4), rim); s.rotation.z = (i / 10) * Math.PI; w.add(s) }
    w.rotation.y = Math.PI / 2
    w.position.set(k * 0.285, 0.322, -0.06)
    g.add(w)
    const c = mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), rubber)
    c.rotation.y = Math.PI / 2
    c.position.set(k * 0.22, 0.078, 0.36)
    g.add(c)
    g.add(bar([k * 0.22, 0.44, -0.2], [k * 0.22, 0.44, 0.34]), bar([k * 0.22, 0.44, 0.34], [k * 0.19, 0.1, 0.5]), bar([k * 0.22, 0.44, 0.3], [k * 0.22, 0.1, 0.36]))
    g.add(bar([k * 0.22, 0.2, -0.2], [k * 0.22, 0.95, -0.24]), bar([k * 0.22, 0.95, -0.24], [k * 0.22, 0.95, -0.36], 0.018, rubber))
    g.add(bar([k * 0.22, 0.44, 0.1], [k * 0.22, 0.66, 0.1]))
    g.add(at(mesh(roundBox(0.055, 0.035, 0.3, 0.015), rubber), k * 0.235, 0.67, 0.0))
    g.add(at(mesh(roundBox(0.14, 0.018, 0.17, 0.008), frame), k * 0.1, 0.075, 0.52))
  }
  g.add(at(mesh(roundBox(0.42, 0.07, 0.46, 0.03), pad), 0, 0.452, 0.06))
  const back = mesh(roundBox(0.42, 0.42, 0.045, 0.02), pad)
  back.position.set(0, 0.72, -0.225)
  back.rotation.x = -0.05
  g.add(back)
  return shadowed(g)
}

export function armchair(color = '#B5583A', legs = '#4A2F1E', w = 0.78) {
  // Seat top at 0.43, facing +z.
  const g = new THREE.Group(), m = soft(color), d = soft(new THREE.Color(color).multiplyScalar(0.88))
  g.add(at(mesh(roundBox(w - 0.2, 0.17, 0.62, 0.06), m), 0, 0.345, 0.08))
  g.add(at(mesh(roundBox(w, 0.16, 0.7, 0.06), d), 0, 0.22, 0.02))
  const b = mesh(roundBox(w - 0.06, 0.72, 0.2, 0.09), m)
  b.position.set(0, 0.62, -0.3)
  b.rotation.x = -0.12
  g.add(b)
  for (const k of [-1, 1]) {
    g.add(at(mesh(roundBox(0.15, 0.36, 0.66, 0.07), d), k * (w / 2 - 0.06), 0.4, 0.02))
    for (const z of [-0.24, 0.28]) g.add(at(mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.16, 8), soft(legs)), k * (w / 2 - 0.1), 0.08, z))
  }
  return shadowed(g)
}
export const sofa = (color, w = 1.9) => armchair(color, '#4A2F1E', w)

export function stool(color = '#C98A4E', top = 0.42, r = 0.2) {
  const g = new THREE.Group()
  g.add(at(mesh(new THREE.CylinderGeometry(r, r * 0.95, 0.07, 24), soft(color)), 0, top - 0.035, 0))
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2, l = mesh(new THREE.CylinderGeometry(0.016, 0.02, top, 8), soft('#4A2F1E'))
    l.position.set(Math.cos(a) * r * 0.75, top / 2 - 0.03, Math.sin(a) * r * 0.75)
    l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * -0.12)
    g.add(l)
  }
  return shadowed(g)
}

export function chair(color = '#8A5A36', seat = 0.43) {
  const g = new THREE.Group(), m = soft(color)
  g.add(at(mesh(roundBox(0.42, 0.05, 0.42, 0.02), m), 0, seat - 0.025, 0.02))
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(at(mesh(new THREE.CylinderGeometry(0.018, 0.015, z < 0 ? 0.92 : seat, 8), m), x * 0.18, z < 0 ? 0.46 : seat / 2, 0.02 + z * 0.18))
  g.add(at(mesh(roundBox(0.4, 0.2, 0.03, 0.012), m), 0, 0.8, -0.165))
  return shadowed(g)
}

export function roundTable(r = 0.45, h = 0.42, color = '#9A6440') {
  const g = new THREE.Group(), m = soft(color)
  g.add(at(mesh(new THREE.CylinderGeometry(r, r * 0.97, 0.05, 36), m), 0, h - 0.025, 0))
  g.add(at(mesh(new THREE.CylinderGeometry(0.05, 0.07, h, 12), m), 0, h / 2, 0))
  g.add(at(mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.55, 0.03, 24), m), 0, 0.015, 0))
  return shadowed(g)
}

export function mug(color = C.cream) {
  const g = group(at(mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.08, 16), soft(color)), 0, 0.04, 0))
  const h = mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 14), soft(color))
  h.position.set(0.042, 0.042, 0)
  g.add(h, at(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 14), soft('#5A341E')), 0, 0.079, 0))
  return shadowed(g)
}
export function book(color, w = 0.17, h = 0.03, d = 0.23) {
  return shadowed(group(mesh(roundBox(w, h, d, 0.006), soft(color)), at(mesh(new THREE.BoxGeometry(w * 0.97, h * 0.72, d * 0.96), soft('#F3E8D4')), w * 0.022, 0, 0)))
}

export function plant(s = 1, pot = '#B5653E', kind = 'leaf') {
  const g = new THREE.Group()
  g.add(at(mesh(new THREE.CylinderGeometry(0.17, 0.125, 0.3, 18), soft(pot)), 0, 0.15, 0), at(mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.02, 18), soft('#3A2416')), 0, 0.29, 0))
  const cols = ['#6F7F4E', '#7E8A58', '#5B6C44', '#8A9560']
  const n = kind === 'tall' ? 11 : 15
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, up = rr(0.45, 1.05), len = kind === 'tall' ? rr(0.75, 1.15) : rr(0.38, 0.62)
    const L = new THREE.SphereGeometry(1, 10, 8)
    const P = L.attributes.position
    for (let k = 0; k < P.count; k++) { const y = (P.getY(k) + 1) / 2; P.setXYZ(k, P.getX(k) * len * 0.15 * (1.25 - y * 0.7), y * len, P.getZ(k) * 0.012 + y * y * len * 0.32) }
    L.computeVertexNormals()
    const l = mesh(L, soft(cols[i % 4]))
    l.position.y = 0.28
    l.rotation.set(0, a, 0)
    const w = new THREE.Group()
    l.rotation.order = 'YXZ'
    l.rotation.x = 0.95 - up * 0.75
    w.add(l)
    g.add(w)
  }
  g.scale.setScalar(s)
  return shadowed(g)
}

export function floorLamp(h = 1.6, light = 6) {
  const g = new THREE.Group()
  g.add(at(mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.03, 24), soft('#3A2618')), 0, 0.015, 0), at(mesh(new THREE.CylinderGeometry(0.012, 0.012, h, 8), soft('#3A2618')), 0, h / 2, 0))
  shadowed(g)
  g.add(at(mesh(new THREE.CylinderGeometry(0.15, 0.21, 0.26, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#FFD9A0', side: THREE.DoubleSide, toneMapped: false })), 0, h, 0))
  const gl = glowSprite('rgba(255,180,100,0.75)', 1.25, 0.45, true)
  gl.position.set(0, h, 0.02)
  g.add(gl)
  const p = new THREE.PointLight('#FFBE80', light, 6, 2)
  p.position.set(0, h - 0.05, 0.1)
  g.add(p)
  return g
}

export function pendant(y = 2.1, light = 8, r = 0.2) {
  const g = new THREE.Group()
  g.add(at(mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 6), soft('#3A2618')), 0, y + 0.7, 0))
  g.add(at(mesh(new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), soft('#C25F38', { side: THREE.DoubleSide })), 0, y - 0.03, 0))
  g.add(at(mesh(new THREE.SphereGeometry(r * 0.42, 18, 12), lit('#FFE2B0')), 0, y, 0))
  const gl = glowSprite('rgba(255,190,110,0.8)', 1.1, 0.45, true)
  gl.position.set(0, y - 0.02, 0.05)
  g.add(gl)
  const p = new THREE.PointLight('#FFC184', light, 7, 2)
  p.position.y = y - 0.15
  g.add(p)
  return g
}

/** Rounded speech bubble with a tail; blank on purpose. */
export function speechBubble(color, w = 0.62, h = 0.4, tail = -1) {
  const r = 0.15, s = new THREE.Shape(), t = tail
  s.moveTo(-w / 2 + r, -h / 2)
  if (t < 0) { s.lineTo(-0.06, -h / 2); s.lineTo(-0.15, -h / 2 - 0.14); s.lineTo(0.08, -h / 2) } else { s.lineTo(-0.08, -h / 2); s.lineTo(0.15, -h / 2 - 0.14); s.lineTo(0.06, -h / 2) }
  s.lineTo(w / 2 - r, -h / 2)
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r)
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2)
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r)
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 12 })
  g.translate(0, 0, -0.03)
  return mesh(g, soft(color, { roughness: 0.5, emissive: color, emissiveIntensity: 0.3 }))
}

/** A glowing ring on a low rock plinth. Pass a texture for the view inside. */
export function portal(map, { r = 1.44, tube = 0.12, plinth = true, disc = true } = {}) {
  const g = new THREE.Group(), y = r + 0.3
  g.add(at(mesh(new THREE.TorusGeometry(r + 0.06, tube, 18, 90), lit('#FFC07E')), 0, y, 0))
  if (disc) g.add(at(mesh(new THREE.CircleGeometry(r, 80), new THREE.MeshBasicMaterial({ map, toneMapped: false, side: THREE.DoubleSide })), 0, y, 0))
  if (plinth) {
    const p = mesh(facet(new THREE.CylinderGeometry(r * 0.72, r * 0.85, 0.3, 9), 0.03), std(C.rock))
    p.position.y = 0.06
    p.scale.z = 0.55
    g.add(shadowed(p))
  }
  return g
}
