import * as THREE from 'three'
import { deviceList } from '../home.js'
import { floors } from '../data/floors.js'
import { group, box, cylinder, ball, plant, contact, picture, rug, bake, drawing, plane,
  oak, walnut, ivory, ink, sage, brass } from './kit.js'

const wall = '#f3ede2'
const height = 3.28
const tau = Math.PI * 2

function shell(p, details, floor) {
  box(p, '#d4c5b3', 0, -.28, 0, 12.86, .5, 7.68, .095)
  box(p, wall, 0, -.18, 0, 12.9, .31, 7.72, .055)
  box(p, walnut, 0, -.061, 0, 12.60, .07, 7.4)
  const boards = ['#cdaa83', '#d8b894', '#cfaf89', '#d4b38e', '#c8a37e', '#dfbd97', '#d2af88']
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
  if (floor !== 1) {
    // Tall central spine and a half-height return with a doorway to the third room.
    box(p, wall, .1, 1.64, -2.22, .22, 3.28, 2.88)
    box(p, wall, .1, .56, .17, .22, 1.12, 1.9)
    box(p, wall, .1, .56, 3.12, .22, 1.12, 1.05)
    box(p, wall, 4.38, .59, 1.12, 3.84, 1.18, .2)
    box(p, oak, 4.38, 1.2, 1.12, 3.9, .09, .25)
    for (const x of [.24, 1.63]) box(p, walnut, x, 1.22, 1.1, .11, 2.44, .17)
    box(p, walnut, .94, 2.43, 1.1, 1.51, .1, .18)
    const door = group(p, .26, 0, 1.1)
    door.rotation.y = -1.2
    box(door, oak, .63, 1.2, 0, 1.23, 2.38, .088, .02)
    ball(door, brass, 1.12, 1, .067, .063, .063, .063)
    box(p, wall, 6.27, .38, -1.15, .26, .76, 4.78)
    box(p, wall, 6.27, 3.06, -1.15, .26, .44, 4.78)
    for (const z of [-3.28, .85]) box(p, wall, 6.27, 1.8, z, .26, 2.16, .56)
    contact(details, 0, -3.4, 20, 1.7)
    contact(details, -6.15, 0, 1.35, 11)
    return
  }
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
  const fixed = group(stand)
  cylinder(fixed, ink, 0, .075, 0, .31, .13, .34)
  cylinder(fixed, ivory, 0, .73, 0, .048, 1.29)
  const hub = group(fixed, 0, 1.4, 0)
  hub.rotation.y = -.9
  cylinder(hub, '#495e58', 0, 0, -.08, .45, .14).rotation.x = Math.PI / 2
  const rotor = group(stand, 0, 1.4, 0)
  rotor.rotation.y = -.9
  for (let i = 0; i < 4; i++) {
    const blade = group(rotor)
    blade.rotation.z = i * Math.PI / 2
    ball(blade, '#bfe4d6', 0, .22, .018, .097, .19, .03)
  }
  ball(hub, ivory, 0, 0, .066, .098, .098, .05)
  bake(fixed)
  bake(rotor)
  return (value, dt, speed) => { rotor.rotation.z -= dt * value * speed * 4 }
}

function accessories(solid, parts, door, items) {
  const updates = {}
  for (const item of items) {
    if (!item.sensor && !['plug', 'camera', 'lock'].includes(item.type)) continue
    const [x, y, z] = item.position3D
    const mountedOnDoor = item.id === 'lock'
    const unit = mountedOnDoor ? group(door, .117, 1.34, .96) : group(solid, x, y, z)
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
    const status = mountedOnDoor ? unit : group(parts, x, y, z)
    status.rotation.copy(unit.rotation)
    ball(status, indicator, 0, -.058, item.type === 'camera' ? .17 : .099, .036, .028, .032)
    updates[item.id] = v => indicator.color.set(v > .5 ? (['smoke', 'leak'].includes(item.id) ? '#f22438' : '#ffc43d') : '#19ae90')
  }
  return updates
}

