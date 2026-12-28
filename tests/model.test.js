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
  assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /id="floor">\s*<svg/)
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
