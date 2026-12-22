// Transparent renders: people cutouts and the step illustrations.
// Driven by people.py through window.renderPerson / renderStep.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { loadPeople, makePerson, lookAt, CLOTH } from './cast.js'
import { renderer } from './stage.js'
import * as P from './props.js'
import { STEPS } from './steps.js'

const V = (...a) => new THREE.Vector3(...a)
renderer.setClearColor(0x000000, 0)
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture

/** The same warm studio light for every cutout; lights stay with the camera. */
export function studio(scene, { size = 2, target = [0, 0.9, 0], hemi = 1.0 } = {}) {
  scene.environment = env
  scene.environmentIntensity = 0.3
  scene.add(new THREE.HemisphereLight('#FFEBD6', '#6A4632', hemi))
  const add = (c, i, x, y, z) => {
    const l = new THREE.DirectionalLight(c, i)
    l.position.set(target[0] + x, target[1] + y, target[2] + z)
    l.target.position.set(...target)
    scene.add(l, l.target)
    return l
  }
  const key = add('#FFE9D2', 2.5, -3.2, 4.2, 5)
  key.castShadow = true
  key.shadow.mapSize.set(4096, 4096)
  Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 20 })
  key.shadow.normalBias = 0.015
  key.shadow.radius = 5
  add('#D4E2EE', 0.7, 4, 1.2, 4)
  add('#FFB070', 1.8, -4, 3, -5)
  add('#FFD9B0', 1.2, 4.5, 2.5, -4.5)
}

function hold(root, person, side, obj, off, rot = [0, 0, 0]) {
  const m = person.userData.bone(`Middle1${side}`).getWorldPosition(V())
  obj.position.copy(m).add(V(...off))
  obj.rotation.set(...rot)
  root.add(obj)
}
const N = { clip: 'IdleNeutral' }
// Directions are in the person's own frame: x = their left, y = up, z = ahead.
const HIP_L = { UpperArmL: [0.8, -0.58, -0.2], LowerArmL: [-0.8, -0.58, 0.16] }
const PEOPLE = {
  'person-1': ['meera', { clip: 'Wave', t: 0.7, legs: 'IdleNeutral', head: [0, 0, 0.07] }, 0.1],
  // One hand in the hoodie's front pocket, a small hello with the other.
  'person-2': ['arjun', { ...N, t: 0.4, aim: { UpperArmR: [-0.42, -0.88, 0.12], LowerArmR: [-0.28, 0.72, 0.62], UpperArmL: [0.36, -0.93, -0.12], LowerArmL: [-0.62, -0.62, 0.3] }, palm: { R: [0.1, 0, 1], L: [0, 0, -1] }, grip: { R: 0.12, L: 1.1 }, head: [0.02, 0, -0.06] }, 0.24],
  'person-3': ['fatima', { ...N, t: 0.7, wear: { backpack: { color: CLOTH.rust } }, aim: { UpperArmL: [0.42, -0.9, -0.05], LowerArmL: [-0.3, 0.5, 0.8], UpperArmR: [-0.26, -0.96, 0.05], LowerArmR: [0.1, -0.7, 0.7] }, palm: { L: [-0.5, 0, -0.85], R: [1, 0.2, 0] }, grip: { L: 0.8, R: 0.6 } }, -0.22,
    (g, p) => hold(g, p, 'R', P.group(P.at(P.book(CLOTH.mustard, 0.19, 0.035, 0.25), 0, 0, 0), P.at(P.book(CLOTH.maroon, 0.18, 0.03, 0.24), 0, 0.034, 0)), [0.06, 0.045, 0.0], [0.35, -0.1, 1.45])],
  'person-4': ['harpreet', { ...N, t: 0.3, aim: { UpperArmR: [-0.62, -0.76, 0.16], LowerArmR: [0.8, 0.46, 0.4], UpperArmL: [0.24, -0.97, 0.0], LowerArmL: [0.12, -0.95, 0.25] }, palm: { R: [0, 0, -1] }, grip: { R: 0.2 }, head: [0.03, 0, 0.05] }, 0.2],
  'person-5': ['lakshmi', { ...N, t: 0.5, aim: { UpperArmR: [-0.4, -0.9, 0.1], LowerArmR: [0.08, 0.28, 0.95], UpperArmL: [0.3, -0.94, 0.05], LowerArmL: [0.1, -0.9, 0.35] }, palm: { R: [1, 0.05, 0.1] }, grip: { R: 0.7 }, head: [-0.02, 0, 0.06] }, 0.18,
    (g, p) => { const m = P.mug(CLOTH.teal); m.scale.setScalar(1.15); hold(g, p, 'R', m, [0.055, -0.03, 0.045], [0, -0.3, 0]) }],
  'person-6': ['elena', { ...N, t: 0.2, wear: { headset: { up: true } }, aim: { ...HIP_L, UpperArmR: [-0.24, -0.97, 0.02], LowerArmR: [-0.1, -0.94, 0.32] }, palm: { L: [-0.6, -0.3, -0.7] }, grip: { L: 0.5 }, head: [0, 0, -0.05] }, -0.18],
  'person-7': ['george', { ...N, t: 0.6, aim: { UpperArmR: [-0.38, -0.88, 0.26], LowerArmR: [-0.42, 0.18, 0.88], UpperArmL: [0.22, -0.97, 0.02], LowerArmL: [0.08, -0.93, 0.32] }, palm: { R: [0.2, 1, 0.15] }, grip: { R: 0.1 }, head: [0.02, 0, 0.06] }, 0.2],
  'person-8': ['amara', { ...N, t: 0.9, aim: { ...HIP_L, UpperArmR: [-0.24, -0.97, 0.02], LowerArmR: [-0.14, -0.94, 0.3] }, palm: { L: [-0.6, -0.3, -0.7] }, grip: { L: 0.5 }, head: [-0.03, 0.05, 0.06] }, -0.24],
}

function shoot(scene, cam, w, h, exposure = 1.0) {
  renderer.setSize(w, h, false)
  renderer.toneMappingExposure = exposure
  cam.aspect = w / h
  cam.updateProjectionMatrix()
  renderer.render(scene, cam)
  renderer.render(scene, cam)
  return renderer.domElement.toDataURL('image/png')
}

window.renderPerson = (name) => {
  const [id, pose, yaw, extra] = PEOPLE[name]
  const scene = new THREE.Scene()
  studio(scene)
  const g = new THREE.Group()
  const p = makePerson(id, pose)
  g.add(p)
  g.updateMatrixWorld(true)
  lookAt(p, [-Math.sin(yaw) * 6, 1.55, Math.cos(yaw) * 6], { amount: 0.75 })
  if (extra) extra(g, p)
  g.rotation.y = yaw
  scene.add(g)
  const cam = new THREE.PerspectiveCamera(17, 1, 0.1, 50)
  cam.position.set(0, 1.12, 7.4)
  cam.lookAt(0, 0.93, 0)
  return shoot(scene, cam, 2600, 2600, 0.95)
}

window.renderStep = (name) => {
  const scene = new THREE.Scene()
  const { cam, exposure } = STEPS[name](scene, { studio, makePerson, lookAt })
  // Rendered wide on purpose; people.py re-frames it with an even margin.
  cam.fov *= 1.35
  return shoot(scene, cam, 2800, 2800, exposure ?? 1)
}

window.ready = loadPeople().then(() => ({ people: Object.keys(PEOPLE), steps: Object.keys(STEPS) }))