function entry(parts, updates) {
  updates.light = lightFixture(parts, -5.66, 2.052, 2.77, 1)
  const tv = new THREE.MeshBasicMaterial({ map: screen() })
  plane(parts, tv, -3.74, 1.74, -3.121, 2.681, 1.492)
  updates.tv = value => tv.color.setScalar(.008 + .992 * value)
  const door = group(parts, 6.257, 0, 1.834)
  box(door, oak, 0, 1.22, .578, .104, 2.382, 1.151, .024)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) box(door, '#ad7447', s * .054, .391 + .34 * i, .585, .013, .019, 1.14)
    box(door, ink, s * .068, 1.145, .962, .05, .415, .114, .02)
    box(door, ink, s * .157, 1.174, .893, .107, .058, .236, .016)
  }
  bake(door)
  cylinder(parts, brass, 3.95, 1.05, 1.47, .035, .68)
  updates.hallLight = lightFixture(parts, 3.95, 1.39, 1.47, .67)
  updates.fan = standingFan(parts)
  updates.door = value => { door.rotation.y = -value * 1.42 }
  return door
}

function windowUnit(parts, updates, id, curtain, right = false) {
  const unit = group(parts, right ? 6.234 : -6.234, 0, right ? -1.15 : -.2)
  if (right) { unit.rotation.y = Math.PI; unit.scale.z = .89 }
  const glass = new THREE.MeshStandardMaterial({ color: '#bad1cd', transparent: true, opacity: .26, roughness: .16, metalness: .12, depthWrite: false })
  const panes = [-1, 1].map(side => {
    const pivot = group(unit, 0, 1.801, side * 1.982)
    const frame = group(pivot, 0, 0, -side * .989)
    box(frame, glass, 0, 0, 0, .021, 2.01, 1.946).castShadow = false
    const metal = group(frame)
    for (const edge of [-1, 1]) {
      box(metal, '#455754', 0, edge * .987, 0, .094, .076, 1.987)
      box(metal, '#455754', 0, 0, edge * .96, .095, 2.018, .061)
    }
    box(metal, '#546462', 0, -.43, 0, .076, .047, 1.979)
    box(metal, ink, .086, -.116, -side * .909, .084, .302, .054, .014)
    bake(metal)
    return pivot
  })
  if (id) {
    const indicator = updates[id]
    updates[id] = value => {
      indicator?.(value)
      panes[0].rotation.y = value * 1.17
      panes[1].rotation.y = -value * 1.17
    }
  }
  if (!curtain) return
  const curtains = [-1, 1].map(side => {
    const fabric = group(unit, .304, 1.51, side * 2)
    for (let i = 0; i < 14; i++) box(fabric, i % 2 ? '#e3ceb0' : ivory, i % 2 * .032, 0, -side * (i + .5) / 7, .07, 2.89, .15, .018)
    bake(fabric)
    return fabric
  })
  updates[curtain] = value => { for (const fabric of curtains) fabric.scale.z = 1 - .93 * value }
}

function conditioner(solid, parts, d) {
  const [x, y, z] = d.position3D
  box(solid, '#fffdf7', x, y, z, 1.86, .55, .41, .075)
  box(solid, '#465452', x, y - .18, z + .214, 1.71, .081, .024)
  const vent = box(parts, ivory, x, y - .2, z + .24, 1.71, .094, .052, .01)
  const led = new THREE.MeshBasicMaterial()
  box(parts, led, x + .69, y, z + .21, .115, .05, .019)
  return value => {
    vent.rotation.x = value * 1.27
    led.color.set(value > .5 ? '#06daaa' : '#d7d8d8')
  }
}

function dining(p, details) {
  cylinder(p, walnut, 4.73, .53, -1.53, .21, 1.04, .52)
  cylinder(p, '#edc997', 4.73, 1.07, -1.53, 1.02, .12)
  for (const z of [-2.79, -.27]) {
    cylinder(p, ink, 4.73, .3, z, .17, .56, .28)
    cylinder(p, sage, 4.73, .62, z, .42, .17)
  }
  plant(p, 4.73, 1.13, -1.53, .53)
  contact(details, 4.73, -1.53, 3.4, 4.3)
}

function bathroom(p) {
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) {
    box(p, i % 2 === j % 2 ? '#c9e3db' : '#b5d3cd', .61 + i * .73, .033, 1.62 + j * .73, .715, .05, .715)
  }
  box(p, ivory, 4.58, .4, 2.41, 2.94, .71, 1.44, .3)
  box(p, '#83c8ce', 4.58, .753, 2.41, 2.63, .045, 1.14, .02)
  for (const z of [1.96, 2.85]) cylinder(p, brass, 5.9, .88, z, .052, .27)
  box(p, oak, 2.65, .57, 1.63, .77, 1.02, .65, .04)
  cylinder(p, ivory, 2.65, 1.11, 1.65, .36, .23, .26)
}

