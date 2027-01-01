import { icon } from './icons.js'

export const $ = selector => document.querySelector(selector)
export const all = selector => document.querySelectorAll(selector)
export function el(tag, className = '', text = '') {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}
export function badge(symbol) {
  const node = el('span', 'badge')
  node.append(icon(symbol))
  return node
}
export function caption(name, info) {
  const node = el('span', 'caption')
  node.append(el('strong', '', name), el('small', '', info))
  return node
}
export function notify(text, level = 'info') {
  const stack = $('#toasts')
  const toast = el('div', 'toast ' + level)
  const close = el('button')
  close.setAttribute('aria-label', 'Đóng thông báo')
  close.append(icon('close'))
  close.onclick = () => toast.remove()
  toast.append(icon(level === 'danger' ? 'alert' : 'bell'), el('span', '', text), close)
  stack.prepend(toast)
  if (stack.children.length > 4) stack.lastElementChild.remove()
  setTimeout(() => toast.remove(), 4000)
}
let audio, timer
function beep() {
  const oscillator = audio.createOscillator(), gain = audio.createGain()
  oscillator.frequency.value = 880
  const t = audio.currentTime
  gain.gain.setValueAtTime(.001, t)
  gain.gain.exponentialRampToValueAtTime(.075, t + .02)
  gain.gain.exponentialRampToValueAtTime(.001, t + .38)
  oscillator.connect(gain).connect(audio.destination)
  oscillator.start()
  oscillator.stop(t + .4)
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
}
export function showAlarm(id) {
  const dialog = $('#alarm')
  clearInterval(timer)
  if (audio) {
    audio.close().catch(error => console.warn('Không thể đóng âm thanh cảnh báo', error))
    audio = null
  }
  if (!id) {
    dialog.close()
    return
  }
  $('#alarm-title').textContent = id === 'smoke' ? 'Phát hiện khói ở bếp' : 'Rò nước dưới bồn rửa'
  dialog.oncancel = event => event.preventDefault()
  if (!dialog.open) dialog.showModal()
  try {
    audio = new (window.AudioContext || window.webkitAudioContext)()
    audio.resume().catch(error => console.warn('Trình duyệt chặn âm thanh', error))
    beep()
    timer = setInterval(beep, 850)
  } catch (error) { console.warn('Âm thanh cảnh báo không khả dụng', error) }
}

export function addLog(row) {
  const log = $('#log')
  if (row) {
    const item = el('li', row.source)
    const [symbol, label] = { manual: ['home', 'Thủ công'], sensor: ['motion', 'Cảm biến'], automation: ['automation', 'Automation'] }[row.source] || ['clock', 'Hệ thống']
    const time = el('time', '', row.stamp)
    time.title = new Date(row.time).toLocaleString('vi-VN')
    item.append(badge(symbol), caption(row.text, [label, row.detail].filter(Boolean).join(' · ')), time)
    log.prepend(item)
    if (log.children.length > 200) log.lastElementChild.remove()
  } else log.replaceChildren()
  $('#empty').hidden = !!log.children.length
  $('#clear-history').disabled = !log.children.length
}
export function highlight(id) {
  const pin = $('[data-pin="' + id + '"]')
  if (!pin) return
  pin.classList.add('highlight')
  clearTimeout(pin.highlightTimer)
  pin.highlightTimer = setTimeout(() => pin.classList.remove('highlight'), 1600)
}
