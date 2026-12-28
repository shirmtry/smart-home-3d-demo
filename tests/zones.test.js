import test from 'node:test'
import assert from 'node:assert/strict'
import { createHome, devices, deviceList, electrical, active } from '../src/home.js'
import { createEngine } from '../src/automation.js'
import { zones, ambient, temperatureBand } from '../src/data/zones.js'
import { validRule, ruleText } from '../src/rules.js'

function fixture() {
  let now = new Date(2026, 11, 28, 12).getTime()
  const home = createHome(undefined, 1)
  const engine = createEngine(home, { now: () => now })
  const advance = seconds => { now += seconds * 1000; engine.tick() }
  return { home, engine, advance, living: home.zones['phong-khach'] }
}

test('7 vùng có 7 cặp cảm biến và điều hòa độc lập cùng phòng, cùng tầng', () => {
  const { home } = fixture()
  assert.deepEqual(Object.keys(home.zones), ['phong-khach', 'bep', 'phong-ngu-1', 'phong-ngu-2', 'phong-lam-viec', 'phong-ngu-3', 'san-thuong'])
  assert.equal(new Set(zones.flatMap(z => [z.acId, z.sensorId])).size, 14)
  for (const z of Object.values(home.zones)) {
    assert.equal(devices[z.acId].type, 'ac')
    assert.equal(devices[z.sensorId].type, 'temperature')
    for (const key of [z.acId, z.sensorId, ...z.windowIds]) {
      assert.equal(devices[key].floor, z.floor)
      assert.equal(devices[key].room, z.name)
    }
    assert.equal(z.currentTemp, home.state[z.sensorId])
    assert.equal(z.targetTemp, 26)
    assert.ok(z.lastUpdated && !z.windowOpen)
    assert.equal(z.mode, 'cool')
    assert.equal(home.state[z.acId], z.acState !== 'off')
  }
})

test('Làm mát và sưởi 0,1°C mỗi giây, giữ ổn định tại mục tiêu', () => {
  const { home, living, advance } = fixture()
  home.setZoneTarget(living.id, 24)
  home.setZoneTarget('phong-ngu-2', 30)
  advance(10)
  assert.equal(living.currentTemp, 26)
  assert.equal(home.state['temp-phong-ngu-2'], 26)
  assert.equal(home.zones['phong-ngu-2'].acState, 'heating')
  advance(80)
  assert.equal(living.currentTemp, 24)
  assert.equal(home.state['temp-phong-ngu-2'], 30)
})

test('Tua 60× bằng 60 giây mô phỏng, không ghi từng tick vào nhật ký', () => {
  const { home, living, advance, engine } = fixture()
  home.setZoneTarget(living.id, 16)
  engine.setRate(60)
  const count = engine.history.length
  advance(1)
  assert.equal(living.currentTemp, 21)
  assert.equal(engine.history.length, count)
  engine.setRate(10)
  advance(1)
  assert.equal(living.currentTemp, 20)
})

for (const [sky, temp] of Object.entries(ambient)) test('Trôi về môi trường · ' + sky, () => {
  const { engine, home, living, advance } = fixture()
  engine.setWeather(sky)
  advance(3600)
  assert.equal(living.currentTemp, temp)
  assert.equal(home.zones['san-thuong'].currentTemp, temp + 1.5)
  assert.equal(home.state.rain === 'raining', sky === 'rain')
  assert.equal(home.state.sunshine === 'sunny', sky === 'sun')
})

test('Cửa sổ mở làm nhiệt trôi nhanh hơn, đóng cửa vẫn giữ phần thập phân', () => {
  const { home, engine, living, advance } = fixture()
  engine.setWeather('sun')
  home.simulate('temp-bep', living.currentTemp)
  home.set('window', true)
  advance(10)
  assert.ok(living.windowOpen && living.currentTemp > home.zones.bep.currentTemp)
  home.simulate('windowContact', 'closed')
  assert.ok(!living.windowOpen)
  for (let i = 0; i < 100; i++) advance(.1)
  assert.equal(living.currentTemp, 27.9)
})

test('Auto đổi chiều, gió và hút ẩm đồng bộ với ID điều hòa cũ', () => {
  const { home, advance } = fixture()
  const z = home.zones['phong-ngu-1']
  home.setZoneMode(z.id, 'auto')
  home.simulate('temperature', 21)
  advance(10)
  assert.equal(z.currentTemp, 22)
  home.simulate('temperature', 30)
  advance(10)
  assert.equal(z.currentTemp, 29)
  home.adjust('mode', 'dry')
  assert.equal(z.acState, 'dry')
  home.setZoneFan(z.id, 'high')
  assert.equal(home.levels.air, 'high')
  home.setZoneMode(z.id, 'fan')
  assert.equal(z.acState, 'fan')
  home.set('ac', false)
  assert.equal(z.acState, 'off')
})

