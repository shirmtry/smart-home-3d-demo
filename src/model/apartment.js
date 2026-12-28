import * as THREE from 'three'
import { deviceList } from '../home.js'
import { group, box, cylinder, ball, plant, contact, picture, rug, bake, drawing, plane,
  oak, walnut, ivory, ink, sage, brass } from './kit.js'

const wall = '#f3ede2'
const height = 3.28
const tau = Math.PI * 2

function shell(p, details) {
  box(p, '#d4c5b3', 0, -.28, 0, 12.86, .5, 7.68, .095)
  box(p, wall, 0, -.18, 0, 12.9, .31, 7.72, .055)
  box(p, walnut, 0, -.061, 0, 12.60, .07, 7.4)
  const boards = ['#dfad79', '#e6b988', '#dfb080', '#e6b784', '#e1ae7e', '#eabc8a', '#e3b382']
  for (let row = 0; row < 22; row++) {
    let start = -6.3
    for (let n = 0; start < 6.29; n++) {
      const end = Math.min(6.3, start + (n ? 3.1 : .7 + row * 1.28 % 2.4))
      box(p, boards[(row * 5 + n * 3) % boards.length], (start + end) / 2, -.023, (row - 10.5) / 3, end - start - .008, .046, .326)
      start = end
    }
  }
  box(p, wall, 0, height / 2, -3.67, 12.85, height, .25, .025)
  box(p, wall, -6.27, height / 2, -2.92, .26, height, 1.5)
  box(p, wall, -6.27, height / 2, 2.75, .26, height, 1.93)
  box(p, wall, -6.27, .37, -.2, .26, .74, 4.02)
  box(p, wall, -6.27, 3.055, -.2, .26, .45, 4.02)
  box(p, ivory, -6.245, .745, -.2, .43, .09, 4.19, .024)
  box(p, ivory, -6.08, 3.01, -.2, .11, .12, 4.48, .045)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      cylinder(p, i % 2 ? '#d4c4ae' : '#ece0ce', -6 + .039 * (i % 2), 1.49, -.2 + side * (2.18 - i * .094), .075, 2.94, .096, 12)
    }
  }
  // Cutaway wall, skirting and bedroom divider.
  box(p, wall, 0, .145, 3.67, 12.85, .29, .22, .02)
  box(p, wall, 6.27, .145, -1.28, .25, .29, 4.9, .02)
  box(p, ivory, 0, .098, -3.52, 12.4, .196, .08)
  box(p, ivory, -6.115, .098, 0, .08, .196, 7.22)
  box(p, wall, 1.89, 1.61, -2.424, .23, 3.22, 2.292, .022)
  box(p, wall, 1.89, .48, -.534, .23, .96, 1.528, .022)
  box(p, wall, 4.73, .48, 1.1, 3.3, .96, .2, .022)
  box(p, oak, 4.73, .979, 1.1, 3.36, .07, .23, .016)
  for (let i = 0; i < 10; i++) box(p, oak, 5.23 + i * .12, 1.88, 1.1, .068, 1.85, .155, .009)
  // Foyer and inset front door.
  for (const z of [1.44, 3.37]) box(p, wall, 6.27, 1.45, z, .26, 2.9, .66, .01)
  box(p, wall, 6.27, 2.7, 2.405, .26, .4, 1.43)
  for (const z of [1.78, 3.03]) box(p, walnut, 6.24, 1.25, z, .29, 2.5, .1)
  box(p, walnut, 6.24, 2.475, 2.405, .29, .12, 1.35)
  box(p, '#9c7653', 5.31, .023, 2.4, .94, .043, 1.51, .02)
  for (let i = 0; i < 6; i++) box(p, '#ce9e6b', 5.06 + i * .1, .047, 2.4, .04, .008, 1.34)
  box(p, walnut, 3.98, .32, 1.57, 1.58, .53, .61, .03)
  for (const x of [3.6, 4.36]) box(p, oak, x, .32, 1.88, .744, .48, .04, .02)
  box(p, '#c6b599', 3.98, .65, 1.57, 1.58, .17, .61, .066)
  plant(p, 2.64, 0, 1.49, 1.24, '#c4714d')
  contact(details, 2.64, 1.49, 1.5, 1.5)
  contact(details, 4, 1.64, 3.05, 1.34)
  contact(details, 0, -3.4, 20, 1.7)
  contact(details, -6.15, 0, 1.35, 11)
}

