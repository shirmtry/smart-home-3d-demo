const living = 'Phòng khách', bedroom = 'Phòng ngủ', hall = 'Hành lang', kitchen = 'Bếp'

function device(name, type, room, icon, position3D, position2D, defaultState, aliases, options = {}) {
  const voiceAliases = [...new Set([normalize(name), ...aliases])]
  return { name, type, room, icon, position3D, position2D, defaultState, voiceAliases, ...options }
}
const opening = { opening: true }
const contact = link => ({ sensor: true, link, states: ['closed', 'open'] })
const motion = { sensor: true, states: ['clear', 'motion_detected'] }
const meter = (min, max, unit) => ({ sensor: true, min, max, unit })

export const devices = {
  light: device('Đèn phòng khách', 'light', living, 'bulb', [-5.66, 2.61, 2.77], [10, 82], false, ['den', 'den dung']),
  window: device('Cửa sổ', 'window', living, 'window', [-6.17, 2.07, -.2], [5, 43], false, ['cua so phong khach'], opening),
  tv: device('TV', 'tv', living, 'tv', [-3.74, 2.921, -3.09], [23, 12], true, ['tivi', 'ti vi', 'vo tuyen']),
  fan: device('Quạt', 'fan', living, 'fan', [-.52, 1.69, 2.8], [40, 83], false, ['quat cay', 'quat phong khach']),
  curtain: device('Rèm cửa', 'curtain', living, 'curtain', [-6.03, 3.02, -2.05], [6, 19], true, ['rem', 'rem cua so'], opening),
  plug: device('Ổ cắm thông minh', 'plug', living, 'plug', [-1.69, .61, -2.65], [38, 13], false, ['o cam', 'o dien']),
  pirLiving: device('PIR phòng khách', 'motion', living, 'motion', [-2.08, 2.83, -3.13], [39, 36], 'clear', ['chuyen dong', 'chuyen dong phong khach', 'cam bien chuyen dong phong khach', 'pir'], motion),
  windowContact: device('Cảm biến cửa sổ', 'contact', living, 'contact', [-6.06, 1.02, .05], [5, 61], 'closed', ['tiep diem cua so'], contact('window')),
  lux: device('Cảm biến ánh sáng', 'lux', living, 'sun', [-6.05, 1.09, -1.7], [15, 20], 320, ['lux', 'anh sang', 'do sang ngoai troi'], meter(0, 100000, ' lx')),
  ac: device('Điều hòa', 'ac', bedroom, 'ac', [4.05, 3.333, -3.15], [80, 9], true, ['may lanh', 'may dieu hoa']),
  lamp: device('Đèn ngủ', 'light', bedroom, 'lamp', [2.37, 1.977, -2.53], [68, 22], true, ['den phong ngu', 'den dau giuong']),
  temperature: device('Cảm biến nhiệt độ', 'temperature', bedroom, 'temp', [5.58, 1.43, -3.32], [93, 23], 26, ['nhiet do', 'nhiet do phong'], meter(-10, 60, '°C')),
  humidity: device('Cảm biến độ ẩm', 'humidity', bedroom, 'drop', [3.4, 1.31, 1.08], [68, 50], 62, ['do am', 'do am phong'], meter(0, 100, '%')),
  smoke: device('Cảm biến khói', 'smoke', kitchen, 'smoke', [.91, 3.15, -2.77], [55, 14], 'normal', ['khoi', 'bao chay', 'bao khoi'], { sensor: true, states: ['normal', 'alarm'] }),
  leak: device('Cảm biến rò nước', 'leak', kitchen, 'leak', [-.51, .23, -2.34], [47, 29], 'dry', ['ro nuoc', 'ro ri nuoc', 'nuoc'], { sensor: true, states: ['dry', 'leak'] }),
  hallLight: device('Đèn hành lang', 'light', hall, 'bulb', [3.95, 1.72, 1.47], [77, 70], false, ['den loi vao']),
  door: device('Cửa chính', 'door', hall, 'door', [6.24, 2.129, 2.415], [96, 81], false, ['cua', 'cua ra vao'], opening),
  lock: device('Khóa cửa', 'lock', hall, 'lock', [6.38, 1.09, 2.85], [87, 91], 'unlocked', ['khoa', 'khoa cua chinh', 'khoa thong minh'], { states: ['unlocked', 'locked'] }),
  camera: device('Camera an ninh', 'camera', hall, 'camera', [6.34, 2.93, 1.4], [94, 62], 'idle', ['camera', 'camera cua chinh'], { states: ['idle', 'recording'] }),
  doorContact: device('Cảm biến cửa chính', 'contact', hall, 'contact', [6.38, 2.68, 3.13], [88, 70], 'closed', ['cam bien cua', 'tiep diem cua chinh'], contact('door')),
  pirHall: device('PIR hành lang', 'motion', hall, 'motion', [3.11, 1.07, 1.22], [57, 78], 'clear', ['chuyen dong hanh lang', 'cam bien chuyen dong hanh lang'], motion),
}
for (const [id, item] of Object.entries(devices)) item.id = id
export const deviceList = Object.values(devices)
export const electrical = deviceList.filter(d => !d.sensor && !d.opening && d.type !== 'lock')
export const settings = {
  acTemp: { id: 'ac', name: 'Nhiệt độ điều hòa', min: 16, max: 30, unit: '°C', initial: 26 },
  mode: { id: 'ac', name: 'Chế độ', options: { cool: 'Làm mát', dry: 'Hút ẩm', sleep: 'Ngủ' }, initial: 'cool' },
  air: { id: 'ac', name: 'Gió', options: { low: 'Thấp', medium: 'Vừa', high: 'Cao' }, initial: 'medium' },
  brightness: { id: 'light', name: 'Độ sáng', min: 1, max: 100, unit: '%', initial: 100 },
  speed: { id: 'fan', name: 'Tốc độ', min: 1, max: 3, unit: '', initial: 2 },
}
export function settingText(key, value) {
  const field = settings[key]
  return field.name + ' ' + (field.options ? field.options[value] : value + field.unit)
}

