import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { floors } from '../src/data/floors.js'
import { deviceList } from '../src/data/devices.js'
import { architecture, proposedPlans } from '../src/data/architecture.js'
import { drawingGeometry, technicalSheets, technicalSchedule, technicalScheduleCsv, technicalSheetMarkup, technicalPrintDocument, setupTechnicalDrawings } from '../src/technical-drawings.js'
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, actual + ' ≠ ' + expected)

test('Phương án: kích thước khép kín, phòng không chồng lấn và từng phòng có đường tới thang', () => {
  close(architecture.horizontalChain.reduce((a, b) => a + b), drawingGeometry.width)
  close(architecture.verticalChain.reduce((a, b) => a + b), drawingGeometry.depth)
  close(drawingGeometry.width * drawingGeometry.depth, 98.7648)
  const st = architecture.staircase
  close(st.flight * 2 + st.well, st.width)
  close(st.landing * 2 + st.run, st.depth)
  close(st.treadsPerFlight * st.tread, st.run)
  close(st.riser * st.risers, drawingGeometry.storeyHeight)
  assert.ok(st.flight >= 1.1 && st.landing >= 1.1 && architecture.circulation.minimumClearWidth >= 1.2)
  for (const plan of proposedPlans) {
    const ids = new Set(plan.rooms.map(r => r.id))
    assert.ok(ids.has('bath') && ids.has('stair') && ids.has('hall'))
    const stair = plan.rooms.find(r => r.id === 'stair')
    for (const key of ['x', 'y', 'width', 'depth']) close(stair[key], st[key])
    for (const r of plan.rooms) {
      assert.ok(r.x >= .2 && r.y >= .2 && r.x + r.width <= 12.66 + 1e-8 && r.y + r.depth <= 7.48 + 1e-8, r.name)
      close(r.area, r.width * r.depth)
      for (const other of plan.rooms.filter(other => other !== r)) {
        const overlapX = Math.min(r.x + r.width, other.x + other.width) - Math.max(r.x, other.x)
        const overlapY = Math.min(r.y + r.depth, other.y + other.depth) - Math.max(r.y, other.y)
        assert.ok(overlapX < 1e-8 || overlapY < 1e-8, r.name + ' overlaps ' + other.name)
      }
    }
    const edges = [['hall', 'stair'], ...plan.doors.map(d => { assert.ok(d.width >= .8); return d.connects })]
    if (ids.has('utility-hall')) edges.push(['hall', 'utility-hall'])
    const reachable = new Set(['stair'])
    for (let i = 0; i < plan.rooms.length; i++) for (const [a, b] of edges) { if (reachable.has(a)) reachable.add(b); if (reachable.has(b)) reachable.add(a) }
    for (const id of ids) assert.ok(reachable.has(id), 'T' + plan.floor + ' inaccessible room ' + id)
    const svg = technicalSheetMarkup('floor-' + plan.floor)
    assert.match(svg, /width="420mm" height="297mm" viewBox="0 0 420 297"/)
    assert.match(svg, /12 860/); assert.match(svg, /7 680/)
    assert.match(svg, /data-plan-footprint="12.86x7.68"/)
    assert.match(svg, /data-stair-core="continuous"/)
    for (const d of plan.doors) assert.ok(svg.includes('data-door="' + d.id + '"'))
    for (const r of plan.rooms.filter(r => r.id !== 'stair' && r.id !== 'utility-hall')) assert.ok(svg.includes(r.name.replaceAll('&', '&amp;')), r.name)
    assert.match(svg, /Phương án bố trí đề xuất/)
    assert.doesNotMatch(svg, /data-technical-device=/) // Architecture is readable by default.
  }
})

test('Mặt cắt: ba kết nối thang đủ bốn tầng, cao độ và thông số nhất quán', () => {
  const plan = technicalSheetMarkup('floor-1', { dimensions: false, devices: true })
  assert.doesNotMatch(plan, /class="dim"/)
  assert.match(plan, /data-technical-device=/)
  const section = technicalSheetMarkup('section')
  for (const floor of floors) assert.ok(section.includes('+' + floor.elevation.toFixed(2)))
  for (let floor = 1; floor < 4; floor++) assert.ok(section.includes('data-stair-connection="' + floor + '-' + (floor + 1) + '"'))
  assert.equal((section.match(/data-section-floor=/g) || []).length, 4)
  assert.match(section, /3 820/)
  assert.match(section, /22 bậc × 173,6 mm/)
  assert.match(section, /Mô hình 3D hiện tại chưa dựng các chi tiết này/)
  assert.throws(() => technicalSheetMarkup('missing'), RangeError)
})

