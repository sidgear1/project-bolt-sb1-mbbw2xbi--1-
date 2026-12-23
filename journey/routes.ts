import type { Art } from './art'
import { places, type Area, type Point } from './lessons'
import { tree, pavilion } from './village'

export const wild = (area: Area) => area === 'grove' || area === 'harbour' || area === 'ridge'

// The six floor meshes meet exactly at their edges. Exit pins sit just inside
// the seam, with a matching point on the neighbouring trail.
export const origins: Record<Area, Point> = {
  ridge: { x: -112, z: 0 },
  grove: { x: 0, z: 0 },
  village: { x: 112, z: 0 },
  harbour: { x: -112, z: 88 },
  city: { x: 0, z: 88 },
  egypt: { x: 112, z: 88 },
}
export const areas = Object.keys(origins) as Area[]
export const worldPoint = (area: Area, p: Point) => ({ x: p.x + origins[area].x, z: p.z + origins[area].z })
export const localPoint = (area: Area, p: Point) => ({ x: p.x - origins[area].x, z: p.z - origins[area].z })
export const areaAt = (p: Point): Area =>
  p.z < 44
    ? p.x < -56
      ? 'ridge'
      : p.x < 56
        ? 'grove'
        : 'village'
    : p.x < -56
      ? 'harbour'
      : p.x < 56
        ? 'city'
        : 'egypt'
export type Exit = Point & { to: Area; arrival: Point }
export const exits: Record<Area, Exit[]> = {
  ridge: [],
  grove: [],
  village: [],
  harbour: [],
  city: [],
  egypt: [],
}
function connect(from: Area, to: Area, x: number, z: number) {
  const a = { x, z },
    b = { x: Math.abs(x) === 54 ? -x : x, z: Math.abs(z) === 42 ? -z : z }
  exits[from].push({ ...a, to, arrival: b })
  exits[to].push({ ...b, to: from, arrival: a })
}
connect('ridge', 'grove', 54, 6)
connect('grove', 'village', 54, 3)
connect('ridge', 'harbour', 0, 42)
connect('grove', 'city', 19, 42)
connect('village', 'egypt', -15, 42)
connect('harbour', 'city', 54, 6)
connect('city', 'egypt', 54, 6)

export const trailsByArea = {
  ridge: [
    'M-29 3 Q-18 5 -11 3 T2 1 L26 2',
    'M0 18 L0 10 Q-6 7 -1 1 T-1 -12',
    'M-16 4 Q-22 -8 -2 -10 Q14 -13 14 2',
  ],
  harbour: ['M-26 0 H10 Q19 0 17 6', 'M0 -18 V8', 'M-20 7 H21', 'M-10 -5 V7', 'M0 -9 H15'],
}
export function signposts(a: Art) {
  // Paint both banks of the same stream on the two adjoining ground textures.
  for (const { x, z, to } of exits[a.land.area]) {
    const across = Math.abs(x) === 54
    const direction = Math.sign(across ? x : z)
    const span = across ? 44 : 56
    const g = a.ground
    g.save()
    if (!across) g.transform(0, 1, 1, 0, 0, 0)
    g.translate(direction * (across ? 56 : 44), 0)
    g.scale(-direction, 1)
    for (const [w, c] of [
      [4.7, '#467952'],
      [3.85, '#86aa51'],
      [3.2, '#dabb7c'],
      [2.62, '#66caba'],
      [2.22, '#348c97'],
      [1.4, '#236788'],
    ] as const) {
      g.fillStyle = c
      g.beginPath()
      g.moveTo(-1, -span)
      for (let j = -span; j <= span; j++)
        g.lineTo(w + 0.29 * Math.sin(j * 0.72) + 0.14 * Math.sin(j * 1.6), j)
      g.lineTo(-1, span)
      g.fill()
    }
    for (let i = 0; i < 132; i++) {
      g.fillStyle = i % 3 ? '#98e6cf80' : '#e1fff386'
      g.fillRect(a.rand() * 2.2, a.rand() * 2 * span - span, 0.063, 0.17 + a.rand() * 0.84)
    }
    g.restore()
    const pos = (u: number, v: number) =>
      across ? [direction * (56 - u), z + v] : [x + v, direction * (44 - u)]
    for (let i = 0; i < 12; i++) {
      const [px, pz] = pos((i + 0.5) * 0.406, 0)
      a.box(i % 2 ? '#b77241' : '#d18b53', px, 0.008, pz, across ? 0.39 : 4.63, 0.092, across ? 4.63 : 0.39)
      if (i % 3 === 0)
        for (const side of [-1, 1]) {
          const [tx, tz] = pos((i + 0.5) * 0.406, side * 2.46)
          a.post('#613725', tx, 0.426, tz, 0.123, 0.87)
          a.post('#ecbb62', tx, 0.882, tz, 0.167, 0.089)
        }
    }
    for (const side of [-1, 1]) {
      const [mx, mz] = pos(2.42, side * 2.46)
      a.box('#793d2b', mx, 0.63, mz, across ? 4.85 : 0.1, 0.16, across ? 0.1 : 4.85)
      const [px, pz] = pos(4.4, side * 2.46)
      a.post('#583424', px, 1.12, pz, 0.143, 2.24)
      a.post('#ffbf56', px, 2.24, pz, 0.292, 0.54)
      a.post('#285359', px, 2.6, pz, 0.42, 0.29, 0.12)
    }
    const [sx, sz] = pos(4, across ? -3.2 : 3.85)
    a.sign(places[to].ko, sx, 1.42, sz, 2.68)
  }
}

