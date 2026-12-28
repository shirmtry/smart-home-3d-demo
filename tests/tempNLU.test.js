import test from 'node:test'
import assert from 'node:assert/strict'
import { parseTemperatureCommand as parse, parseVietnameseNumber } from '../src/lib/tempNLU.js'
import { runClimateCommands } from '../src/lib/climateCommands.js'
import { createHome, parseCommand } from '../src/home.js'
import { createEngine } from '../src/automation.js'

const living = 'phong-khach', pn1 = 'phong-ngu-1', pn2 = 'phong-ngu-2', office = 'phong-lam-viec'
const target = (zoneId, value, mode) => ({ type: 'setZoneTarget', zoneId, value, ...(mode ? { mode } : {}) })
const floor = (floor, value) => ({ type: 'setFloorTarget', floor, value })
const all = value => ({ type: 'setAllTarget', all: true, value })
const query = options => ({ type: 'queryTemp', ...options })
const change = (zoneId, value) => ({ type: 'adjustZoneTarget', zoneId, value })
function check(text, ...expected) {
  test(text, () => {
    const result = parse(text)
    assert.ok(result.confidence > 0 && result.confidence <= 1)
    assert.deepEqual(result.intents, expected)
    assert.ok(parseCommand(text))
  })
}
for (const text of ['cho nhiệt độ phòng khách về 25 độ', 'đặt phòng khách 25 độ', 'phòng khách 25 độ', 'set phòng khách 25',
  'phòng khách về 25', 'cho phòng khách xuống 25 độ', 'phòng khách 25 độ đi', 'nhiệt độ phòng khách 25',
  'phòng khách hai mươi lăm độ', 'PHONG KHACH 25°C', 'đặt tầng 1 phòng khách 25']) check(text, target(living, 25))
check('làm phòng khách mát 25 độ', target(living, 25, 'cool'))
check('làm ấm phòng ngủ lên 30 độ', target(pn1, 30, 'heat'))
check('làm lạnh phòng khách xuống 22 độ', target(living, 22, 'cool'))
check('phòng ngủ nóng quá, giảm xuống 24', target(pn1, 24, 'cool'))
check('phòng khách lạnh quá, tăng lên 28', target(living, 28, 'heat'))
check('làm cho phòng làm việc mát hơn', change(office, -2))
check('phòng khách nóng quá', change(living, -2))
check('phòng ngủ lạnh quá', change(pn1, 2))
check('bếp ấm hơn', change('bep', 2))
check('phòng ngủ 2 mát hơn', change(pn2, -2))
for (const text of ['phòng khách 25 độ, phòng ngủ 30 độ', 'phòng khách 25 còn phòng ngủ 30', 'đặt phòng khách 25 và phòng ngủ 30',
  'pk hai lăm rồi pn1 ba chục', 'phòng khách 25, phòng ngủ ba mươi độ', 'living room 25 sau đó bedroom 1 30']) {
  check(text, target(living, 25), target(pn1, 30))
}
check('tầng 1 25 độ, tầng 2 27 độ', floor(1, 25), floor(2, 27))
check('phòng ngủ 1 24 độ, phòng ngủ 2 26 độ, phòng làm việc 25 độ', target(pn1, 24), target(pn2, 26), target(office, 25))
check('t3 26 và bếp hai mươi bốn độ', floor(3, 26), target('bep', 24))
check('đặt tất cả về 26 độ', all(26))
check('cho cả nhà 25 độ', all(25))
check('tất cả phòng 26', all(26))
check('mọi phòng 25 độ', all(25))
check('all 25', all(25))
check('tầng 2 25 độ', floor(2, 25))
check('cả tầng 1 về 26 độ', floor(1, 26))
check('đặt tầng 3 mát 24 độ', { ...floor(3, 24), mode: 'cool' })
check('nhiệt độ phòng khách bao nhiêu', query({ zoneId: living }))
check('phòng ngủ đang bao nhiêu độ', query({ zoneId: pn1 }))
check('nhiệt độ tầng 3', query({ floor: 3 }))
check('nhiệt độ tầng 3 bao nhiêu', query({ floor: 3 }))
check('cả nhà đang bao nhiêu độ', query({ all: true }))
check('phòng nào nóng nhất', query({ all: true, extreme: 'max' }))
check('phòng nào lạnh nhất', query({ all: true, extreme: 'min' }))
check('kiểm tra nhiệt độ tất cả phòng', query({ all: true }))
for (const [text, zoneId, value] of [['tắt điều hòa phòng khách', living, false], ['bật điều hòa phòng ngủ 1', pn1, true],
  ['tắt phòng khách', living, false], ['bật phòng khách', living, true]]) check(text, { type: 'turnZoneAc', zoneId, value })
check('điều hòa phòng làm việc chế độ sưởi', { type: 'setZoneMode', zoneId: office, value: 'heat' })
check('phòng khách chế độ hút ẩm', { type: 'setZoneMode', zoneId: living, value: 'dry' })
check('quạt gió phòng ngủ cao', { type: 'setZoneFan', zoneId: pn1, value: 'high' })
check('nếu phòng khách nóng hơn 30 thì bật điều hòa', { type: 'createRule', zoneId: living, op: '>', value: 30, on: true })
check('phòng nào trên 28 độ thì bật điều hòa', { type: 'createRule', all: true, op: '>', value: 28, on: true })
check('nếu trời tối thì bật đèn phòng khách', { type: 'createRule', dark: true })
check('phòng khách 25 độ và mở cửa sổ', target(living, 25), { type: 'deviceCommand', command: { id: 'window', value: true } })
check('đặt phòng ngủ 26 rồi tắt đèn hành lang', target(pn1, 26), { type: 'deviceCommand', command: { id: 'hallLight', value: false } })

