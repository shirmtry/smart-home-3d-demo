import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createApartment } from './apartment.js'
import { deviceList, active } from '../home.js'
import { drawing, plane, box, disposeTree } from './kit.js'
import { interpolatePose, renderRatio } from './motion.js'

export function createView(container, state, onError) {
  const scene = new THREE.Scene()
  const canvas = container.querySelector('canvas')
  const options = { alpha: true, antialias: true, powerPreference: 'high-performance' }
  const context = canvas.getContext('webgl2', options) || canvas.getContext('webgl2', { alpha: true })
  if (!context) throw new Error('Trình duyệt không cấp được ngữ cảnh WebGL 2')
  const renderer = new THREE.WebGLRenderer({ canvas, context, ...options })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = .96
  renderer.shadowMap.enabled = false
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const limited = (navigator.deviceMemory && navigator.deviceMemory <= 4) || navigator.hardwareConcurrency <= 4
  let environment, environmentDirty = false
  function prepareEnvironment() {
    const studio = new RoomEnvironment()
    const generator = new THREE.PMREMGenerator(renderer)
    try {
      const next = generator.fromScene(studio, .045)
      scene.environment = next.texture
      environment?.dispose()
      environment = next
      environmentDirty = false
    } finally {
      studio.dispose()
      generator.dispose()
    }
  }
  prepareEnvironment()
  function invalidateEnvironment() { environmentDirty = true }
  canvas.addEventListener('webglcontextlost', invalidateEnvironment)

  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, .1, 100)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.enableDamping = true
  controls.dampingFactor = .095
  controls.minPolarAngle = .19
  controls.maxPolarAngle = 1.32
  controls.minZoom = .66
  controls.maxZoom = 2.3
  controls.rotateSpeed = .56
  controls.zoomSpeed = .68
  let layout = 'overview', selected = 1, tween, span = 15.35
  let width, height, frame, lastTime, instant = false
  let paused = false, disposed = false, pinsDirty = true, pinSizesDirty = true, initialized = false
  let interacting = false, pixelRatio = 0, motionScale = 1, slowFrames = 0
  const center = () => layout === 'floor' ? levels[selected - 1].elevation + 1.37 : layout === 'cutaway' ? 9.46 : 7.16
  const angle = () => layout === 'floor' ? new THREE.Vector3(10.3, 15, 20) : new THREE.Vector3(10.2, layout === 'cutaway' ? 6 : 7.7, 24)
  controls.target.set(0, 7.16, 0)
  camera.position.copy(angle()).add(controls.target)
  controls.update()

  const ambient = new THREE.HemisphereLight('#fff5e7', '#c7d3cd', 1.65)
  const sun = new THREE.DirectionalLight('#fff0d9', 2.65)
  const fill = new THREE.DirectionalLight('#c4dedf', .5)
  fill.position.set(9, 13, -10)
  sun.position.set(-8, 23, 10)
  sun.castShadow = true
  sun.shadow.mapSize.set(limited ? 1024 : 2048, limited ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: .5, far: 46 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -.00035
  sun.shadow.normalBias = .025
  scene.add(ambient, sun, sun.target, fill)
  const shadow = drawing(1024, 640, ctx => {
    ctx.filter = 'blur(36px)'
    ctx.fillStyle = '#263c36'
    ctx.fillRect(86, 88, 852, 466)
  })
  const base = plane(scene, new THREE.MeshBasicMaterial({ map: shadow, transparent: true, opacity: .27, depthWrite: false }), .1, -.73, .108, 16, 11.5)
  base.rotation.x = -Math.PI / 2
  const plinth = box(scene, new THREE.MeshStandardMaterial({ color: '#d5d7ca', roughness: .84 }), 0, -.565, .12, 13.5, .17, 8.95, .055)
  const { levels, updates: animate } = createApartment(scene)

  function snapshot() {
    return {
      orbit: new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),
      target: controls.target.clone(), zoom: camera.zoom, span,
      spread: levels[1].root.position.y - levels[1].elevation,
    }
  }
  function clearMomentum() {
    const position = camera.position.clone(), target = controls.target.clone()
    controls.enableDamping = false
    controls.update()
    camera.position.copy(position)
    controls.target.copy(target)
    controls.update()
    controls.enableDamping = !instant
  }
  function beginMotion(to, duration = 640, locked = false) {
    clearMomentum()
    tween = { start: performance.now(), duration, from: snapshot(), to, locked }
    controls.enabled = !locked && !paused
    renderer.shadowMap.enabled = false
    requestDraw()
  }
  function focus(mode, floor) {
    if (mode === layout && floor === selected) return
    layout = mode
    selected = floor
    for (const level of levels) {
      level.root.visible = true
      level.exterior.visible = mode === 'overview'
    }
    beginMotion({
      orbit: new THREE.Spherical().setFromVector3(angle()), target: new THREE.Vector3(0, center(), 0), zoom: 1,
      span: mode === 'floor' ? 3.99 : mode === 'cutaway' ? 19.85 : 15.35,
      spread: mode === 'cutaway' ? 1.5 : 0,
    }, 700, true)
  }
  function move(time) {
    const t = instant ? 1 : Math.min(1, (time - tween.start) / tween.duration)
    const pose = interpolatePose(tween.from, tween.to, t)
    controls.target.copy(pose.target)
    camera.position.copy(pose.position)
    camera.zoom = pose.zoom
    span = pose.span
    const single = layout === 'floor'
    for (const level of levels) {
      level.root.position.y = level.elevation + (level.floor - 1) * pose.spread
      level.root.visible = !single || level.floor === selected || (level.floor < selected && t < .72)
    }
    pinsDirty = true
    frameCamera()
    if (t < 1) return requestDraw()
    const elevation = single ? levels[selected - 1].elevation : 0
    base.position.y = elevation - .73
    plinth.position.y = elevation - .565
    sun.position.y = elevation + 19
    sun.target.position.y = elevation + 1
    sun.target.updateMatrixWorld()
    controls.enabled = !paused
    renderer.shadowMap.enabled = single
    renderer.shadowMap.needsUpdate = single
    tween = null
  }
  const pins = deviceList.map(({ id, position3D, floor, type }) => ({
    floor, climate: type === 'ac', point: new THREE.Vector3(...position3D),
    element: container.querySelector('[data-pin="' + id + '"]'), w: 0, h: 0,
  })).sort((a, b) => Number(b.climate) - Number(a.climate))
  const coord = new THREE.Vector3()
  const target = { ...Object.fromEntries(deviceList.map(({ id }) => [id, Number(active(id, state[id]))])), night: 0 }
  const current = { ...target }
  let speed = 2
  const ambientDay = new THREE.Color('#fff5e7'), ambientNight = new THREE.Color('#97aed7')
  const sunDay = new THREE.Color('#fff0d9'), sunNight = new THREE.Color('#91b4ec')
  function draw(time) {
    frame = 0
    if (!width || !height || paused || disposed || context.isContextLost()) return
    try { renderFrame(time) } catch (error) {
      paused = true
      onError(error)
    }
  }
  function setResolution(moving) {
    const ratio = renderRatio(devicePixelRatio, width, height, moving, limited, motionScale)
    if (Math.abs(ratio - pixelRatio) < .01) return
    pixelRatio = ratio
    renderer.setPixelRatio(ratio)
  }
  function renderFrame(time) {
    const elapsed = Math.max(0, (time - (lastTime ?? time - 16)) / 1000)
    const dt = Math.min(.1, elapsed)
    lastTime = time
    if (tween) move(time)
    controls.enableDamping = !instant && !tween
    const cameraMoved = controls.update(dt)
    if (cameraMoved && !instant) requestDraw()
    for (const id in target) {
      const before = current[id]
      const diff = Number(target[id]) - before
      if (diff !== 0) {
        const step = instant ? 1 : Math.min(1, elapsed * (id === 'night' ? 1.65 : 2.15))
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
    const daylight = layout === 'floor' ? 1.45 : 1.65
    ambient.intensity = THREE.MathUtils.lerp(daylight, layout === 'floor' ? .4 : .65, night)
    ambient.color.copy(ambientDay).lerp(ambientNight, night)
    sun.intensity = 2.65 - 2.25 * night
    sun.color.copy(sunDay).lerp(sunNight, night)
    fill.intensity = .5 - .32 * night
    scene.environmentIntensity = .32 - .2 * night
    renderer.toneMappingExposure = .96 + .19 * night
    const moving = !!tween || interacting || cameraMoved
    setResolution(moving)
    const started = performance.now()
    renderer.render(scene, camera)
    if (moving && performance.now() - started > 32) {
      if (++slowFrames >= 4) { motionScale = Math.max(.64, motionScale * .86); slowFrames = 0 }
    } else slowFrames = Math.max(0, slowFrames - 1)
    if (pinsDirty) { positionPins(); pinsDirty = false }
    // A new action after an idle period starts at its first animation frame.
    if (!frame) lastTime = undefined
  }
  function positionPins() {
    const placed = []
    const overview = layout !== 'floor'
    const markers = pins.filter(pin => !pin.element.hidden)
    // Read sizes together, only after a resize or when a marker first becomes visible.
    for (const pin of markers) {
      if (pinSizesDirty || !pin.w) { pin.w = pin.element.offsetWidth; pin.h = pin.element.offsetHeight }
    }
    pinSizesDirty = false
    for (const pin of markers) {
      const { point, floor, climate, element, w, h } = pin
      if (!w) continue
      coord.copy(point)
      if (overview && climate) coord.set(0, 1.43, 0)
      coord.y += levels[floor - 1].root.position.y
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
      const left = px.toFixed(1) + 'px', top = py.toFixed(1) + 'px'
      if (element.style.left !== left) element.style.left = left
      if (element.style.top !== top) element.style.top = top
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
    pinSizesDirty = true
    for (const pin of pins) { pin.w = 0; pin.h = 0 }
    if (!width || !height || paused || disposed) { stopFrame(); return }
    setResolution(!!tween || interacting)
    renderer.setSize(width, height, false)
    frameCamera()
    requestDraw()
  }
  function frameCamera() {
    if (!width || !height) return
    pinsDirty = true
    const azimuth = controls.getAzimuthalAngle(), polar = controls.getPolarAngle()
    const depth = 12.9 * Math.abs(Math.sin(azimuth)) + 8.95 * Math.abs(Math.cos(azimuth))
    const vertical = depth * Math.cos(polar) + span * Math.sin(polar)
    const room = layout === 'floor' || width < 540 ? 16.15 : 21.5
    const unit = Math.min(width / room, height / Math.max(10.69, vertical + 1.12))
    camera.left = -width / (2 * unit)
    camera.right = -camera.left
    camera.top = height / (2 * unit)
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
  }
  function controlsChanged() { frameCamera(); requestDraw() }
  function controlsStarted() {
    interacting = true
    if (tween && !tween.locked) {
      tween = null
      renderer.shadowMap.enabled = layout === 'floor'
      renderer.shadowMap.needsUpdate = renderer.shadowMap.enabled
    }
    requestDraw()
  }
  function controlsEnded() { interacting = false; requestDraw() }
  controls.addEventListener('change', controlsChanged)
  controls.addEventListener('start', controlsStarted)
  controls.addEventListener('end', controlsEnded)
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  resize()
  function destroy() {
    if (disposed) return
    disposed = true
    paused = true
    stopFrame()
    observer.disconnect()
    canvas.removeEventListener('webglcontextlost', invalidateEnvironment)
    controls.removeEventListener('change', controlsChanged)
    controls.removeEventListener('start', controlsStarted)
    controls.removeEventListener('end', controlsEnded)
    controls.dispose()
    scene.environment = null
    environment?.dispose()
    disposeTree(scene)
    sun.shadow.dispose()
    renderer.dispose()
  }
  return {
    focus,
    pause() {
      if (!paused && tween) tween.elapsed = performance.now() - tween.start
      paused = true
      interacting = false
      controls.enabled = false
      stopFrame()
    },
    resume() {
      if (disposed) return
      if (environmentDirty) prepareEnvironment()
      const wasPaused = paused
      paused = false
      controls.enabled = !tween?.locked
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
      controls.enableDamping = !instant && !tween
      pinsDirty = true
      requestDraw()
    },
    camera(action) {
      if (disposed) return
      const to = tween ? { ...tween.to, orbit: tween.to.orbit.clone(), target: tween.to.target.clone() } : snapshot()
      if (action === 'reset') {
        to.orbit.setFromVector3(angle())
        to.target.set(0, center(), 0)
        to.zoom = 1
      } else if (action === 'top') {
        to.orbit.setFromVector3(new THREE.Vector3(0, 24, 2.2))
        to.orbit.phi = Math.max(controls.minPolarAngle, to.orbit.phi)
        to.zoom = 1
      } else if (action === 'rotate') to.orbit.theta += Math.PI / 4
      else to.zoom = THREE.MathUtils.clamp(to.zoom * (action === 'in' ? 1.16 : 1 / 1.16), controls.minZoom, controls.maxZoom)
      beginMotion(to, action === 'in' || action === 'out' ? 320 : 580, tween?.locked ?? false)
    },
  }
}