function workroom(p, details) {
  rug(p, -3.34, .1, 4.48, 4.69, '#ece0c3')
  box(p, walnut, -3.4, 1.08, -2.37, 4.22, .16, 1.41, .048)
  for (const x of [-5.24, -1.56]) box(p, ink, x, .54, -2.37, .12, 1.07, 1.15)
  box(p, ink, -3.31, 1.56, -2.7, .17, .76, .15)
  box(p, ink, -3.31, 1.95, -2.7, 1.88, 1.05, .13, .044)
  box(p, '#49878a', -3.31, 1.95, -2.62, 1.78, .93, .04)
  box(p, ivory, -3.31, 1.19, -2.05, 1.18, .048, .36, .02)
  cylinder(p, ink, -3.34, .4, -.94, .073, .68, .26)
  box(p, '#457169', -3.34, .73, -.94, 1.08, .24, 1.02, .11)
  box(p, '#385952', -3.34, 1.26, -.45, 1.09, 1.32, .24, .11).rotation.x = .14
  plant(p, -1.86, 1.16, -2.63, .76)
  plant(p, -5.4, 0, 2.63, 1.89, '#c15e43')
  picture(p, -5.21, 2.07, -3.51, 1.12)
  const shelf = group(p, -.41, 0, -2.12)
  shelf.rotation.y = -Math.PI / 2
  for (const x of [-1.23, 1.23]) box(shelf, walnut, x, 1.32, 0, .08, 2.64, .65)
  for (let row = 0; row < 4; row++) {
    box(shelf, oak, 0, .21 + row * .74, 0, 2.53, .076, .68)
    for (let i = 0; i < 10; i++) box(shelf, [sage, ivory, '#bc6846', '#e0b46b'][(i + row) % 4], -1.04 + .187 * i, .49 + row * .74, 0, .15, .48, .48)
  }
  contact(details, -3.4, -1.4, 5.64, 4.5, .06)
}

function terrace(p, details) {
  box(p, '#679365', -3.02, .035, -.1, 5.9, .067, 6.89)
  for (const z of [-2.79, 2.82]) {
    box(p, '#ab7049', -3.22, .31, z, 3.52, .58, .71, .06)
    for (let i = 0; i < 5; i++) plant(p, -4.59 + i * .68, .48, z, .74 + (i % 3) * .21, '#ad7045')
  }
  for (const x of [-4.56, -2.95]) {
    box(p, oak, x, .35, 0, 1.27, .31, 3.1, .07)
    box(p, '#fdf2d3', x, .55, .27, 1.17, .22, 2.53, .088)
    box(p, '#e9a04f', x, .97, -1.03, 1.17, .27, 1.45, .088).rotation.x = .76
    for (let j = 0; j < 4; j++) box(p, '#d58950', x, .661, -.46 + j * .48, 1.13, .013, .15)
  }
  cylinder(p, walnut, -1.54, .39, .68, .14, .61, .21)
  cylinder(p, ivory, -1.54, .72, .68, .52, .09)
  cylinder(p, walnut, -1.54, 1.61, .68, .033, 2.79)
  cylinder(p, '#e9a75e', -1.54, 2.84, .68, .12, .58, 1.46, 10)
  // Laundry bench, front-loading washing machine and storage shelves.
  for (const x of [1.35, 4.68]) box(p, sage, x, .7, -2.66, 1.4, 1.39, 1.59, .05)
  box(p, ivory, 3, .76, -2.66, 1.61, 1.51, 1.56, .07)
  for (const [z, radius, color] of [[-1.86, .565, ink], [-1.8, .425, '#63959e']]) {
    cylinder(p, color, 3, .68, z, radius, .11).rotation.x = Math.PI / 2
  }
  box(p, oak, 3, 1.56, -2.65, 4.89, .12, 1.69)
  for (let i = 0; i < 4; i++) {
    box(p, i % 2 ? '#ce8d56' : '#edc586', 3.04 + i * .76, .56, 2.08, .72, 1.06, .84, .015)
    box(p, '#fff2d8', 3.04 + i * .76, .65, 2.51, .32, .14, .02)
  }
  contact(details, 3, -2.45, 7, 3)
}

