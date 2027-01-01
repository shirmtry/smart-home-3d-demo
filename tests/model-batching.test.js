import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Group, Mesh, BoxGeometry, Box3, MeshStandardMaterial } from 'three'
import { bake, disposeTree } from '../src/model/kit.js'

test('Static batching preserves transformed instances, distinct finishes and geometry shared outside the batch', () => {
  const scene = new Scene(), root = new Group(), nested = new Group()
  scene.add(root)
  root.position.set(3, 2, -1)
  root.rotation.y = .31
  nested.position.set(1, .5, -2)
  nested.rotation.z = -.22
  root.add(nested)
  const geometry = new BoxGeometry(2, 1, 3).toNonIndexed()
  const positions = geometry.attributes.position.array.slice()
  const wood = new MeshStandardMaterial({ color: '#ba9068', roughness: .64 })
  const metal = new MeshStandardMaterial({ color: '#c18a43', roughness: .3, metalness: .68 })
  for (let index = 0; index < 3; index++) {
    const part = new Mesh(geometry, index === 2 ? metal : wood)
    part.position.x = index * 3
    nested.add(part)
  }
  const external = new Mesh(geometry, wood)
  external.position.x = -9
  scene.add(external)
  let geometryDisposals = 0, materialDisposals = 0
  geometry.addEventListener('dispose', () => geometryDisposals++)
  wood.addEventListener('dispose', () => materialDisposals++)
  const before = new Box3().setFromObject(root)
  bake(root)
  const after = new Box3().setFromObject(root)
  assert.ok(before.min.distanceTo(after.min) < .00001)
  assert.ok(before.max.distanceTo(after.max) < .00001)
  assert.deepEqual(geometry.attributes.position.array, positions)
  assert.equal(geometryDisposals, 0)
  assert.equal(materialDisposals, 0)
  const meshes = []
  root.traverse(object => { if (object.isMesh) meshes.push(object) })
  assert.equal(meshes.length, 2)
  assert.deepEqual(meshes.map(object => object.material.roughness).sort(), [.3, .64])
  assert.ok(meshes.some(object => object.material.metalness === .68))
  disposeTree(scene)
  assert.equal(geometryDisposals, 1)
  assert.equal(materialDisposals, 1)
})

test('Batching releases replaced resources once and keeps animated emissive and transparent materials live', () => {
  const root = new Group()
  const geometry = new BoxGeometry()
  const material = new MeshStandardMaterial({ color: '#fff' })
  let geometryDisposals = 0, materialDisposals = 0
  geometry.addEventListener('dispose', () => geometryDisposals++)
  material.addEventListener('dispose', () => materialDisposals++)
  root.add(new Mesh(geometry, material), new Mesh(geometry, material))
  const glass = new Mesh(new BoxGeometry(), new MeshStandardMaterial({ transparent: true, opacity: .2 }))
  const lamp = new Mesh(new BoxGeometry(), new MeshStandardMaterial({ emissive: '#ffd18c' }))
  root.add(glass, lamp)
  bake(root)
  assert.equal(geometryDisposals, 1)
  assert.equal(materialDisposals, 1)
  assert.ok(root.children.includes(glass))
  assert.ok(root.children.includes(lamp))
  lamp.material.emissiveIntensity = 2
  glass.material.opacity = .4
  assert.equal(lamp.material.emissiveIntensity, 2)
  assert.equal(glass.material.opacity, .4)
  disposeTree(root)
  assert.equal(geometryDisposals, 1)
  assert.equal(materialDisposals, 1)
})
