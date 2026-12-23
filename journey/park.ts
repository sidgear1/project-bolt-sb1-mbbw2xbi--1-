import type { Art } from './art'
import { lotusPond } from './terrain'
import { tree, pavilion } from './village'

export const groveStart = { x: 0, z: 3 }
// Metres in world space. The same trails are traced on the visitor map.
export const trails = [
  'M-25 7 Q-18 7 -14 4 Q-10 1 -5 2 Q1 4 7 3 T25 3',
  'M-15 5 C-14 0 -18 -11 -7 -12 C4 -13 3 -5 3 -2 Q3 2 0 3',
  'M3 -3 Q7 -1 9 -3 L9 -6 Q9 -13 18 -13 Q22 -13 20 -7 L17 2',
  'M-10 2 C-15 10 -8 15 0 14 Q9 13 13 10 Q16 6 13 2',
  'M1 3 Q3 9 0 14',
]
const tau = 2 * Math.PI
function lawn(a: Art) {
  const g = a.ground,
    rand = a.rand
  g.fillStyle = '#73b873'
  g.fillRect(-56, -44, 112, 88)
  function oval(x: number, z: number, r: number, d: number, c: string) {
    g.fillStyle = c
    g.beginPath()
    g.ellipse(x, z, r, d, 0, 0, tau)
    g.fill()
  }
  for (let i = 0; i < 2100; i++) {
    const x = rand() * 74 - 37,
      z = rand() * 56 - 28,
      r = 0.45 + rand() * 2.9
    oval(x, z, r, r * 0.79, a.pick(['#b2dd6e33', '#e6ea7030', '#388f6422', '#e1e9722c']))
  }
  for (let i = 0; i < 18000; i++) {
    const x = rand() * 58 - 29,
      z = rand() * 44 - 22
    oval(
      x,
      z,
      0.02 + rand() * 0.094,
      0.021 + rand() * 0.042,
      a.pick(['#efef9e55', '#377c5544', '#ffe78166', '#4b9e6844']),
    )
  }
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const paths = trails.map((s) => new Path2D(s))
  for (const [delta, c] of [
    [0.45, '#adce6e'],
    [0.27, '#bc9065'],
    [0.19, '#ffecb3'],
    [0, '#eec089'],
  ] as const) {
    g.strokeStyle = c
    paths.forEach((p, i) => {
      g.lineWidth = (i === 0 ? 2.45 : 1.75) + delta
      g.stroke(p)
    })
  }
  g.save()
  g.strokeStyle = '#ffeca961'
  g.lineWidth = 0.14
  g.setLineDash([0.18, 0.52])
  for (const p of paths) g.stroke(p)
  g.restore()
  // Avoid scattering grass onto the walkways or water.
  g.lineWidth = 3.1
  for (let i = 0; i < 1100; i++) {
    const x = rand() * 48 - 24,
      z = rand() * 36 - 18
    if (
      (x > -5.6 && x < -2 && z > 9.7 && z < 12.25) ||
      lotusPond(x, z) < 1.07 ||
      paths.some((p) => g.isPointInStroke(p, (x + 56) * 32, (z + 44) * 32))
    )
      continue
    for (let n = -1; n <= 1; n++) {
      a.box(
        n ? '#6baa47' : '#b8da60',
        x + n * 0.075,
        0.06,
        z,
        0.044,
        0.14 + rand() * 0.12,
        0.04,
        0,
        0,
        -n * 0.48,
      )
    }
    if (i % 4 === 0) a.blob(i % 8 ? '#fff5ce' : '#ffce44', x, 0.18, z, 0.079, 0.048, 0.077)
  }
}
function pond(a: Art) {
  const g = a.ground
  g.save()
  g.translate(-5.8, -4.4)
  g.scale(5.7, 4.3)
  const water = g.createRadialGradient(0.1, 0.2, 0.04, 0, 0, 1.08)
  for (const [k, c] of [
    [0, '#268abb'],
    [0.55, '#24b4c6'],
    [0.84, '#49d4c8'],
    [0.91, '#92e2b9'],
    [0.94, '#ceebaf'],
    [0.95, '#f1cc86'],
    [1, '#93c75d'],
  ] as const)
    water.addColorStop(k, c)
  g.fillStyle = water
  g.beginPath()
  g.arc(0, 0, 1.08, 0, tau)
  g.fill()
  g.restore()
  for (let n = 0; n < 65; n++) {
    const t = (n * tau) / 65
    const x = -5.8 + Math.cos(t) * 5.82,
      z = -4.4 + Math.sin(t) * 4.43
    if (n % 14 < 9) {
      const size = 0.16 + a.rand() * 0.29
      a.shade(x, z, size * 1.6)
      a.blob(a.pick(['#8d988b', '#b3ac93', '#e2ccb3', '#a0af9a']), x, 0.06, z, size, size * 0.71, size * 0.83)
    } else {
      for (let j = 0; j < 4; j++) {
        const h = 0.45 + 0.46 * a.rand()
        a.beam('#628c39', [x, 0.01, z], [x + j * 0.1, h, z - 0.14], 0.035, 0.52)
        if (j % 2) a.post('#975632', x + j * 0.1, h, z - 0.14, 0.061, 0.23)
      }
    }
  }
  for (const [cx, cz] of [
    [-8.8, -2.4],
    [-3.4, -7],
    [-2, -3.6],
    [-9.6, -5.7],
    [-5.7, -1.7],
  ]) {
    for (let j = 0; j < 7; j++) {
      const x = cx + Math.cos(j * 2.4) * j * 0.17,
        z = cz + Math.sin(j * 2.4) * j * 0.14
      a.post(j % 2 ? '#4caa65' : '#83c357', x, 0.036 + j * 0.006, z, 0.21 + a.rand() * 0.16, 0.045)
      if (j % 4) continue
      for (let i = 0; i < 7; i++) {
        const t = (tau * i) / 7
        a.blob(
          j ? '#ffd3e4' : '#ff81b3',
          x + 0.134 * Math.cos(t),
          0.13,
          z + 0.134 * Math.sin(t),
          0.099,
          0.12,
          0.099,
        )
      }
      a.blob('#ffca44', x, 0.2, z, 0.113)
    }
  }
  // A duck and two ducklings, with thin wakes painted into the pond.
  for (const [x, z, r] of [
    [-5, -4.6, 1],
    [-6.2, -4.2, 0.65],
    [-7, -4.7, 0.58],
  ]) {
    for (const s of [0.65, 0.89]) {
      g.strokeStyle = '#cffef7aa'
      g.lineWidth = 0.044
      g.beginPath()
      g.ellipse(x - 0.12, z, s * r, s * 0.58 * r, 0, 0.4, 5.9)
      g.stroke()
    }
    a.blob(r === 1 ? '#fff6d8' : '#ffd451', x, 0.18 * r, z, 0.53 * r, 0.32 * r, 0.34 * r)
    a.blob(r === 1 ? '#fffcee' : '#ffea64', x + 0.28 * r, 0.48 * r, z, 0.27 * r)
    a.blob('#ff922f', x + 0.54 * r, 0.42 * r, z, 0.19 * r, 0.07 * r, 0.13 * r)
    a.blob('#282e36', x + 0.37 * r, 0.54 * r, z + 0.24 * r, 0.049 * r)
  }
}

