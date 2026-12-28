import { zones, programs, fanSpeeds } from '../data/zones.js'

const join = values => new Intl.ListFormat('vi').format(values)
const label = z => 'T' + z.floor + ' · ' + z.name
const scope = (home, i) => Object.values(home.zones).filter(z => i.all || z.floor === i.floor || z.id === i.zoneId)
const targetTypes = new Set(['setZoneTarget', 'setFloorTarget', 'setAllTarget', 'adjustZoneTarget'])
export const hint = 'Tôi chưa hiểu. Thử “phòng khách 25 độ”, “nhiệt độ phòng ngủ bao nhiêu” hoặc “tắt điều hòa phòng làm việc”.'

function query(list, extreme) {
  if (extreme) {
    const value = (extreme === 'max' ? Math.max : Math.min)(...list.map(z => z.currentTemp))
    const names = join(list.filter(z => z.currentTemp === value).map(label))
    return names + (extreme === 'max' ? ' nóng nhất' : ' lạnh nhất') + ' ở mức ' + value + '°C.'
  }
  return list.map(z => label(z) + ' đang ở ' + z.currentTemp + '°C' + (list.length === 1 ? ', mục tiêu ' + z.targetTemp + '°C' : '') + '.').join(' ')
}

function createRules(engine, intent, list) {
  const rules = intent.dark ? [{
    name: 'Bật đèn phòng khách khi trời tối', trigger: { type: 'sensor', id: 'lux', op: '<', value: 100 },
    actions: [{ type: 'set', id: 'light', value: true }],
  }] : list.map(z => ({
    name: z.name + ' ' + intent.op + ' ' + intent.value + '°C · ' + (intent.on ? 'Bật' : 'Tắt') + ' điều hòa',
    trigger: { type: 'zone', zoneId: z.id, field: 'currentTemp', op: intent.op, value: intent.value },
    actions: [{ type: 'set', id: z.acId, value: intent.on }],
  }))
  let added = 0
  for (const rule of rules) {
    if (engine.rules.some(r => r.name === rule.name)) continue
    const id = 'voice-' + Date.now() + '-' + engine.rules.length
    if (engine.addRule({ ...rule, id, enabled: true, logic: 'AND', conditions: [], lastTriggeredAt: null })) added++
  }
  if (!added) return 'Quy tắc này đã có trong Automation.'
  return 'Đã tạo ' + added + ' quy tắc trong Automation. ' + (engine.enabled ? 'Quy tắc sẽ chạy khi vượt ngưỡng.' : 'Công tắc chung đang tắt.')
}

// Both speech and text reach this executor only after the entire sentence was parsed.
export function runClimateCommands(result, home, engine, source, reply, executeDevice) {
  if (result.error === 'range') return reply('Nhiệt độ phải từ 16 đến 32°C. Bạn đặt ' + result.value + '°C nên tôi giữ nguyên cài đặt.')
  if (result.error === 'unknownZone') return reply('Không tìm thấy “' + result.room + '”. Các phòng hiện có gồm ' + join(zones.map(z => z.name)) + '.')
  let targets = []
  function respond() {
    if (!targets.length) return
    if (targets.length === 1) {
      const { name, targetTemp, program } = targets[0]
      reply('Đã đặt ' + name.toLowerCase() + ' về ' + targetTemp + '°C. Điều hòa đang ' + programs[program].toLowerCase() + '.')
    } else reply('Đã đặt ' + join(targets.map(z => z.name.toLowerCase() + ' ' + z.targetTemp + '°C')) + '.')
    targets = []
  }
  for (const i of result.intents) {
    const list = scope(home, i)
    if (targetTypes.has(i.type)) {
      for (const z of list) {
        const value = i.type === 'adjustZoneTarget' ? Math.min(z.maxTarget, Math.max(z.minTarget, z.targetTemp + i.value)) : i.value
        home.setZoneTarget(z.id, value, source, i.mode)
        targets.push(z)
      }
      continue
    }
    respond()
    if (i.type === 'deviceCommand') executeDevice(i.command, source)
    else if (i.type === 'queryTemp') reply(query(list, i.extreme))
    else if (i.type === 'createRule') reply(createRules(engine, i, list))
    else {
      for (const z of list) {
        if (i.type === 'turnZoneAc') home.set(z.acId, i.value, source)
        if (i.type === 'setZoneMode') home.setZoneMode(z.id, i.value, source)
        if (i.type === 'setZoneFan') home.setZoneFan(z.id, i.value, source)
      }
      const action = i.type === 'turnZoneAc' ? (i.value ? 'bật' : 'tắt') + ' điều hòa'
        : i.type === 'setZoneMode' ? 'chọn chế độ ' + programs[i.value].toLowerCase() : 'đặt quạt gió ' + fanSpeeds[i.value].toLowerCase()
      reply('Đã ' + action + ' cho ' + join(list.map(z => z.name.toLowerCase())) + '.')
    }
  }
  respond()
}
