import test from 'node:test'
import assert from 'node:assert/strict'
import { createHome, initialState, parseCommand, describe, scenes, devices } from '../src/home.js'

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
    for (const value of [false, true]) assert.deepEqual(parseCommand(describe(id, value)), { id, value })
  }
})

test('Không thực hiện lệnh mơ hồ hoặc phủ định', () => {
  for (const input of ['', 'đừng bật đèn', 'tắt cửa', 'đóng tivi', 'bật đèn và tắt TV', 'đi làm']) {
    assert.equal(parseCommand(input), null)
  }
})

const expected = {
  home: ['Mở cửa chính', 'Bật đèn phòng khách', 'Đóng cửa sổ', 'Bật điều hòa', 'Bật TV', 'Đóng cửa chính'],
  sleep: ['Đóng cửa chính', 'Đóng cửa sổ', 'Tắt TV', 'Bật đèn ngủ', 'Bật điều hòa', 'Tắt đèn phòng khách'],
  away: ['Tắt TV', 'Tắt điều hòa', 'Tắt đèn ngủ', 'Tắt đèn phòng khách', 'Đóng cửa sổ', 'Đóng cửa chính'],
}
for (const [key, steps] of Object.entries(expected)) {
  test('Đúng thứ tự và số bước khi chạy ' + scenes[key].name, async () => {
    const events = []
    const { promise, resolve } = Promise.withResolvers()
    const model = createHome(event => {
      if (event.type === 'finish') return resolve()
      events.push([describe(event.id, event.value), model.sequence.index])
      assert.equal(model.state[event.id], event.value)
    }, 3)
    assert.deepEqual(parseCommand('Chạy kịch bản ' + scenes[key].name), { scene: key })
    model.run(key)
    await promise
    assert.deepEqual(events, steps.map((s, i) => [s, i + 1]))
    assert.equal(model.sequence, null)
    if (key === 'away') assert.ok(Object.values(model.state).every(value => !value))
  })
}

test('Lệnh trực tiếp hủy các bước đang chờ và đặt lại khôi phục ban đầu', async () => {
  const events = []
  const model = createHome(event => events.push(event.type), 3)
  model.run('home')
  model.set('light', false, 'Tin nhắn')
  await new Promise(resolve => setTimeout(resolve, 35))
  assert.equal(model.state.light, false)
  assert.deepEqual(events, ['device', 'cancel', 'device'])
  model.reset()
  assert.deepEqual(model.state, initialState())
})
