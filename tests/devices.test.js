import test from 'node:test'
import assert from 'node:assert/strict'
import { createHome, devices, initialState, parseCommand } from '../src/home.js'

test('48 thiết bị (gồm 21 thiết bị cũ) có metadata, loại và trạng thái mặc định chính xác', () => {
  const expected = {
    light: ['light', false], window: ['window', false], ac: ['ac', true], tv: ['tv', true], lamp: ['light', true], door: ['door', false],
    fan: ['fan', false], curtain: ['curtain', true], temperature: ['temperature', 26], humidity: ['humidity', 62], lux: ['lux', 320],
    pirLiving: ['motion', 'clear'], pirHall: ['motion', 'clear'], smoke: ['smoke', 'normal'], leak: ['leak', 'dry'],
    doorContact: ['contact', 'closed'], windowContact: ['contact', 'closed'], hallLight: ['light', false],
    plug: ['plug', false], lock: ['lock', 'unlocked'], camera: ['camera', 'idle'],
  }
  for (const [id, temp] of Object.entries({ 'phong-khach': 27, bep: 29, 'phong-ngu-2': 25, 'phong-lam-viec': 28, 'phong-ngu-3': 27, 'san-thuong': 31 })) {
    expected['ac-' + id] = ['ac', false]
    expected['temp-' + id] = ['temperature', temp]
  }
  for (const id of ['lamp2', 'lamp3', 'deskLight', 'roofLight', 'storeLight']) expected[id] = ['light', false]
  Object.assign(expected, {
    curtainPN1: ['curtain', false], curtainPN2: ['curtain', true], curtainOffice: ['curtain', true],
    windowPN1: ['contact', 'closed'], windowPN2: ['contact', 'closed'], pirPN1: ['motion', 'clear'], pirOffice: ['motion', 'clear'],
    rain: ['rain', 'dry'], sunshine: ['sunshine', 'cloudy'], washer: ['plug', false],
  })
  const state = initialState()
  assert.equal(Object.keys(devices).length, 48)
  for (const [id, item] of Object.entries(devices)) {
    assert.equal(item.id, id)
    assert.ok(item.name && item.icon && item.room && item.voiceAliases.length)
    assert.deepEqual([item.type, item.defaultState], expected[id])
    assert.equal(state[id], item.defaultState)
    assert.ok(item.position3D.length === 3 && item.position3D.every(Number.isFinite))
    assert.ok(item.position2D.length === 2 && item.position2D.every(n => n >= 0 && n <= 100))
  }
})

test('Cảm biến chỉ đọc, giới hạn giá trị giả lập và đồng bộ tiếp điểm', () => {
  const home = createHome()
  home.set('smoke', 'alarm')
  home.simulate('humidity', 110)
  home.simulate('temperature', NaN)
  home.simulate('light', true)
  assert.deepEqual(home.state, initialState())
  home.simulate('doorContact', 'open')
  assert.ok(home.state.door)
  home.set('lock', 'locked')
  assert.equal(home.state.doorContact, 'closed')
  home.set('door', true)
  assert.equal(home.state.lock, 'unlocked')
  home.set('window', true)
  assert.equal(home.state.windowContact, 'open')
})

test('Parser · truy vấn cảm biến và thiết bị tiếng Việt', () => {
  for (const [text, query] of [
    ['cửa chính đang mở không?', 'door'], ['kiểm tra khói', 'smoke'], ['nhiệt độ bao nhiêu?', 'temperature'],
    ['độ ẩm bao nhiêu?', 'humidity'], ['có ai trong phòng không?', 'pirLiving'], ['có ai trong nhà không', 'occupancy'],
    ['kiểm tra rò nước', 'leak'], ['ánh sáng bao nhiêu', 'lux'], ['có ai ở hành lang không', 'pirHall'],
    ['kiểm tra khóa cửa', 'lock'], ['camera đang ghi hình không', 'camera'],
  ]) assert.deepEqual(parseCommand(text), { query }, text)
  for (const text of ['bật cảm biến khói', 'tắt PIR', 'đóng cảm biến cửa', 'bật quạt và lệnh sai']) assert.equal(parseCommand(text), null)
})

test('Parser · lệnh ghép theo thứ tự, đèn hành lang, camera, ổ cắm và khóa', () => {
  for (const [text, id, value] of [
    ['bật đèn hành lang', 'hallLight', true], ['tắt ổ cắm', 'plug', false], ['khóa cửa', 'lock', 'locked'],
    ['mở khóa cửa chính', 'lock', 'unlocked'], ['bật camera', 'camera', 'recording'],
  ]) assert.deepEqual(parseCommand(text), { id, value })
  assert.deepEqual(parseCommand('bật đèn và tắt TV'), { steps: [{ id: 'light', value: true }, { id: 'tv', value: false }] })
  assert.deepEqual(parseCommand('bật đèn và mở rèm'), { steps: [{ id: 'light', value: true }, { id: 'curtain', value: true }] })
  assert.deepEqual(parseCommand('tắt quạt rồi bật điều hòa 26 độ'), { steps: [{ id: 'fan', value: false }, { id: 'ac', value: true, acTemp: 26 }] })
})

test('Parser · bật tắt automation, kịch bản và giờ mô phỏng', () => {
  assert.deepEqual(parseCommand('bật automation'), { automation: true })
  assert.deepEqual(parseCommand('tắt tự động hóa'), { automation: false })
  assert.deepEqual(parseCommand('chạy quy tắc Bữa tối'), { manual: 'bua toi' })
  assert.deepEqual(parseCommand('chạy kịch bản về nhà'), { scene: 'home' })
  assert.deepEqual(parseCommand('đặt giờ 7h sáng'), { time: [7, 0] })
  assert.deepEqual(parseCommand('đặt giờ 11 giờ 30 tối'), { time: [23, 30] })
  assert.deepEqual(parseCommand('đặt giờ 23:00'), { time: [23, 0] })
  assert.equal(parseCommand('đặt giờ 24:65'), null)
})
