import { parseStep } from './deviceCommands.js'
import { normalize } from './text.js'
import { zones } from '../data/zones.js'

const digits = { khong: 0, mot: 1, hai: 2, ba: 3, bon: 4, tu: 4, nam: 5, lam: 5, sau: 6, bay: 7, tam: 8, chin: 9 }
const words = Object.keys(digits).join('|')
const tens = new RegExp('\\b(?:(mot|hai|ba|bon|nam|sau|bay|tam|chin) (?:muoi|chuc)|muoi)(?: (' + words + '))?\\b', 'g')

// Read tens before recognizing rooms. In “phòng ngủ hai mươi lăm”, hai belongs to 25.
function numbers(text) {
  return text.replace(tens, (_, ten, one) => String((digits[ten] ?? 1) * 10 + (digits[one] ?? 0)))
    .replace(/\b(hai|ba) (lam|tu|mot|sau|bay|tam|chin)\b/g, (_, ten, one) => String(digits[ten] * 10 + digits[one]))
    .replace(/\b(tang|lau|floor|phong ngu|bedroom|pn|ngu) (mot|hai|ba|bon|nam)\b/g, (_, prefix, n) => prefix + ' ' + digits[n])
}
export function parseVietnameseNumber(input) {
  const text = numbers(normalize(String(input)))
  if (/^\d+$/.test(text)) return Number(text)
  return Object.hasOwn(digits, text) ? digits[text] : null
}

const aliases = zones.flatMap(z => z.aliases.map(name => [normalize(name), z]))
  .sort(([a], [b]) => b.length - a.length)
const aliasMap = new Map(aliases)
const roomPattern = new RegExp('\\b(' + aliases.map(([alias]) => alias).join('|') + ')\\b')
const floorPattern = /\b(?:ca )?(?:(?:tang|lau|floor) |t)(\d)\b/
const allPattern = /\b(?:tat ca(?: cac)?(?: phong)?|ca nha|moi phong|all|phong nao)\b/
const remove = (text, part) => text.replace(part, ' ').replace(/ +/g, ' ').trim()

function locate(text) {
  const floor = Number(text.match(floorPattern)?.[1])
  if (floor === 0) return { error: 'tầng 0' }
  const rest = remove(text, floorPattern).replace(/\bphong ngu so (\d)\b/, 'phong ngu $1')
  const name = rest.match(roomPattern)?.[0]
  const zone = aliasMap.get(name)
  if (floor && (!zones.some(z => z.floor === floor) || zone && floor !== zone.floor)) return { error: 'tầng ' + floor + (zone ? ' · ' + zone.name : '') }
  if (/\b(?:phong ngu |bedroom |pn ?|ngu )[04-9]\b/.test(rest)) return { error: rest.match(/(?:phong ngu |bedroom |pn ?|ngu )[04-9]\b/)[0] }
  if (zone) return { scope: { zoneId: zone.id }, rest: remove(rest, roomPattern) }
  if (allPattern.test(rest)) return { scope: floor ? { floor } : { all: true }, rest: remove(rest, allPattern) }
  const unknown = rest.match(/\bphong (.+?)(?= (?:\d+|ve|bao nhieu|dang|len|xuong|nong|lanh)\b|$)/)
  if (unknown) return { error: 'phòng ' + unknown[1] }
  if (floor) return { scope: { floor }, rest }
  if (/\b(?:dieu hoa|may lanh|nhiet do)\b/.test(rest)) return { scope: { zoneId: 'phong-ngu-1' }, rest }
  return {}
}

function conditional(text) {
  const parts = text.replace(/^neu /, '').split(' thi ')
  if (parts.length !== 2) return null
  const [when, then] = parts
  if (when === 'troi toi' && then === 'bat den phong khach') return { type: 'createRule', dark: true }
  if (!/^(?:bat|tat) (?:dieu hoa|may lanh)$/.test(then)) return null
  const { scope, rest, error } = locate(when)
  if (error) return { error }
  const threshold = rest?.match(/^(?:nhiet do )?(nong hon|tren|vuot|lanh hon|duoi) (\d{1,2})(?: do)?$/)
  if (!threshold) return null
  return { type: 'createRule', ...scope, op: ['lanh hon', 'duoi'].includes(threshold[1]) ? '<' : '>', value: +threshold[2], on: then.startsWith('bat') }
}

