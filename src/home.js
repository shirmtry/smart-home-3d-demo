export const devices = {
  light: { name: 'Đèn phòng khách', room: 'Phòng khách', icon: 'bulb', aliases: ['den', 'den phong khach', 'den dung'], initial: false },
  window: { name: 'Cửa sổ', room: 'Phòng khách', icon: 'window', aliases: ['cua so', 'cua so phong khach'], opening: true, initial: false },
  tv: { name: 'TV', room: 'Phòng khách', icon: 'tv', aliases: ['tv', 'tivi', 'ti vi', 'vo tuyen'], initial: true },
  ac: { name: 'Điều hòa', room: 'Phòng ngủ', icon: 'ac', aliases: ['dieu hoa', 'may lanh', 'may dieu hoa'], initial: true },
  lamp: { name: 'Đèn ngủ', room: 'Phòng ngủ', icon: 'lamp', aliases: ['den ngu', 'den phong ngu', 'den dau giuong'], initial: true },
  door: { name: 'Cửa chính', room: 'Lối vào', icon: 'door', aliases: ['cua', 'cua ra vao', 'cua chinh'], opening: true, initial: false },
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
    steps: [['tv', false], ['ac', false], ['lamp', false], ['light', false], ['window', false], ['door', false]],
  },
}

export function initialState() {
  return Object.fromEntries(Object.entries(devices).map(([id, device]) => [id, device.initial]))
}

export function verb(id, value) {
  return devices[id].opening ? (value ? 'Mở' : 'Đóng') : (value ? 'Bật' : 'Tắt')
}

export function describe(id, value) {
  const name = devices[id].name
  return verb(id, value) + ' ' + (name === 'TV' ? name : name.toLowerCase())
}

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
    .replace(/[^a-z0-9]+/g, ' ').trim()
}

export function parseCommand(input) {
  const text = normalize(input)
    .replace(/^(?:(?:hay|lam on|giup toi|giup minh|vui long|toi muon|cho toi|cho minh) )+/, '')
    .replace(/(?: (?:nhe|di|giup toi|giup minh|cho minh|cho toi|voi|nao|a))+$/, '')
  const scenario = text.replace(/^(?:(?:chay|bat|kich hoat|kich ban|che do|toi|minh|da) )+/, '')
  for (const [id, scene] of Object.entries(scenes)) {
    if (scenario === normalize(scene.name)) return { scene: id }
  }
  const match = text.match(/^(bat|tat|dong|mo) (.+)$/)
  if (!match) return null
  const [, action, target] = match
  for (const [id, device] of Object.entries(devices)) {
    if (!device.aliases.includes(target)) continue
    if (device.opening ? !['mo', 'dong'].includes(action) : !['bat', 'tat', 'mo'].includes(action)) return null
    return { id, value: action === 'bat' || action === 'mo' }
  }
  return null
}

// Hủy bộ hẹn giờ để lệnh mới luôn có hiệu lực.
export function createHome(onChange, delay = 1150) {
  const state = initialState()
  let sequence = null
  let timer
  function stop() {
    clearTimeout(timer)
    if (sequence) {
      const { key } = sequence
      sequence = null
      onChange({ type: 'cancel', key })
    }
  }
  function apply(id, value, source) {
    state[id] = value
    onChange({ type: 'device', id, value, source })
  }
  function next() {
    const { key, index } = sequence
    const scene = scenes[key]
    if (index === scene.steps.length) {
      sequence = null
      onChange({ type: 'finish', key })
      return
    }
    sequence.index++
    apply(...scene.steps[index], scene.name)
    timer = setTimeout(next, delay)
  }
  return {
    state, get sequence() { return sequence }, stop,
    set(id, value, source) { stop(); apply(id, value, source) },
    run(key) { stop(); sequence = { key, index: 0 }; next() },
    reset() { stop(); Object.assign(state, initialState()); onChange({ type: 'reset' }) },
  }
}