function living(p, details) {
  // Media cabinet against the oak slats.
  for (let i = 0; i < 15; i++) box(p, i % 3 ? oak : '#d09b6b', -5.99 + i * .132, 1.6, -3.48, .098, 3.2, .14, .008)
  box(p, '#eee4d2', -3.61, 1.78, -3.34, 3.65, 2.2, .16, .043)
  box(p, walnut, -3.79, .32, -3.07, 4.25, .47, .75, .043)
  box(p, oak, -3.79, .578, -3.07, 4.32, .075, .8, .019)
  for (let i = 0; i < 5; i++) box(p, '#d4a271', -5.47 + .84 * i, .34, -2.684, .825, .405, .05, .012)
  box(p, '#222729', -3.74, 1.74, -3.19, 2.81, 1.62, .123, .052)
  box(p, ink, -3.74, .695, -2.95, 1.63, .125, .19, .04)
  plant(p, -5.52, .62, -3.04, .7)
  cylinder(p, '#b97141', -2.13, .806, -3.04, .12, .38, .156)
  contact(details, -3.74, -2.92, 7, 1.86)
  rug(p, -3.29, .51, 4.68, 3.65, '#f4e7cf')
  // Sofa with chaise and loose cushions.
  const fabric = '#83a493'
  box(p, '#527568', -3.13, .32, 2.63, 4.14, .48, 1.24, .122)
  box(p, fabric, -3.13, .79, 3.12, 4.08, .97, .35, .14)
  for (const x of [-5.056, -1.204]) box(p, fabric, x, .615, 2.6, .339, .84, 1.34, .137)
  box(p, '#688878', -4.28, .338, 1.86, 1.224, .424, 1.49, .09)
  for (let i = 0; i < 3; i++) {
    const x = -4.28 + i * 1.16
    box(p, '#a0bdab', x, .614, i ? 2.44 : 1.99, 1.154, .3, i ? 1.04 : 1.934, .114)
    box(p, '#94b09e', x, 1.056, 2.921, 1.16, .82, .345, .143).rotation.x = .157
  }
  for (const [x, color, rot] of [[-4.56, ivory, .23], [-4.04, '#dc774a', -.16], [-1.75, '#efd6a1', -.24]]) {
    const cushion = box(p, color, x, 1.06, 2.59, .61, .649, .298, .143)
    cushion.rotation.set(.21, rot, rot)
  }
  contact(details, -3.15, 2.28, 6.85, 2.5, .057, .48)
  contact(details, -4.2, 1.72, 2.06, 2.65, .057)
  // Nesting tables, a plant and books.
  cylinder(p, walnut, -2.98, .28, .34, .354, .46, .455)
  cylinder(p, '#d49963', -2.98, .55, .34, .807, .11)
  cylinder(p, '#f3dcbd', -2.98, .61, .34, .781, .028)
  contact(details, -2.98, .34, 2.52, 2.52, .057, .46)
  plant(p, -3.25, .634, .274, .451, '#af603d')
  for (let i = 0; i < 2; i++) box(p, i ? sage : ivory, -2.706, .66 + i * .067, .54, .45, .06, .303, .01).rotation.y = i * .3
  cylinder(p, ink, -2.14, .233, -.226, .19, .38, .23)
  cylinder(p, oak, -2.14, .445, -.226, .417, .074)
  plant(p, -5.58, 0, -2, 1.38, '#cea275')
  contact(details, -5.58, -2, 1.58, 1.58)
  cylinder(p, ink, -5.66, .065, 2.77, .351, .092)
  cylinder(p, brass, -5.66, 1.073, 2.77, .038, 2.08)
  cylinder(p, brass, -5.66, 2.34, 2.77, .077, .09)
}

