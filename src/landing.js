import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import './landing.css'
import './consultation.css'
import { mountConsultation } from './consultation.js'
import { createElement, ArrowUpRight, ArrowRight, ArrowDown, ChevronRight, Check, House, Sun, Moon, LogOut, Thermometer, Lightbulb, ShieldCheck, Leaf, Plug, LayoutGrid, Cpu, Maximize2, Download, Plus, X, Menu, Footprints, Blinds } from 'lucide'

const symbols = { arrow: ArrowUpRight, chevron: ChevronRight, down: ArrowDown, check: Check, home: House, sun: Sun, moon: Moon, away: LogOut, temp: Thermometer, bulb: Lightbulb, shield: ShieldCheck, leaf: Leaf, plug: Plug, stairs: Footprints, layout: LayoutGrid, devices: Cpu, expand: Maximize2, download: Download, plus: Plus, close: X, menu: Menu, curtain: Blinds, right: ArrowRight }
function symbol(name) { return createElement(symbols[name] || House, { width:20, height:20, 'stroke-width':1.6, 'aria-hidden':true }) }
for (const node of document.querySelectorAll('[data-symbol]')) {
  const icon = symbol(node.dataset.symbol)
  if (node.className) { node.replaceChildren(icon); node.removeAttribute('data-symbol') }
  else node.replaceWith(icon)
}

const menu = document.querySelector('.menu-toggle')
const navigation = document.querySelector('.site-nav')
function closeMenu(restoreFocus = false) {
  const wasOpen = navigation.classList.contains('open')
  navigation.classList.remove('open')
  menu.setAttribute('aria-expanded', 'false')
  menu.setAttribute('aria-label', 'Mở menu')
  menu.replaceChildren(symbol('menu'))
  if (restoreFocus && wasOpen) menu.focus()
}
menu.onclick = () => {
  const open = navigation.classList.toggle('open')
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu')
  menu.replaceChildren(symbol(open ? 'close' : 'menu'))
  if (open) navigation.querySelector('a').focus()
}
for (const link of navigation.querySelectorAll('a')) link.addEventListener('click', () => closeMenu())
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(true) })
document.addEventListener('click', event => { if (!event.composedPath().includes(document.querySelector('.site-header'))) closeMenu() })

const preview = document.querySelector('.hero-visual')
const temperature = document.querySelector('#hero-temperature')
let currentTemp = 25
function updateTemperature(value) {
  currentTemp = Math.max(16, Math.min(32, value))
  temperature.replaceChildren(document.createTextNode(currentTemp), Object.assign(document.createElement('span'), { textContent:'°C' }))
  for (const button of document.querySelectorAll('[data-temp-step]')) button.disabled = +button.dataset.tempStep < 0 ? currentTemp <= 16 : currentTemp >= 32
}
for (const button of document.querySelectorAll('[data-temp-step]')) button.onclick = () => updateTemperature(currentTemp + +button.dataset.tempStep)
const light = document.querySelector('#hero-light')
light.onchange = () => preview.classList.toggle('light-off', !light.checked)
const presets = {
  home: { temp:25, light:true, caption:'Chào bạn về nhà. Mọi thứ đã sẵn sàng.' },
  relax: { temp:26, light:true, caption:'Một chút ánh sáng ấm. Một khoảng nghỉ cho riêng bạn.' },
  sleep: { temp:27, light:false, caption:'Ánh sáng tắt dần. Ngôi nhà cùng bạn nghỉ ngơi.' },
}
for (const button of document.querySelectorAll('[data-hero-preset]')) button.onclick = () => {
  const key = button.dataset.heroPreset, preset = presets[key]
  preview.dataset.heroScene = key
  updateTemperature(preset.temp)
  light.checked = preset.light
  light.onchange()
  document.querySelector('#hero-scene-caption').textContent = preset.caption
  document.querySelector('.hero-number').textContent = String(Object.keys(presets).indexOf(key) + 1).padStart(2, '0') + ' / 03'
  for (const tab of document.querySelectorAll('[data-hero-preset]')) tab.setAttribute('aria-pressed', tab === button)
}

