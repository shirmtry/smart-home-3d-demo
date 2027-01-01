import { zoneById, programs, zoneFields, acStates } from './data/zones.js'
import { devices, scenes, verb, describe, settingText, settings, active } from './home.js'

export const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
export const weather = { sun: ['Nắng', 900], rain: ['Mưa', 70], cloudy: ['Nhiều mây', 320], night: ['Đêm', 12] }
export const zone = distance => distance < 100 ? 'Đang ở nhà' : distance <= 500 ? 'Vùng lân cận' : 'Đã rời nhà'
export const hhmm = date => [date.getHours(), date.getMinutes()].map(n => String(n).padStart(2, '0')).join(':')
export const timePattern = /^(?:\*|[01]\d|2[0-3]):[0-5]\d$/
export function timeMatches(pattern, date) {
  const time = hhmm(date)
  return time === pattern || '*:' + time.slice(-2) === pattern
}
export const compare = {
  '>': (a, b) => a > b, '<': (a, b) => a < b, '>=': (a, b) => a >= b, '<=': (a, b) => a <= b,
  '==': (a, b) => a === b,
}
export const states = {
  is_on: 'Bật', is_off: 'Tắt', is_open: 'Mở', is_closed: 'Đóng', is_locked: 'Đã khóa', is_unlocked: 'Đã mở khóa',
}
export function matches(c, value) {
  if (Object.hasOwn(compare, c.op)) return compare[c.op](value, c.value)
  return active(c.id, value) === ['is_on', 'is_open', 'is_locked'].includes(c.op)
}
export function conditionsMet(rule, { state, zones, date, distance, sky }) {
  function test(c) {
    switch (c.type) {
      case 'zone': return matches(c, zones?.[c.zoneId]?.[c.field])
      case 'number': case 'state': return matches(c, state[c.id])
      case 'time': {
        const t = hhmm(date)
        return c.start <= c.end ? t >= c.start && t <= c.end : t >= c.start || t <= c.end
      }
      case 'day': return c.days.includes(date.getDay())
      case 'location': return (distance < c.radius) === c.inside
      case 'weather': return (sky === c.value) !== !!c.not
      default: return false
    }
  }
  const list = rule.conditions || []
  return !list.length || (rule.logic === 'OR' ? list.some(test) : list.every(test))
}

const set = (id, value) => ({ type: 'set', id, value })
const adjust = (key, value) => ({ type: 'value', key, value })
const sensor = (id, value, op = '==') => ({ type: 'sensor', id, op, value })
const state = (id, value) => ({ type: 'state', id, op: '==', value })
const notify = (text, level = 'info') => ({ type: 'notify', text, level })
const rule = (id, name, trigger, conditions, actions) => ({ id, name, enabled: true, logic: 'AND', trigger, conditions, actions, lastTriggeredAt: null })
export function seedRules() {
  return [
    rule('dark', 'Đèn tự bật khi có người + trời tối', sensor('pirLiving', 'motion_detected'),
      [{ type: 'number', id: 'lux', op: '<', value: 100 }], [set('light', true)]),
    rule('door-ac', 'Tắt điều hòa khi cửa mở', { ...sensor('doorContact', 'open'), ids: ['doorContact', 'windowContact'] },
      [], [set('ac', false), notify('Cửa mở · Đã tắt điều hòa')]),
    rule('empty', 'Tắt đèn khi phòng trống 10 phút', { ...sensor('pirLiving', 'clear'), forSeconds: 600 },
      [], [set('light', false), set('fan', false)]),
    rule('leave', 'Khóa cửa + tắt hết khi ra khỏi nhà', { type: 'geofence', event: 'exit' },
      ['pirLiving', 'pirHall', 'pirPN1', 'pirOffice'].map(id => state(id, 'clear')), [set('lock', 'locked'), { type: 'shutdown' }, set('window', false)]),
    rule('fire', 'Báo cháy khi cảm biến khói kích hoạt', sensor('smoke', 'alarm'), [],
      [{ type: 'shutdown' }, set('window', true), { type: 'alarm' }, notify('Phát hiện khói ở bếp', 'danger')]),
    rule('dry', 'Hút ẩm khi độ ẩm > 80%', sensor('humidity', 80, '>'), [{ type: 'weather', value: 'rain', not: true }],
      [set('ac', true), adjust('mode', 'dry')]),
    rule('morning', 'Schedule buổi sáng', { type: 'time', at: '07:00' }, [],
      [set('curtain', true), set('lamp', false), set('hallLight', true), { type: 'delay', seconds: 300 }, set('hallLight', false)]),
    rule('night', 'Schedule ban đêm', { type: 'time', at: '23:00' }, [],
      [set('light', false), set('lock', 'locked'), set('ac', true), adjust('mode', 'sleep'), adjust('acTemp', 27), adjust('air', 'low')]),
  ]
}
export const scenarioRules = Object.entries(scenes).map(([key, scene]) =>
  rule('scene-' + key, scene.name, { type: 'manual' }, [], [{ type: 'scene', key }]))

