import { Scene, Mesh, BoxGeometry, MeshBasicMaterial, Texture } from 'three'
import { createApartment } from '../src/model/apartment.js'
import { disposeTree } from '../src/model/kit.js'
import { floors, storeyHeight } from '../src/data/floors.js'
import { planMarkup } from '../src/model/plans.js'
import { zones } from '../src/data/zones.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { mountModel } from '../src/model/mount.js'
import { deviceList, initialState } from '../src/home.js'
import { readFileSync } from 'node:fs'

function fixture() {
  const canvas = new EventTarget()
  const pins = deviceList.map(d => ({ dataset: { pin: d.id }, style: {}, onclick: () => d.id }))
  const container = { clientWidth: 720, clientHeight: 450, dataset: {}, querySelector: () => canvas, querySelectorAll: () => pins }
  return { canvas, pins, container }
}

test('WebGL 2 thất bại · giữ sơ đồ SVG và đầy đủ hotspot có thể chọn', async t => {
  const { container, pins } = fixture()
  const error = new Error('WebGL 2 unavailable')
  const log = t.mock.method(console, 'error', () => {})
  const ready = t.mock.fn()
  await mountModel(container, initialState(), ready, async () => ({ createView() { throw error } }))
  assert.equal(log.mock.calls[0].arguments[1], error)
  assert.equal(ready.mock.calls[0].arguments[0], null)
  assert.equal(container.dataset.view, '2d')
  assert.match(readFileSync(new URL('../demo.html', import.meta.url), 'utf8'), /id="floor">\s*<svg/)
  for (const pin of pins) {
    assert.equal(pin.onclick(), pin.dataset.pin)
    assert.match(pin.style.left, /%$/)
    assert.match(pin.style.top, /%$/)
  }
})

test('Thiếu chunk 3D · chuyển ngay sang sơ đồ 2D', async t => {
  const { container } = fixture()
  t.mock.method(console, 'error', () => {})
  await mountModel(container, initialState(), () => {}, async () => { throw Error('Chunk unavailable') })
  assert.equal(container.dataset.view, '2d')
})

test('Mất rồi khôi phục WebGL · chặn mặc định, tạm dừng và dựng lại', async t => {
  const { canvas, container } = fixture()
  const renderer = { pause: t.mock.fn(), resume: t.mock.fn() }
  t.mock.method(console, 'warn', () => {})
  globalThis.requestAnimationFrame = fn => fn()
  t.after(() => { delete globalThis.requestAnimationFrame })
  await mountModel(container, initialState(), () => {}, async () => ({ createView: () => renderer }))
  const lost = new Event('webglcontextlost', { cancelable: true })
  canvas.dispatchEvent(lost)
  assert.ok(lost.defaultPrevented)
  assert.equal(renderer.pause.mock.callCount(), 1)
  assert.equal(container.dataset.view, '2d')
  canvas.dispatchEvent(new Event('webglcontextrestored'))
  assert.equal(renderer.resume.mock.callCount(), 1)
  assert.equal(container.dataset.view, '3d')
})

test('Lỗi render vĩnh viễn · giải phóng GPU, giữ 2D khi có sự kiện khôi phục', async t => {
  const { canvas, container } = fixture()
  const renderer = { destroy: t.mock.fn(), resume: t.mock.fn() }
  let renderError
  t.mock.method(console, 'error', () => {})
  globalThis.requestAnimationFrame = fn => fn()
  t.after(() => { delete globalThis.requestAnimationFrame })
  const unmount = await mountModel(container, initialState(), () => {}, async () => ({
    createView(element, state, onError) { renderError = onError; return renderer },
  }))
  renderError(Error('GPU render failed'))
  assert.equal(renderer.destroy.mock.callCount(), 1)
  assert.equal(container.dataset.view, '2d')
  canvas.dispatchEvent(new Event('webglcontextrestored'))
  assert.equal(renderer.resume.mock.callCount(), 0)
  unmount()
  assert.equal(renderer.destroy.mock.callCount(), 1)
})

test('Tháo mô hình · hủy listener và chỉ giải phóng renderer một lần', async t => {
  const { canvas, container } = fixture()
  const renderer = { destroy: t.mock.fn(), pause: t.mock.fn() }
  const ready = t.mock.fn()
  const unmount = await mountModel(container, initialState(), ready, async () => ({ createView: () => renderer }))
  unmount()
  unmount()
  const lost = new Event('webglcontextlost', { cancelable: true })
  canvas.dispatchEvent(lost)
  assert.equal(renderer.destroy.mock.callCount(), 1)
  assert.equal(renderer.pause.mock.callCount(), 0)
  assert.equal(ready.mock.callCount(), 1)
  assert.equal(lost.defaultPrevented, false)
})

test('Giải phóng cảnh · geometry, material và texture dùng chung chỉ dispose một lần', t => {
  const scene = new Scene()
  const geometry = new BoxGeometry(), map = new Texture()
  const material = new MeshBasicMaterial({ map })
  const geometryDispose = t.mock.method(geometry, 'dispose')
  const materialDispose = t.mock.method(material, 'dispose')
  const textureDispose = t.mock.method(map, 'dispose')
  scene.add(new Mesh(geometry, material), new Mesh(geometry, [material, material]))
  disposeTree(scene)
  assert.equal(geometryDispose.mock.callCount(), 1)
  assert.equal(materialDispose.mock.callCount(), 1)
  assert.equal(textureDispose.mock.callCount(), 1)
  assert.equal(scene.children.length, 0)
})

test('Bốn tầng xếp chồng, 12 phòng, bốn mặt bằng SVG và đủ 48 điểm bấm', () => {
  assert.deepEqual(floors.map(f => f.floor), [1, 2, 3, 4])
  assert.equal(new Set(floors.map(planMarkup)).size, 4)
  assert.equal(deviceList.length, 48)
  for (const f of floors) {
    assert.equal(f.elevation, (f.floor - 1) * storeyHeight)
    assert.equal(f.rooms.length, 3)
    const plan = planMarkup(f)
    for (const name of f.rooms) assert.ok(plan.includes(name.replace(' chính', '')))
    for (const z of zones) assert.equal(plan.includes('data-reading="' + z.id + '"'), z.floor === f.floor)
  }
  for (const d of deviceList) assert.ok(floors[d.floor - 1].rooms.includes(d.room))
})

test('Three.js tạo 4 khối độc lập với mặt ngoài tháo được và 48 hàm cập nhật', t => {
  // Only canvas textures need a DOM. No GPU or WebGL renderer is required.
  const gradient = { addColorStop() {} }
  const context = {
    createLinearGradient: () => gradient, createRadialGradient: () => gradient,
    beginPath() {}, arc() {}, fillRect() {}, fill() {}, moveTo() {}, lineTo() {},
  }
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  t.after(() => { delete globalThis.document })
  const scene = new Scene()
  const { levels, updates } = createApartment(scene)
  assert.equal(scene.children.length, 4)
  for (const { root, exterior, floor, elevation } of levels) {
    assert.equal(root.position.y, elevation)
    assert.equal(root.name, 'T' + floor)
    assert.ok(exterior.children.length && root.children.includes(exterior))
    assert.equal(root.userData.rooms.length, 3)
  }
  for (const d of deviceList) {
    assert.equal(typeof updates[d.id], 'function', d.id)
    updates[d.id](1, .016, 2)
    updates[d.id](0, .016, 2)
  }
})