function kitchen(p, details) {
  box(p, '#678477', .098, .52, -3.005, 3.245, .981, 1.03, .045)
  for (let i = 0; i < 4; i++) {
    const x = -1.113 + i * .802
    box(p, sage, x, .528, -2.47, .778, .906, .056, .016)
    box(p, brass, x, .856, -2.427, .276, .032, .07, .01)
    box(p, '#d1a06e', x, 2.57, -3.201, .794, 1.025, .648, .018)
    box(p, '#e1b582', x, 2.57, -2.871, .779, 1.012, .041, .007)
  }
  box(p, ivory, .098, 1.067, -3.01, 3.28, .105, 1.16, .024)
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 7; i++) box(p, '#f2e6d2', -1.31 + i * .465, 1.247 + j * .23, -3.515, .458, .221, .058, .008)
  }
  box(p, '#696f6c', -.496, 1.126, -2.93, .91, .017, .604, .008)
  box(p, '#424843', -.496, 1.139, -2.93, .787, .016, .477, .008)
  cylinder(p, ink, -.51, 1.339, -3.315, .028, .425)
  cylinder(p, ink, -.51, 1.54, -3.195, .027, .283).rotation.x = tau / 4
  box(p, ink, 1.046, 1.134, -2.978, 1.023, .038, .719, .014)
  for (const x of [.82, 1.26]) cylinder(p, '#616361', x, 1.161, -2.98, .177, .018)
  plant(p, -1.234, 1.127, -3.182, .492, '#a96438')
  contact(details, .182, -2.558, 5, 1.61)
  // Island and two stools.
  box(p, '#826144', .281, .499, -.758, 2.416, .956, .798, .024)
  for (let i = 0; i < 20; i++) box(p, oak, -.86 + .12 * i, .54, -.355, .102, .876, .063, .009)
  box(p, '#fff5de', .281, 1.051, -.72, 2.655, .139, 1.15, .048)
  cylinder(p, '#93623e', .888, 1.189, -.66, .301, .137, .183)
  for (let i = 0; i < 5; i++) ball(p, i % 2 ? '#eda044' : '#bc4e30', .888 + .139 * Math.cos(i * 2.5), 1.266 + .019 * i, -.66 + .143 * Math.sin(i * 2.5), .104, .107, .104)
  plant(p, -.507, 1.121, -.777, .52)
  for (const x of [-.234, .756]) {
    cylinder(p, ink, x, .09, .221, .256, .079)
    cylinder(p, ink, x, .382, .221, .046, .638)
    cylinder(p, oak, x, .741, .221, .326, .113)
    cylinder(p, '#c5824b', x, .809, .221, .321, .071)
  }
  contact(details, .238, -.25, 4.05, 2.706)
}

function bedroom(p, details) {
  box(p, '#9aaa98', 4.092, 1.62, -3.501, 4.207, 3.21, .089)
  picture(p, 5.617, 2.034, -3.411, .929)
  rug(p, 4.012, -.756, 3.645, 2.936, '#dfc59f')
  box(p, walnut, 4.06, .337, -1.491, 2.778, .488, 3.55, .098)
  box(p, '#b67f54', 4.06, .834, -3.251, 2.88, 1.602, .19, .075)
  for (const x of [3.396, 4.729]) {
    box(p, '#dfc8a5', x, 1.087, -3.062, 1.307, 1.075, .275, .102)
    box(p, ivory, x, 1.038, -2.628, 1.157, .338, .734, .161).rotation.x = -.229
  }
  box(p, ivory, 4.06, .699, -1.451, 2.746, .426, 3.492, .151)
  box(p, '#f6eee3', 4.06, .859, -.865, 2.81, .443, 2.419, .152)
  box(p, '#e8dbcb', 4.06, 1.08, -1.825, 2.797, .119, .425, .054)
  box(p, '#bd633f', 4.057, .912, -.409, 2.857, .487, .902, .103)
  for (let i = 0; i < 6; i++) box(p, '#d3875e', 4.057, 1.159, -.74 + .129 * i, 2.711, .012, .031)
  contact(details, 4.049, -1.258, 4.681, 5.209, .061, .477)
  box(p, walnut, 2.379, .389, -2.864, .716, .737, .84, .038)
  box(p, oak, 2.379, .762, -2.864, .754, .079, .884, .02)
  box(p, oak, 2.379, .508, -2.424, .665, .335, .06, .018)
  cylinder(p, brass, 2.379, 1.03, -2.822, .033, .48)
  cylinder(p, brass, 2.379, .837, -2.822, .18, .07)
  plant(p, 5.868, .01, -2.798, 1.213)
  contact(details, 5.868, -2.798, 1.222, 1.36)
  box(p, '#fffdf7', 3.996, 2.685, -3.232, 1.878, .555, .393, .079)
  box(p, '#465452', 3.996, 2.505, -3.026, 1.712, .081, .023, .01)
}