test('Bảng kê: 48 ID và hotspot giữ nguyên, vị trí đề xuất riêng, mã ổn định và CSV rõ nguồn', () => {
  const all = technicalSchedule()
  assert.equal(all.length, 48)
  assert.equal(new Set(all.map(d => d.code)).size, 48)
  for (const d of all) {
    const original = deviceList.find(item => item.id === d.id)
    assert.deepEqual(d.position3D, original.position3D)
    assert.equal(d.proposedPosition.length, 2)
    assert.ok(d.proposedPosition[0] > .2 && d.proposedPosition[0] < 12.66 && d.proposedPosition[1] > .2 && d.proposedPosition[1] < 7.48, d.id)
    const [x, y] = d.proposedPosition, st = architecture.staircase
    assert.ok(x < st.x || x > st.x + st.width || y > st.y + st.depth, d.id + ' cannot be in the stair flights')
    const svg = technicalSheetMarkup('floor-' + d.floor, { devices: true })
    assert.equal((svg.match(new RegExp('data-technical-device="' + d.id + '"', 'g')) || []).length, 1)
    assert.match(svg, /data-position-source="proposal"/)
    assert.equal(technicalSchedule(d.floor).find(item => item.id === d.id).code, d.code)
  }
  assert.ok(deviceList.every(d => !('code' in d) && !('proposedPosition' in d)))
  const csv = technicalScheduleCsv()
  assert.equal(csv.charCodeAt(0), 0xfeff)
  assert.equal(csv.trim().split('\r\n').length, 49)
  assert.ok(csv.includes('Y hotspot (m)') && csv.includes('X đề xuất (m)'))
  assert.match(csv, /"T1-TV01","1","TV","Phòng khách","-3.740","2.921","-3.090","2.750","0.510"/)
})

test('Xuất bản vẽ: sáu tờ vector tĩnh đồng bộ, CSV/HTML đồng bộ, PDF thực đủ sáu trang', () => {
  const html = technicalPrintDocument()
  assert.equal((html.match(/<article>/g) || []).length, 6)
  assert.match(html, /@page{size:A3 landscape;margin:0}/)
  assert.match(html, /Chưa phải hồ sơ thi công/)
  for (const sheet of technicalSheets) {
    const svg = technicalSheetMarkup(sheet.id)
    assert.ok(html.includes(svg), sheet.code)
    assert.equal(readFileSync(new URL('../public/drawings/' + sheet.code + '.svg', import.meta.url), 'utf8'), svg)
  }
  assert.equal(readFileSync(new URL('../public/drawings/device-schedule.csv', import.meta.url), 'utf8'), technicalScheduleCsv())
  assert.equal(readFileSync(new URL('../public/drawings/index.html', import.meta.url), 'utf8'), html)
  const pdf = readFileSync(new URL('../public/drawings/nha-minh-bo-ban-ve.pdf', import.meta.url))
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
  assert.equal(pdf.toString('latin1').split('/Type /Page').slice(1).filter(t => t.startsWith(String.fromCharCode(10)) || t.startsWith(' ')).length, 6)
})

function drawingFixture() {
  const nodes = Object.fromEntries(['[data-drawing-preview]', '[data-technical-schedule]', '[data-technical-detail]', '[data-sheet-choice]', '[data-download-svg]', '[data-download-set]', '[data-download-schedule]', '[data-print-drawings]'].map(key => [key, {}]))
  const inputs = ['dimensions', 'devices'].map(key => nodes['[data-technical-layer="' + key + '"]'] = { checked: true })
  return { nodes, inputs, container: { classList: { add() {} }, querySelector: selector => nodes[selector], querySelectorAll: () => inputs } }
}
test('Trình xem: mặc định kiến trúc, bật lớp và kích hoạt đủ 48 thiết bị bằng chuột và bàn phím', () => {
  const { nodes, inputs, container } = drawingFixture(), chosen = []
  const view = setupTechnicalDrawings(container, { onDevice: id => chosen.push(id) }), preview = nodes['[data-drawing-preview]']
  assert.match(preview.innerHTML, /role="group"/)
  assert.doesNotMatch(preview.innerHTML, /data-technical-device=/)
  inputs[1].checked = true; inputs[1].onchange()
  for (const floor of floors) {
    assert.equal(view.select('floor-' + floor.floor), true)
    assert.equal((preview.innerHTML.match(/pointer-events="all"/g) || []).length, technicalSchedule(floor.floor).length)
    for (const d of technicalSchedule(floor.floor)) {
      const event = { target: { closest: () => ({ dataset: { technicalDevice: d.id } }) } }
      preview.onclick(event)
      let prevented = false
      preview.onkeydown({ ...event, key: 'Enter', preventDefault() { prevented = true } })
      assert.ok(prevented)
      assert.equal(chosen.at(-1), d.id)
      assert.ok(nodes['[data-technical-detail]'].textContent.includes('Vị trí đề xuất'))
      assert.ok(nodes['[data-technical-detail]'].textContent.includes('Hotspot mô hình Y +' + d.position3D[1].toFixed(2)))
    }
  }
  assert.equal(chosen.length, 96)
  assert.equal(new Set(chosen).size, 48)
  preview.onclick({ target: { closest: () => null } })
  preview.onkeydown({ target: { closest: () => null }, key: 'Escape', preventDefault() { assert.fail('Escape ignored') } })
  inputs[1].checked = false; inputs[1].onchange(); assert.doesNotMatch(preview.innerHTML, /data-technical-device=/)
  assert.equal(view.select('section'), true); assert.equal(inputs[1].disabled, true); assert.equal(inputs[0].disabled, false)
  assert.equal(view.select('system'), true); assert.equal(inputs[0].disabled, true)
  assert.equal((nodes['[data-technical-schedule]'].innerHTML.match(/<tr>/g) || []).length, 48)
  assert.equal(view.select('missing'), false)
})
