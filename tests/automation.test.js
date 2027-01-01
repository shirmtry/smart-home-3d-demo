import test from 'node:test'
import assert from 'node:assert/strict'
import { createHome, electrical, active } from '../src/home.js'
import { createEngine } from '../src/automation.js'
import { conditionsMet, matches, ruleText, seedRules, timeMatches, validRule, zone } from '../src/rules.js'

function memory() {
  const data = new Map()
  return { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) }
}
function fixture(storage = memory()) {
  let now = new Date(2026, 11, 28, 6, 59, 0).getTime()
  const home = createHome(undefined, 2), toasts = [], alerts = []
  const engine = createEngine(home, { storage, now: () => now, notify: (...args) => toasts.push(args), onAlert: id => alerts.push(id) })
  const advance = seconds => { now += seconds * 1000; engine.tick() }
  return { home, state: home.state, engine, advance, storage, toasts, alerts }
}
function custom(trigger, ...actions) {
  return { id: 'test', name: 'Quy tắc thử', enabled: true, trigger, conditions: [], actions }
}
const set = (id, value) => ({ type: 'set', id, value })

test('8 quy tắc mẫu hợp lệ, lưu đúng khóa, bật sẵn và có mô tả', () => {
  const { engine, storage } = fixture()
  assert.equal(new Set(engine.rules.map(r => r.id)).size, 8)
  assert.deepEqual(JSON.parse(storage.getItem('smart-home-automations')), seedRules())
  for (const rule of engine.rules) {
    assert.ok(validRule(rule) && rule.enabled)
    assert.match(ruleText(rule), /^Khi .+ thì .+/)
  }
})

test('time · không bỏ qua 07:00 ở 60×, đèn hành lang chỉ sáng 5 phút', () => {
  const { home, state, engine, advance } = fixture()
  home.set('curtain', false)
  engine.setRate(60)
  advance(2)
  assert.equal(state.curtain, true)
  assert.equal(state.lamp, false)
  assert.equal(state.hallLight, true)
  advance(3.99)
  assert.ok(state.hallLight)
  advance(.01)
  assert.equal(state.hallLight, false)
  assert.equal(engine.history.filter(row => row.text.includes('Schedule buổi sáng')).length, 1)
  engine.resetTime()
  assert.equal(engine.rate, 1)
  assert.equal(engine.date.getHours(), 6)
})

test('time · đặt giờ 23:00, khóa cửa, chế độ ngủ, xử lý phút đại diện *:00', () => {
  const { home, state, engine, advance, toasts } = fixture()
  engine.addRule(custom({ type: 'time', at: '*:00' }, { type: 'notify', text: 'Tròn giờ' }))
  home.set('light', true)
  engine.setTime(23, 0)
  advance(3)
  assert.equal(state.light, false)
  assert.equal(state.lock, 'locked')
  assert.ok(state.ac)
  assert.deepEqual([home.levels.mode, home.levels.acTemp, home.levels.air], ['sleep', 27, 'low'])
  assert.equal(toasts.filter(([s]) => s === 'Tròn giờ').length, 1)
  advance(3600)
  assert.equal(toasts.filter(([s]) => s === 'Tròn giờ').length, 2)
  assert.ok(timeMatches('*:00', engine.date))
})

test('sensor · chuyển động chỉ bật đèn khi độ sáng dưới 100 lx', () => {
  const { home, state, engine } = fixture()
  home.simulate('lux', 100)
  home.simulate('pirLiving', 'motion_detected')
  assert.equal(state.light, false)
  home.simulate('pirLiving', 'clear')
  engine.setWeather('night')
  home.simulate('pirLiving', 'motion_detected')
  assert.equal(state.light, true)
})

test('sensor · PIR phải liên tục clear 600 giây, chuyển động hủy bộ đếm', () => {
  const { home, state, advance } = fixture()
  home.set('light', true)
  home.set('fan', true)
  advance(599)
  home.simulate('pirLiving', 'motion_detected')
  advance(5)
  assert.ok(state.light && state.fan)
  home.simulate('pirLiving', 'clear')
  advance(599)
  assert.ok(state.light && state.fan)
  advance(1)
  assert.equal(state.light || state.fan, false)
})

test('sensor · cả hai tiếp điểm đều tắt điều hòa, đóng cửa không tắt', () => {
  const { home, state, toasts } = fixture()
  home.set('door', true)
  assert.equal(state.doorContact, 'open')
  assert.equal(state.ac, false)
  home.set('ac', true)
  home.set('door', false)
  assert.ok(state.ac)
  home.simulate('windowContact', 'open')
  assert.ok(state.window)
  assert.equal(state.ac, false)
  assert.equal(toasts.length, 2)
})