function paint(a: Art, area: 'harbour' | 'ridge') {
  const g = a.ground,
    coast = area === 'harbour'
  const fill = g.createLinearGradient(-18, -24, 16, 24)
  fill.addColorStop(0, coast ? '#adcac7' : '#387961')
  fill.addColorStop(0.63, coast ? '#ecc28a' : '#93bc61')
  fill.addColorStop(1, coast ? '#ffcd85' : '#527d48')
  g.fillStyle = fill
  g.fillRect(-56, -44, 112, 88)
  for (let i = 0; i < 5800; i++) {
    g.fillStyle = a.pick(['#ffedab45', '#35493f16', '#f5e79718', '#ffffff1a'])
    g.beginPath()
    g.ellipse(
      a.rand() * 75 - 38,
      a.rand() * 56 - 28,
      0.04 + a.rand() ** 5 * 1.2,
      0.04 + a.rand() ** 4 * 0.51,
      0,
      0,
      Math.PI * 2,
    )
    g.fill()
  }
  if (coast) {
    for (let i = -16; i <= 8; i++) {
      for (let j = -18; j < 18; j++) {
        g.fillStyle = (i + j) % 3 === 0 ? '#38435212' : '#fff3cc17'
        g.fillRect(j * 2.08 + (i % 2) * 1.04, i * 1.04, 2, 0.968)
      }
    }
  } else {
    // Low alpine flowers grow in clumps beyond the trail edges.
    for (let i = 0; i < 94; i++) {
      const x = a.rand() * 46 - 23,
        z = a.rand() * 31 - 15
      const color = a.pick(['#ffe988', '#ffdcb1', '#fff6eb', '#ef99ab'])
      for (let k = 0; k < 14; k++) {
        const px = x + a.rand() * 2.9,
          pz = z + a.rand() * 1.47
        g.fillStyle = '#33613977'
        g.beginPath()
        g.ellipse(px, pz, 0.16, 0.07, a.rand() * 2, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = color
        g.beginPath()
        g.arc(px, pz - 0.062, 0.06 + a.rand() * 0.05, 0, Math.PI * 2)
        g.fill()
      }
    }
  }
  g.lineJoin = g.lineCap = 'round'
  for (const d of trailsByArea[area]) {
    const path = new Path2D(d)
    for (const [w, c] of [
      [3.4, '#93734f65'],
      [3.08, coast ? '#c58a65' : '#c99e67'],
      [2.62, coast ? '#f7d8ac' : '#e6c084'],
    ] as const) {
      g.strokeStyle = c
      g.lineWidth = w
      g.stroke(path)
    }
  }
  if (coast) {
    const sea = g.createLinearGradient(0, 9, 0, 20)
    sea.addColorStop(0, '#83e3d8')
    sea.addColorStop(0.37, '#2499ba')
    sea.addColorStop(1, '#17436d')
    g.fillStyle = sea
    g.fillRect(-56, 9.5, 112, 36)
    for (let i = 0; i < 740; i++) {
      g.fillStyle = a.pick(['#c6fbff66', '#15467f44', '#72ebdf66'])
      g.fillRect(a.rand() * 78 - 39, 9.6 + a.rand() * 24, 0.16 + a.rand() * 0.9, 0.05)
    }
  }
}

function stall(a: Art, x: number, z: number, accent: string, title: string) {
  a.land.block(x, z, 4.7, 3.54)
  a.shade(x, z, 4.2, 2.6)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) a.post('#6d4032', x + i * 2.15, 1.4, z + j * 1.08, 0.085, 2.8)
  a.box('#ac6841', x, 0.48, z + 1.24, 4.75, 0.97, 1.04)
  for (let i = -5; i <= 5; i++) {
    const c = i % 2 ? '#fff1be' : accent
    a.box(c, x + i * 0.46, 2.84, z - 0.58, 0.47, 0.12, 2.72, 0.18)
    a.box(c, x + i * 0.46, 2.39, z + 0.77, 0.47, 0.36, 0.15)
    a.blob(c, x + i * 0.46, 2.22, z + 0.77, 0.23, 0.15, 0.087)
    a.box('#ce8d55', x + i * 0.41, 0.52, z + 1.77, 0.37, 0.87, 0.045)
  }
  for (let i = -2; i <= 2; i++) {
    a.box('#613929', x + i * 0.85, 1, z + 1.29, 0.81, 0.13, 0.94)
    for (let k = -1; k <= 1; k++) {
      const px = x + i * 0.85 + k * 0.185
      a.blob(i % 2 ? '#73acbc' : '#f28551', px, 1.12, z + 1.33, 0.092, 0.12, 0.28)
      a.blob('#274450', px, 1.13, z + 1.06, 0.08, 0.066, 0.089)
    }
  }
  for (const side of [-1, 1]) {
    const px = x + side * 2.16
    a.post('#663f30', px, 2.13, z + 1.26, 0.051, 0.77)
    a.blob('#ff634a', px, 1.84, z + 1.26, 0.208, 0.32, 0.208)
    a.post('#ffcf70', px, 1.48, z + 1.26, 0.086, 0.2)
  }
  a.sign(title, x, 3.38, z + 0.68, 2.96)
}

