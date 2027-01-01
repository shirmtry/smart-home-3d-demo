import { floors, storeyHeight } from './data/floors.js'
import { deviceList } from './data/devices.js'
import { zones } from './data/zones.js'
import { architecture, proposedPlans, proposedDevicePositions } from './data/architecture.js'

export const drawingGeometry = Object.freeze({ width: architecture.width, depth: architecture.depth, wallHeight: 3.28, storeyHeight, slab: .20, slabTop: 0, sectionZ: 0, staircase: architecture.staircase })
export const technicalSheets = Object.freeze([
  ...floors.map(meta => ({ id: 'floor-' + meta.floor, code: 'MB-0' + meta.floor, name: 'Mặt bằng tầng ' + meta.floor, floor: meta.floor, scale: '1:50' })),
  { id: 'section', code: 'MC-01', name: 'Mặt cắt triển khai lõi thang', scale: '1:100' },
  { id: 'system', code: 'HT-01', name: 'Sơ đồ hệ thống thông minh', scale: 'Sơ đồ nguyên lý' },
])
const typeCodes = { light: 'L', window: 'W', tv: 'TV', fan: 'F', curtain: 'R', plug: 'P', motion: 'PIR', contact: 'CT', lux: 'LX', humidity: 'RH', smoke: 'SM', leak: 'LK', door: 'D', lock: 'K', camera: 'CAM', rain: 'RN', sunshine: 'SUN', ac: 'AC', temperature: 'T' }
const xml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c])
const n = value => Number(value.toFixed(3))
const mm = value => Math.round(value * 1000).toLocaleString('en-US').replaceAll(',', ' ')
const area = value => value.toFixed(1).replace('.', ',') + ' m²'
const text = (x, y, value, cls = '', extra = '') => '<text x="' + n(x) + '" y="' + n(y) + '" class="' + cls + '" ' + extra + '>' + xml(value) + '</text>'
const path = (d, cls = '', extra = '') => '<path d="' + d + '" class="' + cls + '" ' + extra + '/>'
const line = (x1, y1, x2, y2, cls = '') => path('M' + n(x1) + ' ' + n(y1) + 'L' + n(x2) + ' ' + n(y2), cls)
const rect = (x, y, w, h, cls = '', extra = '') => '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" class="' + cls + '" ' + extra + '/>'
const circle = (x, y, r, cls = '', extra = '') => '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" class="' + cls + '" ' + extra + '/>'
export function technicalSchedule(floor) {
  const counts = {}
  return deviceList.filter(d => !floor || d.floor === floor).map(d => {
    const key = d.floor + '-' + d.type
    return { ...d, code: 'T' + d.floor + '-' + (typeCodes[d.type] || 'X') + String(counts[key] = (counts[key] || 0) + 1).padStart(2, '0'), proposedPosition: [...proposedDevicePositions[d.id]] }
  })
}
export function technicalScheduleCsv(floor) {
  const rows = [['Mã', 'Tầng', 'Thiết bị', 'Phòng trong demo', 'X mô hình (m)', 'Y hotspot (m)', 'Z mô hình (m)', 'X đề xuất (m)', 'Y mặt bằng đề xuất (m)', 'Loại', 'Ghi chú'],
    ...technicalSchedule(floor).map(d => [d.code, d.floor, d.name, d.room, ...d.position3D.map(v => v.toFixed(3)), ...d.proposedPosition.map(v => v.toFixed(3)), d.sensor ? 'Cảm biến chỉ đọc' : 'Thiết bị điều khiển', 'Vị trí đề xuất; gốc mặt bằng tại góc trên trái. Hotspot mô hình giữ nguyên, không phải cao lắp đặt.'])]
  return '\ufeff' + rows.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n'
}
const svgStyle = `
text{font-family:Arial,"DejaVu Sans",sans-serif;fill:#373a32;font-size:3px}path,rect,circle,ellipse{vector-effect:non-scaling-stroke} .border{fill:none;stroke:#aaa89b;stroke-width:.65}.rule{fill:none;stroke:#d2d0c5;stroke-width:.65}.thin{fill:none;stroke:#9b9d8f;stroke-width:.65}.wall{fill:#555b4b;stroke:#555b4b;stroke-width:.65}.cut{fill:#555b4b;stroke:#555b4b;stroke-width:.65}.paper{fill:#fffefa;stroke:none}.glass{fill:none;stroke:#789a9b;stroke-width:.9}.door{fill:none;stroke:#727b69;stroke-width:.8}.dim{fill:none;stroke:#949889;stroke-width:.6}.title{font-size:7.3px;font-weight:700;letter-spacing:-.3px}.sheet-title{font-size:4.8px;font-weight:500}.eyebrow{font-size:2.3px;letter-spacing:.9px;fill:#808477}.label{font-weight:600;font-size:3.3px;letter-spacing:.03px}.small{font-size:2.55px}.tiny{font-size:2.1px}.muted{fill:#8a8c80}.room-timber{fill:#f1ede3;stroke:none}.room-stone{fill:#f7f6ef;stroke:none}.room-tile{fill:url(#tile);stroke:none}.room-terrace{fill:url(#deck);stroke:none}.furniture{fill:#fffcf5;stroke:#a9ab9d;stroke-width:.75}.soft{fill:#e2dfd1;stroke:#b1b2a4;stroke-width:.65}.rug{fill:#e8e4d8;stroke:none}.fixture{fill:#fffefa;stroke:#a7b5ab;stroke-width:.75}.plant{fill:#c8d2bd;stroke:#9fac94;stroke-width:.7}.soil{fill:#ede8dc;stroke:#b0b49f;stroke-width:.65}.stair{fill:none;stroke:#8c927e;stroke-width:.7}.arrow{fill:none;stroke:#59684f;stroke-width:1;marker-end:url(#arrow)}.pin{fill:#faf7ee;stroke:#41624d;stroke-width:1.2}.pin.sensor{fill:#faf7ee;stroke:#ab8153;stroke-width:1.2}.pin-number{fill:#365540;font-size:2.1px;font-weight:700;text-anchor:middle;dominant-baseline:central}.device{cursor:pointer}.device:focus .pin,.device:hover .pin{fill:#d8e7cc;stroke-width:2}.device:focus{outline:none}.node{fill:#f6f4eb;stroke:#b6b9a9;stroke-width:.8}.connection{fill:none;stroke:#87977b;stroke-width:1;stroke-dasharray:4 3}.note{fill:#f2f1e8;stroke:none}
`
const defs = '<defs><pattern id="tile" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#f5f5ee"/><path d="M10 0H0V10" fill="none" stroke="#e2e5d9" stroke-width=".3"/></pattern><pattern id="deck" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#eee9db"/><path d="M0 5H5" stroke="#ddd7c7" stroke-width=".5"/></pattern><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L8 4L0 8" fill="none" stroke="#59684f" stroke-width="1"/></marker></defs>'
function dimension(x1, y1, x2, y2, value, vertical = false) {
  const tick = (x, y) => line(x - .8, y + .8, x + .8, y - .8, 'dim')
  return line(x1, y1, x2, y2, 'dim') + tick(x1, y1) + tick(x2, y2) + (vertical ? '<text class="tiny" text-anchor="middle" transform="translate(' + n(x1 - 1.8) + ' ' + n((y1 + y2) / 2) + ') rotate(-90)">' + xml(value) + '</text>' : text((x1 + x2) / 2, y1 - 1.8, value, 'tiny', 'text-anchor="middle"'))
}
function frame(sheet) {
  return text(17, 19, 'NHÀ MÌNH', 'title') + text(17, 26, 'THIẾT KẾ KHÔNG GIAN · TRẢI NGHIỆM THÔNG MINH', 'eyebrow') +
    text(157, 18, sheet.name, 'sheet-title') + text(157, 25, 'PHƯƠNG ÁN BỐ TRÍ ĐỀ XUẤT', 'eyebrow') + text(403, 19, sheet.code, 'sheet-title', 'text-anchor="end"') + text(403, 26, 'A3 / ' + sheet.scale, 'tiny muted', 'text-anchor="end"') +
    line(17, 34, 403, 34, 'rule') + line(17, 260, 403, 260, 'rule') +
    text(17, 268, 'NHÀ 4 TẦNG / 12,86 × 7,68 m', 'small') + text(157, 268, 'Bố trí mới trong kích thước sàn của demo', 'small muted') + text(403, 268, 'NGHIÊN CỨU 01 · 2027', 'tiny muted', 'text-anchor="end"') +
    text(17, 279, 'Kích thước mm · Cao độ m · In 100% để giữ tỷ lệ · Phương án tham khảo, chưa khảo sát và chưa phải hồ sơ thi công.', 'tiny muted') + text(403, 279, sheet.code + ' / 06', 'tiny muted', 'text-anchor="end"')
}
function planDrawing(sheet, options) {
  const plan = proposedPlans.find(p => p.floor === sheet.floor), s = 20, ox = 29, oy = 65
  const x = v => ox + v * s, y = v => oy + v * s
  const R = (a, b, w, h, cls, extra = '') => rect(x(a), y(b), w * s, h * s, cls, extra)
  const L = (a, b, c, d, cls) => line(x(a), y(b), x(c), y(d), cls)
  const C = (a, b, r, cls) => circle(x(a), y(b), r * s, cls)
  let svg = ''
  // Finishes and furniture are separate from the cut walls.
  for (const r of plan.rooms) svg += R(r.x, r.y, r.width, r.depth, 'room-' + r.finish, 'data-room="' + r.id + '" data-area="' + n(r.area) + '"')
  const bed = (a, b) => R(a - .11, b - .12, 2.02, 2.22, 'rug') + R(a, b, 1.8, 2.0, 'furniture', 'rx="1.2"') + R(a + .08, b + .09, .75, .38, 'soft', 'rx=".8"') + R(a + .97, b + .09, .75, .38, 'soft', 'rx=".8"') + R(a + .03, b + .64, 1.74, 1.31, 'soft') + L(a + .05, b + .84, a + 1.75, b + .84, 'thin') + R(a - .58, b, .42, .48, 'furniture') + R(a + 1.97, b, .42, .48, 'furniture')
  const sofa = (a, b, w = 2.75) => R(a, b, w, .96, 'soft', 'rx="1.6"') + R(a + .12, b + .12, w - .24, .67, 'furniture', 'rx="1.1"') + L(a + w / 2, b + .14, a + w / 2, b + .77, 'thin')
  const plant = (a, b, r = .27) => C(a, b, r + .04, 'soil') + C(a - .05, b, r * .75, 'plant') + C(a + .09, b - .05, r * .58, 'plant') + C(a + .03, b + .1, r * .55, 'plant')
  const wc = (a, b) => R(a, b, .62, .25, 'fixture', 'rx=".8"') + '<ellipse cx="' + x(a + .31) + '" cy="' + y(b + .53) + '" rx="4.6" ry="6.5" class="fixture"/>'
  const basin = (a, b, w = .85) => R(a, b, w, .51, 'furniture') + R(a + .1, b + .07, w - .2, .32, 'fixture', 'rx="1.6"') + L(a + w / 2, b, a + w / 2, b + .13, 'thin')
  const shower = (a, b) => R(a, b, 1.05, 1.05, 'fixture') + L(a, b + 1.05, a + 1.05, b, 'thin') + C(a + .82, b + .22, .05, 'thin')
  if (sheet.floor === 1) {
    svg += R(.88, 1.28, 3.58, 2.78, 'rug', 'rx="1"') + sofa(1.32, 3.13) + R(.53, 1.75, .87, 1.22, 'soft', 'rx="2"') + R(2.08, 2.05, 1.22, .66, 'furniture', 'rx="3"') + R(1.40, .28, 2.70, .32, 'furniture') + L(1.6, .43, 3.9, .43, 'thin')
    svg += R(.5, 5.42, 2.6, .45, 'furniture') + plant(.7, 6.85, .35) + plant(4.55, .82)
    svg += R(8.02, .28, 4.4, .62, 'furniture') + R(11.82, .9, .6, 1.9, 'furniture') + R(8.12, .32, .74, .53, 'fixture') + R(9.05, .38, .9, .42, 'fixture', 'rx="1"') + C(12.12, 1.35, .15, 'thin') + C(12.12, 1.76, .15, 'thin') + R(11.85, 2.82, .57, .72, 'soft')
    svg += R(8.55, 2.07, 2.3, 1.05, 'furniture', 'rx="1.8"') + [8.88, 9.88].map(a => R(a, 1.58, .55, .38, 'soft', 'rx="1.2"') + R(a, 3.22, .55, .38, 'soft', 'rx="1.2"')).join('')
    svg += R(7.98, 6.95, 1.55, .38, 'furniture') + R(5.48, 6.83, .3, .48, 'soft')
  } else if (sheet.floor === 2 || sheet.floor === 3) {
    svg += bed(9.15, .65) + R(12.0, 3.05, .47, 1.27, 'furniture') + plant(8.35, .7)
    if (sheet.floor === 2) svg += bed(1.52, .65) + R(.34, 5.03, 2.6, .60, 'furniture') + [1.18, 2.08].map(a => L(a, 5.03, a, 5.63, 'thin')).join('') + R(.4, 5.9, 1.04, .68, 'soft', 'rx="2"') + C(1.90, 6.15, .3, 'furniture')
    else svg += R(.40, .50, 3.0, .73, 'furniture') + R(1.37, 1.45, .65, .63, 'soft', 'rx="2"') + R(1.3, .55, 1.1, .30, 'soft') + R(.35, 2.3, .44, 1.7, 'furniture') + R(.4, 5.03, 2.8, .40, 'furniture') + sofa(.65, 5.8, 2.6)
    svg += plant(.65, 4.14, .25) + R(8.0, 7.0, 1.55, .3, 'furniture')
  } else {
    svg += R(.44, .45, 4.05, .58, 'soil') + [1, 2.15, 3.3, 4.1].map(a => plant(a, .74, .25)).join('') + R(.44, 1.1, .5, 2.6, 'soil') + [1.6, 2.6, 3.4].map(b => plant(.68, b, .22)).join('')
    svg += R(1.6, 2.2, 2.35, 1.1, 'furniture', 'rx="3"') + [1.90, 3.0].map(a => R(a, 1.65, .6, .4, 'soft', 'rx="1"') + R(a, 3.45, .6, .4, 'soft', 'rx="1"')).join('') + sofa(1.05, 5.6, 2.9) + plant(4.48, 6.95, .35)
    svg += R(8.03, .42, 3.42, .68, 'furniture') + [8.08, 8.85].map(a => R(a, .47, .63, .58, 'fixture') + C(a + .315, .76, .23, 'thin')).join('') + basin(9.7, .48, 1.1) + R(11.85, .45, .55, 1.70, 'furniture') + [1.3, 1.55, 1.8].map(b => L(8.25, b, 10.5, b, 'thin')).join('')
    svg += R(10.15, 6.70, 1.15, .48, 'furniture') + R(11.1, 5.08, 1.30, .48, 'furniture') + R(11.94, 5.56, .46, 1.25, 'furniture') + basin(10.15, 3.5, .75) + wc(11.56, 3.53)
  }
  if (sheet.floor < 4) svg += shower(11.42, 4.98) + wc(10.35, 4.99) + basin(11.45, 6.78, 1.0)
  // All four plans share this real U-stair footprint: two 1.10 m flights,
  // 2 × 10 treads, 22 risers and 1.10 m end landings.
  const st = architecture.staircase
  svg += '<g data-stair-core="continuous" data-risers="22" data-flight-width="1.1" data-landing-depth="1.1">' + R(st.x, st.y, st.width, st.depth, 'room-stone')
  for (let i = 0; i <= 10; i++) svg += L(5.28, 1.42 + i * .28, 6.38, 1.42 + i * .28, 'stair') + L(6.58, 1.42 + i * .28, 7.68, 1.42 + i * .28, 'stair')
  svg += R(6.38, 1.42, .20, 2.80, 'soft') + path('M' + x(5.83) + ' ' + y(4.54) + 'V' + y(.87) + 'H' + x(7.13) + 'V' + y(4.54), 'arrow', sheet.floor === 4 ? 'marker-start="url(#arrow)" marker-end="none"' : '') + text(x(6.48), y(5.02), sheet.floor === 4 ? 'XUỐNG T3' : 'LÊN T' + (sheet.floor + 1), 'tiny', 'text-anchor="middle"') + text(x(6.48), y(.68), '22 BẬC / 173,6 × 280', 'tiny muted', 'text-anchor="middle"') + '</g>'
  // Cut walls; door and window openings below actually interrupt the wall.
  svg += '<g data-plan-footprint="12.86x7.68">' + R(0, 0, 12.86, .2, 'wall') + R(0, 7.48, 12.86, .2, 'wall') + R(0, .2, .2, 7.28, 'wall') + R(12.66, .2, .2, 7.28, 'wall') + '</g>'
  svg += R(5.16, .2, .12, 7.28, 'wall') + R(7.68, .2, .12, 5.12, 'wall')
  if (sheet.floor > 1) svg += R(.2, 4.66, 4.96, .12, 'wall')
  if (sheet.floor < 4) svg += R(7.8, 4.66, 4.86, .12, 'wall') + R(9.88, 4.78, .12, 2.7, 'wall')
  else svg += R(7.8, 3.24, 4.86, .12, 'wall') + R(9.88, 3.36, .12, 4.12, 'wall') + R(10, 4.78, 2.66, .12, 'wall')
  for (const w of plan.windows) {
    if (w.axis === 'h') svg += R(w.x, w.y - .13, w.width, .26, 'paper') + L(w.x, w.y - .05, w.x + w.width, w.y - .05, 'glass') + L(w.x, w.y + .05, w.x + w.width, w.y + .05, 'glass') + L(w.x + w.width / 2, w.y - .1, w.x + w.width / 2, w.y + .1, 'glass')
    else svg += R(w.x - .13, w.y, .26, w.width, 'paper') + L(w.x - .05, w.y, w.x - .05, w.y + w.width, 'glass') + L(w.x + .05, w.y, w.x + .05, w.y + w.width, 'glass') + L(w.x - .1, w.y + w.width / 2, w.x + .1, w.y + w.width / 2, 'glass')
  }
  for (const d of plan.doors) {
    const px = x(d.x), py = y(d.y), r = d.width * s, side = d.swing
    svg += '<g data-door="' + d.id + '" data-clear-width="' + d.width + '">'
    if (d.axis === 'h') svg += R(d.x, d.y - .14, d.width, .28, 'paper') + line(px, py, px, py + side * r, 'door') + path('M' + (px + r) + ' ' + py + 'A' + r + ' ' + r + ' 0 0 ' + (side > 0 ? 1 : 0) + ' ' + px + ' ' + (py + side * r), 'door')
    else svg += R(d.x - .14, d.y, .28, d.width, 'paper') + line(px, py, px + side * r, py, 'door') + path('M' + px + ' ' + (py + r) + 'A' + r + ' ' + r + ' 0 0 ' + (side > 0 ? 0 : 1) + ' ' + (px + side * r) + ' ' + py, 'door')
    svg += '</g>'
  }
  for (const r of plan.rooms.filter(r => !['stair', 'utility-hall'].includes(r.id))) svg += text(x(r.label[0]), y(r.label[1]), r.name, 'label', 'text-anchor="middle"') + text(x(r.label[0]), y(r.label[1]) + 4.1, area(r.area), 'tiny muted', 'text-anchor="middle"')
  svg += '<g data-section-cut="A-A">' + text(x(6.48), y(-.27), 'A', 'tiny', 'text-anchor="middle"') + path('M' + x(6.48) + ' ' + y(-.2) + 'v3', 'thin') + text(x(6.48), y(7.97), 'A', 'tiny', 'text-anchor="middle"') + '</g>'
  if (options.dimensions) {
    svg += dimension(x(0), 46, x(12.86), 46, mm(12.86)) + dimension(15, y(0), 15, y(7.68), mm(7.68), true)
    let a = 0
    for (const w of architecture.horizontalChain) { svg += dimension(x(a), 57, x(a + w), 57, mm(w)); a += w }
    for (const v of [0, 5.22, 7.74, 12.86]) svg += line(x(v), 44, x(v), 63, 'rule')
    for (const v of [0, 4.72, 7.68]) svg += line(13, y(v), 27, y(v), 'rule')
    svg += dimension(22, y(0), 22, y(4.72), mm(4.72), true) + dimension(22, y(4.72), 22, y(7.68), mm(2.96), true)
  }
  const items = technicalSchedule(sheet.floor)
  if (options.devices) items.forEach((d, i) => {
    const [a, b] = d.proposedPosition, px = x(a), py = y(b)
    svg += '<g class="device" data-technical-device="' + xml(d.id) + '" data-position-source="proposal"' + (options.interactive ? ' tabindex="0" role="button" aria-label="' + xml('Vị trí đề xuất ' + d.code + ' · ' + d.name) + '"' : '') + '><title>' + xml(d.code + ' · ' + d.name + ' · vị trí đề xuất') + '</title>' + (options.interactive ? circle(px, py, 3.3, '', 'fill="transparent" stroke="none" pointer-events="all"') : '') + circle(px, py, 1.8, 'pin' + (d.sensor ? ' sensor' : '')) + text(px, py + .1, i + 1, 'pin-number') + '</g>'
  })
  svg += text(306, 48, options.devices ? 'VỊ TRÍ THIẾT BỊ ĐỀ XUẤT' : 'KHÔNG GIAN & DIỆN TÍCH', 'label') + line(306, 54, 403, 54, 'rule')
  if (options.devices) {
    items.forEach((d, i) => { const yy = 61 + i * 6.1; svg += text(307, yy, String(i + 1).padStart(2, '0'), 'tiny muted') + text(314, yy, d.code, 'tiny') + text(335, yy, d.name.replace('Cảm biến nhiệt độ ', 'Nhiệt độ ').replace('Cảm biến ', '').replace('Điều hòa ', 'ĐH '), 'tiny') })
    svg += text(306, 222, 'Điểm đánh dấu thuộc phương án bố trí mới.', 'tiny muted') + text(306, 227, 'Mã thiết bị liên kết tới đúng thiết bị trong demo.', 'tiny muted') + text(306, 232, 'Không phải tọa độ hotspot hay cao lắp đặt.', 'tiny muted')
  } else {
    plan.rooms.forEach((r, i) => { const yy = 63 + i * 10; svg += text(306, yy, r.name, 'small') + text(402, yy, area(r.area), 'small', 'text-anchor="end"') + line(306, yy + 4, 403, yy + 4, 'rule') })
    svg += text(306, 159, 'THIẾT KẾ ĐỂ SỬ DỤNG HẰNG NGÀY', 'eyebrow') + text(306, 169, 'Thang chữ U · 2 vế rộng 1 100', 'small') + text(306, 177, '22 bậc / tầng · cao 173,6 · mặt 280', 'small') + text(306, 185, 'Chiếu nghỉ 1 100 · tuyến đi ≥ 1 200', 'small') + text(306, 193, 'Lõi thang và khu ướt xếp chồng tầng', 'small') + text(306, 208, 'Diện tích phòng tính theo lòng tường.', 'tiny muted') + text(306, 214, 'Sảnh ghi diện tích vùng chính; không cộng', 'tiny muted') + text(306, 219, 'thay cho tổng diện tích sàn.', 'tiny muted')
  }
  svg += text(29, 234, plan.headline, 'small') + text(29, 241, 'Sàn gộp ' + area(12.86 * 7.68) + ' · Cao độ +' + floors[sheet.floor - 1].elevation.toFixed(2) + ' m · Vị trí nội thất minh họa', 'tiny muted') + rect(234, 234, 20, 1.4, 'wall') + rect(254, 234, 20, 1.4, 'border') + text(234, 240, '0', 'tiny muted') + text(254, 240, '1', 'tiny muted') + text(274, 240, '2 m', 'tiny muted', 'text-anchor="end"') + path('M392 249V238M389 242L392 238L395 242', 'door') + text(392, 253, 'HƯỚNG QUY ƯỚC', 'tiny muted', 'text-anchor="middle"')
  return svg
}
function sectionDrawing(options) {
  const s = 10, px = v => 43 + v * s, py = v => 225 - v * s
  let svg = text(29, 47, 'A–A / MẶT CẮT TRIỂN KHAI QUA LÕI THANG', 'label') + text(29, 54, 'Hai vế thang thể hiện cùng mặt phẳng để đọc tuyến đi liên tục.', 'tiny muted')
  for (const meta of floors) {
    const e = meta.elevation
    const slab = meta.floor === 1 ? rect(px(0), py(e), 76.8, 2, 'cut') : rect(px(0), py(e), 3.2, 2, 'cut') + rect(px(4.22), py(e), 34.6, 2, 'cut')
    svg += '<g data-section-floor="' + meta.floor + '">' + slab + rect(px(0), py(e + 3.62), 2, 36.2, 'wall') + rect(px(7.48), py(e + 3.62), 2, 36.2, 'wall') + text(137, py(e) - 3, 'TẦNG ' + meta.floor, 'tiny muted') + line(123, py(e), 166, py(e), 'thin') + text(170, py(e) + 1, '+' + e.toFixed(2), 'label')
    if (meta.floor < 4) {
      // 11 equal risers in each flight; 10 goings connect the landings.
      const rise = storeyHeight / 22
      let d = 'M' + px(4.22) + ' ' + py(e)
      for (let i = 0; i < 11; i++) { d += 'V' + py(e + (i + 1) * rise); if (i < 10) d += 'H' + px(4.22 - (i + 1) * .28) }
      d += 'H' + px(.32) + 'M' + px(1.42) + ' ' + py(e + 11 * rise)
      for (let i = 0; i < 11; i++) { d += 'V' + py(e + (12 + i) * rise); if (i < 10) d += 'H' + px(1.42 + (i + 1) * .28) }
      d += 'H' + px(5.32)
      svg += path(d, 'stair', 'data-stair-connection="' + meta.floor + '-' + (meta.floor + 1) + '"') + line(px(4.22), py(e + .95), px(1.42), py(e + 2.86), 'thin') + line(px(1.42), py(e + 2.86), px(4.22), py(e + 4.77), 'thin')
      if (options.dimensions) svg += dimension(25, py(e + storeyHeight), 25, py(e), mm(storeyHeight), true)
    }
    svg += '</g>'
  }
  const roof = storeyHeight * 3 + 3.62
  svg += rect(px(0), py(roof), 76.8, 2, 'cut') + text(170, py(roof) + 1, '+' + roof.toFixed(2), 'label') + line(123, py(roof), 166, py(roof), 'thin')
  if (options.dimensions) svg += dimension(px(0), 238, px(7.68), 238, mm(7.68))
  svg += text(218, 67, 'GIAO THÔNG ĐỨNG LIÊN TỤC', 'label') + line(218, 74, 399, 74, 'rule')
  const notes = ['Lõi thang chữ U giữ nguyên vị trí trên cả bốn tầng.', 'Khoảng tầng 3 820 mm theo mô hình hiện có.', 'Mỗi tầng: 22 bậc × 173,6 mm; hai vế 11 bậc.', 'Mỗi vế có 10 mặt bậc × 280 mm = 2 800 mm.', 'Bề rộng vế và chiều sâu chiếu nghỉ: 1 100 mm.', 'Độ cao tay vịn minh họa 950 mm; thang có lan can.', '', 'Cấu tạo sàn 200 mm và mái phẳng là đề xuất.', 'Lõi thang, cửa, WC và tường ngăn thuộc bố trí mới.', 'Mô hình 3D hiện tại chưa dựng các chi tiết này.', '', 'Cần kiểm tra chiều cao thông thủy và lỗ mở thang,', 'kết cấu, phòng cháy, thoát nạn và hệ thống MEP', 'khi phát triển hồ sơ theo hiện trạng công trình.']
  notes.forEach((v, i) => { svg += text(218, 85 + i * 8.1, v, 'small' + (i > 6 ? ' muted' : '')) })
  return svg + text(43, 251, 'Cao độ ±0,00 tương ứng sàn tầng 1. Mặt cắt triển khai nguyên lý, chưa phải chi tiết kết cấu hoặc thang thi công.', 'tiny muted')
}
function systemDrawing() {
  const items = technicalSchedule(), controls = items.filter(d => !d.sensor), sensors = items.filter(d => d.sensor)
  const box = (x, y, w, h, title, note) => rect(x, y, w, h, 'node', 'rx="2"') + text(x + w / 2, y + 12, title, 'label', 'text-anchor="middle"') + text(x + w / 2, y + 20, note, 'tiny muted', 'text-anchor="middle"')
  let svg = text(21, 48, 'MỘT NGÔI NHÀ / MỘT TRẠNG THÁI ĐƯỢC ĐỒNG BỘ', 'label')
  svg += box(21, 64, 101, 30, 'GIAO DIỆN', '3D · Mặt bằng · Chat · Giọng nói') + box(158, 64, 105, 30, 'TRẠNG THÁI NHÀ', items.length + ' thiết bị · ' + zones.length + ' vùng điều hòa') + box(299, 64, 99, 30, 'TỰ ĐỘNG HÓA', 'Điều kiện · Lịch · Cảnh báo · Kịch bản')
  svg += line(122, 79, 158, 79, 'connection') + line(263, 79, 299, 79, 'connection') + line(211, 94, 211, 111, 'connection') + line(66, 111, 359, 111, 'connection')
  floors.forEach((meta, i) => {
    const xx = 21 + i * 98, list = items.filter(d => d.floor === meta.floor), count = list.filter(d => d.sensor).length
    svg += line(xx + 44, 111, xx + 44, 122, 'connection') + rect(xx, 122, 89, 75, 'node', 'rx="2"') + text(xx + 7, 135, 'TẦNG ' + meta.floor, 'label')
    meta.rooms.forEach((r, j) => { svg += text(xx + 7, 146 + j * 6.7, r, 'small') })
    svg += line(xx + 7, 168, xx + 81, 168, 'rule') + text(xx + 7, 178, count + ' cảm biến → trạng thái', 'tiny') + text(xx + 7, 186, list.length - count + ' bộ điều khiển ← lệnh', 'tiny')
  })
  svg += rect(21, 210, 377, 35, 'note') + text(28, 221, sensors.length + ' cảm biến · ' + controls.length + ' thiết bị điều khiển · 4 tầng · ' + zones.length + ' vùng điều hòa', 'label') + text(28, 230, 'Nét đứt thể hiện liên kết logic trong phiên trình duyệt. Quy tắc và lịch sử được lưu cục bộ trên trình duyệt.', 'small') + text(28, 239, 'Demo chưa kết nối gateway hoặc thiết bị IoT thật. Sơ đồ này chưa thể hiện cấp nguồn, đấu dây hay thiết kế MEP.', 'tiny muted')
  return svg
}
export function technicalSheetMarkup(id, options = {}) {
  const sheet = technicalSheets.find(item => item.id === id)
  if (!sheet) throw new RangeError('Unknown technical drawing: ' + id)
  const layers = { devices: options.devices === true, dimensions: options.dimensions !== false, interactive: options.interactive === true }
  const body = sheet.floor ? planDrawing(sheet, layers) : id === 'section' ? sectionDrawing(layers) : systemDrawing()
  return '<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 420 297" role="' + (layers.interactive ? 'group' : 'img') + '" aria-label="' + xml(sheet.name + ' · Phương án bố trí đề xuất') + '"><title>' + xml(sheet.code + ' · ' + sheet.name) + '</title><desc>Phương án bố trí đề xuất trong sàn 12,86 × 7,68 m của demo. Có giao thông và lõi thang mới, không phải bản đo hiện trạng. Điểm thiết bị nếu bật là vị trí đề xuất, liên kết với 48 thiết bị trong mô hình; không phải tọa độ hotspot. Kích thước mm, cao độ m; in A3 ngang 100%. Chưa phải hồ sơ thi công.</desc><style>' + svgStyle + '</style>' + defs + '<rect width="420" height="297" fill="#fffefa"/>' + frame(sheet) + body + '</svg>'
}
export function technicalPrintDocument() {
  return '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nhà Mình · Phương án bố trí 4 tầng</title><style>body{margin:0;background:#eeeee6;font-family:Arial,sans-serif}.print-bar{padding:16px;background:#fffefa;font-size:14px;line-height:1.6}.print-bar button{margin-left:12px;padding:8px 15px;cursor:pointer}article{width:min(100%,420mm);margin:16px auto;background:#fffefa}svg{display:block;width:100%;height:auto}@page{size:A3 landscape;margin:0}@media print{body{background:white}.print-bar{display:none}article{width:420mm;height:297mm;margin:0;break-after:page;page-break-after:always}article:last-child{break-after:auto;page-break-after:auto}svg{width:420mm;height:297mm}}</style><div class="print-bar"><strong>6 tờ · Phương án bố trí đề xuất.</strong> Chọn A3 ngang, tỷ lệ 100%, không lề khi in. Chưa phải hồ sơ thi công. <button onclick="window.print()">In / Lưu PDF</button></div>' + technicalSheets.map(sheet => '<article>' + technicalSheetMarkup(sheet.id) + '</article>').join('') + '</html>'
}
function downloadText(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type })), link = document.createElement('a')
  link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function setupTechnicalDrawings(container, { onDevice, notify = () => {} } = {}) {
  let selected = 'floor-1'
  container.classList.add('technical-sheet', 'sheet')
  container.innerHTML = '<div class="heading"><div><span class="technical-eyebrow">KHÔNG GIAN ĐƯỢC NGHĨ TỪ CÁCH BẠN SỐNG</span><h1>Bản vẽ ngôi nhà</h1><p class="technical-intro">Phương án bố trí đề xuất cho nhà bốn tầng: giao thông liền mạch, lõi thang liên tục và khu ướt xếp chồng.</p></div><span class="technical-status">06 tờ · A3 vector</span></div><div class="technical-toolbar"><label>Tờ bản vẽ<select data-sheet-choice aria-label="Chọn tờ bản vẽ">' + technicalSheets.map(sheet => '<option value="' + sheet.id + '">' + xml(sheet.code + ' · ' + sheet.name) + '</option>').join('') + '</select></label><div class="technical-layers"><label><input type="checkbox" data-technical-layer="dimensions" checked> Kích thước</label><label><input type="checkbox" data-technical-layer="devices"> Vị trí thiết bị đề xuất</label></div><div class="technical-actions"><button type="button" data-download-svg>Tải tờ SVG</button><a href="/drawings/nha-minh-bo-ban-ve.pdf" download>Tải PDF 6 tờ</a><button type="button" data-print-drawings>In bản vẽ</button><button type="button" data-download-set>Tải bộ HTML</button><button type="button" data-download-schedule>Bảng kê CSV</button></div></div><p class="technical-help">Bản vẽ hiển thị theo khổ A3 ngang. Bật lớp thiết bị để chạm vào từng vị trí đề xuất và mở thiết bị tương ứng trong demo.</p><div class="technical-canvas" tabindex="0" role="region" aria-label="Bản vẽ kiến trúc, có thể cuộn ngang"><div data-drawing-preview></div></div><div class="technical-device-detail" data-technical-detail role="status" aria-live="polite">Phương án bố trí đề xuất · Sàn 12,86 × 7,68 m · Khoảng tầng 3,82 m · Thang 22 bậc / tầng. Kích thước bao lấy từ demo; nội thất, cửa và lõi thang được bố trí mới.</div><details class="technical-schedule"><summary>Bảng kê thiết bị · vị trí đề xuất và hotspot mô hình</summary><p>Vị trí đề xuất đo từ góc trên trái mặt bằng. Hotspot X, Y, Z giữ nguyên từ mô hình; Y là điểm tương tác so với sàn, chưa phải cao lắp đặt. Đơn vị m.</p><div class="technical-table-scroll"><table><thead><tr><th scope="col">Mã</th><th scope="col">Thiết bị</th><th scope="col">Phòng demo</th><th scope="col">Đề xuất X / Y</th><th scope="col">Hotspot X</th><th scope="col">Y</th><th scope="col">Z</th></tr></thead><tbody data-technical-schedule></tbody></table></div></details><div class="technical-assumptions"><strong>Một phương án để hình dung ngôi nhà</strong><p>Phương án bổ sung cầu thang, cửa, phòng vệ sinh và đồ nội thất trong kích thước sàn của demo. Mô hình 3D hiện tại chưa dựng theo mặt bằng này. Các vị trí thiết bị trên bản vẽ là đề xuất, vẫn liên kết đúng ID thiết bị và giữ nguyên tọa độ hotspot trong bảng kê.</p><p>Cần khảo sát và phát triển thiết kế kiến trúc, kết cấu, thoát nạn và MEP trước thi công. Sơ đồ hệ thống mô tả logic phần mềm của demo, chưa có đấu nối IoT thật. Dùng số kích thước để đọc; in A3 ngang 100% để giữ tỷ lệ.</p></div>'
  const preview = container.querySelector('[data-drawing-preview]'), rows = container.querySelector('[data-technical-schedule]'), detail = container.querySelector('[data-technical-detail]')
  const layer = key => container.querySelector('[data-technical-layer="' + key + '"]')
  // Also initialize test adapters and browsers that restore form state.
  layer('devices').checked = false
  function render() {
    const sheet = technicalSheets.find(item => item.id === selected)
    preview.innerHTML = technicalSheetMarkup(selected, { devices: layer('devices').checked, dimensions: layer('dimensions').checked, interactive: true })
    layer('devices').disabled = !sheet.floor; layer('dimensions').disabled = selected === 'system'
    rows.innerHTML = technicalSchedule(sheet.floor).map(d => '<tr><td>' + xml(d.code) + '</td><td>' + xml(d.name) + '</td><td>' + xml(d.room) + '</td><td>' + d.proposedPosition.map(v => v.toFixed(2)).join(' / ') + '</td>' + d.position3D.map(v => '<td>' + v.toFixed(2) + '</td>').join('') + '</tr>').join('')
  }
  container.querySelector('[data-sheet-choice]').onchange = event => { selected = event.target.value; render() }
  container.querySelectorAll('[data-technical-layer]').forEach(input => { input.onchange = render })
  function selectDevice(event) {
    const mark = event.target.closest('[data-technical-device]')
    if (!mark) return
    const d = technicalSchedule().find(item => item.id === mark.dataset.technicalDevice)
    if (!d) return
    detail.textContent = d.code + ' · ' + d.name + ' · Tầng ' + d.floor + ' · Vị trí đề xuất X / Y: ' + d.proposedPosition.map(v => v.toFixed(2)).join(' / ') + ' m · Hotspot mô hình Y +' + d.position3D[1].toFixed(2) + ' m · ' + (d.sensor ? 'Cảm biến chỉ đọc' : 'Thiết bị điều khiển')
    onDevice?.(d.id)
  }
  preview.onclick = selectDevice
  preview.onkeydown = event => { if ((event.key === 'Enter' || event.key === ' ') && event.target.closest('[data-technical-device]')) { event.preventDefault(); selectDevice(event) } }
  container.querySelector('[data-download-svg]').onclick = () => {
    const sheet = technicalSheets.find(item => item.id === selected)
    downloadText('nha-minh-' + sheet.code + '.svg', technicalSheetMarkup(selected, { devices: layer('devices').checked, dimensions: layer('dimensions').checked }), 'image/svg+xml;charset=utf-8'); notify('Đã xuất tờ ' + sheet.code + ' dạng SVG.')
  }
  container.querySelector('[data-download-set]').onclick = () => { downloadText('nha-minh-bo-ban-ve.html', technicalPrintDocument(), 'text/html;charset=utf-8'); notify('Đã tải bộ 6 tờ dạng HTML để xem và in.') }
  container.querySelector('[data-download-schedule]').onclick = () => {
    const floor = technicalSheets.find(item => item.id === selected).floor
    downloadText('nha-minh-bang-ke' + (floor ? '-T' + floor : '') + '.csv', technicalScheduleCsv(floor), 'text/csv;charset=utf-8'); notify('Đã xuất bảng kê vị trí đề xuất và hotspot gốc.')
  }
  container.querySelector('[data-print-drawings]').onclick = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) { downloadText('nha-minh-bo-ban-ve.html', technicalPrintDocument(), 'text/html;charset=utf-8'); notify('Đã tải bộ bản vẽ để mở và in trên trình duyệt.'); return }
    printWindow.document.open(); printWindow.document.write(technicalPrintDocument()); printWindow.document.close(); printWindow.opener = null; printWindow.focus(); printWindow.print()
  }
  render()
  return { select(id) { if (!technicalSheets.some(sheet => sheet.id === id)) return false; selected = id; container.querySelector('[data-sheet-choice]').value = id; render(); return true } }
}
