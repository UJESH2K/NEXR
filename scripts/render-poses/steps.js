// Four "getting started" illustrations: chunky, softly rounded objects.
import * as THREE from 'three'
import { CLOTH } from './cast.js'
import { renderer, base, terrain, mountains, lights, tree, floatingIsland, setSeed, beyondTexture, rr } from './stage.js'
import * as P from './props.js'

const V = (...a) => new THREE.Vector3(...a)
const mesh = (g, m) => new THREE.Mesh(g, m)
const ORANGE = '#EE5A08', CREAM = '#FBE0BC', ESPRESSO = '#3A2417', TEAL = '#2F6A62', APRICOT = '#FFC08A'
const glossy = (c, o = {}) => P.soft(c, { roughness: 0.42, ...o })

/** The little dusk world on the phone's screen. */
function screenWorld(aspect) {
  setSeed(5)
  const sunDir = V(0.05, 0.1, -1)
  const scene = base({ sunDir, sunSize: 0.12, glow: 0.9 })
  terrain(scene)
  mountains(scene, 16, 130)
  lights(scene, { sunDir, sunColor: '#FFB070', sunIntensity: 2.2, fill: 1.2, hemi: 1.3 })
  tree(scene, -2.6, -4, 1.0, 'pine', '#6F7F4E'); tree(scene, 2.9, -5, 1.1)
  tree(scene, -5, -11, 1.4); tree(scene, 6, -13, 1.6, 'pine', '#5F6B43')
  floatingIsland(scene, -6, 13, -45, 1.7); floatingIsland(scene, 8, 18, -55, 1.8)
  const cam = new THREE.PerspectiveCamera(46, aspect, 0.1, 1500)
  cam.position.set(0, 1.9, 7)
  cam.lookAt(0, 3.3, -6)
  const rt = new THREE.WebGLRenderTarget(Math.round(1400 * aspect), 1400, { samples: 4 })
  renderer.setRenderTarget(rt)
  renderer.render(scene, cam)
  renderer.setRenderTarget(null)
  rt.texture.generateMipmaps = false
  return rt.texture
}

function roundedPlane(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y)
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y)
  const g = new THREE.ShapeGeometry(s, 16), p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

/** A chunky phone, centred, screen toward +z. */
function phone(screenMaterial, w = 1.16, h = 2.2) {
  const g = new THREE.Group()
  const body = (ww, hh, d, r, m) => {
    const s = new THREE.Shape(), x = ww / 2, y = hh / 2
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2)
    s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5)
    const e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.05, bevelSegments: 8, curveSegments: 20 })
    e.translate(0, 0, -d / 2)
    return mesh(e, m)
  }
  g.add(body(w, h, 0.1, 0.17, glossy(ESPRESSO)))
  const rim = body(w + 0.015, h + 0.015, 0.035, 0.175, glossy(ORANGE))
  g.add(rim)
  g.add(P.at(mesh(roundedPlane(w - 0.02, h - 0.02, 0.15), screenMaterial), 0, 0, 0.103))
  g.add(P.at(mesh(P.roundBox(0.26, 0.055, 0.02, 0.01), glossy(ESPRESSO)), 0, h / 2 - 0.095, 0.108))
  g.add(P.at(mesh(P.roundBox(0.03, 0.26, 0.05, 0.012), glossy(ORANGE)), w / 2 + 0.05, 0.35, 0))
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true })
  return g
}

/** Soft contact shadow on the invisible floor. */
function floorShadow(scene, x, z, rx, rz, a = 0.42) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 126)
  for (let i = 0; i <= 12; i++) { const t = i / 12; gr.addColorStop(t, `rgba(58,30,14,${(a * (1 - t) ** 2 * (1 + 2 * t)).toFixed(3)})`) }
  g.fillStyle = gr
  g.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  const m = mesh(new THREE.PlaneGeometry(rx * 2, rz * 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }))
  m.rotation.x = -Math.PI / 2
  m.position.set(x, 0.002, z)
  m.renderOrder = -1
  scene.add(m)
}

function cam3q(yaw = 0.42, pitch = 0.2, dist = 9, y = 1.25, fov = 22) {
  const c = new THREE.PerspectiveCamera(fov, 1, 0.1, 60)
  c.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, y + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist)
  c.lookAt(0, y, 0)
  return c
}

