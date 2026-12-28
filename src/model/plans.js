import { floors } from '../data/floors.js'
import { zones, temperatureBand } from '../data/zones.js'

// One SVG per floor. Percent positions for device buttons use the same 1000 × 600 grid.
const bed = '<rect width="196" height="215" rx="18"/><path d="M0 58H196 M0 175H196" stroke="#c38156" stroke-width="18"/>'
const bath = '<rect x="665" y="440" width="264" height="95" rx="46" fill="#99d7da"/>'
const furniture = [
  '<rect x="110" y="421" width="258" height="83" rx="24" fill="#80a894"/><rect x="100" y="336" width="80" height="167" rx="20" fill="#80a894"/><rect x="157" y="50" width="165" height="27" rx="5" fill="#3b5554"/><circle cx="240" cy="333" r="40"/><rect x="529" y="49" width="310" height="62"/><rect x="566" y="288" width="230" height="58" rx="10"/><rect x="750" y="410" width="132" height="45"/>',
  '<g transform="translate(154 141)">' + bed + '</g><g transform="translate(648 95)">' + bed + '</g>' + bath,
  '<rect x="98" y="76" width="314" height="120" rx="10"/><rect x="198" y="101" width="115" height="22" fill="#52776f"/><circle cx="255" cy="220" r="38"/><g transform="translate(648 95)">' + bed + '</g>' + bath,
  '<rect x="96" y="95" width="290" height="365" rx="20" fill="#bbdba8"/><rect x="143" y="157" width="78" height="215" rx="20"/><rect x="253" y="157" width="78" height="215" rx="20"/><circle cx="398" cy="302" r="76" fill="#f7ca89"/><rect x="620" y="65" width="248" height="108" rx="12"/><rect x="692" y="428" width="212" height="89"/>',
]
export function planMarkup({ floor, rooms }) {
  const list = zones.filter(z => z.floor === floor)
  const labels = rooms.map((room, index) => {
    const zone = list.find(z => z.name === room)
    const x = [245, 735, 700][index], y = [265, 251, 507][index]
    const text = index === 2 && floor === 1 ? 'Hành lang' : room
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<rect x="-128" y="-41" width="256" height="' + (zone ? 94 : 60) + '" rx="22" fill="#fffef9"/>' +
      '<text y="-2">' + text + '</text>' + (zone ? '<text y="39" data-reading="' + zone.id + '"></text>' : '') + '</g>'
  }).join('')
  return '<rect x="20" y="20" width="960" height="560" rx="12" fill="#f5e7cf"/>' +
    '<rect x="25" y="25" width="469" height="550" data-area="' + list[0].id + '"/>' +
    (list[1] ? '<rect x="505" y="25" width="467" height="358" data-area="' + list[1].id + '"/>' : '') +
    '<g fill="#fff9ec" stroke="#be996f" stroke-width="5">' + furniture[floor - 1] + '</g>' +
    '<path d="M500 20V319M500 423V580 M593 385H980 M20 20H980V580H20Z" fill="none" stroke="#445d59" stroke-width="13" stroke-linejoin="round"/>' +
    '<path d="M20 111V373 M980 99V283 M980 412V527" stroke="#83bdc5" stroke-width="17"/>' +
    '<path d="M500 319H595Q595 420 500 423M980 412H892Q892 527 980 527" fill="none" stroke="#897661" stroke-width="6"/>' +
    '<g fill="#294b48" font-size="29" font-weight="600" text-anchor="middle">' + labels + '</g>'
}

export function setupPlans(container) {
  const template = container.querySelector('svg')
  const plans = floors.map(meta => {
    const svg = template.cloneNode()
    svg.dataset.plan = meta.floor
    svg.setAttribute('aria-label', 'Tầng ' + meta.floor + ' · ' + meta.rooms.join(', '))
    svg.innerHTML = planMarkup(meta)
    template.before(svg)
    return svg
  })
  template.remove()
  const fields = zones.map(z => ({ id: z.id, value: container.querySelector('[data-reading="' + z.id + '"]'), area: container.querySelector('[data-area="' + z.id + '"]') }))
  return {
    show(floor) {
      plans.forEach(svg => svg.toggleAttribute('hidden', +svg.dataset.plan !== floor))
    },
    update(climate) {
      for (const { id, value, area } of fields) {
        const temp = climate[id].currentTemp
        value.textContent = temp + '°C'
        value.dataset.band = area.dataset.band = temperatureBand(temp)
      }
    },
  }
}