test('sensor · vượt ngưỡng, chặn khi mưa, không lặp nếu giá trị vẫn cao', () => {
  const { engine, home, toasts } = fixture()
  engine.setWeather('rain')
  home.simulate('humidity', 85)
  assert.equal(home.levels.mode, 'cool')
  engine.setWeather('sun')
  for (const n of [80, 81, 85, 90]) home.simulate('humidity', n)
  assert.equal(home.levels.mode, 'dry')
  assert.equal(toasts.length, 1)
  assert.ok(engine.rules.find(r => r.id === 'dry').lastTriggeredAt)
})

test('device_state · chuỗi hồi tiếp không đệ quy vô hạn', () => {
  const { engine, home, state, toasts } = fixture()
  engine.addRule(custom({ type: 'device_state', id: 'light', op: 'is_on' }, set('fan', true), set('light', false), set('light', true)))
  home.set('light', true)
  home.set('light', true)
  assert.ok(state.fan && state.light)
  assert.equal(toasts.length, 1)
})

test('geofence · ba vùng và hai sự kiện, không khóa nếu còn người', () => {
  const { engine, home, state } = fixture()
  assert.deepEqual([99, 100, 500, 501].map(zone), ['Đang ở nhà', 'Vùng lân cận', 'Vùng lân cận', 'Đã rời nhà'])
  engine.addRule(custom({ type: 'geofence', event: 'enter' }, set('light', true)))
  home.simulate('pirHall', 'motion_detected')
  engine.setDistance(501)
  assert.equal(state.lock, 'unlocked')
  home.simulate('pirHall', 'clear')
  engine.setDistance(100)
  assert.equal(state.light, false)
  engine.setDistance(99)
  assert.ok(state.light)
  home.set('camera', 'recording')
  home.set('plug', true)
  engine.setDistance(500)
  assert.equal(state.lock, 'unlocked')
  engine.setDistance(501)
  engine.setDistance(1150)
  assert.equal(state.lock, 'locked')
  assert.ok(electrical.every(d => !active(d.id, state[d.id])))
  assert.equal(engine.history.filter(e => e.text === 'geofence.exit').length, 2)
})

test('manual · kịch bản cũ qua engine và nút chạy tùy chỉnh', () => {
  const { engine, home, state } = fixture()
  for (const key of ['home', 'sleep', 'away']) {
    assert.ok(engine.manual('scene-' + key))
    assert.equal(home.sequence.key, key)
    home.stop()
  }
  engine.addRule(custom({ type: 'manual' }, { type: 'value', key: 'speed', value: 3 }, set('fan', true), { type: 'scene', key: 'sleep' }))
  engine.manual('test')
  assert.equal(home.levels.speed, 3)
  assert.ok(state.fan)
  assert.equal(home.sequence.key, 'sleep')
  home.stop()
})

test('AND/OR · so sánh số, trạng thái, qua nửa đêm, ngày và vị trí', () => {
  const { state } = fixture()
  const ctx = { state, date: new Date(2026, 11, 28, 23, 30), distance: 99 }
  const conditions = [
    { type: 'time', start: '22:00', end: '06:00' }, { type: 'day', days: [1] },
    { type: 'state', id: 'door', op: 'is_closed' }, { type: 'state', id: 'lock', op: 'is_unlocked' },
    { type: 'location', radius: 100, inside: true }, { type: 'number', id: 'temperature', op: '>=', value: 26 },
  ]
  assert.ok(conditionsMet({ conditions }, ctx))
  ctx.distance = 100
  assert.equal(conditionsMet({ conditions }, ctx), false)
  assert.ok(conditionsMet({ conditions, logic: 'OR' }, ctx))
  for (const [op, value] of [['>', 25], ['<', 27], ['>=', 26], ['<=', 26], ['==', 26]]) assert.ok(matches({ op, value }, 26))
  for (const [id, op, value] of [['lock', 'is_locked', 'locked'], ['doorContact', 'is_open', 'open'], ['light', 'is_off', false]]) assert.ok(matches({ id, op }, value))
})

test('delay · chuỗi hai khoảng chờ, tắt rule và kill switch hủy tác vụ đang đợi', () => {
  const { engine, advance, state } = fixture()
  const delay = { type: 'delay', seconds: 2 }
  engine.addRule(custom({ type: 'manual' }, delay, set('fan', true), delay, set('fan', false)))
  engine.manual('test')
  advance(1)
  assert.equal(state.fan, false)
  advance(2)
  assert.ok(state.fan)
  advance(1)
  assert.equal(state.fan, false)
  engine.manual('test')
  engine.changeRule('test', false)
  advance(2)
  assert.equal(state.fan, false)
  engine.changeRule('test', true)
  engine.manual('test')
  engine.setEnabled(false)
  advance(2)
  assert.equal(state.fan, false)
  assert.equal(engine.manual('test'), false)
})

