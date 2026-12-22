// Renders the NEXR character in one held pose to a transparent PNG.
// Driven by render.py through window.renderShot(); see README.md.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { loadCharacter, variantMaterial, setBodyMaterial, poseTime, findBone } from './common.js'

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  premultipliedAlpha: false,
  preserveDrawingBuffer: true,
  antialias: false, // we supersample 2x and downscale in python instead
})
renderer.setPixelRatio(1)
renderer.setClearColor(0x000000, 0)
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.0
document.body.appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.background = null

// Soft neutral studio reflections, mostly so the glossy visor/glass parts
// have something to reflect instead of rendering as flat black.
const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.35

const camera = new THREE.PerspectiveCamera(20, 1, 0.001, 1000)

// ── Studio portrait lighting. Lights are parented to the camera rig so they
// stay put relative to the lens whatever the model's yaw is.
const rig = new THREE.Group()
scene.add(rig)
const hemi = new THREE.HemisphereLight('#ffe6cc', '#3a2216', 0.9)
scene.add(hemi)
const ambient = new THREE.AmbientLight('#ffd9bd', 0.25)
scene.add(ambient)
// Warm key: high, camera-left of subject (viewer's left).
const key = new THREE.DirectionalLight('#ffe9d2', 2.6)
key.position.set(-3.5, 4.5, 5)
rig.add(key)
// Cool fill: low, opposite side, gentle.
const fill = new THREE.DirectionalLight('#cfe0f0', 0.75)
fill.position.set(4, 1.2, 4)
rig.add(fill)
// Warm orange rim from behind-left, cool rim from behind-right.
const rimWarm = new THREE.DirectionalLight('#ffb070', 1.9)
rimWarm.position.set(-4.5, 3, -5)
rig.add(rimWarm)
const rimCool = new THREE.DirectionalLight('#b9d6ea', 1.3)
rimCool.position.set(5, 2.5, -4.5)
rig.add(rimCool)
for (const l of [key, fill, rimWarm, rimCool]) {
  rig.add(l.target)
}

const pivot = new THREE.Group()
scene.add(pivot)
let mixer = null
let model = null
let gltf = null

window.ready = (async () => {
  gltf = await loadCharacter()
  model = gltf.scene
  pivot.add(model)
  mixer = new THREE.AnimationMixer(model)
  mixer.clipAction(gltf.animations[0]).play()
  return { clips: gltf.animations.map((c) => [c.name, c.duration]) }
})()

const bone = (name) => findBone(model, name)

/**
 * opts: { pose: 0..5, yaw: degrees, kind: 'full' | 'bust', size: px, variant: 1..4 }
 * full → canvas is `size` tall, width fitted to the figure (+ margin);
 * bust → canvas is size × size, framed on the head and shoulders.
 */
window.renderShot = async (opts) => {
  const { pose, yaw = 0, kind = 'full', size = 2400, margin = 1.08, variant = 1 } = opts
  setBodyMaterial(model, await variantMaterial(gltf, variant))
  mixer.setTime(poseTime(pose))
  pivot.rotation.set(0, THREE.MathUtils.degToRad(yaw), 0)
  pivot.updateMatrixWorld(true)
  // Bone matrices must be current before measuring skinned vertices.
  model.traverse((o) => {
    if (o.isSkinnedMesh) o.skeleton.update()
  })

  let cx, cy, cz, h, w, depth
  if (kind === 'full') {
    const box = new THREE.Box3().setFromObject(pivot, true)
    const s = box.getSize(new THREE.Vector3())
    const c = box.getCenter(new THREE.Vector3())
    ;[cx, cy, cz] = [c.x, c.y, c.z]
    h = s.y * margin
    w = s.x * margin
    depth = s.z
  } else {
    const head = bone('mixamorig:Head').getWorldPosition(new THREE.Vector3())
    const top = bone('mixamorig:HeadTop_End').getWorldPosition(new THREE.Vector3())
    const neck = bone('mixamorig:Neck').getWorldPosition(new THREE.Vector3())
    const hh = top.distanceTo(neck)
    const upper = top.y + hh * 0.22
    const lower = neck.y - hh * 0.75
    h = upper - lower
    w = h
    cx = (head.x + neck.x) / 2
    cy = (upper + lower) / 2
    cz = head.z
    depth = hh * 2
  }

  const aspect = kind === 'full' ? Math.min(Math.max(w / h, 0.3), 1.6) : 1
  const H = Math.round(size)
  const W = Math.round(size * aspect)
  renderer.setSize(W, H, false)
  camera.aspect = W / H
  const halfFov = THREE.MathUtils.degToRad(camera.fov / 2)
  const fitH = h / 2 / Math.tan(halfFov)
  const fitW = w / 2 / (Math.tan(halfFov) * camera.aspect)
  const dist = Math.max(fitH, fitW) + depth / 2
  // Camera a touch above centre, looking slightly down: flattering, and it
  // keeps the feet on the ground rather than looming.
  camera.position.set(cx, cy + h * 0.02, cz + dist)
  camera.near = dist / 50
  camera.far = dist * 10
  camera.lookAt(cx, cy, cz)
  camera.updateProjectionMatrix()

  rig.position.copy(new THREE.Vector3(cx, cy, cz))
  renderer.render(scene, camera)
  renderer.render(scene, camera)
  return renderer.domElement.toDataURL('image/png')
}
