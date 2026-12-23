// Coordinates are shared by the rendered streets, collision footprints and walking map.
export const avenues = [-19, 19]
export const streets = [-17, 6]
export const roadWidth = 6.4
export const cityStart = { x: 0, z: 1.75 }

export type Building = {
  x: number
  front: number
  width: number
  depth: number
  floors: number
  name: string
  wall: string
  accent: string
  style: 'shop' | 'cafe' | 'grocer' | 'cinema' | 'museum' | 'apartment' | 'office'
}

function block(
  x: number,
  front: number,
  width: number,
  depth: number,
  floors: number,
  name: string,
  wall: string,
  accent: string,
  style: Building['style'] = 'shop',
): Building {
  return { x, front, width, depth, floors, name, wall, accent, style }
}

export const cityBlocks: Building[] = [
  block(-11.98, -5.1, 7.35, 6.4, 3, '편의점', '#e4dfc9', '#08796c', 'grocer'),
  block(-4.52, -5.15, 7.4, 6.2, 2, '봄날 커피', '#c56b50', '#19615b', 'cafe'),
  block(3.43, -5.08, 7.94, 6.55, 3, '꽃집', '#f7c796', '#e36079', 'cafe'),
  block(11.62, -5.75, 7.64, 6, 4, '약국', '#a2ccd2', '#138576', 'office'),
  block(-35.5, -5.3, 7.7, 6.1, 4, '사진관', '#82adbc', '#87487a', 'office'),
  block(-27.6, -5.3, 7.9, 6.45, 2, '동네 서점', '#f4be6c', '#365a83'),
  block(29, -5.85, 10.8, 6.4, 2, '시간 박물관', '#e6dec7', '#474684', 'museum'),
  block(38.55, -4.95, 6.55, 7, 5, '호텔', '#99bed2', '#374576', 'office'),
  block(-32, -24.7, 10.4, 7, 5, '101', '#e2dfd2', '#487395', 'apartment'),
  block(-10.2, -25, 10, 7.2, 3, '봄내 극장', '#bb5542', '#a52a38', 'cinema'),
  block(-1.9, -25, 6.5, 7, 4, '미용실', '#f0c2ae', '#995577'),
  block(8.9, -24.9, 9.3, 7, 3, '우체국', '#ede2c9', '#da3928'),
  block(28, -24, 8.5, 7.5, 6, '102', '#faf3dc', '#4b9892', 'apartment'),
  block(37, -24, 8.8, 7.4, 5, '103', '#d4e5e3', '#4c788c', 'apartment'),
  block(-12.2, 20.2, 6.3, 5.3, 2, '김밥', '#ffd58f', '#d45231'),
  block(28.1, 19.1, 7.8, 5.1, 2, '자전거', '#99cdc4', '#247579'),
  block(36.2, 19.1, 8.2, 5.1, 3, '분식', '#e69570', '#b83838'),
]

export function cityDistrict(x: number, z: number) {
  if (z > 22) return 'River walk'
  if (z < -11.88) return Math.abs(x) > 19 ? 'Apartment gardens' : 'Cinema street'
  if (x < -19) return z > 6 ? 'Fountain park' : 'Book street'
  if (x > 19) return z > 6 ? 'Riverside shops' : 'Museum plaza'
  if (z > 9) return x < 0 ? 'Bus stop' : 'Food market'
  return z > 3 ? 'Bomnae Avenue' : 'Station square'
}