export function harbour(a: Art) {
  paint(a, 'harbour')
  for (let i = 0; i < 3; i++)
    stall(a, -16 + 6 * i, -7, ['#2d807d', '#d54e43', '#567baf'][i], ['해산물', '생선', '새우'][i])
  for (const i of [-1, 1])
    for (let j = 0; j < 12; j++)
      if (Math.abs(-17 + j * 2.27 - 6) > 4)
        tree(a, i * (24 + a.rand() * 3), -17 + j * 2.27, 3.6 + a.rand() * 2, 'green')
  for (let i = -9; i <= 9; i++)
    if (Math.abs(i) > 1) tree(a, i * 3, -18.5 - a.rand() * 2, 4.5 + a.rand() * 3, 'pine')
  for (let j = 0; j < 3; j++) {
    const x = 6 + j * 6,
      z = -14
    a.land.block(x, z, 5, 4)
    a.shade(x, z, 5.3, 4)
    a.box(['#b65c45', '#508388', '#d9ad64'][j], x, 2, z, 5, 4, 4)
    for (const s of [-1, 1]) a.box('#2b4353', x + s * 1.36, 4.51, z, 3.14, 0.28, 4.34, 0, 0, -s * 0.43)
    for (let k = -1; k <= 1; k++) a.box('#ffe297', x + k * 1.37, 2.45, z + 2, 0.85, 1.06, 0.1)
    a.box('#744e43', x, 0.81, z + 2, 1.63, 1.62, 0.17)
  }
  for (let i = -10; i < 10; i++) {
    if ([-14, 1, 14].some((dock) => Math.abs(i * 2.62 - dock) < 3.26)) continue
    a.box('#6b635b', i * 2.62, 0.17, 9.44, 2.58, 0.42, 0.71)
    if (i % 5 === 0) a.post('#254451', i * 2.62, 0.62, 9.42, 0.19, 0.83)
  }
  for (const dock of [-14, 1, 14]) {
    for (let i = 0; i < 23; i++)
      a.box(i % 2 ? '#ad7653' : '#c78d60', dock, 0.048, 9.5 + i * 0.41, 4.4, 0.15, 0.396)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 5; j++) a.post('#5b4141', dock + s * 2.18, 0.4, 9.6 + j * 2.15, 0.135, 1)
      const x = dock + s * 4.6,
        z = 13.9 + a.rand() * 1.38
      a.shade(x, z, 2, 3.8)
      a.blob('#245372', x, 0.28, z, 1.23, 0.54, 3.49, 0)
      a.blob('#f4e3ba', x, 0.61, z, 1.18, 0.36, 3.38, 0)
      a.box('#fef1d7', x, 1.24, z, 1.62, 1.37, 2.22)
      a.box('#27506a', x, 1.45, z, 1.7, 0.53, 2.3)
      a.box(s < 0 ? '#d25546' : '#e6a848', x, 2, z, 1.92, 0.17, 2.58)
      a.post('#794731', x, 2.62, z + 0.27, 0.061, 2.5)
      a.box('#ff824e', x + 0.37, 3.67, z + 0.27, 0.73, 0.47, 0.062)
    }
  }
  a.land.block(20, 3, 3.31, 3.31)
  a.shade(20, 3, 4.1)
  for (let i = 0; i < 5; i++)
    a.post(i % 2 ? '#d64144' : '#fff4d8', 20, 0.68 + i * 1.35, 3, 1.82 - 0.18 * i, 1.36, 0.897)
  a.post('#244252', 20, 6.83, 3, 1.65, 0.27)
  a.post('#ffcf42', 20, 7.63, 3, 0.94, 1.42)
  for (let i = 0; i < 8; i++)
    a.post(
      '#224055',
      20 + Math.cos((i * Math.PI) / 4) * 0.95,
      7.58,
      3 + Math.sin((i * Math.PI) / 4) * 0.95,
      0.067,
      1.57,
    )
  a.post('#a73430', 20, 8.73, 3, 1.39, 0.94, 0.13)
  a.post('#28354c', 20, 9.53, 3, 0.08, 1.1)
  for (const [x, z] of [
    [-18, -2],
    [6, -4],
    [11, -6],
    [-8, 4],
    [12, 7],
    [-18, 7],
  ]) {
    a.land.block(x, z, 1.6, 1)
    for (let j = 0; j < 3; j++) {
      const dx = x + (j === 2 ? 0 : j - 0.5),
        y = 0.48 + (j === 2 ? 0.94 : 0)
      a.box('#ac744b', dx, y, z, 0.9, 0.93, 0.97)
      for (const s of [-1, 1]) a.box('#f0b879', dx + s * 0.31, y, z + 0.5, 0.079, 0.88, 0.06)
    }
  }
  // Festoon lights frame the market, leaving the central path open.
  for (const x of [-19, -1]) {
    a.land.block(x, -3, 0.29, 0.29)
    a.post('#633b29', x, 2.65, -3, 0.13, 5.3)
    a.post('#ffcc7c', x, 5.41, -3, 0.21, 0.23)
  }
  const height = (i: number) => 5.22 - 0.43 * Math.sin((i * Math.PI) / 18)
  for (let i = 0; i < 18; i++) {
    const x = -19 + i
    a.beam('#5b443a', [x, height(i), -3], [x + 1, height(i + 1), -3], 0.026)
    if (i > 0 && Math.abs(x + 9) > 1) {
      const color = ['#f4653e', '#ffe99a', '#41bfba'][i % 3]
      a.post('#563e41', x, height(i) - 0.1, -3, 0.048, 0.22)
      a.blob(color, x, height(i) - 0.32, -3, 0.148, 0.22, 0.148)
    }
  }
  a.sign('매표소', -0.65, 1.66, 8.7, 2.53)
}

