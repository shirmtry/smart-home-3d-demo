import { programs, fanSpeeds } from './data/zones.js'
import { devices, describe, scenes, electrical, targetState, alarmValue, settingText } from './home.js'
import { seedRules, scenarioRules, conditionsMet, matches, timeMatches, actionText, validRule, weather, zone, hhmm, days } from './rules.js'

const ruleKey = 'smart-home-automations', logKey = 'smart-home-history', switchKey = 'smart-home-enabled'

export function createEngine(home, { storage, now = Date.now, notify = () => {}, onLog = () => {}, onAlert = () => {}, highlight = () => {} } = {}) {
  function read(key, valid, fallback) {
    try {
      const data = JSON.parse(storage?.getItem(key) ?? 'null')
      if (valid(data)) return data
    } catch (error) { console.warn('Dữ liệu cục bộ không hợp lệ', error) }
    return fallback
  }
  let warned = false
  function save(key, value) {
    try { storage?.setItem(key, JSON.stringify(value)) } catch {
      if (!warned) notify('Không lưu được dữ liệu. Phiên hiện tại vẫn hoạt động.', 'danger')
      warned = true
    }
  }
  let rules = read(ruleKey, data => Array.isArray(data) && data.every(validRule) && new Set(data.map(rule => rule.id)).size === data.length, seedRules())
  let enabled = read(switchKey, data => typeof data === 'boolean', true)
  let history = read(logKey, data => Array.isArray(data) && data.every(row => row && typeof row.text === 'string'), []).slice(0, 200)
  let real = now(), time = real, elapsed = 0, rate = 1, lastMinute = null
  let distance = 0, inside = true, sky = 'cloudy', alert = null
  const pending = new Map(), cooldowns = new Map(), executing = new Set()
  const persist = () => save(ruleKey, rules)
  persist()

  function record(text, source = 'manual', detail = '') {
    const date = new Date(time)
    const row = { text, source, detail, stamp: days[date.getDay()] + ' ' + hhmm(date), time }
    history.unshift(row)
    if (history.length > 200) history.pop()
    save(logKey, history)
    onLog(row)
  }
  function clearHistory() {
    history = []
    save(logKey, history)
    onLog(null)
  }
  function shutdown() {
    home.stop()
    for (const d of electrical) {
      const off = targetState(d.id, false)
      if (home.state[d.id] !== off) home.set(d.id, off, 'automation')
    }
  }
  function startAlarm(id) {
    if (alert) return
    alert = id
    pending.clear()
    shutdown()
    if (!home.state.window) home.set('window', true, 'automation')
    onAlert(id)
  }
  function acknowledge() {
    if (!alert) return
    alert = null
    for (const id of ['smoke', 'leak']) home.simulate(id, devices[id].defaultState, 'Xác nhận đã xử lý')
    record('Đã xử lý cảnh báo an ninh')
    onAlert(null)
  }
  function act(rule, index = 0, due = elapsed, builtIn = false) {
    for (let i = index; i < rule.actions.length; i++) {
      const a = rule.actions[i]
      // An alarm can start during any action through a nested device rule.
      if (alert && !['notify', 'shutdown'].includes(a.type)) continue
      switch (a.type) {
        case 'setZoneTarget': home.setZoneTarget(a.zoneId, a.value, 'automation'); break
        case 'setZoneMode': home.setZoneMode(a.zoneId, a.value, 'automation'); break
        case 'set': home.set(a.id, a.value, 'automation'); highlight(a.id); break
        case 'value': home.adjust(a.key, a.value, 'automation'); break
        case 'shutdown': shutdown(); break
        case 'alarm': startAlarm(rule.trigger.id); break
        case 'scene': home.run(a.key, builtIn ? scenes[a.key].name : 'automation'); break
        case 'notify': notify(a.text, a.level); record(a.text, 'automation', rule.name); break
        case 'delay':
          due += a.seconds * 1000
          if (due > elapsed) {
            pending.set(rule.id, { rule, due, index: i + 1 })
            return
          }
      }
    }
  }
  function run(rule, due = elapsed, builtIn = false, triggerId = rule?.trigger.id) {
    if (!rule?.enabled || alert || executing.has(rule.id) || (!enabled && !builtIn)) return false
    if (elapsed < (cooldowns.get(rule.id) ?? 0)) return false
    if (!conditionsMet(rule, { state: home.state, zones: home.zones, date: new Date(time), distance, sky })) return false
    executing.add(rule.id)
    try {
      rule.lastTriggeredAt = time
      if (rule.cooldownSeconds) cooldowns.set(rule.id, elapsed + rule.cooldownSeconds * 1000)
      if (!builtIn) persist()
      if (builtIn) record('Chạy kịch bản “' + rule.name + '”')
      else record('Automation “' + rule.name + '” đã chạy → ' + rule.actions.map(actionText).join(' → '), 'automation')
      if (!builtIn && !rule.actions.some(a => a.type === 'notify')) notify('Đã chạy · ' + rule.name)
      if (triggerId) highlight(triggerId)
      act(rule, 0, due, builtIn)
      return true
    } finally { executing.delete(rule.id) }
  }
  function reading(t) {
    return t.type === 'zone' ? home.zones[t.zoneId][t.field] : home.state[t.id]
  }
  function arm(rule) {
    const t = rule.trigger
    if (enabled && rule.enabled && t.forSeconds && matches(t, reading(t))) {
      pending.set(rule.id, { rule, due: elapsed + t.forSeconds * 1000, hold: true })
    }
  }
  function onChange(event) {
    const { id, type, value, previous, source } = event
    if (type === 'finish' || type === 'cancel') {
      record((type === 'finish' ? 'Hoàn tất ' : 'Dừng ') + scenes[event.key].name, source === 'automation' ? 'automation' : 'manual')
      return
    }
    if (!['setting', 'sensor', 'device', 'climate'].includes(type)) return
    const changed = (type === 'device' || type === 'sensor') && value !== previous
    const origin = type === 'sensor' ? 'sensor' : source === 'automation' ? 'automation' : 'manual'
    if (source !== 'thermal' && (changed || type === 'climate' || type === 'setting')) {
      let text = type === 'setting' ? settingText(event.key, value) : describe(id, value)
      if (devices[id].type === 'ac' && type !== 'setting' && event.after.acState !== 'off') {
        const z = event.after
        text = z.name + ' · ' + programs[z.program] + ' · ' + z.targetTemp + '°C · Gió ' + fanSpeeds[z.fanSpeed].toLowerCase()
      }
      record(text, origin, source === 'automation' ? '' : source)
    }
    if (source === 'automation') highlight(id)
    if (alert) return
    if (enabled) {
      for (const rule of rules) {
        const t = rule.trigger
        if (!rule.enabled) continue
        let from = previous, to = value
        if (t.type === 'zone') {
          if (t.zoneId !== event.zoneId) continue
          from = event.before[t.field]
          to = event.after[t.field]
        } else if (!changed || t.type !== (type === 'sensor' ? 'sensor' : 'device_state') || !(t.ids || [t.id]).includes(id)) continue
        if (from === to) continue
        if (!matches(t, to)) {
          if (pending.get(rule.id)?.hold) pending.delete(rule.id)
        } else if (!matches(t, from)) {
          if (t.forSeconds) arm(rule)
          else run(rule, elapsed, false, id)
        }
      }
    }
    // Physical safety is independent of user rules and the automation switch.
    if (alarmValue(value) && !alert) {
      startAlarm(id)
      const text = id === 'leak' ? 'Phát hiện rò nước dưới bồn rửa' : 'Phát hiện khói ở bếp'
      notify(text, 'danger')
      record(text, 'sensor', 'Cảnh báo an ninh')
    }
  }
  home.subscribe(onChange)
  rules.forEach(arm)

  function setDistance(meters) {
    if (!Number.isFinite(meters)) return
    const before = zone(distance)
    distance = Math.min(2000, Math.max(0, meters))
    if (zone(distance) !== before) record(zone(distance) + ' · ' + distance + ' m', 'sensor', 'Geofence')
    // Hysteresis prevents GPS jitter in the middle zone from firing arrival/departure twice.
    if (inside ? distance <= 500 : distance >= 100) return
    inside = !inside
    const event = inside ? 'enter' : 'exit'
    record('geofence.' + event, 'sensor', 'Vị trí giả lập')
    for (const rule of rules) if (rule.trigger.type === 'geofence' && rule.trigger.event === event) run(rule)
  }
  function setWeather(value) {
    if (!Object.hasOwn(weather, value)) return
    sky = value
    record('Thời tiết · ' + weather[sky][0])
    home.simulate('lux', weather[sky][1], 'Thời tiết')
    home.simulate('rain', sky === 'rain' ? 'raining' : 'dry', 'Thời tiết')
    home.simulate('sunshine', sky === 'sun' ? 'sunny' : 'cloudy', 'Thời tiết')
  }
  function checkMinute() {
    const minute = Math.floor(time / 60000)
    if (minute === lastMinute) return
    lastMinute = minute
    const date = new Date(time)
    for (const rule of rules) {
      if (rule.trigger.type === 'time' && timeMatches(rule.trigger.at, date)) run(rule)
    }
  }
  function flush() {
    for (const [id, task] of pending) {
      if (task.due > elapsed) continue
      pending.delete(id)
      const { rule, due, hold, index } = task
      if (hold) {
        if (matches(rule.trigger, reading(rule.trigger))) run(rule, due)
      } else {
        executing.add(id)
        try { act(rule, index, due) } finally { executing.delete(id) }
      }
    }
  }
  function tick() {
    const stamp = now()
    const advance = Math.max(0, stamp - real) * rate
    real = stamp
    const end = time + advance
    // Process crossed minutes even when a throttled tab skips a timer tick.
    if (end - time > 86400000) { elapsed += end - time - 86400000; time = end - 86400000 }
    checkMinute()
    while (time < end) {
      const boundary = (Math.floor(time / 60000) + 1) * 60000
      const next = Math.min(end, boundary, ...Array.from(pending.values(), task => time + Math.max(0, task.due - elapsed)))
      const seconds = (next - time) / 1000
      elapsed += next - time
      time = next
      home.advanceClimate(seconds, sky)
      flush()
      checkMinute()
    }
  }
  function setTime(hour, minute, day) {
    tick()
    const date = new Date(time)
    if (day != null) date.setDate(date.getDate() + (day - date.getDay() + 7) % 7)
    date.setHours(hour, minute, 0, 0)
    time = date.getTime()
    record('Đặt giờ · ' + days[date.getDay()] + ' ' + hhmm(date))
    checkMinute()
  }
  function resetTime() {
    rate = 1
    time = real = now()
    record('Đã về giờ thực')
    checkMinute()
  }
  function setEnabled(value) {
    if (enabled === value) return
    enabled = value
    save(switchKey, enabled)
    pending.clear()
    if (enabled) rules.forEach(arm)
    else if (home.sequence?.source === 'automation') home.stop()
    record((enabled ? 'Bật' : 'Tắt') + ' toàn bộ automation')
  }
  function addRule(rule) {
    if (!validRule(rule) || rules.some(r => r.id === rule.id)) return false
    rules.push(rule)
    arm(rule)
    persist()
    record('Thêm quy tắc “' + rule.name + '”')
    return true
  }
  function changeRule(id, value) {
    const rule = rules.find(r => r.id === id)
    if (!rule) return
    pending.delete(id)
    cooldowns.delete(id)
    if (value == null) rules = rules.filter(r => r !== rule)
    else { rule.enabled = value; arm(rule) }
    persist()
    record((value == null ? 'Xóa' : value ? 'Bật' : 'Tắt') + ' quy tắc “' + rule.name + '”')
  }
  function reset() {
    pending.clear()
    cooldowns.clear()
    alert = null
    onAlert(null)
    distance = 0
    inside = enabled = true
    sky = 'cloudy'
    rate = 1
    time = real = now()
    elapsed = 0
    lastMinute = Math.floor(time / 60000)
    rules = seedRules()
    persist()
    save(switchKey, enabled)
    home.reset()
    rules.forEach(arm)
    clearHistory()
  }
  return {
    get rules() { return rules }, get enabled() { return enabled }, get history() { return history },
    get date() { return new Date(time) }, get rate() { return rate }, get distance() { return distance },
    get sky() { return sky }, get alert() { return alert },
    tick, setTime, resetTime, setDistance, setWeather, setEnabled, addRule, changeRule, reset, acknowledge, clearHistory, record,
    setRate(value) { if ([1, 10, 60].includes(value)) { tick(); rate = value; record('Tốc độ đồng hồ · ' + rate + '×') } },
    manual(id) {
      const scene = scenarioRules.find(rule => rule.id === id)
      return scene ? run(scene, elapsed, true) : run(rules.find(rule => rule.id === id && rule.trigger.type === 'manual'))
    },
  }
}
