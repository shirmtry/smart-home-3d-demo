import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import './style.css'
import './controls.css'
import './responsive.css'
import './climate.css'
import './technical-drawings.css'
import { setupTechnicalDrawings } from './technical-drawings.js'
import { climateControls } from './climate-ui.js'
import { runClimateCommands, hint } from './lib/climateCommands.js'
import { setupPlans } from './model/plans.js'
import { icon } from './icons.js'
import { createHome, devices, scenes, parseCommand, verb, describe, active, settings, normalize } from './home.js'
import { createEngine } from './automation.js'
import { days, hhmm, weather, ruleText, zone } from './rules.js'
import { setupBuilder } from './builder.js'
import { setupVoice } from './voice.js'
import { mountModel } from './model/mount.js'
import { deviceControls } from './devices-ui.js'
import { $, all, el, badge, caption, notify, addLog, showAlarm, highlight } from './ui.js'

for (const slot of all('[data-icon]')) slot.replaceWith(icon(slot.dataset.icon))
for (const wave of all('.wave')) {
  const pattern = [4, 8, 13, 8, 16, 22, 11, 17, 30, 21, 13, 24, 37, 27, 14, 23, 10, 6]
  pattern.forEach((h, i) => {
    const bar = el('b')
    bar.style.height = h + 'px'
    bar.style.animationDelay = -i * .12 + 's'
    wave.append(bar)
  })
}
const home = createHome()
const controls = deviceControls(home, update)
const updateClimate = climateControls(home)
const plans = setupPlans($('#floor'))
let layout = 'overview', floor = 1, requested = layout, currentPage = 'model'
let storage, view, night = false, scenarioMessage, progressTimer
try { storage = window.localStorage } catch { notify('Trình duyệt đã chặn bộ nhớ cục bộ.', 'danger') }
let preferences = {}
try {
  const saved = JSON.parse(storage?.getItem('smart-home-preferences') || '{}')
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) preferences = saved
} catch { /* Invalid preferences fall back to the system settings. */ }
function savePreferences() {
  preferences = { reduceMotion: $('#reduce').checked, showPins: $('#show-pins').checked }
  try { storage?.setItem('smart-home-preferences', JSON.stringify(preferences)) } catch { /* Session controls remain available. */ }
}
const engine = createEngine(home, { storage, notify, onLog: addLog, onAlert: showAlarm, highlight })
setupTechnicalDrawings($('#technical'), { onDevice(id) { navigate('devices'); controls.reveal(id) }, notify })
const chat = $('#transcript')
addLog(null)
engine.history.slice().reverse().forEach(addLog)
$('#clear-history').onclick = engine.clearHistory
$('#acknowledge').onclick = engine.acknowledge

function renderRules() {
  const list = $('#rules')
  list.replaceChildren()
  const count = engine.rules.filter(r => r.enabled).length
  $('#rule-count').textContent = engine.enabled ? count + '/' + engine.rules.length + ' quy tắc đang bật' : 'Đã tắt automation'
  $('#all-rules').setAttribute('aria-checked', engine.enabled)
  $('#all-rules span').textContent = engine.enabled ? 'Tắt tất cả' : 'Bật tất cả'
  if (!engine.rules.length) list.append(el('p', 'hint', 'Chưa có quy tắc. Chọn Thêm rule mới để bắt đầu.'))
  for (const rule of engine.rules) {
    const row = el('article', 'rule block')
    row.dataset.rule = rule.id
    const symbol = { time: 'clock', sensor: 'motion', geofence: 'location', manual: 'play', device_state: 'devices', zone: 'temp' }[rule.trigger.type]
    const body = caption(rule.name, ruleText(rule))
    const toggle = el('button')
    toggle.setAttribute('role', 'switch')
    toggle.setAttribute('aria-label', rule.name)
    toggle.setAttribute('aria-checked', rule.enabled)
    toggle.append(el('span', 'switch'))
    toggle.onclick = () => { engine.changeRule(rule.id, !rule.enabled); renderRules() }
    const remove = el('button', 'delete')
    remove.setAttribute('aria-label', 'Xóa ' + rule.name)
    remove.append(icon('trash'))
    remove.onclick = () => { engine.changeRule(rule.id); renderRules() }
    if (rule.trigger.type === 'manual') {
      const run = el('button', 'subtle', 'Chạy')
      run.disabled = !engine.enabled || !rule.enabled
      run.onclick = () => { if (!engine.manual(rule.id)) notify('Chưa thỏa điều kiện hoặc đang trong thời gian chờ.') }
      body.append(run)
    }
    row.append(badge(rule.trigger.id ? devices[rule.trigger.id].icon : symbol), body, toggle, remove)
    list.append(row)
  }
}
function automation(value) {
  engine.setEnabled(value)
  renderRules()
  return (value ? 'Đã bật' : 'Đã tắt') + ' automation.'
}
$('#all-rules').onclick = () => notify(automation(!engine.enabled))
setupBuilder(rule => {
  if (!engine.addRule(rule)) return false
  renderRules()
  $('#automation').scrollTop = $('#automation').scrollHeight
  notify('Đã thêm · ' + rule.name)
  return true
})

