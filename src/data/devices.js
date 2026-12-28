import { zones, programs, fanSpeeds } from './zones.js'
import { floors } from './floors.js'
import { normalize } from '../lib/text.js'

const [living, kitchen, hall] = floors[0].rooms
const [bedroom, bedroom2] = floors[1].rooms
const [office, bedroom3] = floors[2].rooms
const [roof, laundry, store] = floors[3].rooms

function device(name, type, room, icon, position3D, position2D, defaultState, aliases, options = {}) {
  const voiceAliases = [...new Set([normalize(name), ...aliases])]
  const floor = floors.find(f => f.rooms.includes(room)).floor
  return { name, type, room, floor, icon, position3D, position2D, defaultState, voiceAliases, ...options }
}
const opening = { opening: true }
const contact = link => ({ sensor: true, link, states: ['closed', 'open'] })
const motion = { sensor: true, states: ['clear', 'motion_detected'] }
const meter = (min, max, unit) => ({ sensor: true, min, max, unit })

export const devices = {
  light: device('Đèn phòng khách', 'light', living, 'bulb', [-5.66, 2.61, 2.77], [10, 82], false, ['den', 'den dung']),
  window: device('Cửa sổ', 'window', living, 'window', [-6.17, 2.07, -.2], [6, 44], false, ['cua so phong khach'], opening),
  tv: device('TV', 'tv', living, 'tv', [-3.74, 2.921, -3.09], [23, 12], true, ['tivi', 'ti vi', 'vo tuyen']),
  fan: device('Quạt', 'fan', living, 'fan', [-.52, 1.69, 2.8], [40, 83], false, ['quat cay', 'quat phong khach']),
  curtain: device('Rèm cửa', 'curtain', living, 'curtain', [-6.03, 3.02, -2.05], [6, 19], true, ['rem', 'rem cua so'], opening),
  plug: device('Ổ cắm thông minh', 'plug', living, 'plug', [-1.69, .61, -2.65], [35, 13], false, ['o cam', 'o dien']),
  pirLiving: device('PIR phòng khách', 'motion', living, 'motion', [-2.08, 2.83, -3.13], [42, 53], 'clear', ['chuyen dong', 'chuyen dong phong khach', 'cam bien chuyen dong phong khach', 'pir'], motion),
  windowContact: device('Cảm biến cửa sổ', 'contact', living, 'contact', [-6.06, 1.02, .05], [6, 63], 'closed', ['tiep diem cua so'], contact('window')),
  lux: device('Cảm biến ánh sáng', 'lux', living, 'sun', [-6.05, 1.09, -1.7], [14, 30], 320, ['lux', 'anh sang', 'do sang ngoai troi'], meter(0, 100000, ' lx')),
  lamp: device('Đèn ngủ 1', 'light', bedroom, 'lamp', [-4.98, 1.55, -2.53], [19, 21], true, ['den ngu', 'den phong ngu 1', 'den phong ngu', 'den dau giuong']),
  humidity: device('Cảm biến độ ẩm', 'humidity', bedroom, 'drop', [-.25, 1.31, 1.08], [46, 61], 62, ['do am', 'do am phong'], meter(0, 100, '%')),
  smoke: device('Cảm biến khói', 'smoke', kitchen, 'smoke', [3.01, 3.15, -2.77], [58, 13], 'normal', ['khoi', 'bao chay', 'bao khoi'], { sensor: true, states: ['normal', 'alarm'] }),
  leak: device('Cảm biến rò nước', 'leak', kitchen, 'leak', [1.59, .23, -2.34], [55, 34], 'dry', ['ro nuoc', 'ro ri nuoc', 'nuoc'], { sensor: true, states: ['dry', 'leak'] }),
  hallLight: device('Đèn hành lang', 'light', hall, 'bulb', [3.95, 1.72, 1.47], [72, 69], false, ['den loi vao']),
  door: device('Cửa chính', 'door', hall, 'door', [6.24, 2.129, 2.415], [95, 81], false, ['cua', 'cua ra vao'], opening),
  lock: device('Khóa cửa', 'lock', hall, 'lock', [6.38, 1.09, 2.85], [85, 88], 'unlocked', ['khoa', 'khoa cua chinh', 'khoa thong minh'], { states: ['unlocked', 'locked'] }),
  camera: device('Camera an ninh', 'camera', hall, 'camera', [6.34, 2.93, 1.4], [95, 60], 'idle', ['camera', 'camera cua chinh'], { states: ['idle', 'recording'] }),
  doorContact: device('Cảm biến cửa chính', 'contact', hall, 'contact', [6.38, 2.68, 3.13], [84, 68], 'closed', ['cam bien cua', 'tiep diem cua chinh'], contact('door')),
  pirHall: device('PIR hành lang', 'motion', hall, 'motion', [3.11, 1.07, 1.22], [56, 73], 'clear', ['chuyen dong hanh lang', 'cam bien chuyen dong hanh lang'], motion),
  lamp2: device('Đèn ngủ 2', 'light', bedroom2, 'lamp', [2.38, 1.4, -2.82], [68, 21], false, ['den phong ngu 2']),
  lamp3: device('Đèn ngủ 3', 'light', bedroom3, 'lamp', [2.38, 1.4, -2.82], [68, 21], false, ['den phong ngu 3']),
  deskLight: device('Đèn làm việc', 'light', office, 'lamp', [-4.8, 1.7, -2.3], [16, 22], false, ['den phong lam viec']),
  roofLight: device('Đèn sân thượng', 'light', roof, 'bulb', [-5.2, 1.8, 2.5], [11, 82], false, ['den thuong']),
  storeLight: device('Đèn kho', 'light', store, 'bulb', [5.6, 1.8, 2.2], [89, 80], false, ['den nha kho']),
  curtainPN1: device('Rèm phòng ngủ 1', 'curtain', bedroom, 'curtain', [-6, 2.9, -1.9], [6, 18], false, ['rem pn1', 'rem phong ngu'], opening),
  curtainPN2: device('Rèm phòng ngủ 2', 'curtain', bedroom2, 'curtain', [6, 2.9, -2.8], [94, 18], true, ['rem pn2'], opening),
  curtainOffice: device('Rèm làm việc', 'curtain', office, 'curtain', [-6, 2.9, -1.9], [6, 18], true, ['rem phong lam viec'], opening),
  windowPN1: device('Cảm biến cửa sổ PN1', 'contact', bedroom, 'contact', [-6, 1.1, -.1], [6, 49], 'closed', ['cam bien cua so phong ngu 1'], { sensor: true, states: ['closed', 'open'] }),
  windowPN2: device('Cảm biến cửa sổ PN2', 'contact', bedroom2, 'contact', [6, 1.1, -1.1], [95, 50], 'closed', ['cam bien cua so phong ngu 2'], { sensor: true, states: ['closed', 'open'] }),
  pirPN1: device('PIR phòng ngủ 1', 'motion', bedroom, 'motion', [-.3, 2.6, 2], [43, 79], 'clear', ['pir pn1'], motion),
  pirOffice: device('PIR làm việc', 'motion', office, 'motion', [-.3, 2.6, 2], [43, 79], 'clear', ['pir phong lam viec'], motion),
  rain: device('Cảm biến mưa', 'rain', roof, 'drop', [-5.5, 1.4, -2.8], [10, 17], 'dry', ['mua'], { sensor: true, states: ['dry', 'raining'] }),
  sunshine: device('Cảm biến nắng', 'sunshine', roof, 'sun', [.1, 2.9, -.5], [49, 40], 'cloudy', ['nang'], { sensor: true, states: ['cloudy', 'sunny'] }),
  washer: device('Ổ cắm máy giặt', 'plug', laundry, 'plug', [3.1, 1.5, -2.91], [75, 23], false, ['may giat']),
}