function predicateText(c) {
  if (c.type === 'time') return c.at ? c.at.replace('*:', 'mỗi giờ vào phút ') : c.start + '–' + c.end
  if (c.type === 'day') return c.days.map(i => days[i]).join(', ')
  if (c.type === 'location') return (c.inside ? 'trong' : 'ngoài') + ' bán kính ' + c.radius + ' m'
  if (c.type === 'weather') return (c.not ? 'không ' : '') + weather[c.value][0].toLowerCase()
  if (c.type === 'geofence') return c.event === 'enter' ? 'về nhà (< 100 m)' : 'rời nhà (> 500 m)'
  if (c.type === 'manual') return 'nhấn Chạy'
  if (c.type === 'zone') {
    const value = c.field === 'acState' ? acStates[c.value] : c.value + '°C'
    return zoneFields[c.field] + ' · ' + zoneById[c.zoneId].name + ' ' + c.op + ' ' + value + (c.forSeconds ? ' liên tục ' + duration(c.forSeconds) : '')
  }
  const names = (c.ids || [c.id]).map(id => devices[id].name).join(' hoặc ')
  const value = states[c.op] || (c.op === '==' ? '' : c.op + ' ') + verb(c.id, c.value)
  return names + ' ' + value.toLowerCase() + (c.forSeconds ? ' liên tục ' + duration(c.forSeconds) : '')
}
const duration = seconds => seconds % 60 === 0 ? seconds / 60 + ' phút' : seconds + ' giây'
export function actionText(a) {
  switch (a.type) {
    case 'setZoneTarget': return 'Đặt ' + zoneById[a.zoneId].name + ' về ' + a.value + '°C'
    case 'setZoneMode': return zoneById[a.zoneId].name + ' · ' + programs[a.value]
    case 'set': return describe(a.id, a.value)
    case 'value': return settingText(a.key, a.value)
    case 'scene': return 'Chạy “' + scenes[a.key].name + '”'
    case 'notify': return 'Thông báo “' + a.text + '”'
    case 'delay': return 'Chờ ' + duration(a.seconds)
    case 'shutdown': return 'Tắt toàn bộ thiết bị điện'
    case 'alarm': return 'Báo động'
  }
}
export function ruleText(r) {
  const conditions = r.conditions?.length ? ' và ' + r.conditions.map(predicateText).join(r.logic === 'OR' ? ' hoặc ' : ' và ') : ''
  return 'Khi ' + predicateText(r.trigger) + conditions + ' thì ' + r.actions.map(actionText).join(' → ')
}

