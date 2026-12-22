// Shared by render.js (cutouts) and world.js (scenes): loading, repairing and
// recolouring the NEXR character.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js'

// Same constants as components/r3f/CharacterModel.tsx
export const FPS = 24
export const FIRST_POSE_FRAME = 1
export const POSE_STEP = 18 // (LAST_POSE_FRAME - FIRST_POSE_FRAME) / (POSE_COUNT - 1)
export const poseTime = (pose) => (FIRST_POSE_FRAME + pose * POSE_STEP) / FPS

export function smoothNormals(g) {
  // The Draco export carries coarsely quantised normals, which shows up as
  // faceting/banding on the suit. Rebuild smooth normals by averaging face
  // normals over every vertex that shares a position, so UV seams stay
  // invisible.
  const pos = g.attributes.position
  const idx = g.index ? g.index.array : [...Array(pos.count).keys()]
  g.computeBoundingBox()
  const q = 1e5 / g.boundingBox.getSize(new THREE.Vector3()).length()
  const keyOf = (i) =>
    `${Math.round(pos.getX(i) * q)},${Math.round(pos.getY(i) * q)},${Math.round(pos.getZ(i) * q)}`
  const keys = new Array(pos.count)
  const acc = new Map()
  for (let i = 0; i < pos.count; i++) {
    keys[i] = keyOf(i)
    if (!acc.has(keys[i])) acc.set(keys[i], new THREE.Vector3())
  }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  for (let t = 0; t < idx.length; t += 3) {
    a.fromBufferAttribute(pos, idx[t])
    b.fromBufferAttribute(pos, idx[t + 1])
    c.fromBufferAttribute(pos, idx[t + 2])
    const n = c.clone().sub(b).cross(a.clone().sub(b)) // area-weighted
    for (let k = 0; k < 3; k++) acc.get(keys[idx[t + k]]).add(n)
  }
  const normals = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const n = acc.get(keys[i]).clone().normalize()
    normals[i * 3] = n.x
    normals[i * 3 + 1] = n.y
    normals[i * 3 + 2] = n.z
  }
  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
}

export async function loadCharacter(url = './models/character-v2.glb') {
  const draco = new DRACOLoader()
  draco.setDecoderPath('./draco/')
  const loader = new GLTFLoader()
  loader.setDRACOLoader(draco)
  const gltf = await loader.loadAsync(url)
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return
    o.frustumCulled = false
    // Same transparency repair as CharacterModel.tsx: the body ships as
    // BLEND and renders see-through unless forced opaque.
    const list = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of list) {
      if (m.transparent || m.depthWrite === false) {
        m.transparent = false
        m.depthWrite = true
        m.alphaTest = 0
        m.opacity = 1
        m.needsUpdate = true
      }
    }
    if (o.isSkinnedMesh && o.name.includes('character')) smoothNormals(o.geometry)
  })
  return gltf
}

/** Variant base-colour maps written by recolor.py into ./tex/. */
const variantMaterials = new Map()
export async function variantMaterial(gltf, variant) {
  if (variantMaterials.has(variant)) return variantMaterials.get(variant)
  let body = null
  gltf.scene.traverse((o) => {
    if (!body && o.isSkinnedMesh && o.name.includes('character')) body = o
  })
  const base = body.material
  if (variant === 1) {
    variantMaterials.set(1, base)
    return base
  }
  const tex = await new THREE.TextureLoader().loadAsync(`./tex/variant-${variant}.png`)
  tex.flipY = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = base.map.wrapS
  tex.wrapT = base.map.wrapT
  tex.channel = base.map.channel
  tex.anisotropy = 4
  const m = base.clone()
  m.map = tex
  m.needsUpdate = true
  variantMaterials.set(variant, m)
  return m
}

export function setBodyMaterial(root, material) {
  root.traverse((o) => {
    if (o.isSkinnedMesh && o.name.includes('character')) o.material = material
  })
}

/** An independent, posed copy of the character. */
export async function makeAvatar(gltf, { variant = 1, pose = 0 } = {}) {
  const root = cloneSkinned(gltf.scene)
  setBodyMaterial(root, await variantMaterial(gltf, variant))
  const mixer = new THREE.AnimationMixer(root)
  mixer.clipAction(gltf.animations[0]).play()
  mixer.setTime(poseTime(pose))
  root.updateMatrixWorld(true)
  root.traverse((o) => o.isSkinnedMesh && o.skeleton.update())
  return root
}

export function findBone(root, name) {
  const want = name.replace(/[^A-Za-z_]/g, '')
  let found = null
  root.traverse((o) => {
    if (!found && o.name.replace(/[^A-Za-z_]/g, '') === want) found = o
  })
  return found
}