function screen() {
  return drawing(512, 288, ctx => {
    const sky = ctx.createLinearGradient(0, 0, 0, 226)
    sky.addColorStop(0, '#53919f')
    sky.addColorStop(1, '#ffd89a')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 512, 288)
    ctx.fillStyle = '#ffdf9e'
    ctx.beginPath()
    ctx.arc(324, 101, 47, 0, tau)
    ctx.fill()
    for (const [i, color] of ['#77a5a1', '#438786', '#226366', '#103e49'].entries()) {
      ctx.beginPath()
      ctx.moveTo(0, 288)
      for (let x = 0; x <= 512; x += 2) {
        ctx.lineTo(x, 147 + i * 34 + (i % 2 ? -1 : 1) * 44 * Math.sin(x / 87 + 2.6 + i * .61) + 7 * Math.cos(x / 27))
      }
      ctx.lineTo(512, 288)
      ctx.fillStyle = color
      ctx.fill()
    }
  })
}

function lightFixture(p, x, y, z, scale) {
  const shade = new THREE.MeshStandardMaterial({ color: '#ffeacc', emissive: '#ffb44a' })
  cylinder(p, shade, x, y, z, .285 * scale, .507 * scale, .431 * scale)
  const light = new THREE.PointLight('#ffad4c', 0, 4.7 * scale, 1.7)
  light.position.set(x, y - .19, z + .155)
  p.add(light)
  return value => {
    light.intensity = value * 7 * scale
    shade.emissiveIntensity = value * 1.45
  }
}

function standingFan(p) {
  const stand = group(p, -.52, 0, 2.8)
  cylinder(stand, ink, 0, .075, 0, .31, .13, .34)
  cylinder(stand, ivory, 0, .73, 0, .048, 1.29)
  const hub = group(stand, 0, 1.4, 0)
  hub.rotation.y = -.9
  cylinder(hub, '#495e58', 0, 0, -.08, .45, .14).rotation.x = Math.PI / 2
  const rotor = group(hub)
  for (let i = 0; i < 4; i++) {
    const blade = group(rotor)
    blade.rotation.z = i * Math.PI / 2
    ball(blade, '#bfe4d6', 0, .22, .018, .097, .19, .03)
  }
  ball(hub, ivory, 0, 0, .066, .098, .098, .05)
  return (value, dt, speed) => { rotor.rotation.z -= dt * value * speed * 4 }
}

