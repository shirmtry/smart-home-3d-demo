import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import './style.css'
import './responsive.css'
import { icon } from './icons.js'
import { createHome, devices, scenes, parseCommand, verb, describe } from './home.js'
import { setupVoice } from './voice.js'

const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const home = createHome(onChange)
const panel = $('#panel')
const chat = $('#transcript')
const log = $('#log')
const dialog = $('dialog')
let selected, view, night = false
let progressTimer, scenarioMessage

function el(tag, className, text) {
  const node = document.createElement(tag)
  node.className = className
  if (text) node.textContent = text
  return node
}

function badge(symbol) {
  const node = el('span', 'badge')
  node.append(icon(symbol))
  return node
}

function caption(name, info) {
  const node = el('span', 'caption')
  node.append(el('strong', '', name), el('small', '', info))
  return node
}

for (const slot of all('[data-icon]')) slot.replaceWith(icon(slot.dataset.icon))
for (const wave of all('.wave')) {
  const pattern = [4, 8, 13, 8, 16, 22, 11, 17, 30, 21, 13, 24, 37, 27, 14, 23, 10, 6]
  pattern.forEach((h, i) => {
    const bar = el('b', '')
    bar.style.height = h + 'px'
    bar.style.animationDelay = -i * .12 + 's'
    wave.append(bar)
  })
}

function closePanel() {
  if (selected) {
    const pin = $('[data-pin="' + selected + '"]')
    pin.setAttribute('aria-expanded', 'false')
    if (panel.contains(document.activeElement)) pin.focus({ preventScroll: true })
  }
  selected = null
  panel.hidden = true
}
for (const [id, device] of Object.entries(devices)) {
  const pin = el('button', 'pin')
  pin.dataset.pin = id
  pin.setAttribute('aria-controls', 'panel')
  pin.setAttribute('aria-expanded', 'false')
  pin.append(icon(device.icon))
  pin.onclick = () => {
    const previous = selected
    closePanel()
    if (id === previous) return
    selected = id
    pin.setAttribute('aria-expanded', 'true')
    $('#panel-description').replaceChildren(badge(device.icon), caption(device.name, device.room))
    panel.classList.toggle('left', id === 'door')
    panel.hidden = false
    update()
    $('#toggle-device').focus({ preventScroll: true })
  }
  $('#pins').append(pin)
  const card = el('button', 'device')
  card.dataset.device = id
  card.setAttribute('role', 'switch')
  card.append(badge(device.icon), caption(device.name, device.room), el('span', 'switch'))
  card.onclick = () => home.set(id, !home.state[id], 'Thiết bị')
  $('#device-list').append(card)
}
$('#toggle-device').onclick = () => home.set(selected, !home.state[selected], 'Mô hình 3D')
$('#close-panel').onclick = closePanel
$('canvas').addEventListener('click', closePanel)
for (const [key, scene] of Object.entries(scenes)) {
  const button = el('button', 'scene')
  button.dataset.scene = key
  button.title = scene.steps.map(step => describe(...step)).join(' → ')
  const control = el('span', 'play')
  button.append(badge(scene.icon), caption(scene.name, scene.steps.length + ' hành động'), control)
  button.onclick = () => {
    if (home.sequence?.key === key) home.stop()
    else startScenario(key)
  }
  $('#scenario-list').append(button)
}

function update() {
  const count = Object.values(home.state).filter(Boolean).length
  $('#active-count').textContent = count + '/' + Object.keys(devices).length + ' thiết bị hoạt động'
  for (const [id, value] of Object.entries(home.state)) {
    const name = devices[id].name
    const label = verb(id, value)
    const pin = $('[data-pin="' + id + '"]')
    const card = $('[data-device="' + id + '"]')
    pin.dataset.on = value
    pin.setAttribute('aria-label', name + ' · ' + label)
    card.setAttribute('aria-checked', value)
    card.querySelector('small').textContent = devices[id].room + ' · ' + label
    if (id === selected) {
      $('#panel-state').textContent = 'Trạng thái · ' + label
      $('#toggle-device').setAttribute('aria-label', describe(id, !value))
      $('#toggle-device').setAttribute('aria-checked', value)
    }
  }
  for (const button of all('.scene')) {
    const key = button.dataset.scene
    const scene = scenes[key]
    const running = home.sequence?.key === key
    button.setAttribute('aria-pressed', running)
    button.setAttribute('aria-label', (running ? 'Dừng ' : '') + scene.name)
    button.querySelector('.play').replaceChildren(icon(running ? 'stop' : 'play'))
    button.querySelector('small').textContent = running ? 'Bước ' + home.sequence.index + '/' + scene.steps.length : scene.steps.length + ' hành động'
    button.style.setProperty('--progress', (running ? home.sequence.index / scene.steps.length * 100 : 0) + '%')
  }
  $('#model').classList.toggle('night', night)
  for (const button of all('[data-mode]')) button.setAttribute('aria-pressed', night === (button.dataset.mode === 'night'))
  view?.update(home.state, night, $('#reduce').checked)
}

