import { devices, deviceList, active, alarmValue, verb, describe, targetState, settings } from './home.js'
import { $, all, badge, caption, el } from './ui.js'
import { icon } from './icons.js'

const simulationLabels = {
  doorContact: 'cửa mở', windowContact: 'cửa sổ mở', pirLiving: 'có người', pirHall: 'có người', smoke: 'khói', leak: 'rò nước',
}
export function deviceControls(home, redraw) {
  const panel = $('#panel'), pins = {}, cards = {}
  let selected, plugName = '', layer = 'all'
  function toggle(id) {
    home.set(id, targetState(id, !active(id, home.state[id])), 'Thiết bị')
  }
  function options(d, slot) {
    if (d.sensor && !d.unit) {
      const simulate = el('button', 'subtle simulate')
      simulate.dataset.simulate = d.id
      simulate.onclick = () => home.simulate(d.id, targetState(d.id, !active(d.id, home.state[d.id])))
      slot.append(simulate)
    }
    if (d.unit) {
      const field = el('input')
      field.type = 'number'
      field.min = d.min
      field.max = d.max
      field.required = true
      field.dataset.simulate = d.id
      field.setAttribute('aria-label', 'Giả lập ' + d.name)
      field.onchange = () => {
        if (field.checkValidity()) home.simulate(d.id, field.valueAsNumber)
        else field.value = home.state[d.id]
      }
      const label = el('label', 'inline', 'Giả lập')
      label.append(field, d.unit)
      slot.append(label)
    }
    if (d.id === 'plug') {
      const field = el('input')
      field.placeholder = 'Gán cho thiết bị…'
      field.maxLength = 36
      field.setAttribute('aria-label', 'Tên thiết bị dùng ổ cắm')
      field.dataset.plug = ''
      field.value = plugName
      field.onchange = () => { plugName = field.value.trim(); update() }
      slot.append(field)
    }
    for (const [key, field] of Object.entries(settings)) {
      if (field.id !== d.id) continue
      const input = el(field.options ? 'select' : 'input')
      if (field.options) {
        for (const [k, v] of Object.entries(field.options)) input.add(new Option(v, k))
      } else {
        input.type = 'number'
        input.min = field.min
        input.max = field.max
        input.required = true
      }
      input.dataset.setting = key
      input.onchange = () => {
        if (input.checkValidity()) home.adjust(key, field.options ? input.value : input.valueAsNumber)
        else input.value = home.levels[key]
      }
      const label = el('label', 'inline', field.name)
      label.append(input, field.unit || '')
      slot.append(label)
    }
  }
  function close() {
    if (selected) {
      pins[selected].setAttribute('aria-expanded', 'false')
      if (panel.contains(document.activeElement)) pins[selected].focus({ preventScroll: true })
    }
    selected = null
    panel.hidden = true
    $('#panel-options').replaceChildren()
  }
  function open(d) {
    const previous = selected
    close()
    if (previous === d.id) return
    selected = d.id
    const pin = pins[selected]
    pin.setAttribute('aria-expanded', 'true')
    $('#panel-description').replaceChildren(badge(d.icon), caption(d.name, d.room))
    panel.classList.toggle('left', pin.getBoundingClientRect().x > $('#model').getBoundingClientRect().x + $('#model').clientWidth / 2)
    $('#toggle-device').hidden = !!d.sensor
    panel.hidden = false
    options(d, $('#panel-options'))
    update()
    panel.querySelector('button:not([hidden]):not(#close-panel), input, select')?.focus({ preventScroll: true })
  }
  for (const room of new Set(deviceList.map(d => d.room))) {
    const list = $('#device-list')
    list.append(el('h2', '', room))
    for (const d of deviceList.filter(d => d.room === room)) {
      const pin = el('button', 'pin' + (d.sensor ? ' sensor' : ''))
      pin.dataset.pin = d.id
      pin.setAttribute('aria-controls', 'panel')
      pin.setAttribute('aria-expanded', 'false')
      pin.append(icon(d.icon))
      pin.onclick = () => open(d)
      pins[d.id] = pin
      $('#pins').append(pin)
      const card = el('article', 'device')
      const row = el(d.sensor ? 'div' : 'button', 'device-row')
      row.dataset.device = d.id
      row.append(badge(d.icon), caption(d.name, ''))
      if (!d.sensor) {
        row.setAttribute('role', 'switch')
        row.append(el('span', 'switch'))
        row.onclick = () => toggle(d.id)
      }
      cards[d.id] = row
      const slot = el('div', 'device-options')
      options(d, slot)
      card.append(row, slot)
      list.append(card)
    }
  }
  function update() {
    let count = 0
    for (const { id, name, sensor } of deviceList) {
      const value = home.state[id], on = active(id, value)
      if (!sensor && on) count++
      const pin = pins[id], row = cards[id], label = verb(id, value)
      pin.dataset.on = on
      pin.classList.toggle('danger', alarmValue(value))
      pin.hidden = layer !== 'all' && (layer === 'sensors') !== !!sensor && !alarmValue(value)
      pin.setAttribute('aria-label', name + ' · ' + label)
      if (!sensor) row.setAttribute('aria-checked', on)
      row.querySelector('small').textContent = label + (id === 'plug' && plugName ? ' · ' + plugName : '')
      if (selected === id) {
        $('#panel-state').textContent = 'Trạng thái · ' + label
        if (!sensor) {
          $('#toggle-device').setAttribute('aria-checked', on)
          $('#toggle-device').setAttribute('aria-label', describe(id, targetState(id, !on)))
        }
      }
    }
    for (const field of all('[data-simulate]')) {
      const id = field.dataset.simulate
      if (devices[id].unit) field.value = home.state[id]
      else field.textContent = active(id, home.state[id]) ? 'Giả lập ' + verb(id, devices[id].defaultState).toLowerCase() : 'Giả lập ' + simulationLabels[id]
    }
    for (const input of all('[data-setting]')) input.value = home.levels[input.dataset.setting]
    for (const input of all('[data-plug]')) input.value = plugName
    $('#active-count').textContent = count + '/' + deviceList.filter(d => !d.sensor).length + ' đang hoạt động'
    $('#device-count').textContent = deviceList.length + ' thiết bị · ' + deviceList.filter(d => d.sensor).length + ' cảm biến'
    $('#temp-stat').textContent = verb('temperature', home.state.temperature)
    $('#humidity-stat').textContent = verb('humidity', home.state.humidity)
    $('#lux-stat').textContent = verb('lux', home.state.lux)
  }
  function filter(value) {
    layer = value
    close()
    for (const button of all('[data-layer]')) button.setAttribute('aria-pressed', layer === button.dataset.layer)
    redraw()
  }
  for (const button of all('[data-layer]')) button.onclick = () => filter(button.dataset.layer)
  $('#toggle-device').onclick = () => toggle(selected)
  $('#close-panel').onclick = close
  $('#viewport').onclick = event => { if (!event.target.closest('.pin')) close() }
  return { close, update, reset() { plugName = ''; filter('all') } }
}
