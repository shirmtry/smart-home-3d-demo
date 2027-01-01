import { parseTemperatureCommand } from './lib/tempNLU.js'
import { parseStep } from './lib/deviceCommands.js'
import { zones, initialZones, programs, fanSpeeds, nextTemperature } from './data/zones.js'
import { devices, deviceList, settings, scenes, active, targetState, initialState } from './data/devices.js'
import { normalize } from './lib/text.js'
export { normalize }
export * from './data/devices.js'

export function parseCommand(input) {
  const parts = normalize(input).split(/ (?:va|roi|sau do) /).map(parseStep)
  if (parts.every(Boolean)) return parts.length === 1 ? parts[0] : { steps: parts }
  const result = parseTemperatureCommand(input)
  return result.error || result.intents.length ? result : null
}

// Direct commands cancel an ongoing scenario. Sensor events and rules can run alongside it.
export function createHome(onChange = () => {}, delay = 340) {
  const state = initialState()
  const climate = initialZones()
  const exact = new Map()
  const windows = new Map(zones.flatMap(z => z.windowIds.map(id => [id, z.id])))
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
  function syncZone(id, patch = {}) {
    const zone = climate[devices[id].zoneId || windows.get(id)]
    if (!zone) return {}
    const before = { ...zone }
    Object.assign(zone, patch)
    zone.currentTemp = state[zone.sensorId]
    zone.windowOpen = zone.windowIds.some(key => active(key, state[key]))
    zone.mode = ['cool', 'heat', 'auto'].includes(zone.program) ? zone.program : zone.program === 'sleep' ? 'auto' : 'cool'
    zone.acState = !state[zone.acId] ? 'off' : ({ cool: 'cooling', heat: 'heating', sleep: 'auto' })[zone.program] || zone.program
    zone.lastUpdated = Date.now()
    if (zone.acId === 'ac') Object.assign(levels, { acTemp: zone.targetTemp, air: zone.fanSpeed, mode: zone.program })
    return { zoneId: zone.id, before, after: { ...zone } }
  }
  function change(id, value, source, patch) {
    const previous = state[id]
    state[id] = value
    if (devices[id].type === 'temperature' && source !== 'thermal') exact.set(id, value)
    emit({ type: devices[id].sensor ? 'sensor' : 'device', id, value, previous, source, ...syncZone(id, patch) })
  }
  function configure(zone, patch, source) {
    if (source !== 'automation') stop()
    if (!state[zone.acId]) change(zone.acId, true, source, patch)
    else emit({ type: 'climate', id: zone.acId, source, ...syncZone(zone.acId, patch) })
  }
  function apply(id, value, source, patch) {
    const d = devices[id]
    if (!d || d.sensor || !(d.states ? d.states.includes(value) : typeof value === 'boolean')) return
    if (id === 'door' && value && state.lock === 'locked') change('lock', 'unlocked', source)
    if (id === 'lock' && value === 'locked' && state.door) apply('door', false, source)
    change(id, value, source, patch)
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
    const [id, value, program] = scene.steps[index]
    if (devices[id].sensor) change(id, value, source)
    else apply(id, value, source, program ? { program, fanSpeed: 'low', targetTemp: 27 } : undefined)
    if (sequence === current) timer = setTimeout(next, delay)
  }
  return {
    state, levels, zones: climate, get sequence() { return sequence }, stop,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
    set(id, value, source = 'Thủ công') {
      if (devices[id]?.sensor) return
      if (source !== 'automation') stop()
      apply(id, value, source)
    },
    setZoneTarget(zoneId, value, source = 'Thủ công', mode) {
      const z = climate[zoneId]
      if (!Object.hasOwn(climate, zoneId) || !Number.isFinite(value) || value < z.minTarget || value > z.maxTarget) return false
      const program = mode || (value > z.currentTemp ? 'heat' : 'cool')
      if (!Object.hasOwn(programs, program)) return false
      configure(z, { targetTemp: value, program }, source)
      return true
    },
    setZoneMode(zoneId, program, source = 'Thủ công') {
      if (!Object.hasOwn(climate, zoneId) || !Object.hasOwn(programs, program)) return false
      configure(climate[zoneId], { program }, source)
      return true
    },
    setZoneFan(zoneId, fanSpeed, source = 'Thủ công') {
      if (!Object.hasOwn(climate, zoneId) || !Object.hasOwn(fanSpeeds, fanSpeed)) return false
      configure(climate[zoneId], { fanSpeed }, source)
      return true
    },
    advanceClimate(seconds, sky) {
      if (!(seconds > 0)) return
      for (const z of Object.values(climate)) {
        const id = z.sensorId
        const temp = nextTemperature(z, exact.get(id) ?? z.currentTemp, seconds, sky)
        exact.set(id, temp)
        const value = Math.round(temp * 10) / 10
        if (value !== state[id]) change(id, value, 'thermal')
      }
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
      if (source !== 'automation') stop()
      levels[key] = value
      const property = { mode: 'program', air: 'fanSpeed', acTemp: 'targetTemp' }[key]
      const climateChange = property ? syncZone(field.id, { [property]: value }) : {}
      emit({ type: 'setting', id: field.id, key, value, source, ...climateChange })
    },
    run(key, source = scenes[key].name) { stop(); sequence = { key, index: 0, source }; next() },
    reset() {
      stop()
      Object.assign(state, initialState())
      Object.assign(levels, defaults)
      Object.assign(climate, initialZones())
      exact.clear()
      emit({ type: 'reset' })
    },
  }
}
