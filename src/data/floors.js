export const storeyHeight = 3.82
export const floors = [
  { floor: 1, rooms: ['Phòng khách', 'Bếp', 'Hành lang chính'] },
  { floor: 2, rooms: ['Phòng ngủ 1', 'Phòng ngủ 2', 'Phòng tắm'] },
  { floor: 3, rooms: ['Phòng làm việc', 'Phòng ngủ 3', 'Phòng tắm'] },
  { floor: 4, rooms: ['Sân thượng', 'Phòng giặt', 'Kho'] },
].map(f => ({ ...f, elevation: (f.floor - 1) * storeyHeight }))
