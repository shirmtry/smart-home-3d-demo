import { devices } from '../home.js'

// Keep the floor plan independent of Three.js, including when its chunk fails to load.
export async function mountModel(container, state, ready, load = () => import('./view.js')) {
  const canvas = container.querySelector('canvas')
  let renderer, lost = false, failed = false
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
    failed = true
    console.error('Không thể dựng căn hộ 3D. Chuyển sang sơ đồ 2D.', error)
    show('2d')
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    lost = true
    renderer?.pause()
    console.warn('WebGL mất ngữ cảnh. Dùng sơ đồ 2D trong khi chờ khôi phục.')
    show('2d')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    // Three restores its GPU resources in its own listener on the same event.
    requestAnimationFrame(() => {
      lost = false
      if (failed || !renderer) return
      try {
        renderer.resume()
        show('3d')
      } catch (error) { fallback(error) }
    })
  })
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
}
