import { MathUtils, Spherical, Vector3 } from 'three'

// Orbit around the house, including across the -PI/PI seam, instead of cutting through it.
export function interpolatePose(from, to, progress) {
  const t = MathUtils.clamp(progress, 0, 1)
  const ease = t * t * t * (t * (t * 6 - 15) + 10)
  const blend = (a, b) => MathUtils.lerp(a, b, ease)
  const turn = MathUtils.euclideanModulo(to.orbit.theta - from.orbit.theta + Math.PI, Math.PI * 2) - Math.PI
  const orbit = new Spherical(
    blend(from.orbit.radius, to.orbit.radius),
    blend(from.orbit.phi, to.orbit.phi),
    from.orbit.theta + turn * ease,
  )
  const target = from.target.clone().lerp(to.target, ease)
  return {
    target, orbit, position: new Vector3().setFromSpherical(orbit).add(target),
    zoom: blend(from.zoom, to.zoom), span: blend(from.span, to.span), spread: blend(from.spread, to.spread),
  }
}

// Keep the final image crisp, while limiting fill rate during gestures on dense displays.
export function renderRatio(density, width, height, moving = false, limited = false, motionScale = 1) {
  const pixels = Math.max(1, width * height)
  const budget = limited ? 1_400_000 : 2_800_000
  const cap = moving ? 1.25 * motionScale : limited ? 1.5 : 1.85
  return Math.min(Math.max(density || 1, 1), cap, Math.sqrt(budget / pixels))
}
