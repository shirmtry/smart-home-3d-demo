import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const ivory = '#fff9ed', oak = '#c68d59', walnut = '#895437', ink = '#292f33'
export const sage = '#789886', brass = '#c18a43'

export function group(parent, x = 0, y = 0, z = 0) {
  const item = new THREE.Group()
  item.position.set(x, y, z)
  parent.add(item)
  return item
}

function mesh(parent, geometry, color, x, y, z) {
  const mat = color.isMaterial ? color : new THREE.MeshStandardMaterial({ color })
  const item = new THREE.Mesh(geometry, mat)
  item.position.set(x, y, z)
  item.castShadow = item.receiveShadow = true
  parent.add(item)
  return item
}

export function box(p, color, x, y, z, w, h, d, r = 0) {
  const geo = r ? new RoundedBoxGeometry(w, h, d, r > .085 ? 3 : 1, r) : new THREE.BoxGeometry(w, h, d)
  return mesh(p, geo, color, x, y, z)
}

export function cylinder(p, color, x, y, z, top, h, bottom = top, sides = 32) {
  return mesh(p, new THREE.CylinderGeometry(top, bottom, h, sides), color, x, y, z)
}

export function ball(p, color, x, y, z, w, h, d) {
  const b = mesh(p, new THREE.SphereGeometry(1, 16, 12), color, x, y, z)
  b.scale.set(w, h, d)
  return b
}

// Batch the static surfaces, keeping lights and animated parts in separate groups.
export function bake(root) {
  const pieces = []
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  root.traverse(object => {
    if (!object.isMesh) return
    const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry
    geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, object.matrixWorld))
    const colors = new Float32Array(geometry.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) object.material.color.toArray(colors, i)
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    pieces.push(geometry)
  })
  root.clear()
  mesh(root, mergeGeometries(pieces), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .89 }), 0, 0, 0)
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