function bench(a: Art, x: number, z: number, side = 1) {
  const frame = '#2b5354'
  a.land.block(x, z, 2.4, 0.74)
  a.shade(x, z, 1.75, 0.91)
  for (const n of [-1, 0, 1]) {
    a.box('#d58245', x, 0.48, z + 0.24 * n, 2.53, 0.1, 0.214)
    if (n) a.box('#cb6933', x, 0.94 + n * 0.128, z - side * 0.36, 2.53, 0.213, 0.093)
  }
  for (const n of [-1, 1]) {
    const bx = x + n * 0.98
    a.box(frame, bx, 0.27, z, 0.096, 0.54, 0.52)
    a.box(frame, bx, 0.78, z - side * 0.43, 0.105, 0.84, 0.09)
    a.box(frame, bx, 0.71, z, 0.106, 0.094, 0.78)
    a.post(frame, bx, 0.58, z + side * 0.31, 0.052, 0.25)
  }
}

function shrubs(a: Art, x: number, z: number, r: number) {
  a.shade(x, z, r * 1.6, r)
  for (let i = 0; i < 13; i++) {
    const px = x + (Math.sin(i * 2.39) * r * i) / 13,
      pz = z + (Math.cos(i * 2.39) * r * i) / 18
    const h = 0.52 + a.rand() * 0.29 - i * 0.023
    a.blob(a.pick(['#3d9354', '#75b341', '#348c58', '#508f48']), px, h * 0.46, pz, 0.49, h * 0.68, 0.48)
    if (i % 3)
      for (let k = 0; k < 4; k++) {
        a.blob(
          i % 2 ? '#ff8b95' : '#fff0c1',
          px + Math.sin(k * 1.57) * 0.14,
          h + 0.08,
          pz + 0.14 * Math.cos(k * 1.57),
          0.092,
        )
      }
  }
}
function lamp(a: Art, x: number, z: number) {
  a.land.block(x, z, 0.24, 0.24)
  a.shade(x, z, 0.5)
  a.post('#285658', x, 1.35, z, 0.07, 2.7)
  a.post('#23444d', x, 0.18, z, 0.174, 0.36, 0.83)
  a.post('#fbaf4f', x, 2.52, z, 0.155, 0.132)
  a.blob('#fff2c3', x, 2.875, z, 0.298, 0.42, 0.298)
  a.post('#275652', x, 3.2, z, 0.36, 0.22, 0.21)
  a.blob('#e7ad51', x, 3.37, z, 0.075)
}
function busStop(a: Art) {
  a.land.block(19, -0.9, 5, 1.66)
  a.shade(19, -1, 3.4, 1.7)
  a.box('#d0c3a9', 19, 0.04, -1, 5.6, 0.08, 2.7)
  for (const x of [16.68, 21.32]) a.post('#355365', x, 1.45, -1, 0.102, 2.9)
  a.box('#93cbce', 19, 1.62, -1.7, 4.62, 2.12, 0.1)
  a.box('#287796', 19, 2.9, -1, 5.18, 0.27, 2.33)
  a.box('#76cbe5', 19, 3.06, -0.93, 5, 0.06, 2.1)
  a.sign('서울행 버스', 19, 2.9, 0.26, 3.22)
  bench(a, 19, -0.86)
  a.post('#29698b', 16.32, 1.12, 0.41, 0.068, 2.24)
  a.box('#2375b0', 16.32, 2.25, 0.41, 1.05, 0.82, 0.16)
  a.box('#eafaff', 16.32, 2.32, 0.505, 0.72, 0.35, 0.04)
  for (const i of [-1, 1]) a.blob('#faffdb', 16.32 + i * 0.26, 2.05, 0.51, 0.068)
}
export function park(a: Art) {
  lawn(a)
  pond(a)
  a.shade(9, -6, 4.26, 3)
  a.box('#d5b89a', 9, 0.023, -6, 5.74, 0.046, 3.9)
  pavilion(a, 9, -6, false, '연꽃정')
  busStop(a)
  for (const [x, z, side] of [
    [-6.9, 0.57, 1],
    [-9.2, 5, -1],
    [6.7, 5.65, -1],
    [12.6, 0.16, 1],
    [-8, -10.07, 1],
    [-19, 3, 1],
    [9, 14, -1],
    [0.6, -14, 1],
  ])
    bench(a, x, z, side)
  for (const [x, z] of [
    [-8.8, 0.51],
    [-10.99, 5],
    [8.47, 5.61],
    [14.5, 0.1],
    [4.74, -2.86],
    [-6.3, -10],
    [-18, 9],
    [-6.2, 11],
    [16, -9],
    [2.5, -14],
  ])
    lamp(a, x, z)
  for (const [x, z, r] of [
    [-10.6, 0.45, 1.28],
    [-12.6, -2, 1.3],
    [-13, -7, 1.1],
    [-7.25, 5.27, 1],
    [-4.7, 8, 1.55],
    [4.42, 5.64, 1.19],
    [10.23, 5.6, 0.88],
    [11.3, -3.69, 1.2],
    [6.26, -3.81, 1.4],
    [0.57, -6.8, 0.95],
    [-2, -9.6, 1.48],
    [-19, 2, 1.54],
    [17, 9, 1.3],
    [15, -7, 1.17],
    [2.9, 14.8, 1.1],
  ])
    shrubs(a, x, z, r)
  // Tall pines form a second layer behind the park fence.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const x = -26 + i * 3.48
      tree(a, x, side * (19.3 + a.rand()), 3.1 + a.rand() * 2, i % 5 ? 'green' : 'pink')
      tree(a, x + 1.5, side * (23 + a.rand() * 2), 5.3 + a.rand() * 2, 'pine')
    }
    for (let i = 0; i < 10; i++)
      tree(a, side * (26 + a.rand()), -17 + 3.75 * i, 4 + a.rand() * 2, i % 4 ? 'green' : 'pink')
    for (let i = -12; i <= 12; i++) {
      a.post('#9e5737', i * 2, 0.47, side * 18.6, 0.112, 0.94)
      a.post('#9e5737', side * 24.6, 0.47, i * 1.55, 0.112, 0.94)
    }
    for (const y of [0.36, 0.76]) {
      a.box('#c5864d', 0, y, side * 18.6, 49.2, 0.132, 0.093)
      a.box('#c5864d', side * 24.6, y, 0, 0.098, 0.132, 37.2)
    }
  }
  for (const [x, z, s, pink] of [
    [-12.65, 1.2, 4.9, 1],
    [-13.44, -5, 3.83],
    [-3.4, -9.59, 4.26, 1],
    [1.14, -3.09, 3.68],
    [5.65, -6.74, 4.02, 1],
    [12.66, -6.18, 4.53],
    [14.8, -3.64, 3.78, 1],
    [-6.06, 7.53, 4.27, 1],
    [9.56, 7.04, 4.43, 1],
    [3.16, 11, 3.26],
    [-16, 10.03, 5],
    [-19, -3.8, 4.6, 1],
    [-15, -13, 4.4],
    [-20, 15, 4, 1],
    [14, -14, 4.7, 1],
    [22, -8.13, 5],
    [20.26, 10.18, 4.52, 1],
    [-8.26, 16.3, 4.6],
  ])
    tree(a, x, z, s, pink ? 'pink' : 'green')
  // A gingham picnic spot on the south lawn.
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 7; j++) {
      a.box(
        ['#fff9de', '#ffaaa2', '#df6456'][(i % 2) + (j % 2)],
        -5.3 + i * 0.33,
        0.018,
        10 + j * 0.33,
        0.33,
        0.03,
        0.33,
      )
    }
  a.box('#a66635', -4.9, 0.28, 10.28, 0.88, 0.52, 0.65)
  a.box('#e8ad63', -4.9, 0.57, 10.28, 0.94, 0.1, 0.72)
  for (let n = 0; n < 3; n++) a.blob('#ea5c32', -4.1 + n * 0.18, 0.18, 11 + Math.cos(n) * 0.21, 0.17)
}
