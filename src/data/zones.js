function zone(id, name, floor, short, aliases, windowIds = [], initial = 28) {
  // Saved rules still address the original bedroom devices by their old IDs.
  const original = id === 'phong-ngu-1'
  return {
    id, name, floor, short, aliases: [name, ...aliases], windowIds, initial,
    sensorId: original ? 'temperature' : 'temp-' + id,
    acId: original ? 'ac' : 'ac-' + id,
    defaultTarget: 26, minTarget: 16, maxTarget: 32,
  }
}

export const zones = [
  zone('phong-khach', 'Phòng khách', 1, 'PK', ['khách', 'living room', 'phòng sinh hoạt', 'pk'], ['window'], 27),
  zone('bep', 'Bếp', 1, 'Bếp', ['nhà bếp', 'phòng bếp', 'kitchen'], [], 29),
  zone('phong-ngu-1', 'Phòng ngủ 1', 2, 'PN1', ['pn1', 'pn 1', 'ngủ 1', 'bedroom 1', 'phòng ngủ', 'bedroom'], ['windowPN1'], 26),
  zone('phong-ngu-2', 'Phòng ngủ 2', 2, 'PN2', ['pn2', 'pn 2', 'ngủ 2', 'bedroom 2'], ['windowPN2'], 25),
  zone('phong-lam-viec', 'Phòng làm việc', 3, 'LV', ['làm việc', 'văn phòng', 'office', 'study'], [], 28),
  zone('phong-ngu-3', 'Phòng ngủ 3', 3, 'PN3', ['pn3', 'pn 3', 'ngủ 3', 'bedroom 3'], [], 27),
  zone('san-thuong', 'Sân thượng', 4, 'ST', ['thượng', 'rooftop', 'terrace'], [], 31),
]
export const zoneById = Object.fromEntries(zones.map(z => [z.id, z]))
export const programs = { cool: 'Làm mát', heat: 'Sưởi', auto: 'Tự động', dry: 'Hút ẩm', fan: 'Quạt gió', sleep: 'Ngủ' }
export const fanSpeeds = { low: 'Thấp', medium: 'Vừa', high: 'Cao', auto: 'Tự động' }
export const acStates = { off: 'Đã tắt', cooling: 'Làm mát', heating: 'Sưởi', auto: 'Tự động', dry: 'Hút ẩm', fan: 'Quạt gió' }
export const zoneFields = { currentTemp: 'Nhiệt độ hiện tại', targetTemp: 'Nhiệt độ mục tiêu', acState: 'Trạng thái điều hòa' }
export const ambient = { sun: 32, rain: 26, cloudy: 28, night: 24 }
export const temperatureBand = t => t < 26 ? 'cool' : t < 30 ? 'mild' : 'hot'

export function initialZones() {
  return Object.fromEntries(zones.map(z => [z.id, {
    ...z, currentTemp: z.initial, targetTemp: z.defaultTarget, mode: 'cool', program: 'cool',
    acState: z.acId === 'ac' ? 'cooling' : 'off', fanSpeed: 'medium', windowOpen: false, lastUpdated: Date.now(),
  }]))
}

// Keep fractional changes between ticks. Only the sensor rounds to tenths.
export function nextTemperature(z, current, seconds, sky) {
  const outside = ambient[sky] + (z.floor - 1) * .5
  const diff = z.targetTemp - current
  const on = !['off', 'fan'].includes(z.acState)
  const direction = z.acState === 'heating' ? 1 : z.acState === 'auto' ? Math.sign(diff) : -1
  if (on && !z.windowOpen) {
    if (direction * diff <= 0) return current
    return current + direction * Math.min(Math.abs(diff), .1 * seconds)
  }
  // Open windows exchange air more quickly, even with the compressor running.
  const exchange = z.windowOpen ? .018 : .003
  const capacity = .1 / exchange
  const lower = on && z.acState !== 'heating' ? outside - capacity : outside
  const upper = on && ['heating', 'auto'].includes(z.acState) ? outside + capacity : outside
  const balance = Math.max(lower, Math.min(upper, z.targetTemp))
  return balance + (current - balance) * Math.exp(-seconds * exchange)
}
