import { zones, zoneById, programs, acStates, zoneFields } from './data/zones.js'
import { deviceList, devices, settings, scenes, verb, targetState } from './home.js'
import { compare, states, days, weather, timePattern } from './rules.js'
import { icon } from './icons.js'

const $ = selector => document.querySelector(selector)
const names = list => Object.fromEntries(list.map(d => [d.id, d.name]))
const triggers = { sensor: 'Cảm biến', device_state: 'Thiết bị đổi trạng thái', time: 'Đến giờ', geofence: 'Vị trí', manual: 'Nhấn nút Chạy', zone: 'Vùng nhiệt độ' }
const conditions = { number: 'Giá trị cảm biến', state: 'Trạng thái', time: 'Khoảng giờ', day: 'Ngày trong tuần', location: 'Bán kính nhà', weather: 'Thời tiết', zone: 'Vùng nhiệt độ' }
const actions = { set: 'Điều khiển', value: 'Đặt giá trị', setZoneTarget: 'Đặt nhiệt độ vùng', setZoneMode: 'Chế độ điều hòa vùng', scene: 'Chạy kịch bản', notify: 'Thông báo', delay: 'Chờ', shutdown: 'Tắt toàn bộ thiết bị điện' }

function select(label, options) {
  const field = document.createElement('select')
  field.setAttribute('aria-label', label)
  for (const [key, name] of Object.entries(options)) field.add(new Option(name, key))
  return field
}
function input(label, type, value, min, max) {
  const field = document.createElement('input')
  field.type = type
  field.required = true
  field.placeholder = label
  field.setAttribute('aria-label', label)
  field.title = label
  field.value = value
  if (min != null) field.min = min
  if (max != null) field.max = max
  if (type === 'text') field.maxLength = 150
  return field
}
function dynamic(parent, field, render) {
  const options = document.createElement('div')
  options.className = 'fields'
  parent.append(field, options)
  let read
  field.onchange = () => {
    options.replaceChildren()
    read = render(field.value, options)
  }
  field.onchange()
  return () => read()
}
function predicate(type, parent) {
  const list = deviceList.filter(d => {
    if (type === 'number') return d.unit
    if (type === 'sensor') return d.sensor
    if (type === 'state') return !d.unit
    return !d.sensor
  })
  return dynamic(parent, select('Đối tượng', names(list)), (id, box) => {
    const d = devices[id]
    if (d.unit) {
      const op = select('So sánh', Object.fromEntries(Object.keys(compare).map(key => [key, key])))
      const value = input('Ngưỡng', 'number', d.defaultState, d.min, d.max)
      const threshold = document.createElement('label')
      threshold.append(value, d.unit)
      box.append(op, threshold)
      return () => ({ type, id, op: op.value, value: value.valueAsNumber })
    }
    if (type !== 'set' && (!d.states || ['lock', 'contact'].includes(d.type))) {
      const pair = d.type === 'lock' ? ['is_locked', 'is_unlocked'] : d.opening || d.type === 'contact' ? ['is_open', 'is_closed'] : ['is_on', 'is_off']
      const op = select('Trạng thái', Object.fromEntries(pair.map(key => [key, states[key]])))
      box.append(op)
      return () => ({ type, id, op: op.value })
    }
    const value = select('Trạng thái', { yes: verb(id, targetState(id, true)), no: verb(id, targetState(id, false)) })
    box.append(value)
    return () => ({ type, id, op: '==', value: targetState(id, value.value === 'yes') })
  })
}
function fields(group, type, box) {
  if (type === 'zone' || type === 'setZoneTarget' || type === 'setZoneMode') {
    const room = select('Vùng', Object.fromEntries(zones.map(z => [z.id, 'T' + z.floor + ' · ' + z.name])))
    return dynamic(box, room, (zoneId, slot) => {
      const z = zoneById[zoneId]
      if (type === 'setZoneMode') {
        const field = select('Chế độ', programs)
        slot.append(field)
        return () => ({ type, zoneId, value: field.value })
      }
      if (type === 'setZoneTarget') {
        const field = input('Mục tiêu', 'number', z.defaultTarget, z.minTarget, z.maxTarget)
        slot.append(field, '°C')
        return () => ({ type, zoneId, value: field.valueAsNumber })
      }
      return dynamic(slot, select('Thông số vùng', zoneFields), (field, fields) => {
        const state = field === 'acState'
        const op = select('So sánh', state ? { '==': '=' } : Object.fromEntries(Object.keys(compare).map(key => [key, key])))
        const value = state ? select('Điều hòa', acStates) : input('Ngưỡng', 'number', 30, -10, 60)
        if (!state) value.step = '.1'
        fields.append(op, value, state ? '' : '°C')
        return () => ({ type, zoneId, field, op: op.value, value: state ? value.value : value.valueAsNumber })
      })
    })
  }
  if (type === 'time' && group === 'trigger') {
    const at = input('HH:MM hoặc *:00', 'text', '07:00')
    at.pattern = timePattern.source
    box.append(at, 'HH:MM hoặc *:00 mỗi giờ')
    return () => ({ type, at: at.value })
  }
  if (type === 'time') {
    const start = input('Từ', 'time', '18:00'), end = input('Đến', 'time', '06:00')
    box.append(start, 'đến', end)
    return () => ({ type, start: start.value, end: end.value })
  }
  if (type === 'day') {
    const checks = days.map((day, index) => {
      const label = document.createElement('label'), field = document.createElement('input')
      field.type = 'checkbox'
      field.checked = index > 0 && index < 6
      label.append(field, day)
      box.append(label)
      return field
    })
    return () => ({ type, days: checks.flatMap((field, i) => field.checked ? [i] : []) })
  }
  if (type === 'location') {
    const where = select('Vị trí', { in: 'Trong', out: 'Ngoài' })
    const radius = input('Bán kính', 'number', 100, 1, 2000)
    box.append(where, radius, 'm')
    return () => ({ type, inside: where.value === 'in', radius: radius.valueAsNumber })
  }
  if (type === 'geofence') {
    const event = select('Sự kiện', { enter: 'Về nhà (< 100 m)', exit: 'Rời nhà (> 500 m)' })
    box.append(event)
    return () => ({ type, event: event.value })
  }
  if (type === 'weather') {
    const value = select('Thời tiết', Object.fromEntries(Object.entries(weather).map(([key, [name]]) => [key, name])))
    const op = select('Điều kiện', { is: 'Là', not: 'Không phải' })
    box.append(op, value)
    return () => ({ type, value: value.value, not: op.value === 'not' })
  }
  if (type === 'value') {
    const options = Object.fromEntries(Object.entries(settings).map(([key, d]) => [key, devices[d.id].name + ' · ' + d.name]))
    return dynamic(box, select('Thông số', options), (key, slot) => {
      const d = settings[key]
      const field = d.options ? select(d.name, d.options) : input(d.name, 'number', d.initial, d.min, d.max)
      slot.append(field, d.unit || '')
      return () => ({ type, key, value: d.options ? field.value : field.valueAsNumber })
    })
  }
  if (type === 'scene') {
    const key = select('Kịch bản', Object.fromEntries(Object.entries(scenes).map(([key, s]) => [key, s.name])))
    box.append(key)
    return () => ({ type, key: key.value })
  }
  if (type === 'notify') {
    const text = input('Nội dung thông báo', 'text', '')
    text.pattern = '.*\\S.*'
    box.append(text)
    return () => ({ type, text: text.value.trim() })
  }
  if (type === 'delay') {
    const seconds = input('Số giây', 'number', 30, 1, 86400)
    box.append(seconds, 'giây')
    return () => ({ type, seconds: seconds.valueAsNumber })
  }
  if (type === 'manual' || type === 'shutdown') return () => ({ type })
  const read = predicate(type, box)
  if (group !== 'trigger') return read
  const hold = input('Duy trì liên tục', 'number', 0, 0, 86400)
  const duration = document.createElement('label')
  duration.append('Duy trì', hold, 'giây')
  box.append(duration)
  return () => ({ ...read(), forSeconds: hold.valueAsNumber })
}
function addRow(group) {
  const row = document.createElement('div')
  row.className = 'fields rule-row'
  const choices = { trigger: triggers, condition: conditions, action: actions }
  const field = select('Loại ' + group, choices[group])
  row.read = dynamic(row, field, (type, box) => fields(group, type, box))
  if (group === 'condition' || (group === 'action' && $('#action-fields').children.length)) {
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.append(icon('close'))
    remove.setAttribute('aria-label', 'Xóa dòng')
    remove.onclick = () => row.remove()
    row.append(remove)
  }
  $('#' + group + '-fields').append(row)
}
export function setupBuilder(save) {
  const dialog = $('#builder'), form = $('#rule-form')
  $('#add-rule').onclick = () => {
    form.reset()
    for (const group of ['trigger', 'condition', 'action']) $('#' + group + '-fields').replaceChildren()
    addRow('trigger')
    addRow('action')
    $('#form-error').textContent = ''
    dialog.showModal()
    $('#rule-name').focus()
  }
  $('#add-condition').onclick = () => addRow('condition')
  $('#add-action').onclick = () => addRow('action')
  form.onsubmit = event => {
    event.preventDefault()
    const collect = group => Array.from($('#' + group + '-fields').children, row => row.read())
    const rule = {
      id: 'custom-' + Date.now(), name: $('#rule-name').value.trim(), enabled: true,
      trigger: collect('trigger')[0], conditions: collect('condition'), logic: $('#logic').value,
      actions: collect('action'), cooldownSeconds: $('#cooldown').valueAsNumber, lastTriggeredAt: null,
    }
    if (save(rule)) dialog.close()
    else $('#form-error').textContent = 'Kiểm tra tên, ngày trong tuần và các trường bắt buộc.'
  }
}