function accessories(parts, door) {
  const updates = {}
  for (const item of deviceList) {
    if (!item.sensor && !['plug', 'camera', 'lock'].includes(item.id)) continue
    const [x, y, z] = item.position3D
    const unit = item.id === 'lock' ? group(door, .117, 1.34, .96) : group(parts, x, y, z)
    if (x < -5 || x > 6) unit.rotation.y = Math.PI / 2
    if (item.type === 'motion') ball(unit, ivory, 0, 0, 0, .145, .11, .12)
    else if (item.type === 'smoke') cylinder(unit, ivory, 0, 0, 0, .215, .11)
    else if (item.type === 'camera') {
      box(unit, ivory, 0, 0, 0, .36, .22, .24, .055)
      ball(unit, ink, 0, 0, .12, .087, .087, .052)
    } else {
      box(unit, item.id === 'lock' ? ink : ivory, 0, 0, 0, .21, .28, .106, .035)
      if (item.id === 'plug') {
        for (const dx of [-.042, .042]) ball(unit, ink, dx, .025, .056, .02, .028, .016)
      }
    }
    const indicator = new THREE.MeshBasicMaterial()
    ball(unit, indicator, 0, -.058, item.type === 'camera' ? .17 : .099, .036, .028, .032)
    updates[item.id] = v => indicator.color.set(v > .5 ? (['smoke', 'leak'].includes(item.id) ? '#f22438' : '#ffc43d') : '#19ae90')
  }
  return updates
}

export function createApartment(scene) {
  const solid = group(scene)
  const parts = group(scene)
  shell(solid, parts)
  living(solid, parts)
  kitchen(solid, parts)
  bedroom(solid, parts)
  bake(solid)
  const light = lightFixture(parts, -5.66, 2.052, 2.77, 1)
  const lamp = lightFixture(parts, 2.379, 1.388, -2.822, .64)
  const tv = new THREE.MeshBasicMaterial({ map: screen() })
  plane(parts, tv, -3.74, 1.74, -3.121, 2.681, 1.492)
  const vent = box(parts, ivory, 3.996, 2.486, -3.005, 1.712, .094, .053, .009)
  const led = new THREE.MeshBasicMaterial()
  box(parts, led, 4.689, 2.681, -3.03, .111, .044, .019)
  const door = group(parts, 6.257, 0, 1.834)
  box(door, oak, 0, 1.22, .578, .104, 2.382, 1.151, .024)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) box(door, '#ad7447', s * .054, .391 + .34 * i, .585, .013, .019, 1.14)
    box(door, ink, s * .068, 1.145, .962, .05, .415, .114, .02)
    box(door, ink, s * .157, 1.174, .893, .107, .058, .236, .016)
  }
  const panes = [-1, 1].map(side => {
    const pivot = group(parts, -6.234, 1.801, -.2 + side * 1.982)
    const frame = group(pivot, 0, 0, -side * .989)
    const glass = new THREE.MeshStandardMaterial({ color: '#85c6d6', transparent: true, opacity: .5, roughness: .24 })
    box(frame, glass, 0, 0, 0, .021, 2.01, 1.946).castShadow = false
    for (const edge of [-1, 1]) {
      box(frame, '#455754', 0, edge * .987, 0, .094, .076, 1.987)
      box(frame, '#455754', 0, 0, edge * .96, .095, 2.018, .061)
    }
    box(frame, '#546462', 0, -.43, 0, .076, .047, 1.979)
    box(frame, ink, .086, -.116, -side * .909, .084, .302, .054, .014)
    return pivot
  })
  const curtains = [-1, 1].map(side => {
    const fabric = group(parts, -5.93, 1.51, -.2 + side * 2)
    for (let i = 0; i < 14; i++) box(fabric, i % 2 ? '#e3ceb0' : ivory, i % 2 * .032, 0, -side * (i + .5) / 7, .07, 2.89, .15, .018)
    return fabric
  })
  cylinder(parts, brass, 3.95, 1.05, 1.47, .035, .68)
  return {
    ...accessories(parts, door), light, lamp,
    hallLight: lightFixture(parts, 3.95, 1.39, 1.47, .67),
    fan: standingFan(parts),
    curtain(value) { for (const fabric of curtains) fabric.scale.z = 1 - .93 * value },
    tv(value) { tv.color.setScalar(.008 + .992 * value) },
    ac(value) { vent.rotation.x = value * 1.27; led.color.set(value > .5 ? '#06daaa' : '#d7d8d8') },
    door(value) { door.rotation.y = -value * 1.42 },
    window(value) { panes[0].rotation.y = value * 1.17; panes[1].rotation.y = -value * 1.17 },
  }
}