export function ridge(a: Art) {
  paint(a, 'ridge')
  for (let i = 0; i < 60; i++) {
    const x = -35 + a.rand() * 70,
      z = -39 - a.rand() * 5
    const h = 3 + a.rand() * 10
    a.blob('#51556a', x, h * 0.22, z, 5, h, 5)
    a.blob('#fff7e7', x, h * 0.99, z, 3.54, h * 0.33, 3.91)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 21; i++) {
      const x = -29 + 2.9 * i
      if (s > 0 && Math.abs(x) < 4) continue
      tree(a, x, s * (18.1 + a.rand() * 2), 3.7 + a.rand() * 3.3, 'pine')
    }
    for (let i = 0; i < 19; i++)
      if (Math.abs(-19 + i * 2.39 - 6) > 4)
        tree(a, s * (25 + a.rand() * 4), -19 + i * 2.39, 3 + a.rand() * 4, 'pine')
  }
  for (const [x, z] of [
    [-19, -12],
    [-16, -12],
    [-8, -14],
    [8, -13],
    [18, -11],
    [20, -8],
    [6, -4],
    [9, -4],
    [-5, -4],
    [16, 8],
    [-19, 9],
    [-8, 11],
    [-12, 14],
    [-20, 14],
    [16, 14],
  ]) {
    tree(a, x, z, 4.52 + a.rand() * 1.1, 'pine')
    a.blob('#7d8774', x - 0.61, 0.29, z + 0.18, 0.65, 0.49, 0.59)
    for (let i = 0; i < 6; i++)
      a.blob('#ee8b53', x + a.rand() * 2 - 1, 0.16, z + a.rand() * 1.2, 0.162, 0.196, 0.146)
  }
  pavilion(a, -1, -13.6, false, '정상')
  for (const [x, z] of [
    [-15, -1],
    [-9, -1],
    [-16, 6],
  ]) {
    a.shade(x, z, 3.4, 2.7)
    a.land.block(x, z, 4.2, 3.1)
    a.box('#4e4934', x, 0.07, z, 4.55, 0.14, 3.36)
    for (const s of [-1, 1]) {
      a.box(s < 0 ? '#d57b30' : '#ffb535', x + s * 1.1, 1.31, z, 3.37, 0.17, 3.72, 0, 0, -s * 0.86)
      a.beam('#51382b', [x + s * 2.32, 0, z + 1.91], [x, 2.67, z + 1.91], 0.074)
      a.beam('#51382b', [x + s * 2.32, 0, z - 1.91], [x, 2.67, z - 1.91], 0.074)
    }
    a.beam('#51382b', [x, 2.68, z - 2.1], [x, 2.68, z + 2.1], 0.09)
    a.box('#d98353', x, 0.22, z, 0.83, 0.21, 2.32)
  }
  a.land.block(-10, 6, 2.1, 2.1)
  a.shade(-10, 6, 1.95)
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6
    a.blob('#72645f', -10 + Math.cos(t), 0.13, 6 + Math.sin(t), 0.34, 0.27, 0.325)
    a.beam(
      i % 2 ? '#ff6434' : '#ffc341',
      [-10 + Math.cos(t) * 0.43, 0.2, 6 + Math.sin(t) * 0.43],
      [-10 + Math.sin(t) * 0.16, 0.65 + a.rand() * 0.69, 6],
      0.184,
      0.06,
    )
  }
  for (const s of [-1, 1]) a.beam('#75472a', [-11, 0.23, 6 + s * 0.55], [-9, 0.24, 6 - s * 0.55], 0.15)
  for (const [x, z] of [
    [-5, -9],
    [6, 5],
    [17, -2],
    [-8, 0],
    [4, 12],
    [-16, -8],
    [15, 11],
  ]) {
    a.land.block(x, z, 0.22, 0.22)
    a.post('#633f2c', x, 1.1, z, 0.118, 2.2)
    a.box('#6c422c', x + 0.31, 2.17, z, 0.85, 0.113, 0.113)
    a.post('#ff973e', x + 0.54, 1.79, z, 0.224, 0.59)
    a.post('#823c29', x + 0.54, 2.08, z, 0.26, 0.11)
  }
  for (const [x, z] of [
    [-13, 6.6],
    [-7, 6.6],
    [12, -10],
    [5, 7],
    [-13, -11],
  ]) {
    a.land.block(x, z, 2.1, 0.68)
    a.shade(x, z, 1.88, 0.8)
    for (const i of [-1, 1]) a.post('#644430', x + i * 0.77, 0.27, z, 0.161, 0.52)
    for (const i of [-1, 0, 1]) a.box('#ac6132', x, 0.55, z + i * 0.219, 2.22, 0.13, 0.2)
  }
  a.sign('야영장', -13.51, 1.42, 1.21, 2.62)
  a.sign('등산로', 11.8, 1.31, -0.34, 2.57)
}