const modes = { suoi: 'heat', 'lam am': 'heat', 'lam mat': 'cool', 'lam lanh': 'cool', 'hut am': 'dry', 'tu dong': 'auto', auto: 'auto', 'quat gio': 'fan', ngu: 'sleep' }
const speeds = { cao: 'high', manh: 'high', vua: 'medium', 'trung binh': 'medium', thap: 'low', yeu: 'low', 'tu dong': 'auto' }
function parseClause(text) {
  const { scope, rest, error } = locate(text)
  if (error) return { error }
  if (!scope) return null
  if (/^(?:nong|lanh) nhat$/.test(rest)) return { type: 'queryTemp', ...scope, extreme: rest.startsWith('nong') ? 'max' : 'min' }
  if (/\b(?:bat|tat|mo) den\b/.test(rest)) return null
  const phrase = remove(rest, /\b(?:dieu hoa|may lanh|may dieu hoa)\b/)
  const fan = phrase.match(/^(?:toc do )?(?:quat gio|gio|quat) (?:muc )?(.+)$/)
  if (fan && Object.hasOwn(speeds, fan[1])) return { type: 'setZoneFan', ...scope, value: speeds[fan[1]] }
  const mode = phrase.replace(/^(?:bat |chuyen )?(?:sang )?che do /, '')
  if (Object.hasOwn(modes, mode)) return { type: 'setZoneMode', ...scope, value: modes[mode] }
  if (/^(?:bat|tat|mo|ngat)$/.test(phrase)) return { type: 'turnZoneAc', ...scope, value: ['bat', 'mo'].includes(phrase) }
  if (/^(?:(?:kiem tra|xem|cho biet|hoi|nhiet do|dang|hien tai|la|bao nhieu|may do|do|cua|o|tren)\b *)+$/.test(phrase) && /\b(?:nhiet do|bao nhieu|may do)\b/.test(phrase)) {
    return { type: 'queryTemp', ...scope }
  }
  const delta = /\b(?:nong qua|mat hon|lanh hon|lam lanh|lam mat)\b/.test(phrase) ? -2
    : /\b(?:lanh qua|am hon|lam am|suoi)\b/.test(phrase) ? 2 : 0
  const target = phrase.match(/\b(\d+)(?: ?do)?(?: c)?$/)
  const prefix = target ? remove(phrase, target[0]) : phrase
  // Reject leftover device names, numbers, or unrecognized instructions before any action.
  if (prefix && !/^(?:(?:cho|dat|set|chinh|dieu chinh|nhiet do|ve|xuong|len|lam|mat|lanh|am|nong|qua|hon|giam|tang|bat|mo|o|den|suoi|con|cua)\b *)+$/.test(prefix)) return null
  if (!target) return delta ? { type: 'adjustZoneTarget', ...scope, value: delta } : null
  const value = Number(target[1])
  const type = scope.floor ? 'setFloorTarget' : scope.all ? 'setAllTarget' : 'setZoneTarget'
  const explicit = /\b(?:lam am|suoi|tang len)\b/.test(prefix) ? 'heat' : /\b(?:mat|lam lanh|giam xuong)\b/.test(prefix) ? 'cool' : null
  return { type, ...scope, value, ...(explicit ? { mode: explicit } : {}) }
}

export function parseTemperatureCommand(input) {
  const empty = { intents: [], confidence: 0 }
  if (typeof input !== 'string' || !input.trim()) return empty
  const text = numbers(normalize(input.replace(/(\d)\s*°(?:\s*[cC](?=\s|$|[,;.]))?/g, '$1 độ ').replace(/[,;]+/g, ' rồi ')))
    .replace(/\broi (?:con |va |roi )?/g, 'roi ').replace(/qua roi (giam|tang)/g, 'qua $1').replace(/roi thi /g, 'thi ')
  if (/\b(?:dung|khong|cho phep|huy)\b/.test(text) || /\d[.,]\d|[-−]\s*\d/.test(input)) return empty
  const rule = /^(?:neu )|\bthi\b/.test(text)
  // Speech recognition can drop commas between two complete temperature clauses.
  const clauses = text.replace(/\b(\d{2})(?: do)? (?=(?:phong |pn\d|tang |bep |san thuong ))/g, match => match + 'roi ')
  const parts = rule ? [text] : clauses.split(/ (?:va|con|roi|sau do) /)
  const intents = []
  for (const part of parts) {
    const clause = part.replace(/^(?:(?:hay|lam on|giup toi|giup minh|vui long|toi muon|cho toi|cho minh) )+/, '')
      .replace(/(?: (?:nhe|di|giup toi|giup minh|cho minh|cho toi|voi|nao|a))+$/, '')
    let intent = rule ? conditional(clause) : parseClause(clause)
    if (!rule && (!intent || intent.error)) {
      const device = parseStep(clause)
      if (device) intent = { type: 'deviceCommand', command: device }
    }
    if (intent?.error) return { ...empty, error: 'unknownZone', room: intent.error }
    if (!intent) return empty
    if (intent.type.endsWith('Target') && intent.type !== 'adjustZoneTarget' && (intent.value < 16 || intent.value > 32)) {
      return { ...empty, error: 'range', value: intent.value }
    }
    intents.push(intent)
  }
  return { intents, confidence: 1 }
}