// Mounting points in floor-local coordinates and plan coordinates (%).
const mounts = {
  'phong-khach': [[-1, 2.74, -3.15], [39, 29], [-1.68, 1.68, -3.25], [26, 76]],
  bep: [[4.99, 2.74, -3.21], [75, 13], [5.65, 1.4, -3.26], [91, 25]],
  'phong-ngu-1': [[-3.32, 2.74, -3.21], [27, 10], [-1.34, 1.43, -3.32], [42, 23]],
  'phong-ngu-2': [[4.05, 2.74, -3.21], [79, 10], [5.58, 1.43, -3.32], [85, 27]],
  'phong-lam-viec': [[-3.32, 2.74, -3.21], [27, 10], [-1.34, 1.43, -3.32], [42, 23]],
  'phong-ngu-3': [[4.05, 2.74, -3.21], [79, 10], [5.58, 1.43, -3.32], [88, 33]],
  'san-thuong': [[-2.5, 2.74, -3.21], [29, 12], [-.6, 1.45, -3.26], [46, 16]],
}
for (const z of zones) {
  const [ac3d, ac2d, sensor3d, sensor2d] = mounts[z.id]
  const original = z.acId === 'ac'
  const room = z.name.toLowerCase()
  devices[z.acId] = device('Điều hòa ' + room, 'ac', z.name, 'ac', ac3d, ac2d, original,
    original ? ['dieu hoa', 'may lanh', 'may dieu hoa', 'dieu hoa phong ngu'] : [], { zoneId: z.id })
  devices[z.sensorId] = device('Cảm biến nhiệt độ ' + room, 'temperature', z.name, 'temp', sensor3d, sensor2d, z.initial,
    original ? ['cam bien nhiet do', 'nhiet do', 'nhiet do phong'] : [], { ...meter(-10, 60, '°C'), zoneId: z.id })
}
for (const [id, item] of Object.entries(devices)) item.id = id
export const deviceList = Object.values(devices)
export const electrical = deviceList.filter(d => !d.sensor && !d.opening && d.type !== 'lock')
export const settings = {
  acTemp: { id: 'ac', name: 'Nhiệt độ điều hòa', min: 16, max: 32, unit: '°C', initial: 26 },
  mode: { id: 'ac', name: 'Chế độ', options: programs, initial: 'cool' },
  air: { id: 'ac', name: 'Gió', options: fanSpeeds, initial: 'medium' },
  brightness: { id: 'light', name: 'Độ sáng', min: 1, max: 100, unit: '%', initial: 100 },
  speed: { id: 'fan', name: 'Tốc độ', min: 1, max: 3, unit: '', initial: 2 },
}
export function settingText(key, value) {
  const field = settings[key]
  return field.name + ' ' + (field.options ? field.options[value] : value + field.unit)
}

