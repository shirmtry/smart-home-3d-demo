import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const ivory = '#f7f3e9', oak = '#ba9068', walnut = '#7c5942', ink = '#292f33'
export const sage = '#789886', brass = '#c18a43'

const woods = new Set([oak, walnut, '#d09b6b', '#d4a271', '#d1a06e', '#e1b582', '#d49963', '#b67f54', '#edc997',
  '#cdaa83', '#d8b894', '#cfaf89', '#d4b38e', '#c8a37e', '#dfbd97', '#d2af88'])
const metals = new Set([ink, '#314849', '#394946', '#455754', '#546462'])
function surface(color) {
  if (color === brass) return { roughness: .3, metalness: .68 }
  if (metals.has(color)) return { roughness: .42, metalness: .32 }
  if (woods.has(color)) return { roughness: .64, metalness: 0 }
  return { roughness: .88, metalness: 0 }
}

export function group(parent, x = 0, y = 0, z = 0) {
  const item = new THREE.Group()
  item.position.set(x, y, z)
  parent.add(item)
  return item
}

function mesh(parent, geometry, color, x, y, z) {
  const mat = color.isMaterial ? color : new THREE.MeshStandardMaterial({ color, ...surface(color) })
  const item = new THREE.Mesh(geometry, mat)
  item.position.set(x, y, z)
  item.castShadow = item.receiveShadow = true
  parent.add(item)
  return item
}

export function box(p, color, x, y, z, w, h, d, r = 0) {
  const geo = r ? new RoundedBoxGeometry(w, h, d, r > .085 ? 2 : 1, r) : new THREE.BoxGeometry(w, h, d)
  return mesh(p, geo, color, x, y, z)
}

export function cylinder(p, color, x, y, z, top, h, bottom = top, sides) {
  const radius = Math.max(top, bottom)
  const segments = sides ?? (radius > .55 ? 32 : radius > .23 ? 24 : radius > .1 ? 20 : 12)
  return mesh(p, new THREE.CylinderGeometry(top, bottom, h, segments), color, x, y, z)
}

export function ball(p, color, x, y, z, w, h, d) {
  const tiny = Math.max(w, h, d) < .15
  const b = mesh(p, new THREE.SphereGeometry(1, tiny ? 10 : 12, tiny ? 6 : 8), color, x, y, z)
  b.scale.set(w, h, d)
  return b
}

// Keep a handful of finish families while batching the static geometry.
// Clone before transforming: several objects may refer to the same geometry.
export function bake(root) {
  const batches = new Map(), sources = []
  const geometries = new Set(), materials = new Set()
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  root.traverse(object => {
    const material = object.material
    if (!object.isMesh || !material?.isMeshStandardMaterial || material.transparent || material.map || material.emissive.getHex() !== 0) return
    const key = [material.roughness, material.metalness, material.envMapIntensity, material.side].join(':')
    if (!batches.has(key)) batches.set(key, { pieces: [], material })
    const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone()
    geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, object.matrixWorld))
    const colors = new Float32Array(geometry.attributes.position.count * 3)
    const existing = geometry.attributes.color
    for (let i = 0; i < colors.length; i += 3) {
      material.color.toArray(colors, i)
      if (existing) for (let channel = 0; channel < 3; channel++) colors[i + channel] *= existing.array[i + channel]
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    batches.get(key).pieces.push(geometry)
    sources.push(object)
    geometries.add(object.geometry)
    materials.add(material)
  })
  for (const { pieces, material } of batches.values()) {
    const merged = mergeGeometries(pieces)
    const finish = material.clone()
    finish.color.set(0xffffff)
    finish.vertexColors = true
    mesh(root, merged, finish, 0, 0, 0)
    for (const piece of pieces) piece.dispose()
  }
  for (const object of sources) {
    let parent = object.parent
    object.removeFromParent()
    while (parent !== root && parent?.isGroup && !parent.children.length) {
      const next = parent.parent
      parent.removeFromParent()
      parent = next
    }
  }
  let owner = root
  while (owner.parent) owner = owner.parent
  owner.traverse(object => {
    geometries.delete(object.geometry)
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.delete(material)
  })
  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) material.dispose()
}

