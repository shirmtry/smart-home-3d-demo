import { devices } from '../home.js'

// Keep the floor plan independent of Three.js, including when its chunk fails to load.
export async function mountModel(container, state, ready, load = () => import('./view.js')) {
  const canvas = container.querySelector('canvas')
  let renderer, lost = false, failed = false, destroyed = false, restoreFrame
  function show(mode) {
    container.dataset.view = mode
    if (mode === '2d') {
      for (const pin of container.querySelectorAll('[data-pin]')) {
        const [x, y] = devices[pin.dataset.pin].position2D
        pin.style.left = x + '%'
        pin.style.top = y + '%'
      }
    }
    ready(mode === '3d' ? renderer : null)
  }
  function fallback(error) {
    if (destroyed) return
    failed = true
    renderer?.destroy?.()
    renderer = null
    console.error('Không thể dựng nhà 3D. Chuyển sang sơ đồ 2D.', error)
    show('2d')
  }
  function contextLost(event) {
    event.preventDefault()
    if (destroyed || failed) return
    lost = true
    renderer?.pause()
    console.warn('WebGL mất ngữ cảnh. Dùng sơ đồ 2D trong khi chờ khôi phục.')
    show('2d')
  }
  function contextRestored() {
    // Three restores its GPU resources in its own listener on the same event.
    restoreFrame = requestAnimationFrame(() => {
      lost = false
      if (destroyed || failed || !renderer) return
      try {
        renderer.resume()
        show('3d')
      } catch (error) { fallback(error) }
    })
  }
  canvas.addEventListener('webglcontextlost', contextLost)
  canvas.addEventListener('webglcontextrestored', contextRestored)
  try {
    const { createView } = await load()
    if (!container.clientWidth || !container.clientHeight) {
      await new Promise(resolve => {
        const observer = new ResizeObserver(() => {
          if (container.clientWidth && container.clientHeight) {
            observer.disconnect()
            resolve()
          }
        })
        observer.observe(container)
      })
    }
    renderer = createView(container, state, fallback)
    if (!lost) show('3d')
  } catch (error) { fallback(error) }
  return () => {
    if (destroyed) return
    destroyed = true
    if (restoreFrame) cancelAnimationFrame(restoreFrame)
    canvas.removeEventListener('webglcontextlost', contextLost)
    canvas.removeEventListener('webglcontextrestored', contextRestored)
    renderer?.destroy?.()
  }
}