function updateClock() {
  const date = engine.date
  const display = days[date.getDay()] + ' ' + hhmm(date)
  $('#clock').textContent = display
  $('#sim-time').textContent = display + ' · ' + date.toLocaleDateString('vi-VN')
  $('#speed span').textContent = engine.rate + '×'
  for (const button of all('[data-rate]')) button.setAttribute('aria-pressed', +button.dataset.rate === engine.rate)
}
function setRate(rate) { engine.setRate(rate); updateClock() }
function resetTime() { engine.resetTime(); $('#day').value = engine.date.getDay(); $('#set-hour').value = hhmm(engine.date); updateClock() }
function setTime(hour, minute, day) {
  engine.setTime(hour, minute, day)
  $('#day').value = engine.date.getDay()
  $('#set-hour').value = hhmm(engine.date)
  updateClock()
}
days.forEach((name, i) => $('#day').add(new Option(name, i)))
$('#day').value = engine.date.getDay()
$('#seek').onsubmit = event => {
  event.preventDefault()
  setTime(...$('#set-hour').value.split(':').map(Number), +$('#day').value)
}
$('#real-time').onclick = $('#clock-reset').onclick = resetTime
$('#speed').onclick = () => setRate(engine.rate === 1 ? 10 : engine.rate === 10 ? 60 : 1)
for (const button of all('[data-rate]')) button.onclick = () => setRate(+button.dataset.rate)
function locate(meters) {
  engine.setDistance(meters)
  $('#distance').value = meters
  $('#distance-text').textContent = meters + ' m'
  $('#zone').textContent = zone(meters)
}
$('#distance').oninput = event => locate(event.target.valueAsNumber)
for (const button of all('[data-distance]')) button.onclick = () => locate(+button.dataset.distance)
for (const [key, [name]] of Object.entries(weather)) $('#weather').add(new Option(name, key))
function changeWeather(value) {
  night = value === 'night'
  $('#weather').value = value
  engine.setWeather(value)
  update()
}
$('#weather').onchange = event => changeWeather(event.target.value)

