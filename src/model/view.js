import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createApartment } from './apartment.js'
import { deviceList, active } from '../home.js'
import { drawing, plane, disposeTree } from './kit.js'

export function createView(container, state, onError) {
  const scene = new THREE.Scene()
  const canvas = container.querySelector('canvas')
  const options = { alpha: true, antialias: true, powerPreference: 'high-performance' }
  const context = canvas.getContext('webgl2', options) || canvas.getContext('webgl2', { alpha: true })
  if (!context) throw new Error('Trình duyệt không cấp được ngữ cảnh WebGL 2')
  const renderer = new THREE.WebGLRenderer({ canvas, context, ...options })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, .1, 80)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.minPolarAngle = .19
  controls.maxPolarAngle = 1.32
  controls.minZoom = .66
  controls.maxZoom = 2.3
  controls.rotateSpeed = .62
  controls.zoomSpeed = .73
  let layout = 'overview', selected = 1, tween, span = 15.35
  const center = () => layout === 'floor' ? levels[selected - 1].elevation + 1.37 : layout === 'cutaway' ? 9.46 : 7.16
  function angle() {
    return layout === 'floor' ? new THREE.Vector3(10.3, 15, 20) : new THREE.Vector3(10.2, layout === 'cutaway' ? 6 : 7.7, 24)
  }
  controls.target.set(0, 7.16, 0)
  function reset() {
    camera.position.copy(angle()).add(controls.target)
    camera.zoom = 1
    camera.updateProjectionMatrix()
    controls.update()
  }
  reset()
  const ambient = new THREE.HemisphereLight('#fff7ee', '#ead9ca', 1.88)
  const sun = new THREE.DirectionalLight('#fff5dd', 2.12)
  sun.position.set(-5, 27, 8)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: .5, far: 46 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.radius = 8
  sun.shadow.bias = -.0004
  sun.shadow.normalBias = .021
  scene.add(ambient, sun)
  const shadow = drawing(1024, 640, ctx => {
    ctx.filter = 'blur(32px)'
    ctx.fillStyle = '#26383c'
    ctx.fillRect(86, 88, 852, 466)
  })
  const base = plane(scene, new THREE.MeshBasicMaterial({ map: shadow, transparent: true, opacity: .39, depthWrite: false }), .1, -.605, .108, 15.51, 10.57)
  base.rotation.x = -Math.PI / 2
  const { levels, updates: animate } = createApartment(scene)
  function focus(mode, floor) {
    if (mode === layout && floor === selected) return
    layout = mode
    selected = floor
    tween = {
      start: performance.now(), fromY: controls.target.y, fromZoom: camera.zoom, fromSpan: span,
      offset: camera.position.clone().sub(controls.target), spread: levels[1].root.position.y - levels[1].elevation,
    }
    controls.enabled = false
    for (const level of levels) {
      level.root.visible = true
      level.exterior.visible = mode === 'overview'
    }
    renderer.shadowMap.enabled = false
    requestDraw()
  }
  function move(time) {
    const t = instant ? 1 : THREE.MathUtils.clamp((time - tween.start) / 620, 0, 1)
    const ease = t * t * (3 - 2 * t)
    const blend = (a, b) => THREE.MathUtils.lerp(a, b, ease)
    const single = layout === 'floor'
    span = blend(tween.fromSpan, single ? 3.99 : layout === 'cutaway' ? 19.85 : 15.35)
    controls.target.y = blend(tween.fromY, center())
    camera.position.copy(tween.offset).lerp(angle(), ease).add(controls.target)
    camera.zoom = blend(tween.fromZoom, 1)
    for (const level of levels) {
      level.root.position.y = level.elevation + (level.floor - 1) * blend(tween.spread, layout === 'cutaway' ? 1.5 : 0)
      level.root.visible = !single || level.floor === selected || (level.floor < selected && t < .72)
    }
    controls.update()
    frameCamera()
    if (t < 1) return requestDraw()
    base.position.y = (single ? levels[selected - 1].elevation : 0) - .605
    sun.position.y = base.position.y + 16
    sun.target.position.y = base.position.y
    sun.target.updateMatrixWorld()
    controls.enabled = true
    renderer.shadowMap.enabled = single
    renderer.shadowMap.needsUpdate = single
    tween = null
  }
  renderer.shadowMap.enabled = false
  const pins = deviceList.map(({ id, position3D, floor, type }) => ({
    floor, climate: type === 'ac',
    point: new THREE.Vector3(...position3D),
    element: container.querySelector('[data-pin="' + id + '"]'),
  })).sort((a, b) => Number(b.climate) - Number(a.climate))
  const coord = new THREE.Vector3()
  let width, height, frame, lastTime, instant = false
  const target = { ...Object.fromEntries(deviceList.map(({ id }) => [id, Number(active(id, state[id]))])), night: 0 }
  const current = { ...target }
  let speed = 2
  let paused = false, disposed = false, pinsDirty = true, initialized = false
  const ambientDay = new THREE.Color('#fff7ee'), ambientNight = new THREE.Color('#98b5ed')
  const sunDay = new THREE.Color('#fff5dd'), sunNight = new THREE.Color('#739aff')
  function draw(time) {
    frame = 0
    if (!width || !height || paused || disposed || context.isContextLost()) return
    try {
      renderFrame(time)
    } catch (error) {
      paused = true
      onError(error)
    }
  }
  function renderFrame(time) {
    if (tween) move(time)
    const dt = Math.min(.08, (time - (lastTime || time - 16)) / 1000)
    lastTime = time
    for (const id in target) {
      const before = current[id]
      const diff = Number(target[id]) - before
      if (diff !== 0) {
        const step = instant ? 1 : dt * (id === 'night' ? 1.65 : 2.15)
        current[id] = Math.abs(diff) <= step ? Number(target[id]) : before + Math.sign(diff) * step
        if (id.startsWith('window') || id === 'door') renderer.shadowMap.needsUpdate = true
        requestDraw()
      }
      const v = current[id]
      if (!initialized || diff !== 0 || id === 'fan' && v > 0) animate[id]?.(v * v * (3 - 2 * v), instant ? 0 : dt, speed)
    }
    initialized = true
    if (target.fan && !instant && levels[0].root.visible) requestDraw()
    const night = current.night
    ambient.intensity = (layout === 'floor' ? 1.88 : 2.14) - 1.12 * night
    ambient.color.copy(ambientDay).lerp(ambientNight, night)
    sun.intensity = 2.12 - 1.54 * night
    sun.color.copy(sunDay).lerp(sunNight, night)
    renderer.render(scene, camera)
    if (pinsDirty) { positionPins(); pinsDirty = false }
  }
  function positionPins() {
    const placed = []
    const overview = layout !== 'floor'
    const markers = pins.filter(p => !p.element.hidden).map(p => ({ ...p, w: p.element.offsetWidth, h: p.element.offsetHeight }))
    for (const { point, floor, climate, element, w, h } of markers) {
      if (!w) continue
      coord.copy(point)
      const level = levels[floor - 1]
      if (overview && climate) coord.set(0, 1.43, 0)
      coord.y += level.root.position.y
      coord.project(camera)
      let x = (coord.x + 1) * width / 2
      const y = (1 - coord.y) * height / 2
      if (overview && climate) {
        const side = Math.sign(point.x)
        const spread = Math.min(width / 2 - w / 2 - 5, 7.55 * width * camera.zoom / (camera.right - camera.left) + w / 2 + 9)
        x = width / 2 + side * spread
        element.style.setProperty('--side', side)
      }
      let px, py
      for (let i = 0; i < 120; i++) {
        const radius = Math.sqrt(i) * 12
        px = THREE.MathUtils.clamp(x + Math.cos(i * 2.4) * radius, w / 2 + 3, width - w / 2 - 3)
        py = THREE.MathUtils.clamp(y + Math.sin(i * 2.4) * radius, h / 2 + 3, height - h / 2 - 3)
        if (!placed.some(p => Math.abs(px - p.x) < (p.w + w) / 2 + 3 && Math.abs(py - p.y) < (p.h + h) / 2 + 3)) break
      }
      placed.push({ x: px, y: py, w, h })
      element.style.left = px + 'px'
      element.style.top = py + 'px'
    }
  }
  function requestDraw() {
    if (!frame && !paused && !disposed && width && height) frame = requestAnimationFrame(draw)
  }
  function stopFrame() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    lastTime = undefined
  }
  function resize() {
    width = container.clientWidth
    height = container.clientHeight
    if (!width || !height || paused || disposed) { stopFrame(); return }
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1), 2, 3000 / Math.max(width, height)))
    renderer.setSize(width, height, false)
    frameCamera()
    requestDraw()
  }
  function frameCamera() {
    if (!width || !height) return
    pinsDirty = true
    // Fit the depth of the apartment as it rotates, preserving the user's zoom.
    const azimuth = controls.getAzimuthalAngle()
    const polar = controls.getPolarAngle()
    const depth = 12.9 * Math.abs(Math.sin(azimuth)) + 7.72 * Math.abs(Math.cos(azimuth))
    const vertical = depth * Math.cos(polar) + span * Math.sin(polar)
    const room = layout === 'floor' || width < 540 ? 15.95 : 21.5
    const unit = Math.min(width / room, height / Math.max(10.69, vertical + .98))
    camera.left = -width / (2 * unit)
    camera.right = -camera.left
    camera.top = height / (2 * unit)
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
  }
  function controlsChanged() {
    frameCamera()
    requestDraw()
  }
  controls.addEventListener('change', controlsChanged)
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  resize()
  function destroy() {
    if (disposed) return
    disposed = true
    paused = true
    stopFrame()
    observer.disconnect()
    controls.removeEventListener('change', controlsChanged)
    controls.dispose()
    disposeTree(scene)
    sun.shadow.dispose()
    renderer.dispose()
  }
  return {
    focus,
    pause() {
      if (!paused && tween) tween.elapsed = performance.now() - tween.start
      paused = true
      controls.enabled = false
      stopFrame()
    },
    resume() {
      if (disposed) return
      const wasPaused = paused
      paused = false
      controls.enabled = !tween
      if (wasPaused) {
        if (tween) tween.start = performance.now() - (tween.elapsed || 0)
        renderer.shadowMap.needsUpdate = true
      }
      resize()
    },
    destroy,
    update(devices, night, reducedMotion, levels) {
      if (disposed) return
      for (const { id } of deviceList) target[id] = Number(active(id, devices[id]))
      target.light *= (levels?.brightness ?? 100) / 100
      speed = levels?.speed ?? 2
      target.night = Number(night)
      instant = reducedMotion
      pinsDirty = true
      requestDraw()
    },
    camera(action) {
      if (action === 'reset') reset()
      else if (action === 'top') {
        camera.position.set(0, 24, 2.2).add(controls.target)
        camera.zoom = 1
        controls.update()
      } else if (action === 'rotate') {
        camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4).add(controls.target)
        controls.update()
      } else camera.zoom = THREE.MathUtils.clamp(camera.zoom * (action === 'in' ? 1.16 : 1 / 1.16), controls.minZoom, controls.maxZoom)
      camera.updateProjectionMatrix()
      requestDraw()
    },
  }
}