test('Từ chối ID, nhiệt độ, chế độ, tốc độ quạt không hợp lệ', () => {
  const { home, living } = fixture()
  for (const n of [NaN, 15, 33, '26']) assert.equal(home.setZoneTarget(living.id, n), false)
  assert.equal(home.setZoneMode('xyz', 'cool'), false)
  assert.equal(home.setZoneMode(living.id, 'xyz'), false)
  assert.equal(home.setZoneFan(living.id, 'xyz'), false)
  assert.equal(living.acState, 'off')
  assert.deepEqual([25.9, 26, 29.9, 30].map(temperatureBand), ['cool', 'mild', 'mild', 'hot'])
})

const predicate = (field, op, value) => ({ type: 'zone', zoneId: 'phong-khach', field, op, value })
const rule = {
  id: 'zone-rule', name: 'Điều hòa có người', enabled: true, trigger: predicate('currentTemp', '>', 30),
  conditions: [predicate('targetTemp', '<=', 26), predicate('acState', '==', 'off'), { type: 'state', id: 'pirLiving', op: '==', value: 'motion_detected' }],
  actions: [{ type: 'setZoneTarget', zoneId: 'phong-khach', value: 23 }, { type: 'setZoneMode', zoneId: 'phong-khach', value: 'auto' }],
}
test('Rule vùng có PIR, target và acState, chỉ chạy khi vượt ngưỡng', () => {
  const { home, engine, living } = fixture()
  assert.ok(engine.addRule(structuredClone(rule)))
  assert.match(ruleText(rule), /Nhiệt độ hiện tại.*Phòng khách.*23°C/)
  home.simulate(living.sensorId, 31)
  assert.equal(living.acState, 'off')
  home.simulate('pirLiving', 'motion_detected')
  home.simulate(living.sensorId, 30)
  home.simulate(living.sensorId, 31)
  assert.equal(living.targetTemp, 23)
  assert.equal(living.acState, 'auto')
})
for (const [field, op, value] of [['targetTemp', '<', 25], ['acState', '==', 'cooling']]) {
  test('Duy trì trigger vùng 5 giây · ' + field, () => {
    const { engine, home, advance, living } = fixture()
    assert.ok(engine.addRule({ ...rule, conditions: [], trigger: { ...predicate(field, op, value), forSeconds: 5 }, actions: [{ type: 'set', id: 'light', value: true }] }))
    home.setZoneTarget(living.id, 24)
    advance(4)
    assert.equal(home.state.light, false)
    advance(1)
    assert.ok(home.state.light)
  })
}

test('Nhiệt độ thay đổi tự động cũng kích hoạt trigger, không cần chỉnh tay', () => {
  const { engine, home, advance, living } = fixture()
  engine.setWeather('sun')
  engine.addRule(structuredClone(rule))
  home.simulate('pirLiving', 'motion_detected')
  advance(420)
  assert.equal(living.acState, 'auto')
  assert.equal(living.targetTemp, 23)
})
test('Chặn quy tắc vùng không hợp lệ', () => {
  for (const trigger of [predicate('unknown', '>', 0), predicate('acState', '==', 'invalid'), { ...rule.trigger, zoneId: 'missing' }]) {
    assert.equal(validRule({ ...rule, trigger }), false)
  }
  for (const action of rule.actions) assert.equal(validRule({ ...rule, actions: [{ ...action, value: 33 }] }), false)
})

test('Kịch bản và an ninh vẫn tắt được toàn bộ tải mới, đặt lại trả về thông số ban đầu', async () => {
  const { home, engine } = fixture()
  for (const z of zones) home.setZoneTarget(z.id, 29)
  home.simulate('windowPN1', 'open')
  home.simulate('windowPN2', 'open')
  home.set('washer', true)
  await new Promise(resolve => {
    home.subscribe(e => { if (e.type === 'finish') resolve() })
    engine.manual('scene-away')
  })
  assert.ok(Object.values(home.zones).every(z => !z.windowOpen && z.acState === 'off'))
  for (const z of zones) home.setZoneTarget(z.id, 28)
  home.simulate('smoke', 'alarm')
  assert.ok(electrical.every(d => !active(d.id, home.state[d.id])))
  engine.reset()
  assert.ok(Object.values(home.zones).every(z => !z.windowOpen && z.targetTemp === 26))
  assert.equal(deviceList.filter(d => d.sensor).length, 21)
})
