import test from 'node:test'
import assert from 'node:assert/strict'
import { Spherical, Vector3 } from 'three'
import { interpolatePose, renderRatio } from '../src/model/motion.js'

const pose = (theta, extras = {}) => ({
  orbit: new Spherical(25, .95, theta), target: new Vector3(0, 7, 0),
  zoom: 1, span: 15, spread: 0, ...extras,
})
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} differs from ${b}`)

test('Camera crosses the orbit seam by the short route without passing through the house', () => {
  const from = pose(Math.PI - .1), to = pose(-Math.PI + .1)
  for (let i = 0; i <= 20; i++) {
    const value = interpolatePose(from, to, i / 20)
    close(value.position.distanceTo(value.target), 25)
    assert.ok(value.position.z < -19, 'the camera stays behind the house during the short turn')
  }
  close(interpolatePose(from, to, .5).orbit.theta, Math.PI)
})

test('Floor focus synchronizes target, separation and zoom and clamps completed transitions', () => {
  const from = pose(.3)
  const to = pose(.5, { target: new Vector3(0, 12.8, 0), zoom: 1.6, span: 4, spread: 1.5 })
  const first = interpolatePose(from, to, -1), final = interpolatePose(from, to, 2)
  assert.ok(first.target.equals(from.target))
  assert.ok(final.target.equals(to.target))
  close(final.zoom, 1.6)
  close(final.span, 4)
  close(final.spread, 1.5)
  const half = interpolatePose(from, to, .5)
  close(half.target.y, 9.9)
  close(half.zoom, 1.3)
  assert.ok(from.target.equals(new Vector3(0, 7, 0)), 'transition does not mutate its starting pose')
})

test('Retargeting a moving camera starts at its current pose without a discontinuity', () => {
  const current = interpolatePose(pose(.2), pose(1.2, { zoom: 1.5 }), .35)
  const next = interpolatePose(current, pose(-.4), 0)
  assert.ok(current.position.distanceTo(next.position) < 1e-8)
  close(current.zoom, next.zoom)
})

test('Rendering stays within its pixel budget and restores detail after camera motion', () => {
  for (const [width, height] of [[390, 520], [1440, 1000], [3840, 2160]]) {
    for (const limited of [true, false]) {
      const still = renderRatio(3, width, height, false, limited)
      const moving = renderRatio(3, width, height, true, limited, .8)
      assert.ok(still * still * width * height <= (limited ? 1_400_000 : 2_800_000) + .001)
      assert.ok(moving <= still)
      assert.ok(moving > 0 && Number.isFinite(moving))
    }
  }
  close(renderRatio(1, 1000, 700), 1)
  assert.ok(renderRatio(2, 1000, 700, false) > renderRatio(2, 1000, 700, true))
})