// Validate saved data before using it to drive the engine or create UI controls.
export function validRule(r) {
  const object = value => !!value && typeof value === 'object' && !Array.isArray(value)
  const seconds = value => Number.isFinite(value) && value >= 0
  const optional = (value, valid) => value === undefined || valid(value)
  if (!object(r) || typeof r.id !== 'string' || !r.id.trim() || typeof r.name !== 'string' || !r.name.trim() || typeof r.enabled !== 'boolean') return false
  if (!optional(r.logic, value => ['AND', 'OR'].includes(value)) || !optional(r.cooldownSeconds, seconds)) return false
  if (!optional(r.lastTriggeredAt, value => value === null || Number.isFinite(value))) return false
  const t = r.trigger
  if (!object(t) || !Array.isArray(r.actions) || !r.actions.length || !Array.isArray(r.conditions)) return false
  const deviceValue = (d, value) => d.states ? d.states.includes(value) : d.sensor
    ? Number.isFinite(value) && value >= d.min && value <= d.max : typeof value === 'boolean'
  const deviceTest = c => {
    if (!object(c) || !Object.hasOwn(devices, c.id)) return false
    const d = devices[c.id]
    if (Object.hasOwn(compare, c.op)) return (d.unit || c.op === '==') && deviceValue(d, c.value)
    const pair = d.type === 'lock' ? ['is_locked', 'is_unlocked'] : d.opening || d.type === 'contact'
      ? ['is_open', 'is_closed'] : ['is_on', 'is_off']
    return !d.unit && pair.includes(c.op)
  }
  const zoneTest = c => object(c) && Object.hasOwn(zoneById, c.zoneId) && Object.hasOwn(zoneFields, c.field) &&
    (c.field === 'acState' ? c.op === '==' && Object.hasOwn(acStates, c.value) : Object.hasOwn(compare, c.op) && Number.isFinite(c.value))
  if (!optional(t.forSeconds, seconds)) return false
  if (t.forSeconds && !['zone', 'sensor', 'device_state'].includes(t.type)) return false
  if (t.type === 'zone') {
    if (!zoneTest(t)) return false
  } else if (t.type === 'sensor' || t.type === 'device_state') {
    if (!deviceTest(t) || !!devices[t.id].sensor !== (t.type === 'sensor')) return false
    if (t.ids !== undefined && (!Array.isArray(t.ids) || !t.ids.length || !t.ids.includes(t.id) || !t.ids.every(id =>
      deviceTest({ ...t, id }) && !!devices[id].sensor === (t.type === 'sensor')))) return false
  } else if (t.type === 'time' ? typeof t.at !== 'string' || !timePattern.test(t.at) : t.type === 'geofence' ? !['exit', 'enter'].includes(t.event) : t.type !== 'manual') return false
  const clockTime = value => typeof value === 'string' && !value.includes('*') && timePattern.test(value)
  if (!r.conditions.every(c => {
    if (!object(c)) return false
    if (c.type === 'zone') return zoneTest(c)
    if (c.type === 'number' || c.type === 'state') return deviceTest(c) && !!devices[c.id].unit === (c.type === 'number')
    if (c.type === 'time') return clockTime(c.start) && clockTime(c.end)
    if (c.type === 'day') return Array.isArray(c.days) && c.days.length > 0 && c.days.every(day => Number.isInteger(day) && day >= 0 && day <= 6)
    if (c.type === 'location') return Number.isFinite(c.radius) && c.radius > 0 && typeof c.inside === 'boolean'
    return c.type === 'weather' && Object.hasOwn(weather, c.value) && optional(c.not, value => typeof value === 'boolean')
  })) return false
  return r.actions.every(a => {
    if (!object(a)) return false
    switch (a.type) {
      case 'setZoneTarget': {
        const z = zoneById[a.zoneId]
        return Object.hasOwn(zoneById, a.zoneId) && Number.isFinite(a.value) && a.value >= z.minTarget && a.value <= z.maxTarget
      }
      case 'setZoneMode': return Object.hasOwn(zoneById, a.zoneId) && Object.hasOwn(programs, a.value)
      case 'set': return Object.hasOwn(devices, a.id) && !devices[a.id].sensor && deviceValue(devices[a.id], a.value)
      case 'value': {
        if (!Object.hasOwn(settings, a.key)) return false
        const field = settings[a.key]
        return field.options ? Object.hasOwn(field.options, a.value) : Number.isFinite(a.value) && a.value >= field.min && a.value <= field.max
      }
      case 'scene': return Object.hasOwn(scenes, a.key)
      case 'delay': return Number.isFinite(a.seconds) && a.seconds > 0
      case 'notify': return typeof a.text === 'string' && !!a.text.trim() && optional(a.level, value => ['info', 'danger', 'error'].includes(value))
      case 'alarm': return t.type === 'sensor' && ['smoke', 'leak'].includes(t.id)
      case 'shutdown': return true
      default: return false
    }
  })
}