// The street facade and roof can be lifted away without rebuilding the rooms.
function facade(parent, floor) {
  const shell = group(parent), solid = group(shell)
  const frame = '#394946'
  const glass = new THREE.MeshStandardMaterial({ color: '#b6cfcd', roughness: .16, metalness: .12, transparent: true, opacity: .13, depthWrite: false })
  const roof = floor === 4
  if (roof) {
    box(solid, wall, 3.32, 3.4, 0, 6.8, .27, 7.83, .056)
    box(solid, '#cec8ba', 3.32, 3.255, 0, 6.68, .045, 7.7)
    for (let i = 0; i < 12; i++) box(solid, oak, -6.34 + i * .52, 3.39, -1.78, .17, .17, 4.02)
    box(solid, walnut, -3.24, 3.28, .18, 6.44, .17, .21)
    box(solid, walnut, -6.27, 1.63, .18, .18, 3.26, .21)
  } else {
    box(solid, wall, 0, 3.33, 0, 12.92, .12, 7.72)
    box(solid, '#b8b3a7', 0, 3.244, 3.75, 12.32, .045, .06)
  }
  const h = roof ? 1.12 : 3.26
  for (const x of [-6.22, -.16, 6.22]) box(solid, wall, x, h / 2, 3.65, .43, h, .39)
  for (const x of [-3.2, 3.02]) {
    const glassHeight = x > 0 ? 3.2 : h
    box(shell, glass, x, glassHeight / 2, 3.54, 5.98, glassHeight, .045).castShadow = false
    for (const shift of [-2.86, -1.04, .92, 2.86]) box(solid, frame, x + shift, glassHeight / 2, 3.59, .078, glassHeight, .11)
    for (const y of [.32, glassHeight - .07]) box(solid, frame, x, y, 3.59, 5.83, .11, .1)
    box(solid, '#b8b3a7', x, .16, 3.64, 5.79, .055, .21)
    if (!roof || x > 0) {
      for (const dx of [-.84, -.64]) box(solid, brass, x + dx, 1.36, 3.66, .024, .31, .035, .007)
    }
  }
  if (floor !== 1) box(solid, wall, 6.27, 1.69, 2.43, .28, 3.15, 2.47)
  else box(shell, glass, 6.27, 1.69, -1.23, .09, 3.12, 4.79)
  for (let i = 0; i < 9; i++) box(solid, i % 2 ? '#a86840' : oak, (floor === 2 ? -5.91 : 4.11) + i * .214, 1.65, 3.81, .14, 3.31, .28, .015)
  if (floor < 4) {
    box(solid, ivory, 0, .04, 3.99, 12.86, .34, .88, .058)
    for (const x of [-6.18, -.11, 6.18]) box(solid, frame, x, .62, 4.31, .055, .92, .075)
    box(solid, frame, 0, 1.08, 4.31, 12.43, .07, .08)
    box(solid, oak, 0, 1.128, 4.31, 12.45, .03, .102, .011)
    box(shell, glass, 0, .64, 4.29, 12.36, .8, .04)
    const x = floor === 2 ? 3.91 : -4.37
    box(solid, '#d4c3aa', x, .43, 4.03, 2.84, .48, .57, .041)
    for (let i = 0; i < 6; i++) plant(solid, x - 1.13 + i * .44, .48, 4.02, .6 + i % 3 * .13, sage)
  }
  bake(solid)
  return shell
}

export function createApartment(scene) {
  const updates = {}
  const levels = floors.map(meta => {
    const { floor, elevation } = meta
    const root = group(scene, 0, elevation, 0)
    root.name = 'T' + floor
    root.userData = meta
    const solid = group(root), parts = group(root)
    const items = deviceList.filter(d => d.floor === floor)
    shell(solid, parts, floor)
    let door
    if (floor === 1) {
      living(solid, parts)
      kitchen(group(solid, 2.1), group(parts, 2.1))
      dining(solid, parts)
      door = entry(parts, updates)
    } else if (floor < 4) {
      bedroom(solid, parts)
      bathroom(solid)
      if (floor === 2) bedroom(group(solid, -7.36), group(parts, -7.36))
      else workroom(solid, parts)
    } else terrace(solid, parts)
    Object.assign(updates, accessories(solid, parts, door, items))
    windowUnit(parts, updates, ['window', 'windowPN1'][floor - 1], ['curtain', 'curtainPN1', 'curtainOffice'][floor - 1])
    if (floor > 1) windowUnit(parts, updates, floor === 2 && 'windowPN2', floor === 2 && 'curtainPN2', true)
    for (const d of items) {
      if (d.type === 'ac') updates[d.id] = conditioner(solid, parts, d)
      if (d.type === 'light' && !updates[d.id]) {
        const [x, y, z] = d.position3D
        if (floor === 4 || d.id === 'deskLight') cylinder(solid, brass, x, y / 2, z, .035, y)
        updates[d.id] = lightFixture(parts, x, y, z, floor === 4 ? .92 : .64)
      }
    }
    bake(solid)
    return { root, exterior: facade(root, floor), ...meta }
  })
  return { levels, updates }
}