export function drawing(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'))
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function plane(p, material, x, y, z, w, h) {
  const surface = mesh(p, new THREE.PlaneGeometry(w, h), material, x, y, z)
  surface.castShadow = false
  return surface
}

// Geometry and materials are shared within a floor, so release each resource once.
export function disposeTree(root) {
  const geometries = new Set(), materials = new Set(), textures = new Set()
  root.traverse(object => {
    if (object.geometry) geometries.add(object.geometry)
    for (const material of Array.isArray(object.material) ? object.material : object.material ? [object.material] : []) {
      materials.add(material)
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value)
    }
  })
  for (const texture of textures) texture.dispose()
  for (const material of materials) material.dispose()
  for (const geometry of geometries) geometry.dispose()
  root.clear()
}

let blur
function shadowMap() {
  return blur ??= drawing(128, 128, ctx => {
    const fill = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [r, alpha] of [[0, 1], [.4, .8], [.7, .24], [1, 0]]) fill.addColorStop(r, 'rgba(255,255,255,' + alpha + ')')
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, 128, 128)
  })
}

export function contact(p, x, z, w, d, y = .009, opacity = .34) {
  const mat = new THREE.MeshBasicMaterial({ color: '#492812', map: shadowMap(), transparent: true, opacity, depthWrite: false })
  const patch = plane(p, mat, x, y, z, w, d)
  patch.rotation.x = -Math.PI / 2
  return patch
}

export function plant(p, x, y, z, size, pot = ivory) {
  const base = group(p, x, y, z)
  base.scale.setScalar(size)
  cylinder(base, pot, 0, .19, 0, .236, .38, .18)
  cylinder(base, pot, 0, .363, 0, .243, .05)
  cylinder(base, '#483521', 0, .393, 0, .208, .012)
  for (let i = 0; i < 14; i++) {
    const leaf = group(base, 0, .38, 0)
    leaf.rotation.y = i * 2.4
    const s = .38 + (i % 4) * .105
    const ang = 1.1 - i * .068
    const stem = group(leaf)
    stem.rotation.z = ang
    cylinder(stem, '#577442', 0, s * .34, 0, .009, s * .68, .012, 6)
    ball(stem, ['#386841', '#709345', '#4a884c', '#6d9f52'][i % 4], 0, s, 0, .052, .253, .106).rotation.z = .34
  }
}

export function picture(p, x, y, z, scale = 1) {
  const art = group(p, x, y, z)
  art.scale.setScalar(scale)
  box(art, walnut, 0, 0, 0, .88, 1.19, .07, .014)
  box(art, ivory, 0, 0, .037, .81, 1.12, .02)
  box(art, '#f1d7af', 0, 0, .05, .69, 1, .01)
  cylinder(art, '#dc764a', .1, .22, .06, .168, .014).rotation.x = Math.PI / 2
  for (let i = 0; i < 2; i++) {
    const hill = new THREE.Shape()
    hill.moveTo(-.346, -.5)
    hill.lineTo(-.346, .1 - i * .45)
    hill.quadraticCurveTo(.015, .05, .346, -.39 + i * .39)
    hill.lineTo(.346, -.5)
    mesh(art, new THREE.ShapeGeometry(hill), i ? '#306c5f' : '#a5aa79', 0, 0, .07 + i * .01)
  }
}

export function rug(p, x, z, width, depth, color) {
  const r = group(p, x, .027, z)
  box(r, color, 0, 0, 0, width, .045, depth, .022)
  for (const side of [-1, 1]) {
    for (const inset of [.09, .17]) {
      box(r, '#c2ac8f', 0, .024, side * (depth / 2 - inset), width - .16, .005, .026)
    }
    for (let i = 0; i < 44; i++) box(r, color, (i - 21.5) * width / 45, -.01, side * depth / 2, .052, .012, .16)
  }
}
