import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createApartment } from './apartment.js'
import { deviceList, active } from '../home.js'
import { drawing, plane } from './kit.js'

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
  controls.target.set(0, 1.37, 0)
  function reset() {
    camera.position.set(10.3, 13.73, 20)
    camera.zoom = 1
    camera.updateProjectionMatrix()
    controls.update()
  }
  reset()
  const ambient = new THREE.HemisphereLight('#fff7ee', '#ead9ca', 1.88)
  const sun = new THREE.DirectionalLight('#fff5dd', 2.12)
  sun.position.set(-4, 12, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 30 })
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
  const animate = createApartment(scene)
  const pins = deviceList.map(({ id, position3D }) => ({
    point: new THREE.Vector3(...position3D),
    element: container.querySelector('[data-pin="' + id + '"]'),
  }))
  const coord = new THREE.Vector3()
  let width, height, frame, lastTime, instant = false
  const target = { ...Object.fromEntries(deviceList.map(({ id }) => [id, Number(active(id, state[id]))])), night: 0 }
  const current = { ...target }
  let speed = 2
  let paused = false
  function draw(time) {
    frame = 0
    if (!width || !height || paused || context.isContextLost()) return
    try {
      renderFrame(time)
    } catch (error) {
      paused = true
      onError(error)
    }
  }
  function renderFrame(time) {
    const dt = Math.min(.08, (time - (lastTime || time - 16)) / 1000)
    lastTime = time
    for (const id in target) {
      const before = current[id]
      const diff = Number(target[id]) - before
      if (diff !== 0) {
        const step = instant ? 1 : dt * (id === 'night' ? 1.65 : 2.15)
        current[id] = Math.abs(diff) <= step ? Number(target[id]) : before + Math.sign(diff) * step
        if (id === 'window' || id === 'door') renderer.shadowMap.needsUpdate = true
        requestDraw()
      }
      const v = current[id]
      animate[id]?.(v * v * (3 - 2 * v), instant ? 0 : dt, speed)
    }
    if (target.fan && !instant) requestDraw()
    const night = current.night
    ambient.intensity = 1.88 - 1.12 * night
    ambient.color.set('#fff7ee').lerp(new THREE.Color('#98b5ed'), night)
    sun.intensity = 2.12 - 1.54 * night
    sun.color.set('#fff5dd').lerp(new THREE.Color('#739aff'), night)
    renderer.render(scene, camera)
    const placed = []
    const gap = Math.max(...pins.map(({ element }) => element.offsetWidth)) + 4
    for (const { point, element } of pins) {
      if (element.hidden) continue
      coord.copy(point).project(camera)
      const x = (coord.x + 1) * width / 2, y = (1 - coord.y) * height / 2
      // Separate nearby contacts and controls without moving isolated markers.
      let px = x, py = y
      for (let i = 0; i < 96 && placed.some(p => Math.hypot(px - p.x, py - p.y) < gap); i++) {
        px = x + Math.cos(i * 2.4) * Math.sqrt(i + 1) * gap / 3
        py = y + Math.sin(i * 2.4) * Math.sqrt(i + 1) * gap / 3
        px = THREE.MathUtils.clamp(px, gap / 2, width - gap / 2)
        py = THREE.MathUtils.clamp(py, gap / 2, height - gap / 2)
      }
      placed.push({ x: px, y: py })
      element.style.left = px + 'px'
      element.style.top = py + 'px'
    }
  }
  function requestDraw() {
    if (!frame && !paused) frame = requestAnimationFrame(draw)
  }
  function resize() {
    width = container.clientWidth
    height = container.clientHeight
    if (!width || !height || paused) return
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1), 2, 3000 / Math.max(width, height)))
    renderer.setSize(width, height, false)
    frameCamera()
    requestDraw()
  }
  function frameCamera() {
    // Fit the depth of the apartment as it rotates, preserving the user's zoom.
    const azimuth = controls.getAzimuthalAngle()
    const polar = controls.getPolarAngle()
    const depth = 12.9 * Math.abs(Math.sin(azimuth)) + 7.72 * Math.abs(Math.cos(azimuth))
    const vertical = depth * Math.cos(polar) + 3.99 * Math.sin(polar)
    const unit = Math.min(width / 15.95, height / Math.max(10.69, vertical + .61))
    camera.left = -width / (2 * unit)
    camera.right = -camera.left
    camera.top = height / (2 * unit)
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
  }
  controls.addEventListener('change', () => {
    frameCamera()
    requestDraw()
  })
  new ResizeObserver(resize).observe(container)
  resize()
  return {
    pause() { paused = true },
    resume() { paused = false; renderer.shadowMap.needsUpdate = true; resize() },
    update(devices, night, reducedMotion, levels) {
      for (const { id } of deviceList) target[id] = Number(active(id, devices[id]))
      target.light *= (levels?.brightness ?? 100) / 100
      speed = levels?.speed ?? 2
      target.night = Number(night)
      instant = reducedMotion
      requestDraw()
    },
    camera(action) {
      if (action === 'reset') reset()
      else if (action === 'top') {
        camera.position.set(0, 24, 2.2)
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