for (const [key, scene] of Object.entries(scenes)) {
  const button = el('button', 'scene')
  button.dataset.scene = key
  button.title = scene.steps.map(step => describe(...step)).join(' → ')
  button.append(badge(scene.icon), caption(scene.name, ''), el('span', 'play'))
  button.onclick = () => {
    if (home.sequence?.key === key) home.stop()
    else startScenario(key)
  }
  $('#scenario-list').append(button)
}
function updateSensors() {
  controls.update()
  updateClimate(engine.sky)
  plans.update(home.zones)
}
function update() {
  document.body.classList.toggle('reduce-motion', $('#reduce').checked)
  updateSensors()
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
  if (layout !== 'plan') view?.update(home.state, night, $('#reduce').checked, home.levels)
}
let refreshPending = false
home.subscribe(event => {
  if (event.source === 'thermal') {
    if (!refreshPending) queueMicrotask(() => { refreshPending = false; updateSensors() })
    refreshPending = true
    return
  }
  update()
  const current = home.sequence, progress = $('#progress')
  if (current && (event.type === 'device' || event.type === 'sensor' && event.source === current.source)) {
    clearTimeout(progressTimer)
    const scene = scenes[current.key]
    progress.textContent = current.index + '/' + scene.steps.length + ' · ' + describe(event.id, event.value)
    if (scenarioMessage) scenarioMessage.textContent = scene.name + ' · ' + progress.textContent
  } else if (event.type === 'finish' || event.type === 'cancel') {
    const end = event.type === 'cancel' ? 'Đã dừng' : 'Đã hoàn tất'
    progress.textContent = end + ' · ' + scenes[event.key].name
    if (scenarioMessage) scenarioMessage.textContent = end + ' kịch bản “' + scenes[event.key].name + '”.'
    scenarioMessage = null
    progressTimer = setTimeout(() => { progress.textContent = '' }, 3200)
  }
})
function startScenario(key) {
  if (engine.alert) return
  home.stop()
  scenarioMessage = message('Đang chạy ' + scenes[key].name)
  if (!engine.manual('scene-' + key)) {
    scenarioMessage.textContent = 'Chưa thể chạy kịch bản “' + scenes[key].name + '”.'
    scenarioMessage = null
  }
}
function message(text, user = false, voice = false) {
  $('#suggestions').hidden = true
  const bubble = el('div', 'bubble' + (user ? ' user' : ''))
  if (voice) bubble.append(icon('audio'))
  const content = el('span', '', text)
  bubble.append(content, el('time', '', (user ? (voice ? 'Giọng nói' : 'Tin nhắn') + ' · ' : '') + hhmm(engine.date)))
  chat.append(bubble)
  const container = $('.conversation')
  container.scrollTop = container.scrollHeight
  return content
}
function answer(id) {
  if (id === 'occupancy') return ['pirHall', 'pirLiving', 'pirPN1', 'pirOffice'].some(key => active(key, home.state[key])) ? 'Có người trong nhà.' : 'Chưa phát hiện người trong nhà.'
  let result = devices[id].name + ' · ' + verb(id, home.state[id])
  if (devices[id].type === 'ac' && home.state[id]) {
    const z = home.zones[devices[id].zoneId]
    result += ' · ' + z.targetTemp + '°C · ' + settings.mode.options[z.program]
  }
  return result
}
function execute(command, source) {
  if (command.scene) { startScenario(command.scene); return }
  if (command.manual) {
    const rule = engine.rules.find(r => r.trigger.type === 'manual' && normalize(r.name) === command.manual)
    if (!rule) return message('Không tìm thấy quy tắc thủ công có tên này.')
    return message(engine.manual(rule.id) ? 'Đã chạy “' + rule.name + '”.' : 'Quy tắc đang tắt, chưa đủ điều kiện hoặc đang trong thời gian chờ.')
  }
  if (command.query) return message(answer(command.query))
  if ('automation' in command) return message(automation(command.automation))
  if (command.time) { setTime(...command.time); return message('Đã đặt giờ ' + hhmm(engine.date) + '.') }
  if (command.acTemp) home.setZoneTarget('phong-ngu-1', command.acTemp, source)
  else home.set(command.id, command.value, source)
  const action = describe(command.id, command.value)
  message('Đã ' + action[0].toLowerCase() + action.slice(1) + (command.acTemp ? ' ' + command.acTemp + '°C' : '') + '.')
}
function submit(input, voice = false) {
  const text = input.trim()
  if (!text || engine.alert) return
  message(text, true, voice)
  const command = parseCommand(text)
  if (!command) {
    message(hint)
    notify('Chưa nhận ra lệnh. Xem gợi ý trong Trợ lý ảo.', 'error')
    return
  }
  const source = voice ? 'Giọng nói' : 'Tin nhắn'
  if (command.intents) {
    runClimateCommands(command, home, engine, source, message, execute)
    if (command.intents.some(i => i.type === 'createRule')) renderRules()
  } else for (const step of command.steps || [command]) execute(step, source)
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
$('#top-mic').onclick = $('#mic').onclick = setupVoice({
  result: text => submit(text, true),
  error: text => { message(text); notify(text, 'error') },
  status(listening, text) {
    $('.voice').classList.toggle('listening', listening)
    for (const button of [$('#top-mic'), $('#mic')]) {
      button.setAttribute('aria-pressed', listening)
      button.setAttribute('aria-label', listening ? 'Dừng nghe' : 'Nhấn để nói')
      button.replaceChildren(icon(listening ? 'stop' : 'mic'))
    }
    $('#top-mic').append(el('span', '', !listening ? 'Sẵn sàng' : text === 'Đang nghe…' ? 'Đang nghe' : 'Đang xử lý'))
    $('#voice-status').textContent = text || 'Nhấn để nói'
  },
})
function syncViewActivity() {
  if (!view) return
  if (currentPage === 'model' && layout !== 'plan' && !document.hidden) view.resume()
  else view.pause()
}
function navigate(page) {
  if (!Array.from(all('nav [data-page]')).some(tab => tab.dataset.page === page)) return
  controls.close()
  if (page !== 'model' && document.body.classList.contains('expanded')) $('#expand').click()
  currentPage = page
  for (const tab of all('nav button')) {
    const current = tab.dataset.page === page
    $('#' + tab.dataset.page).hidden = !current
    if (current) tab.setAttribute('aria-current', 'page')
    else tab.removeAttribute('aria-current')
  }
  $('.scenarios').hidden = page !== 'model'
  if (page === 'settings') $('#day').value = engine.date.getDay()
  syncViewActivity()
  if (location.hash !== '#' + page) history.replaceState(null, '', '#' + page)
  window.scrollTo(0, 0)
}
for (const link of all('[data-page]')) link.onclick = () => navigate(link.dataset.page)
window.addEventListener('hashchange', () => navigate(location.hash.slice(1) || 'model'))
document.addEventListener('visibilitychange', syncViewActivity)
for (const button of all('[data-mode]')) button.onclick = () => changeWeather(button.dataset.mode === 'night' ? 'night' : 'sun')
for (const button of all('[data-camera]')) button.onclick = () => view?.camera(button.dataset.camera)
$('#expand').onclick = () => {
  const expanded = document.body.classList.toggle('expanded')
  const label = expanded ? 'Thoát chế độ toàn màn hình' : 'Phóng to mô hình'
  $('#expand').replaceChildren(icon(expanded ? 'shrink' : 'expand'))
  $('#expand').setAttribute('aria-label', label)
  $('#expand').title = label
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || $('dialog[open]')) return
  if (!$('#panel').hidden) controls.close()
  else if (document.body.classList.contains('expanded')) $('#expand').click()
})
for (const button of all('[data-close]')) button.onclick = () => button.closest('dialog').close()
$('#show-pins').onchange = event => {
  controls.close()
  $('#pins').hidden = !event.target.checked
  savePreferences()
  update()
}
$('#reduce').onchange = () => { savePreferences(); update() }
function refresh() {
  $('#weather').value = engine.sky
  $('#reduce').checked = typeof preferences.reduceMotion === 'boolean' ? preferences.reduceMotion : matchMedia('(prefers-reduced-motion: reduce)').matches
  $('#show-pins').checked = typeof preferences.showPins === 'boolean' ? preferences.showPins : true
  $('#pins').hidden = !$('#show-pins').checked || !$('#loading').hidden
  $('#day').value = engine.date.getDay()
  locate(engine.distance)
  renderRules()
  updateClock()
  update()
}
$('#reset-home').onclick = () => $('#reset-dialog').showModal()
$('#confirm-reset').onclick = () => {
  $('#reset-dialog').close()
  night = false
  preferences = {}
  try { storage?.removeItem('smart-home-preferences') } catch { /* Use defaults for this session. */ }
  $('#show-pins').checked = true
  $('#pins').hidden = !$('#loading').hidden
  $('#set-hour').value = '07:00'
  selectLayout('overview', 1)
  view?.camera('reset')
  engine.reset()
  controls.reset()
  $('#clear-chat').click()
  $('#progress').textContent = $('#chat input').value = ''
  $('#toasts').replaceChildren()
  refresh()
  notify('Đã đặt lại ngôi nhà')
}
refresh()
if (location.hash) navigate(location.hash.slice(1))
engine.tick()
setInterval(() => { engine.tick(); updateClock() }, 1000)
function selectLayout(mode, level = floor) {
  requested = mode
  layout = view ? mode : 'plan'
  floor = level
  const plan = layout === 'plan'
  const single = plan || layout === 'floor'
  const viewport = $('#viewport')
  viewport.dataset.view = plan ? '2d' : '3d'
  viewport.dataset.layout = layout
  controls.selectFloor(single ? floor : 0)
  for (const button of all('button[data-layout]')) {
    button.disabled = !view && button.dataset.layout !== 'plan'
    button.setAttribute('aria-pressed', button.dataset.layout === layout)
  }
  for (const button of all('[data-floor]')) {
    button.disabled = !view && button.dataset.floor === '0'
    button.setAttribute('aria-pressed', +button.dataset.floor === (single ? floor : 0))
  }
  $('.camera').hidden = $('.gesture').hidden = plan
  $('#plan-note').hidden = !plan
  if (plan) {
    view?.pause()
    plans.show(floor)
    for (const pin of all('[data-pin]')) {
      const [x, y] = devices[pin.dataset.pin].position2D
      pin.style.left = x + '%'
      pin.style.top = y + '%'
    }
  } else {
    view.focus(layout, floor)
  }
  update()
  syncViewActivity()
}
for (const button of all('button[data-layout]')) button.onclick = () => selectLayout(button.dataset.layout)
for (const button of all('[data-floor]')) button.onclick = () => {
  const next = +button.dataset.floor
  if (next) selectLayout(layout === 'plan' ? 'plan' : 'floor', next)
  else selectLayout('overview')
}
let disposeModel
mountModel($('#viewport'), home.state, renderer => {
  view = renderer
  $('#loading').hidden = true
  $('#pins').hidden = !$('#show-pins').checked
  selectLayout(requested)
}).then(dispose => { disposeModel = dispose })
window.addEventListener('pagehide', event => { if (!event.persisted) disposeModel?.() })
