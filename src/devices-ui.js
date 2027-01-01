import { zones, temperatureBand, programs, fanSpeeds } from './data/zones.js'
import { devices, deviceList, active, alarmValue, verb, describe, targetState, settings, normalize } from './home.js'
import { $, all, badge, caption, el } from './ui.js'
import { icon } from './icons.js'

const simulationLabels = {
  doorContact: 'cửa mở', windowContact: 'cửa sổ mở', pirLiving: 'có người', pirHall: 'có người', windowPN1: 'cửa sổ mở', windowPN2: 'cửa sổ mở', pirPN1: 'có người', pirOffice: 'có người', rain: 'mưa', sunshine: 'nắng', smoke: 'khói', leak: 'rò nước',
}
export function deviceControls(home, redraw) {
  const panel = $('#panel'), pins = {}, cards = {}, deviceCards = {}, groups = []
  let selected, plugName = '', layer = 'all', floor = 0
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
      if (d.type === 'temperature') field.step = '.1'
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
    if (d.type === 'ac') {
      for (const [key, name, choices] of [['targetTemp', 'Mục tiêu °C'], ['program', 'Chế độ', programs], ['fanSpeed', 'Gió', fanSpeeds]]) {
        const input = el(choices ? 'select' : 'input')
        input.dataset.climate = d.zoneId
        input.dataset.field = key
        if (choices) for (const [value, text] of Object.entries(choices)) input.add(new Option(text, value))
        else Object.assign(input, { type: 'number', min: 16, max: 32, required: true })
        input.onchange = () => {
          if (!input.checkValidity()) input.value = home.zones[d.zoneId][key]
          else if (key === 'program') home.setZoneMode(d.zoneId, input.value)
          else if (key === 'fanSpeed') home.setZoneFan(d.zoneId, input.value)
          else home.setZoneTarget(d.zoneId, input.valueAsNumber)
        }
        const label = el('label', 'inline', name)
        label.append(input)
        slot.append(label)
      }
      return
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
    $('#panel-description').replaceChildren(badge(d.icon), caption(d.name, 'T' + d.floor + ' · ' + d.room))
    panel.classList.toggle('left', pin.getBoundingClientRect().x > $('#model').getBoundingClientRect().x + $('#model').clientWidth / 2)
    $('#toggle-device').hidden = !!d.sensor
    panel.hidden = false
    options(d, $('#panel-options'))
    update()
    panel.querySelector('button:not([hidden]):not(#close-panel), input, select')?.focus({ preventScroll: true })
  }
  for (const room of new Set([...deviceList].sort((a, b) => a.floor - b.floor).map(d => d.room))) {
    const list = $('#device-list')
    const heading = el('h2', '', 'Tầng ' + deviceList.find(d => d.room === room).floor + ' · ' + room)
    const group = { heading, ids: [] }
    groups.push(group)
    list.append(heading)
    for (const d of deviceList.filter(d => d.room === room)) {
      const pin = el('button', 'pin' + (d.sensor ? ' sensor' : ''))
      pin.dataset.pin = d.id
      pin.dataset.level = d.floor
      if (d.type === 'ac') {
        const z = home.zones[d.zoneId]
        pin.classList.add('thermometer')
        pin.append(el('span', '', 'T' + z.floor + ' · ' + z.short), el('b'))
      }
      pin.setAttribute('aria-controls', 'panel')
      pin.setAttribute('aria-expanded', 'false')
      pin.append(icon(d.icon))
      pin.onclick = () => open(d)
      pins[d.id] = pin
      $('#pins').append(pin)
      const card = el('article', 'device')
      card.id = 'device-' + d.id
      deviceCards[d.id] = card
      group.ids.push(d.id)
      const row = el(d.sensor ? 'div' : 'button', 'device-row')
      if (d.sensor) row.tabIndex = -1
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
  function filterDevices() {
    const query = normalize($('#device-search').value)
    const level = +$('#device-floor').value, kind = $('#device-kind').value
    let count = 0
    for (const d of deviceList) {
      const matches = (!level || d.floor === level) && (kind === 'all' || (kind === 'sensors') === !!d.sensor) && normalize(d.name + ' ' + d.room + ' ' + (d.voiceAliases || []).join(' ')).includes(query)
      deviceCards[d.id].hidden = !matches
      count += Number(matches)
    }
    for (const group of groups) group.heading.hidden = group.ids.every(id => deviceCards[id].hidden)
    $('#device-empty').hidden = count > 0
    $('#device-results').textContent = count + ' / ' + deviceList.length + ' thiết bị'
  }
  $('#device-search').oninput = filterDevices
  $('#device-floor').onchange = $('#device-kind').onchange = filterDevices
  function clearFilters() {
    $('#device-search').value = ''
    $('#device-floor').value = '0'
    $('#device-kind').value = 'all'
    filterDevices()
  }
  filterDevices()
  function update() {
    let count = 0
    for (const { id, name, sensor, floor: level, type, zoneId } of deviceList) {
      const value = home.state[id], on = active(id, value)
      if (!sensor && on) count++
      const pin = pins[id], row = cards[id], label = verb(id, value)
      pin.dataset.on = on
      pin.classList.toggle('danger', alarmValue(value))
      const isBadge = type === 'ac' && $('#viewport').dataset.view === '3d'
      const overview = !floor && layer === 'all'
      const filtered = layer !== 'all' && (layer === 'sensors') !== !!sensor
      pin.hidden = !!(floor && floor !== level) || ((overview ? !isBadge : filtered) && !alarmValue(value))
      let text = 'T' + level + ' · ' + name + ' · ' + label
      if (type === 'ac') {
        const temp = home.zones[zoneId].currentTemp
        pin.querySelector('b').textContent = temp + '°C'
        pin.dataset.band = temperatureBand(temp)
        text += ' · ' + temp + '°C'
      }
      pin.setAttribute('aria-label', text)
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
      if (devices[id].unit) {
        if (field !== document.activeElement) field.value = home.state[id]
      }
      else field.textContent = active(id, home.state[id]) ? 'Giả lập ' + verb(id, devices[id].defaultState).toLowerCase() : 'Giả lập ' + simulationLabels[id]
    }
    for (const input of all('[data-climate]')) {
      if (input !== document.activeElement || input.tagName === 'SELECT') input.value = home.zones[input.dataset.climate][input.dataset.field]
    }
    for (const input of all('[data-setting]')) {
      if (input !== document.activeElement) input.value = home.levels[input.dataset.setting]
    }
    for (const input of all('[data-plug]')) {
      if (input !== document.activeElement) input.value = plugName
    }
    $('#active-count').textContent = count + '/' + deviceList.filter(d => !d.sensor).length + ' đang hoạt động'
    $('#device-count').textContent = deviceList.length + ' thiết bị · ' + deviceList.filter(d => d.sensor).length + ' cảm biến'
    const average = zones.reduce((sum, z) => sum + home.zones[z.id].currentTemp, 0) / zones.length
    $('#temp-stat').textContent = average.toFixed(1) + '°C'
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
  return {
    close, update, selectFloor(value) { close(); floor = value },
    reveal(id) {
      if (!deviceCards[id]) return
      clearFilters()
      deviceCards[id].scrollIntoView({ block: 'center' })
      cards[id].focus({ preventScroll: true })
      deviceCards[id].classList.add('device-highlight')
      clearTimeout(deviceCards[id].highlightTimer)
      deviceCards[id].highlightTimer = setTimeout(() => deviceCards[id].classList.remove('device-highlight'), 1800)
    },
    reset() { plugName = ''; clearFilters(); filter('all') },
  }
}