export const scenes = {
  home: {
    name: 'Về nhà', icon: 'home',
    steps: [['door', true], ['light', true], ['window', false], ['ac', true], ['tv', true], ['door', false]],
  },
  sleep: {
    name: 'Đi ngủ', icon: 'sleep',
    steps: [['door', false], ['window', false], ['tv', false], ['lamp', true], ['ac', true], ['light', false]],
  },
  away: {
    name: 'Ra khỏi nhà', icon: 'away',
    steps: [['tv', false], ['ac', false], ['lamp', false], ['light', false], ['window', false], ['door', false],
      ['hallLight', false], ['fan', false], ['plug', false], ['camera', 'idle'], ['lock', 'locked']],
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
  recording: 'Đang ghi hình', idle: 'Đang nghỉ',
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

export function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
    .replace(/[^a-z0-9]+/g, ' ').trim()
}
const lookup = target => deviceList.find(d => d.voiceAliases.includes(target))
export function parseCommand(input) {
  const parts = normalize(input).split(/ (?:va|roi|sau do) /).map(parseStep)
  if (parts.some(part => !part)) return null
  return parts.length === 1 ? parts[0] : { steps: parts }
}
function parseStep(input) {
  const text = input.replace(/^(?:(?:hay|lam on|giup toi|giup minh|vui long|toi muon|cho toi|cho minh) )+/, '')
    .replace(/(?: (?:nhe|di|giup toi|giup minh|cho minh|cho toi|voi|nao|a))+$/, '')
  const scenario = text.replace(/^(?:(?:chay|bat|kich hoat|kich ban|che do|toi|minh|da) )+/, '')
  for (const [id, scene] of Object.entries(scenes)) {
    if (scenario === normalize(scene.name)) return { scene: id }
  }
  const automation = text.match(/^(bat|tat) (?:tat ca )?(?:automation|tu dong hoa)$/)
  if (automation) return { automation: automation[1] === 'bat' }
  const manual = text.match(/^chay (?:automation|quy tac) (.+)$/)
  if (manual) return { manual: manual[1] }
  const time = text.match(/^dat gio (\d{1,2})(?: ?(?:h|gio))?(?: ?(\d{1,2})(?: phut)?)?(?: (sang|chieu|toi|trua))?$/)
  if (time) {
    let hour = Number(time[1])
    const minute = Number(time[2] || 0)
    if (hour > 23 || minute > 59) return null
    if (time[3]) hour = hour % 12 + (time[3] === 'sang' ? 0 : 12)
    return { time: [hour, minute] }
  }
  if (/^co (ai|nguoi)( (o|trong))?( phong( khach)?| nha| hanh lang)?( khong)?$/.test(text)) {
    return { query: text.includes('hanh lang') ? 'pirHall' : text.includes('nha') ? 'occupancy' : 'pirLiving' }
  }
  const target = text.replace(/^(kiem tra|trang thai|xem|cho biet) /, '')
    .replace(/ (?:hien tai )?(?:la )?bao nhieu(?: do| phan tram)?$/, '')
    .replace(/ (?:co )?(?:dang |da )?(?:mo khoa|khoa|mo|dong|bat|tat|ghi hinh|co khoi) (?:chua|khong)$/, '')
    .replace(/ (?:the nao|ra sao)$/, '')
  const query = lookup(target)
  if (query && (target !== text || query.sensor)) return { query: query.id }
  const lock = text.match(/^(mo )?khoa cua(?: chinh)?$/)
  if (lock) return { id: 'lock', value: lock[1] ? 'unlocked' : 'locked' }
  const temp = text.match(/^(?:bat|mo|dat|chinh) (?:dieu hoa|may lanh)(?: o| den)? (\d{2}) do$/)
  if (temp && +temp[1] >= 16 && +temp[1] <= 30) return { id: 'ac', value: true, acTemp: +temp[1] }
  const match = text.match(/^(bat|tat|dong|mo) (.+)$/)
  if (!match) return null
  const [, action, name] = match
  const device = lookup(name)
  if (!device || device.sensor || device.type === 'lock') return null
  if (device.opening ? !['mo', 'dong'].includes(action) : !['bat', 'tat', 'mo'].includes(action)) return null
  return { id: device.id, value: targetState(device.id, action !== 'tat' && action !== 'dong') }
}

// Direct commands cancel an ongoing scenario. Sensor events and rules can run alongside it.
export function createHome(onChange = () => {}, delay = 1150) {
  const state = initialState()
  const defaults = Object.fromEntries(Object.entries(settings).map(([key, field]) => [key, field.initial]))
  const levels = { ...defaults }
  const listeners = new Set([onChange])
  const emit = event => listeners.forEach(listener => listener(event))
  let sequence = null, timer
  function stop() {
    clearTimeout(timer)
    if (sequence) {
      const { key, source } = sequence
      sequence = null
      emit({ type: 'cancel', key, source })
    }
  }
  function change(id, value, source) {
    const previous = state[id]
    state[id] = value
    emit({ type: devices[id].sensor ? 'sensor' : 'device', id, value, previous, source })
  }
  function apply(id, value, source) {
    const d = devices[id]
    if (!d || d.sensor || !(d.states ? d.states.includes(value) : typeof value === 'boolean')) return
    if (id === 'door' && value && state.lock === 'locked') change('lock', 'unlocked', source)
    if (id === 'lock' && value === 'locked' && state.door) apply('door', false, source)
    change(id, value, source)
    const contact = deviceList.find(item => item.link === id)
    if (contact && active(contact.id, state[contact.id]) !== state[id]) change(contact.id, targetState(contact.id, state[id]), source)
  }
  function next() {
    const current = sequence
    const { key, index, source } = current
    const scene = scenes[key]
    if (index === scene.steps.length) {
      sequence = null
      emit({ type: 'finish', key, source })
      return
    }
    sequence.index++
    apply(...scene.steps[index], source)
    if (sequence === current) timer = setTimeout(next, delay)
  }
  return {
    state, levels, get sequence() { return sequence }, stop,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
    set(id, value, source = 'Thủ công') {
      if (devices[id]?.sensor) return
      if (source !== 'automation') stop()
      apply(id, value, source)
    },
    simulate(id, value, source = 'Giả lập') {
      const d = devices[id]
      if (!d?.sensor || (d.states ? !d.states.includes(value) : !Number.isFinite(value) || value < d.min || value > d.max)) return
      if (d.link) apply(d.link, value === 'open', source)
      else if (state[id] !== value) change(id, value, source)
    },
    adjust(key, value, source = 'Thủ công') {
      const field = settings[key]
      if (!field || (field.options ? !Object.hasOwn(field.options, value) : !Number.isFinite(value) || value < field.min || value > field.max)) return
      levels[key] = value
      emit({ type: 'setting', id: field.id, key, value, source })
    },
    run(key, source = scenes[key].name) { stop(); sequence = { key, index: 0, source }; next() },
    reset() { stop(); Object.assign(state, initialState()); Object.assign(levels, defaults); emit({ type: 'reset' }) },
  }
}
