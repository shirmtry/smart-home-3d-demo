import test from 'node:test'
import assert from 'node:assert/strict'
import { createHome, initialState, parseCommand, describe, scenes, devices, targetState, active, electrical } from '../src/home.js'

const cases = [
  ['Bật đèn!', 'light', true], ['tắt đèn phòng khách', 'light', false],
  ['hãy mở cửa sổ giúp mình nhé', 'window', true], ['ĐÓNG CỬA SỔ', 'window', false],
  ['mo cua chinh', 'door', true], ['Tắt đèn ngủ', 'lamp', false],
  ['Bật ti vi.', 'tv', true], ['tắt máy lạnh', 'ac', false],
]
for (const [text, id, value] of cases) {
  test(text, () => assert.deepEqual(parseCommand(text), { id, value }))
}

test('Mỗi lệnh gợi ý đều nhận diện đúng thiết bị', () => {
  for (const id in devices) {
    if (devices[id].sensor) {
      assert.deepEqual(parseCommand('Kiểm tra ' + devices[id].name), { query: id })
      continue
    }
    for (const on of [false, true]) {
      const value = targetState(id, on)
      assert.deepEqual(parseCommand(describe(id, value)), { id, value })
    }
  }
})

test('Không thực hiện lệnh mơ hồ hoặc phủ định', () => {
  for (const input of ['', 'đừng bật đèn', 'tắt cửa', 'đóng tivi', 'bật đèn và đừng tắt TV', 'đi làm']) {
    assert.equal(parseCommand(input), null)
  }
})

const lights = ['Tắt đèn phòng khách', 'Tắt đèn ngủ 1', 'Tắt đèn hành lang', 'Tắt đèn ngủ 2', 'Tắt đèn ngủ 3',
  'Tắt đèn làm việc', 'Tắt đèn sân thượng', 'Tắt đèn kho']
const windows = ['Đóng cửa sổ', 'Cảm biến cửa sổ PN1 · Đóng', 'Cảm biến cửa sổ PN2 · Đóng']
const expected = {
  home: ['Mở cửa chính', 'Bật đèn phòng khách', 'Đóng cửa sổ', 'Bật điều hòa phòng ngủ 1', 'Bật TV', 'Đóng cửa chính',
    'Bật điều hòa phòng khách', 'Mở rèm phòng ngủ 1'],
  sleep: ['Đóng cửa chính', ...windows, 'Tắt TV', ...lights, 'Khóa cửa chính', 'Bật điều hòa phòng ngủ 1', 'Bật điều hòa phòng ngủ 2'],
  away: ['Tắt TV', ...['phòng khách', 'bếp', 'phòng ngủ 1', 'phòng ngủ 2', 'phòng làm việc', 'phòng ngủ 3', 'sân thượng'].map(room => 'Tắt điều hòa ' + room),
    ...lights, ...windows, 'Đóng cửa chính', 'Tắt quạt', 'Tắt ổ cắm thông minh', 'Tắt ổ cắm máy giặt', 'Tắt camera', 'Khóa cửa chính'],
}
for (const [key, steps] of Object.entries(expected)) {
  test('Đúng thứ tự và số bước khi chạy ' + scenes[key].name, async () => {
    const events = []
    const { promise, resolve } = Promise.withResolvers()
    const model = createHome(event => {
      if (event.type === 'finish') return resolve()
      if (event.type === 'sensor' && devices[event.id].link) return assert.equal(event.value, model.state.door ? 'open' : 'closed')
      events.push([describe(event.id, event.value), model.sequence.index])
      assert.equal(model.state[event.id], event.value)
    }, 3)
    assert.deepEqual(parseCommand('Chạy kịch bản ' + scenes[key].name), { scene: key })
    model.run(key)
    await promise
    assert.deepEqual(events, steps.map((s, i) => [s, i + 1]))
    assert.equal(model.sequence, null)
    if (key === 'home') assert.ok(model.state['ac-phong-khach'] && model.state.curtainPN1)
    if (key === 'sleep') {
      assert.equal(model.state.lock, 'locked')
      for (const id of ['phong-ngu-1', 'phong-ngu-2']) assert.equal(model.zones[id].program, 'sleep')
      for (const d of electrical.filter(d => d.type === 'light')) assert.equal(model.state[d.id], false)
    }
    if (key === 'away') {
      assert.ok(electrical.every(({ id }) => !active(id, model.state[id])))
      assert.equal(model.state.lock, 'locked')
      assert.equal(model.state.door || model.state.window, false)
    }
  })
}

test('Lệnh trực tiếp hủy các bước đang chờ và đặt lại khôi phục ban đầu', async () => {
  const events = []
  const model = createHome(event => events.push(event.type), 3)
  model.run('home')
  model.set('light', false, 'Tin nhắn')
  await new Promise(resolve => setTimeout(resolve, 35))
  assert.equal(model.state.light, false)
  assert.deepEqual(events, ['device', 'sensor', 'cancel', 'device'])
  model.reset()
  assert.deepEqual(model.state, initialState())
})

test('Manual setting changes cancel a scene before its remaining steps', async () => {
  const events = []
  const home = createHome(event => events.push(event), 2)
  home.run('sleep')
  home.adjust('mode', 'heat')
  assert.equal(home.sequence, null)
  assert.deepEqual(events.slice(-2).map(event => event.type), ['cancel', 'setting'])
  await new Promise(resolve => setTimeout(resolve, 60))
  assert.equal(home.levels.mode, 'heat')
  assert.equal(events.some(event => event.type === 'finish'), false)
})

test('Automation and invalid setting changes preserve a running scene', t => {
  const home = createHome(undefined, 10000)
  t.after(() => home.stop())
  home.run('sleep')
  const sequence = home.sequence
  home.adjust('mode', 'heat', 'automation')
  assert.equal(home.sequence, sequence)
  home.adjust('mode', 'invalid')
  assert.equal(home.sequence, sequence)
  assert.equal(home.levels.mode, 'heat')
})