function record(event) {
  const item = el('li', '')
  const now = new Date().toLocaleTimeString('vi-VN', { hour12: false })
  const message = event.type === 'device' ? describe(event.id, event.value) : 'Đặt lại căn hộ'
  item.append(badge(devices[event.id]?.icon || 'home'), caption(message, event.source || 'Cài đặt'), el('time', '', now))
  log.prepend(item)
  if (log.children.length > 100) log.lastElementChild.remove()
  $('#empty').hidden = true
  $('#clear-history').disabled = false
}
$('#clear-history').onclick = () => {
  log.replaceChildren()
  $('#empty').hidden = false
  $('#clear-history').disabled = true
}
$('#clear-history').disabled = true

function onChange(event) {
  update()
  if (event.type === 'device' || event.type === 'reset') record(event)
  if (event.type === 'reset') $('#progress').textContent = ''
  const current = home.sequence
  const progress = $('#progress')
  if (current) {
    clearTimeout(progressTimer)
    const scene = scenes[current.key]
    progress.textContent = current.index + '/' + scene.steps.length + ' · ' + describe(event.id, event.value)
    if (scenarioMessage) scenarioMessage.textContent = scene.name + ' · ' + progress.textContent
  } else if (event.key) {
    const end = event.type === 'cancel' ? 'Đã dừng' : 'Đã hoàn tất'
    progress.textContent = end + ' · ' + scenes[event.key].name
    if (scenarioMessage) scenarioMessage.textContent = end + ' kịch bản “' + scenes[event.key].name + '”.'
    scenarioMessage = null
    progressTimer = setTimeout(() => { progress.textContent = '' }, 3200)
  }
}

function startScenario(key) {
  home.stop()
  scenarioMessage = message('Đang chạy ' + scenes[key].name)
  home.run(key)
}

function message(text, user = false, voice = false) {
  $('#suggestions').hidden = true
  const bubble = el('div', 'bubble' + (user ? ' user' : ''), text)
  if (voice) bubble.prepend(icon('audio'))
  chat.append(bubble)
  const container = $('.conversation')
  container.scrollTop = container.scrollHeight
  return bubble
}
function submit(input, voice = false) {
  const text = input.trim()
  if (!text) return
  message(text, true, voice)
  const command = parseCommand(text)
  if (!command) {
    message('Mình chưa hiểu lệnh này. Hãy thử “Bật đèn”, “Mở cửa sổ” hoặc “Về nhà”.')
    return
  }
  if (command.scene) return startScenario(command.scene)
  home.set(command.id, command.value, voice ? 'Giọng nói' : 'Tin nhắn')
  const action = describe(command.id, command.value)
  message('Đã ' + action[0].toLowerCase() + action.slice(1) + '.')
}
$('#chat').onsubmit = event => {
  event.preventDefault()
  const field = $('#chat input')
  submit(field.value)
  field.value = ''
  field.focus()
}
for (const button of all('#suggestions button')) button.onclick = () => submit(button.textContent)
$('#clear-chat').onclick = () => {
  chat.replaceChildren()
  $('#suggestions').hidden = false
  scenarioMessage = null
}
$('#mic').onclick = setupVoice({
  result: text => submit(text, true),
  error: text => message(text),
  status(active, text) {
    $('.voice').classList.toggle('listening', active)
    $('#mic').setAttribute('aria-pressed', active)
    $('#mic').setAttribute('aria-label', active ? 'Dừng nghe' : 'Nhấn để nói')
    $('#mic').replaceChildren(icon(active ? 'stop' : 'mic'))
    $('#voice-status').textContent = text || 'Nhấn để nói'
  },
})

for (const link of all('[data-page]')) link.onclick = () => {
  closePanel()
  for (const tab of all('nav button')) {
    const active = tab.dataset.page === link.dataset.page
    $('#' + tab.dataset.page).hidden = !active
    if (active) tab.setAttribute('aria-current', 'page')
    else tab.removeAttribute('aria-current')
  }
}
for (const button of all('[data-mode]')) button.onclick = () => {
  night = button.dataset.mode === 'night'
  update()
}
for (const button of all('[data-camera]')) button.onclick = () => view?.camera(button.dataset.camera)
$('#expand').onclick = () => {
  const expanded = document.body.classList.toggle('expanded')
  const label = expanded ? 'Thoát chế độ toàn màn hình' : 'Phóng to mô hình'
  $('#expand').replaceChildren(icon(expanded ? 'shrink' : 'expand'))
  $('#expand').setAttribute('aria-label', label)
  $('#expand').title = label
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || dialog.open) return
  if (selected) closePanel()
  else if (document.body.classList.contains('expanded')) $('#expand').click()
})
$('#settings').onclick = () => dialog.showModal()
$('#close-settings').onclick = () => dialog.close()
$('#show-pins').onchange = event => {
  closePanel()
  $('#pins').hidden = !event.target.checked || !view
}
$('#reduce').checked = matchMedia('(prefers-reduced-motion: reduce)').matches
$('#reduce').onchange = update
$('#reset-home').onclick = () => {
  night = false
  view?.camera('reset')
  home.reset()
  dialog.close()
}
update()
import('./model/view.js').then(({ createView }) => {
  view = createView($('#viewport'), home.state)
  $('#loading').hidden = true
  $('#pins').hidden = !$('#show-pins').checked
  update()
}).catch(error => {
  console.error(error)
  $('#loading').textContent = 'Chưa tải được mô hình. Hãy kiểm tra WebGL 2 hoặc dùng mục Thiết bị để điều khiển.'
})
