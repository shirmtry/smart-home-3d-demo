import { deviceList, scenes, targetState } from '../data/devices.js'
import { normalize } from './text.js'

const lookup = target => deviceList.find(d => d.voiceAliases.includes(target))
export function parseStep(input) {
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
  if (temp && +temp[1] >= 16 && +temp[1] <= 32) return { id: 'ac', value: true, acTemp: +temp[1] }
  const match = text.match(/^(bat|tat|dong|mo) (.+)$/)
  if (!match) return null
  const [, action, name] = match
  const device = lookup(name)
  if (!device || device.sensor || device.type === 'lock') return null
  if (device.opening ? !['mo', 'dong'].includes(action) : !['bat', 'tat', 'mo'].includes(action)) return null
  return { id: device.id, value: targetState(device.id, action !== 'tat' && action !== 'dong') }
}