const lightsOff = deviceList.filter(d => d.type === 'light').map(d => [d.id, false])
const windowsClosed = [['window', false], ['windowPN1', 'closed'], ['windowPN2', 'closed']]
export const scenes = {
  home: {
    name: 'Về nhà', icon: 'home',
    steps: [['door', true], ['light', true], ['window', false], ['ac', true], ['tv', true], ['door', false],
      ['ac-phong-khach', true], ['curtainPN1', true]],
  },
  sleep: {
    name: 'Đi ngủ', icon: 'sleep',
    steps: [['door', false], ...windowsClosed, ['tv', false], ...lightsOff, ['lock', 'locked'],
      ['ac', true, 'sleep'], ['ac-phong-ngu-2', true, 'sleep']],
  },
  away: {
    name: 'Ra khỏi nhà', icon: 'away',
    steps: [['tv', false], ...zones.map(z => [z.acId, false]), ...lightsOff, ...windowsClosed, ['door', false],
      ['fan', false], ['plug', false], ['washer', false], ['camera', 'idle'], ['lock', 'locked']],
  },
}

export function initialState() {
  return Object.fromEntries(deviceList.map(d => [d.id, d.defaultState]))
}
export function active(id, value) {
  const d = devices[id]
  return d.states ? d.states[1] === value : value === true
}
export function targetState(id, on) {
  return devices[id].states?.[Number(on)] ?? on
}
export function alarmValue(value) { return value === 'alarm' || value === 'leak' }
const labels = {
  closed: 'Đóng', open: 'Mở', unlocked: 'Đã mở khóa', locked: 'Đã khóa', clear: 'Không có người',
  motion_detected: 'Có người', dry: 'Khô ráo', leak: 'Rò nước', normal: 'Bình thường', alarm: 'Có khói',
  raining: 'Có mưa', sunny: 'Có nắng', cloudy: 'Không nắng', recording: 'Đang ghi hình', idle: 'Đang nghỉ',
}
export function verb(id, value) {
  if (devices[id].unit) return value + devices[id].unit
  if (typeof value === 'string') return labels[value]
  return devices[id].opening ? (value ? 'Mở' : 'Đóng') : (value ? 'Bật' : 'Tắt')
}
export function describe(id, value) {
  const { name, sensor } = devices[id]
  if (sensor) return name + ' · ' + verb(id, value)
  if (id === 'lock') return value === 'locked' ? 'Khóa cửa chính' : 'Mở khóa cửa chính'
  if (id === 'camera') return value === 'recording' ? 'Bật camera' : 'Tắt camera'
  return verb(id, value) + ' ' + (name === 'TV' ? name : name.toLowerCase())
}