for (const [word, value] of Object.entries({
  'hai mươi lăm': 25, 'ba mươi': 30, 'mười sáu': 16, 'hai mươi': 20, 'ba mươi hai': 32, 'mười tám': 18, 'hai lăm': 25,
  'ba chục': 30, 'mười bảy': 17, 'mười chín': 19, 'hai mươi mốt': 21, 'hai mươi hai': 22, 'hai mươi ba': 23,
  'hai mươi tư': 24, 'hai mươi sáu': 26, 'hai mươi bảy': 27, 'hai mươi tám': 28, 'hai mươi chín': 29, 'ba mươi mốt': 31, '25': 25,
})) test('Số · ' + word, () => {
  assert.equal(parseVietnameseNumber(word), value)
  assert.deepEqual(parse('phòng khách ' + word + ' độ').intents, [target(living, value)])
})
for (const [id, names] of Object.entries({
  [living]: ['phòng khách', 'khách', 'pk', 'living room', 'phòng sinh hoạt'], [pn1]: ['phòng ngủ 1', 'pn1', 'ngủ 1', 'bedroom 1'],
  [office]: ['phòng làm việc', 'làm việc', 'văn phòng', 'office', 'study'], 'san-thuong': ['sân thượng', 'thượng', 'rooftop', 'terrace'],
  bep: ['bếp', 'nhà bếp', 'kitchen'], [pn2]: ['pn2', 'phòng ngủ hai'], 'phong-ngu-3': ['bedroom 3', 'pn3'],
})) for (const name of names) test('Alias · ' + name, () => assert.deepEqual(parse(name + ' 24').intents, [target(id, 24)]))
for (const name of ['tầng 1', 'lầu 1', 'floor 1', 't1', 'tầng một']) check(name + ' 24', floor(1, 24))

function fixture() {
  const home = createHome(), engine = createEngine(home), replies = []
  function send(text) {
    const command = parseCommand(text)
    const execute = step => home.set(step.id, step.value)
    if (command.intents) runClimateCommands(command, home, engine, 'Tin nhắn', s => replies.push(s), execute)
    else execute(command)
    return replies.at(-1)
  }
  return { home, engine, send, zones: home.zones }
}
test('Thi hành nhiều vùng, bật điều hòa, tăng giảm theo mục tiêu, không ảnh hưởng đèn', () => {
  const { send, home, zones } = fixture()
  assert.match(send('phòng khách 25 độ, phòng ngủ 30 độ'), /phòng khách 25°C và phòng ngủ 1 30°C/)
  assert.equal(zones[living].acState, 'cooling')
  assert.equal(zones[pn1].acState, 'heating')
  send('tắt phòng khách')
  assert.equal(zones[living].acState, 'off')
  send('phòng khách nóng quá')
  send('phòng ngủ lạnh quá')
  assert.equal(zones[living].targetTemp, 23)
  assert.equal(zones[pn1].targetTemp, 32)
  assert.ok(home.state['ac-phong-khach'] && !home.state.light)
})
test('Cả nhà, tầng và phòng cùng dùng một trạng thái', () => {
  const { send, zones } = fixture()
  send('cả nhà 24 độ')
  send('tầng 3 26 độ')
  for (const z of Object.values(zones)) assert.equal(z.targetTemp, z.floor === 3 ? 26 : 24)
  assert.match(send('nhiệt độ tầng 3'), /Phòng làm việc.*Phòng ngủ 3/)
  assert.match(send('phòng nào nóng nhất'), /Sân thượng/)
  assert.match(send('phòng nào lạnh nhất'), /Phòng ngủ 2/)
})
test('Kết hợp lệnh cũ và mới, từ chối cả câu nếu một vế không hợp lệ', () => {
  const { send, home, zones } = fixture()
  send('phòng khách 25 độ và mở cửa sổ')
  assert.ok(home.state.window && zones[living].windowOpen)
  home.set('hallLight', true)
  send('đặt phòng ngủ 26 rồi tắt đèn hành lang')
  assert.equal(home.state.hallLight, false)
  assert.match(send('phòng khách 21, phòng abc 26'), /Không tìm thấy.*abc.*Bếp/)
  assert.match(send('phòng khách 21, pn2 35'), /16 đến 32°C.*35°C/)
  assert.equal(zones[living].targetTemp, 25)
  for (const text of ['đừng bật phòng khách', 'phòng khách 25 và làm gì đó', 'bật đèn phòng khách 25', 'nếu trời tối thì tắt TV']) assert.equal(parseCommand(text), null)
})
test('Điều kiện tạo quy tắc, chỉ tác động đúng vùng khi vượt ngưỡng', () => {
  const { send, home, engine } = fixture()
  send('phòng nào trên 28 độ thì bật điều hòa')
  assert.equal(engine.rules.length, 15)
  assert.equal(home.state['ac-phong-khach'], false)
  home.simulate('temp-phong-khach', 29)
  assert.ok(home.state['ac-phong-khach'] && !home.state['ac-phong-ngu-2'])
  send('nếu trời tối thì bật đèn phòng khách')
  assert.equal(home.state.light, false)
  engine.setWeather('night')
  assert.ok(home.state.light)
})

check('phòng khách hai mươi sáu độ và bếp ba mươi độ', target(living, 26), target('bep', 30))
check('phòng khách 25 độ phòng ngủ 30 độ', target(living, 25), target(pn1, 30))
check('phòng khách 25° còn phòng ngủ số 2 28°C', target(living, 25), target(pn2, 28))
check('nếu phòng khách nóng hơn ba mươi, thì bật điều hòa', { type: 'createRule', zoneId: living, op: '>', value: 30, on: true })
