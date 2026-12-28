import { zones, programs, fanSpeeds, temperatureBand, ambient } from './data/zones.js'
import { $, el } from './ui.js'
import { icon } from './icons.js'

function select(label, choices, onChange) {
  const input = el('select')
  input.setAttribute('aria-label', label)
  for (const [key, text] of Object.entries(choices)) input.add(new Option(text, key))
  input.onchange = () => onChange(input.value)
  return input
}

export function climateControls(home) {
  const cards = zones.map(z => {
    const { id, name, floor, minTarget, maxTarget } = z
    const card = el('article', 'climate-card')
    card.dataset.zone = id
    const title = el('div', 'heading')
    title.append(el('h2', '', name), el('span', 'floor-tag', 'Tầng ' + floor))
    const summary = el('div', 'climate-summary')
    const current = el('strong'), status = el('span', 'ac-status'), description = el('span')
    status.append(icon('ac'), description)
    summary.append(current, status)
    const target = el('output')
    const label = el('label', 'heading', 'Mục tiêu')
    const range = el('input')
    Object.assign(range, { type: 'range', min: minTarget, max: maxTarget, step: 1, id: 'target-' + id })
    label.htmlFor = range.id
    label.append(target)
    range.setAttribute('aria-label', 'Mục tiêu ' + name.toLowerCase())
    range.oninput = () => { target.textContent = range.value + '°C' }
    range.onchange = () => home.setZoneTarget(id, range.valueAsNumber)
    const quick = el('div', 'quick')
    function button(text, run) {
      const button = el('button', '', text)
      button.setAttribute('aria-label', text + ' · ' + name)
      button.onclick = run
      quick.append(button)
      return button
    }
    const shift = n => home.setZoneTarget(id, home.zones[id].targetTemp + n)
    const down = button('−1°C', () => shift(-1)), up = button('+1°C', () => shift(1))
    const off = button('Tắt', () => home.set(z.acId, false))
    const auto = button('Auto', () => home.setZoneMode(id, 'auto'))
    const options = el('div', 'climate-options')
    const mode = select('Chế độ ' + name, { off: 'Tắt', ...programs }, value => value === 'off' ? home.set(z.acId, false) : home.setZoneMode(id, value))
    const fan = select('Quạt gió ' + name, Object.fromEntries(Object.entries(fanSpeeds).map(([k, v]) => [k, 'Gió ' + v.toLowerCase()])), value => home.setZoneFan(id, value))
    options.append(mode, fan)
    const warning = el('small', 'window-note', 'Cửa sổ mở · Thất thoát nhiệt')
    card.append(title, summary, label, range, quick, options, warning)
    $('#zone-list').append(card)
    return () => {
      const state = home.zones[id]
      const running = state.acState !== 'off'
      card.dataset.state = state.acState
      current.textContent = state.currentTemp + '°C'
      current.dataset.band = temperatureBand(state.currentTemp)
      description.textContent = running ? programs[state.program] : 'Đã tắt'
      if (!range.matches(':active')) {
        range.value = state.targetTemp
        range.oninput()
      }
      off.disabled = !running
      down.disabled = state.targetTemp <= minTarget
      up.disabled = state.targetTemp >= maxTarget
      auto.setAttribute('aria-pressed', running && state.program === 'auto')
      mode.value = running ? state.program : 'off'
      fan.value = state.fanSpeed
      warning.hidden = !state.windowOpen
      return Number(running)
    }
  })
  return sky => {
    const count = cards.reduce((n, update) => n + update(), 0)
    $('#climate-stat').textContent = count + '/' + zones.length + ' bật · Ngoài trời ' + ambient[sky] + '°C'
  }
}