const routines = {
  home: { title:'Chào bạn về nhà.', time:'18:30', icon:'home', actions:[['bulb','Đèn phòng khách','Bật'],['temp','Điều hòa phòng ngủ','Bật'],['curtain','Rèm phòng ngủ','Mở']] },
  sleep: { title:'Chúc cả nhà ngủ ngon.', time:'22:30', icon:'moon', actions:[['bulb','Đèn & TV','Tắt'],['shield','Cửa chính','Đóng & khóa'],['temp','Phòng ngủ 1 & 2','Chế độ ngủ · 27°C']] },
  away: { title:'Ra ngoài, nhẹ tâm trí.', time:'08:00', icon:'away', actions:[['temp','Điều hòa các phòng','Tắt'],['plug','Đèn & thiết bị điện','Tắt'],['shield','Cửa chính','Đóng & khóa']] },
}
function selectRoutine(key) {
  const item = routines[key], list = document.querySelector('#routine-actions')
  document.querySelector('#routine-title').textContent = item.title
  document.querySelector('#routine-time').textContent = item.time
  document.querySelector('.routine-icon').replaceChildren(symbol(item.icon))
  document.querySelector('#routine-panel').dataset.routine = key
  document.querySelector('#routine-panel').setAttribute('aria-labelledby', 'routine-' + key)
  list.replaceChildren(...item.actions.map(([icon, name, state]) => {
    const row = document.createElement('li'), label = document.createElement('span'), value = document.createElement('strong')
    label.append(symbol(icon), name)
    value.textContent = state
    row.append(label, value)
    return row
  }))
  for (const tab of document.querySelectorAll('button[data-routine]')) {
    const selected = tab.dataset.routine === key
    tab.setAttribute('aria-selected', selected)
    tab.tabIndex = selected ? 0 : -1
  }
}
const routineTabs = [...document.querySelectorAll('button[data-routine]')]
for (const [index, tab] of routineTabs.entries()) {
  tab.onclick = () => selectRoutine(tab.dataset.routine)
  tab.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return
    event.preventDefault()
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? routineTabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + routineTabs.length) % routineTabs.length
    selectRoutine(routineTabs[next].dataset.routine)
    routineTabs[next].focus()
  }
}
selectRoutine('home')

const plan = document.querySelector('#landing-plan'), planDialog = document.querySelector('.plan-dialog')
let selectedFloor = 1
for (const button of document.querySelectorAll('[data-preview-floor]')) button.onclick = () => {
  selectedFloor = +button.dataset.previewFloor
  plan.src = '/drawings/MB-0' + selectedFloor + '.svg'
  plan.alt = 'Phương án bố trí mặt bằng tầng ' + selectedFloor + ', có cầu thang, lối đi và kích thước tham khảo'
  for (const tab of document.querySelectorAll('[data-preview-floor]')) tab.setAttribute('aria-pressed', tab === button)
}
document.querySelector('.plan-zoom').onclick = () => {
  planDialog.querySelector('img').src = plan.src
  planDialog.querySelector('img').alt = plan.alt
  document.querySelector('#plan-dialog-title').textContent = 'Mặt bằng tầng ' + selectedFloor + ' · Phương án đề xuất'
  planDialog.showModal()
}
document.querySelector('[data-close-plan]').onclick = () => planDialog.close()
planDialog.addEventListener('click', event => {
  if (event.target !== planDialog) return
  const r = planDialog.getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) planDialog.close()
})

const consultation = mountConsultation(document.querySelector('#consultation'), { openDemo:() => { location.href = '/demo.html' } })
for (const button of document.querySelectorAll('[data-select-package]')) button.addEventListener('click', () => consultation.selectPackage?.(button.dataset.selectPackage))
if (location.hash === '#tu-van') document.querySelector('#tu-van')?.scrollIntoView()
