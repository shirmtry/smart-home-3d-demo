// A coherent layout study within the demo footprint. These are proposed plan
// coordinates, measured from the north-west exterior corner; not a survey.
export const architecture = Object.freeze({
  width: 12.86, depth: 7.68, exteriorWall: .20, partition: .12,
  horizontalChain: [5.22, 2.52, 5.12], verticalChain: [4.72, 2.96],
  staircase: { x: 5.28, y: .32, width: 2.4, depth: 5, flight: 1.1, well: .2, landing: 1.1, run: 2.8, treadsPerFlight: 10, risers: 22, riser: 3.82 / 22, tread: .28 },
  circulation: { minimumClearWidth: 1.2, landing: { x: 5.28, y: 4.22, width: 2.4, depth: 1.1 }, hall: { x: 5.28, y: 5.32, width: 4.6, depth: 2.16 } },
})
const room = (id, name, x, y, width, depth, label, finish = 'timber') => ({ id, name, x, y, width, depth, label, finish, area: width * depth })
const commonRooms = () => [room('stair', 'Cầu thang', 5.28, .32, 2.4, 5, [6.48, 4.85], 'stone'), room('hall', 'Sảnh / giao thông', 5.28, 5.32, 4.6, 2.16, [7.75, 6.50], 'stone')]
const commonDoors = () => [
  { id: 'west-access', axis: 'v', x: 5.22, y: 5.70, width: 1.0, swing: -1, connects: ['hall', 'west-south'] },
  { id: 'east-room', axis: 'h', x: 8.20, y: 4.72, width: .90, swing: -1, connects: ['hall', 'east-north'] },
  { id: 'bath', axis: 'v', x: 9.94, y: 6.05, width: .80, swing: 1, connects: ['hall', 'bath'] },
]
const windows = () => [
  { axis: 'h', x: 1.05, y: .10, width: 3.0 }, { axis: 'h', x: 8.60, y: .10, width: 3.0 },
  { axis: 'v', x: .10, y: 1.25, width: 2.7 }, { axis: 'v', x: 12.76, y: 1.25, width: 2.7 },
  { axis: 'h', x: 1.15, y: 7.58, width: 2.8 }, { axis: 'h', x: 10.85, y: 7.58, width: 1.15 },
]
export const proposedPlans = [
  { floor: 1, headline: 'Không gian chung, mở và liền mạch', rooms: [
    room('west-south', 'Phòng khách', .2, .2, 4.96, 7.28, [2.68, 4.55]),
    room('east-north', 'Bếp · bàn ăn', 7.8, .2, 4.86, 4.46, [10.22, 4.17]),
    room('bath', 'WC / tắm', 10, 4.78, 2.66, 2.7, [11.33, 6.35], 'tile'), ...commonRooms(),
  ], doors: [...commonDoors(), { id: 'entrance', axis: 'h', x: 6, y: 7.58, width: 1.10, swing: -1, connects: ['outside', 'hall'] }], windows: windows() },
  ...[2, 3].map(floor => ({ floor, headline: floor === 2 ? 'Hai phòng ngủ, một nhịp sống riêng' : 'Làm việc yên tĩnh, nghỉ ngơi trọn vẹn', rooms: [
    room('west-north', floor === 2 ? 'Phòng ngủ 1' : 'Phòng làm việc', .2, .2, 4.96, 4.46, [2.68, 4.10]),
    room('west-south', floor === 2 ? 'Thay đồ · đọc sách' : 'Thư viện · tiếp khách', .2, 4.78, 4.96, 2.7, [2.68, 6.93]),
    room('east-north', floor === 2 ? 'Phòng ngủ 2' : 'Phòng ngủ 3', 7.8, .2, 4.86, 4.46, [10.22, 4.10]),
    room('bath', 'Phòng tắm', 10, 4.78, 2.66, 2.7, [11.33, 6.35], 'tile'), ...commonRooms(),
  ], doors: [...commonDoors(), { id: 'west-room', axis: 'h', x: 3.82, y: 4.72, width: .90, swing: -1, connects: ['west-south', 'west-north'] }], windows: [...windows(), { axis: 'h', x: 6.0, y: 7.58, width: 1.20 }] })),
  { floor: 4, headline: 'Sân vườn trên cao và tiện ích gọn gàng', rooms: [
    room('west-north', 'Vườn kính · sinh hoạt', .2, .2, 4.96, 4.46, [2.68, 4.18]),
    room('west-south', 'Sân thượng', .2, 4.78, 4.96, 2.7, [2.68, 6.93], 'terrace'),
    room('east-north', 'Phòng giặt', 7.8, .2, 4.86, 3.04, [10.22, 2.82], 'tile'),
    room('bath', 'WC', 10, 3.36, 2.66, 1.42, [11.65, 4.50], 'tile'),
    room('store', 'Kho', 10, 4.90, 2.66, 2.58, [11.33, 6.38], 'stone'), ...commonRooms(),
    room('utility-hall', 'Sảnh giặt', 7.8, 3.36, 2.08, 1.96, [8.8, 4.65], 'stone'),
  ], doors: [
    commonDoors()[0], { id: 'garden', axis: 'h', x: 3.82, y: 4.72, width: .90, swing: -1, connects: ['west-south', 'west-north'] },
    { id: 'laundry', axis: 'h', x: 8.20, y: 3.30, width: .90, swing: -1, connects: ['hall', 'east-north'] },
    { id: 'wc', axis: 'v', x: 9.94, y: 3.58, width: .80, swing: -1, connects: ['utility-hall', 'bath'] },
    { id: 'store', axis: 'v', x: 9.94, y: 5.42, width: .80, swing: 1, connects: ['hall', 'store'] },
  ], windows: [...windows().filter(w => w.x > 5), { axis: 'h', x: .65, y: .1, width: 3.8 }, { axis: 'v', x: .1, y: 1.2, width: 2.7 }, { axis: 'h', x: .45, y: 4.72, width: 2.85 }, { axis: 'h', x: 6.0, y: 7.58, width: 1.20 }] },
]