test('cooldown · bấm lại trong 5 giây bị bỏ qua', () => {
  const { engine, advance, toasts } = fixture()
  engine.addRule({ ...custom({ type: 'manual' }, { type: 'notify', text: 'Ping' }), cooldownSeconds: 5 })
  assert.equal(engine.manual('test'), true)
  advance(4)
  assert.equal(engine.manual('test'), false)
  advance(1)
  assert.equal(engine.manual('test'), true)
  assert.equal(toasts.length, 2)
})

for (const id of ['smoke', 'leak']) {
  test('An ninh · ' + id + ' tắt điện, mở cửa, chờ xác nhận kể cả khi tắt automation', () => {
    const { engine, home, state, alerts, toasts } = fixture()
    for (const enabled of [true, false]) {
      engine.setEnabled(enabled)
      home.set('window', false)
      home.set('fan', true)
      home.simulate(id, id === 'smoke' ? 'alarm' : 'leak')
      assert.equal(engine.alert, id)
      assert.ok(state.window && electrical.every(d => !active(d.id, state[d.id])))
      assert.equal(engine.manual('scene-home'), false)
      assert.equal(toasts.at(-1)[1], 'danger')
      engine.acknowledge()
      assert.equal(engine.alert, null)
      assert.equal(state[id], id === 'smoke' ? 'normal' : 'dry')
    }
    assert.deepEqual(alerts, [id, null, id, null])
  })
}

test('Lưu thay đổi và 200 dòng mới nhất, tôn trọng danh sách rỗng, đặt lại toàn bộ', () => {
  const { engine, storage } = fixture()
  for (const rule of engine.rules) engine.changeRule(rule.id)
  engine.setEnabled(false)
  for (let i = 0; i < 205; i++) engine.record('Lần ' + i)
  const after = fixture(storage).engine
  assert.equal(after.rules.length, 0)
  assert.equal(after.enabled, false)
  assert.equal(after.history.length, 200)
  assert.equal(after.history[0].text, 'Lần 204')
  assert.equal(after.history.at(-1).text, 'Lần 5')
  after.clearHistory()
  assert.deepEqual(fixture(storage).engine.history, [])
  after.reset()
  assert.equal(after.rules.length, 8)
  assert.ok(after.enabled)
})

test('Cảnh báo chặn các bước bật điện, kịch bản và tác vụ đợi còn lại của quy tắc', () => {
  const { home, engine, advance, toasts } = fixture()
  engine.addRule({ ...custom({ type: 'sensor', id: 'leak', op: '==', value: 'leak' },
    { type: 'alarm' }, set('light', true), { type: 'setZoneMode', zoneId: 'phong-khach', value: 'cool' },
    { type: 'setZoneTarget', zoneId: 'phong-ngu-1', value: 20 }, { type: 'scene', key: 'home' },
    { type: 'delay', seconds: 1 }, set('fan', true), { type: 'notify', text: 'Đã phát cảnh báo' }), id: 'alarm-chain' })
  home.simulate('leak', 'leak')
  assert.equal(engine.alert, 'leak')
  assert.equal(home.sequence, null)
  assert.ok(electrical.every(d => !active(d.id, home.state[d.id])))
  assert.ok(toasts.some(([text]) => text === 'Đã phát cảnh báo'))
  engine.acknowledge()
  advance(2)
  assert.ok(electrical.every(d => !active(d.id, home.state[d.id])), 'Không giữ tác vụ bật điện sau khi xác nhận')
})

test('Cảnh báo phát sinh lồng trong một hành động chặn phần còn lại của quy tắc ngoài', () => {
  const { home, engine, advance } = fixture()
  const unsubscribe = home.subscribe(event => {
    if (event.type === 'device' && event.id === 'light' && event.value) home.simulate('leak', 'leak')
  })
  engine.addRule(custom({ type: 'manual' }, set('light', true), set('fan', true), { type: 'delay', seconds: 1 }, set('plug', true)))
  assert.equal(engine.manual('test'), true)
  assert.equal(engine.alert, 'leak')
  assert.ok(electrical.every(d => !active(d.id, home.state[d.id])))
  unsubscribe()
  engine.acknowledge()
  advance(2)
  assert.equal(home.state.plug, false)
})

test('Quy tắc lưu hỏng hoặc trùng ID khôi phục mẫu thay vì gây lỗi khởi động', () => {
  const good = custom({ type: 'manual' }, set('fan', true))
  for (const saved of [[{ ...good, conditions: [null] }], [good, { ...good }], [{ ...good, trigger: { type: 'time', at: '07:00', forSeconds: 5 } }]]) {
    const storage = memory()
    storage.setItem('smart-home-automations', JSON.stringify(saved))
    const { engine } = fixture(storage)
    assert.deepEqual(engine.rules, seedRules())
    assert.equal(engine.addRule({ ...good, actions: [null] }), false)
  }
})