/** A fully rounded bar. */
function pill(w, h, d, c) {
  const g = new THREE.CapsuleGeometry(h / 2, w - h, 10, 28)
  g.rotateZ(Math.PI / 2)
  g.scale(1, 1, d / h)
  return mesh(g, glossy(c))
}

function fatArrow(s = 1) {
  const a = new THREE.Shape()
  a.moveTo(-0.17, 0.52); a.lineTo(0.17, 0.52); a.lineTo(0.17, 0.02); a.lineTo(0.42, 0.02); a.lineTo(0, -0.46); a.lineTo(-0.42, 0.02); a.lineTo(-0.17, 0.02); a.closePath()
  const g = new THREE.ExtrudeGeometry(a, { depth: 0.16, bevelEnabled: true, bevelSize: 0.075, bevelThickness: 0.075, bevelSegments: 10, curveSegments: 12 })
  g.translate(0, 0, -0.08)
  const m = mesh(g, glossy(ORANGE))
  m.castShadow = true
  m.scale.setScalar(s)
  return m
}

export const STEPS = {
  download(scene, { studio }) {
    const tex = screenWorld(1.14 / 2.18)
    studio(scene, { size: 2.6, target: [0, 1.2, 0], hemi: 1.1 })
    const ph = phone(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }))
    ph.position.set(0, 1.19, 0)
    ph.rotation.set(-0.1, 0, 0)
    scene.add(ph)
    const ar = fatArrow(1.0)
    ar.position.set(0.04, 1.78, 0.5)
    ar.rotation.set(-0.1, -0.12, 0.0)
    scene.add(ar)
    // Tray it lands in, and two little sparks of motion.
    const tray = P.group()
    const bar = (w, h, x, y) => { const b = mesh(P.roundBox(w, h, 0.2, 0.09), glossy(CREAM)); b.position.set(x, y, 0); b.castShadow = true; tray.add(b) }
    bar(1.1, 0.18, 0, 0); bar(0.18, 0.36, -0.46, 0.09); bar(0.18, 0.36, 0.46, 0.09)
    tray.position.set(0.02, 0.92, 0.42)
    tray.rotation.x = -0.1
    scene.add(tray)
    for (const [x, y, z, r, c] of [[-0.98, 1.9, 0.25, 0.1, TEAL], [0.98, 2.42, 0.0, 0.075, APRICOT], [-0.84, 0.55, 0.4, 0.065, ORANGE]]) scene.add(P.at(mesh(new THREE.SphereGeometry(r, 28, 20), glossy(c)), x, y, z))
    floorShadow(scene, 0, 0.1, 1.25, 0.62)
    return { cam: cam3q(-0.42, 0.13, 9, 1.28, 18.5), exposure: 1.0 }
  },

  login(scene, { studio }) {
    studio(scene, { size: 2.6, target: [0, 1.2, 0], hemi: 1.1 })
    const ph = phone(glossy('#F3C997', { roughness: 0.85 }))
    const add = (o, x, y, z = 0.12) => { o.position.set(x, y, z); o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true }); ph.add(o) }
    // A friendly round face-less avatar badge, two fields, a button: no text.
    add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 40).rotateX(Math.PI / 2), glossy(TEAL)), 0, 0.62)
    add(mesh(new THREE.SphereGeometry(0.07, 24, 18), glossy(CREAM)), 0, 0.67, 0.16)
    const sh = mesh(new THREE.SphereGeometry(0.115, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), glossy(CREAM))
    sh.scale.z = 0.5
    add(sh, 0, 0.495, 0.15)
    add(pill(0.94, 0.25, 0.14, '#FFF3E0'), 0, 0.17)
    add(pill(0.94, 0.25, 0.14, '#FFF3E0'), 0, -0.17)
    add(pill(0.42, 0.06, 0.04, '#D9A867'), -0.15, 0.17, 0.19)
    for (let i = 0; i < 5; i++) add(mesh(new THREE.SphereGeometry(0.036, 18, 14), glossy(ESPRESSO)), -0.31 + i * 0.125, -0.17, 0.19)
    add(pill(0.94, 0.27, 0.17, ORANGE), 0, -0.56)
    ph.position.set(-0.22, 1.19, -0.1)
    ph.rotation.set(-0.1, 0, 0)
    scene.add(ph)
    // The padlock leaning on it.
    const lock = new THREE.Group()
    const bodyL = mesh(P.roundBox(0.86, 0.72, 0.36, 0.15, 7), glossy(ORANGE))
    bodyL.position.y = 0.36
    lock.add(bodyL)
    const pts = [V(-0.24, 0.6, 0), V(-0.24, 0.72, 0)]
    for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 - i / 14); pts.push(V(Math.cos(a) * 0.24, 0.84 + Math.sin(a) * 0.24, 0)) }
    pts.push(V(0.24, 0.72, 0), V(0.24, 0.6, 0))
    lock.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.072, 20), glossy(CREAM)))
    lock.add(P.at(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 30).rotateX(Math.PI / 2), glossy(ESPRESSO)), 0, 0.42, 0.175))
    lock.add(P.at(mesh(P.roundBox(0.075, 0.2, 0.05, 0.02), glossy(ESPRESSO)), 0, 0.29, 0.175))
    lock.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true })
    lock.position.set(0.62, 0.0, 0.62)
    lock.rotation.set(-0.06, -0.12, 0.13)
    scene.add(lock)
    for (const [x, y, z, r, c] of [[0.86, 2.2, 0, 0.09, TEAL], [-1.12, 0.62, 0.3, 0.075, ORANGE]]) scene.add(P.at(mesh(new THREE.SphereGeometry(r, 28, 20), glossy(c)), x, y, z))
    floorShadow(scene, 0.05, 0.2, 1.45, 0.75)
    return { cam: cam3q(-0.36, 0.14, 9, 1.24, 18.5), exposure: 0.95 }
  },

  avatar(scene, { studio, makePerson, lookAt }) {
    studio(scene, { size: 2.4, target: [0, 1.1, 0] })
    const disc = (r, h, y, c) => { const m = mesh(new THREE.CylinderGeometry(r, r, h, 72), glossy(c)); m.position.y = y; m.castShadow = m.receiveShadow = true; scene.add(m); const e = mesh(new THREE.TorusGeometry(r, h / 2, 14, 90), glossy(c)); e.rotation.x = Math.PI / 2; e.position.y = y; e.castShadow = true; scene.add(e) }
    disc(0.82, 0.16, 0.08, CREAM)
    disc(0.6, 0.14, 0.23, ORANGE)
    const p = makePerson('arjun', { clip: 'IdleNeutral', t: 0.4, aim: { UpperArmL: [0.55, -0.8, 0.2], LowerArmL: [0.55, 0.35, 0.75], UpperArmR: [-0.3, -0.95, 0.05], LowerArmR: [-0.12, -0.93, 0.3] }, palm: { L: [0, 1, 0.1] } })
    p.scale.multiplyScalar(1.02)
    p.position.y = 0.3
    p.rotation.y = 0.1
    scene.add(p)
    lookAt(p, [1.6, 1.9, 5], { amount: 0.8 })
    // Heads to choose from, each on its own floating disc.
    const heads = [['amara', -1.0, 1.72, 0.25, TEAL, 0.3], ['harpreet', 1.02, 2.0, 0.05, '#F0B774', -0.22], ['elena', 1.08, 1.02, 0.35, '#8FA07A', -0.25]]
    for (const [id, x, y, z, c, ry] of heads) {
      const g = new THREE.Group()
      const back = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.07, 60).rotateX(Math.PI / 2), glossy(c))
      const ring = mesh(new THREE.TorusGeometry(0.36, 0.045, 14, 72), glossy(CREAM))
      back.castShadow = ring.castShadow = back.receiveShadow = true
      g.add(back, ring)
      const h = makePerson(id, { clip: 'IdleNeutral', t: 0.3 })
      h.userData.mesh.material = h.userData.mesh.material.clone()
      const hy = h.userData.bone('Head').getWorldPosition(V())
      h.position.set(-hy.x * 1.0, -hy.y - 0.075, 0.06 - hy.z)
      const wrap = new THREE.Group()
      wrap.add(h)
      wrap.scale.setScalar(1.12)
      g.add(wrap)
      g.position.set(x, y, z)
      g.rotation.y = ry
      scene.add(g)
      // Keep only what fits the badge: clip everything below the shoulders and
      // outside its circle.
      g.updateMatrixWorld(true)
      const planes = []
      for (let i = 0; i < 14; i++) {
        const a = Math.PI + (i / 13) * Math.PI, d = V(Math.cos(a), Math.sin(a), 0).applyQuaternion(g.quaternion)
        planes.push(new THREE.Plane().setFromNormalAndCoplanarPoint(d.clone().negate(), g.position.clone().addScaledVector(d, 0.335)))
      }
      h.userData.mesh.material.clippingPlanes = planes
      h.userData.mesh.castShadow = false
    }
    renderer.localClippingEnabled = true
    // Colour swatches orbiting on the free side.
    for (const [x, y, z, c, r] of [[-1.2, 0.98, 0.5, ORANGE, 0.125], [-0.96, 0.7, 0.72, TEAL, 0.105], [-1.3, 0.68, 0.45, CLOTH.mustard, 0.085]]) { const m = mesh(new THREE.SphereGeometry(r, 32, 24), glossy(c)); m.castShadow = true; scene.add(P.at(m, x, y, z)) }
    floorShadow(scene, 0, 0.12, 1.3, 0.8)
    return { cam: cam3q(0.0, 0.13, 9, 1.2, 19.4), exposure: 0.98 }
  },

  journey(scene, { studio, makePerson }) {
    const tex = beyondTexture()
    studio(scene, { size: 2.6, target: [0, 1.1, 0] })
    const pt = new THREE.Group()
    pt.add(P.at(mesh(new THREE.CircleGeometry(0.98, 90), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), 0, 1.24, 0))
    pt.add(P.at(mesh(new THREE.TorusGeometry(0.985, 0.045, 16, 100), P.lit('#FFE0B0')), 0, 1.24, 0.03))
    pt.add(P.at(mesh(new THREE.TorusGeometry(1.1, 0.14, 24, 110), glossy(ORANGE)), 0, 1.24, 0))
    pt.position.set(0.36, 0.0, -0.5)
    pt.rotation.y = -0.3
    pt.traverse((o) => { if (o.isMesh && o.geometry.type === 'TorusGeometry') o.castShadow = o.receiveShadow = true })
    scene.add(pt)
    const base2 = mesh(P.roundBox(1.35, 0.2, 0.62, 0.09, 6), glossy(CREAM))
    base2.position.set(0.36, 0.1, -0.5)
    base2.rotation.y = -0.3
    base2.castShadow = base2.receiveShadow = true
    scene.add(base2)
    const step = (x, y, z, r, c) => { const m = mesh(new THREE.CylinderGeometry(r, r, 0.15, 60), glossy(c)); m.position.set(x, y - 0.075, z); m.castShadow = m.receiveShadow = true; scene.add(m); const e = mesh(new THREE.TorusGeometry(r, 0.075, 14, 72), glossy(c)); e.rotation.x = Math.PI / 2; e.position.copy(m.position); e.castShadow = true; scene.add(e) }
    step(-1.0, 0.15, 0.98, 0.22, CREAM); step(-0.42, 0.16, 0.62, 0.27, TEAL); step(0.12, 0.19, 0.2, 0.22, CREAM)
    const p = makePerson('meera', { clip: 'Walk', t: 0.42, aim: { UpperArmL: [0.25, -0.75, 0.6], LowerArmL: [0.2, 0.15, 0.95], UpperArmR: [-0.3, -0.95, -0.15], LowerArmR: [-0.12, -0.85, 0.4] }, palm: { L: [-0.2, 0.2, 1] }, head: [0, -0.35, 0] })
    p.scale.multiplyScalar(0.98)
    p.position.set(-0.52, 0.17, 0.72)
    p.rotation.y = 1.22
    scene.add(p)
    const pl = new THREE.PointLight('#FFD3A0', 2.5, 4, 2)
    pl.position.set(0.1, 1.3, 0.25)
    scene.add(pl)
    setSeed(8)
    for (let i = 0; i < 7; i++) { const a = rr(-0.4, 2.2), r = rr(1.6, 1.75); const m = mesh(new THREE.SphereGeometry(rr(0.025, 0.05), 18, 14), glossy(i % 2 ? APRICOT : ORANGE)); m.position.set(0.34 + Math.cos(a) * r * 0.8, 1.3 + Math.sin(a) * r * 0.78, -0.3); scene.add(m) }
    floorShadow(scene, 0.02, 0.2, 1.45, 1.0, 0.4)
    return { cam: cam3q(-0.05, 0.13, 9, 1.24, 19.6), exposure: 0.98 }
  },
}