// Every application device retains its original id and model hotspot. These
// separate locations make the layout study usable without falsifying the model.
export const proposedDevicePositions = {
  light: [.58, 6.8], window: [.38, 2.25], tv: [2.75, .51], fan: [4.64, 3.55], curtain: [.48, 1.04], plug: [4.65, .66], pirLiving: [4.6, 1.15], windowContact: [.43, 3.4], lux: [.72, 1.63],
  smoke: [9.83, .72], leak: [8.78, .87], hallLight: [8.78, 6.75], door: [6.4, 7.28], lock: [7.05, 7.25], camera: [9.34, 7.15], doorContact: [5.73, 7.15], pirHall: [8.72, 5.08],
  lamp: [1.1, 1.4], humidity: [4.65, 3.1], lamp2: [8.57, 1.4], lamp3: [8.57, 1.4], deskLight: [.85, 1.04], roofLight: [.65, 6.7], storeLight: [11.3, 5.65],
  curtainPN1: [.48, 1.04], curtainPN2: [12.35, 1.05], curtainOffice: [.48, 1.85], windowPN1: [.43, 3.2], windowPN2: [12.35, 3.0], pirPN1: [4.6, 4.22], pirOffice: [4.6, 4.22], rain: [3.8, 7.1], sunshine: [4.5, 1.25], washer: [8.4, .88],
  'ac-phong-khach': [3.9, .51], 'temp-phong-khach': [4.63, 2.17], 'ac-bep': [11.86, .51], 'temp-bep': [12.35, 4.05],
  ac: [3.7, .51], temperature: [4.65, 2.15], 'ac-phong-ngu-2': [11.3, .51], 'temp-phong-ngu-2': [12.35, 2.05],
  'ac-phong-lam-viec': [3.7, .51], 'temp-phong-lam-viec': [4.65, 2.15], 'ac-phong-ngu-3': [11.3, .51], 'temp-phong-ngu-3': [12.35, 2.05],
  'ac-san-thuong': [4.5, .51], 'temp-san-thuong': [4.6, 3.5],
}
