import { Art } from './art'
import { pond } from './terrain'

function pyramid(a: Art, x: number, z: number, r: number) {
  a.land.block(x, z, r * 2, r * 2)
  a.shade(x, z, r * 1.65, r * 1.55)
  const n = Math.floor(r * 2.7),
    h = (r * 1.38) / n
  for (let i = 0; i < n; i++) {
    const w = 2 * r * (1 - i / n)
    a.box(
      i > n - 3 ? '#ffc249' : a.pick(['#d68e46', '#e9a95c', '#ecb766', '#dfa452']),
      x,
      (i + 0.5) * h,
      z,
      w,
      h + 0.008,
      w,
    )
    if (i > n - 3) continue
    for (let j = 0; j < w - 1; j++) {
      const offset = j - w / 2 + 0.63 + (i % 2) * 0.34
      a.box(
        a.pick(['#ebb364', '#e5a958', '#f6c575', '#edb971']),
        x + offset,
        (i + 0.5) * h,
        z + w * 0.5,
        0.974,
        h * 0.92,
        0.067,
      )
    }
  }
  a.box('#d3994c', x, 1.53, z + r - 0.3, 3.8, 3.21, 1.4)
  a.box('#523422', x, 1.34, z + r + 0.45, 2, 2.7, 0.1)
  a.box('#793b26', x, 3.09, z + r + 0.4, 4.2, 0.35, 0.55)
  for (const s of [-1, 1]) a.box('#fbcc78', x + s * 1.29, 1.44, z + r + 0.4, 0.51, 2.89, 0.43)
}

function palm(a: Art, x: number, z: number, h: number) {
  a.land.block(x, z, 0.65, 0.65)
  a.shade(x, z, 1.86)
  a.beam('#8b532e', [x, 0, z], [x + 0.37, h, z], 0.23, 0.7)
  for (let i = 0; i < 11; i++) {
    const t = i * 2.4,
      dx = Math.sin(t),
      dz = Math.cos(t)
    const y = h + (i % 3) * 0.28
    const c = a.pick(['#458244', '#719d39', '#99b639', '#438652'])
    a.beam(c, [x + 0.37, h, z], [x + 0.37 + dx * 1.14, y + 0.48, z + dz * 1.14], 0.19, 1.32)
    a.beam(
      c,
      [x + 0.37 + dx * 1.14, y + 0.48, z + dz * 1.14],
      [x + 0.37 + dx * 2.16, y - 0.64, z + dz * 2.16],
      0.28,
      0,
    )
    if (i % 3 === 0) a.blob('#a24d27', x + 0.37 + dx * 0.38, h - 0.18, z + dz * 0.38, 0.24, 0.31, 0.23)
  }
}

function guardian(a: Art, x: number, z: number) {
  const c = '#efb76a',
    blue = '#206581'
  a.land.block(x, z, 2.68, 4.6)
  a.box('#b47642', x, 0.26, z, 2.72, 0.52, 4.7)
  a.box(c, x, 0.59, z, 2.58, 0.27, 4.59)
  a.blob('#d59649', x, 1.35, z - 0.55, 1.14, 1.09, 1.81)
  for (const s of [-1, 1]) {
    a.box(c, x + s * 0.63, 0.97, z + 1, 0.65, 0.62, 2.31)
    for (let i = 0; i < 8; i++)
      a.box(
        i % 2 ? blue : '#ffba40',
        x + s * 0.74,
        1.67 + i * 0.19,
        z + 0.16,
        0.48,
        0.2,
        0.96,
        0,
        0,
        s * 0.14,
      )
  }
  a.box(c, x, 2.52, z + 0.54, 1.24, 1.32, 1.14)
  a.box(blue, x, 3.18, z + 0.39, 1.72, 0.38, 1.37)
  a.box('#ffba40', x, 3.06, z + 0.39, 1.76, 0.11, 1.43)
  a.blob('#fcad37', x, 3.21, z + 1.11, 0.144, 0.23, 0.14)
  for (const s of [-1, 1]) a.box('#4c352a', x + s * 0.29, 2.67, z + 1.12, 0.25, 0.085, 0.044)
  a.box('#c58648', x, 2.48, z + 1.16, 0.19, 0.28, 0.16)
  a.box(blue, x, 1.85, z + 1.14, 0.28, 0.65, 0.24)
}

export function egypt(a: Art) {
  pyramid(a, -1, -20.4, 9.8)
  pyramid(a, -19.7, -13.6, 6.6)
  pyramid(a, 17, -16, 7.15)
  for (const s of [-1, 1]) {
    guardian(a, s * 5.45, -4.5)
    for (let j = 0; j < 4; j++) {
      const x = s * 5.2,
        z = 2.2 + j * 5.6,
        h = j === 1 && s === -1 ? 1.86 : 5.6
      a.land.block(x, z, 1.8, 1.82)
      a.shade(x, z, 1.85)
      a.box('#bc7c49', x, 0.24, z, 1.93, 0.48, 1.93)
      a.post('#efb86a', x, h * 0.5, z, 0.68, h)
      for (const i of [1, h - 0.7]) {
        a.post('#247991', x, i, z, 0.714, 0.31)
        a.post('#d88b26', x, i + 0.22, z, 0.722, 0.12)
      }
      a.box('#e7a14e', x, h, z, 1.66, 0.35, 1.66)
      a.box('#f5c576', x, h + 0.29, z, 1.94, 0.28, 1.94)
    }
  }
  a.land.block(0, -8, 1.85, 1.21)
  a.box('#a86833', 0, 1.42, -8, 1.91, 2.84, 1.11)
  a.box('#ffd087', 0, 1.41, -7.42, 1.66, 2.51, 0.1)
  for (let i = 0; i < 9; i++) a.box('#c36729', 0, 1.8, -7.34, 0.066, 1.23, 0.05, 0, 0, (i * Math.PI) / 9)
  a.beam('#e58323', [0, 1.8, -7.33], [0, 1.8, -7.19], 0.4)
  for (const x of [-0.42, 0, 0.42]) a.box('#9b6133', x, 0.71, -7.35, 0.17, 0.43, 0.045)
  for (const [x, z] of [
    [11, 7],
    [15, 13],
    [22, 13],
    [23, 11],
    [22, -1],
    [13, -2],
    [-16, 4],
    [-20, 6],
    [-12, 16],
    [-13, -5],
    [-24, 16],
    [9, 17],
  ])
    palm(a, x, z, 3.55 + a.rand() * 1.62)
  for (let i = 0; i < 47; i++) {
    const t = a.rand() * 6.28
    a.blob(
      a.pick(['#b98054', '#d5975b', '#9e9c60']),
      18 + Math.sin(t) * 5.41,
      0.14,
      6 + Math.cos(t) * 7.94,
      0.29 + a.rand() * 0.43,
      0.24 + a.rand() * 0.34,
      0.41,
    )
  }
  for (const [x, z] of [
    [-17, 1],
    [-13, 9],
    [-22, 10],
  ]) {
    a.land.block(x, z, 5.6, 3.7)
    a.box('#c58249', x, 1.68, z, 5.6, 3.36, 3.7)
    a.box('#f5c878', x, 3.34, z, 5.97, 0.28, 4)
    a.box('#664233', x, 1.19, z + 1.87, 1.26, 2.38, 0.13)
    for (const s of [-1, 1]) {
      a.box('#53372a', x + s * 1.72, 1.84, z + 1.88, 0.8, 0.86, 0.12)
      a.post('#894222', x + s * 1.22, 0.47, z + 2.35, 0.28, 0.91, 1.32)
      a.post('#be5a35', x + s * 1.22, 1, z + 2.35, 0.37, 0.31, 0.55)
    }
    for (let i = -4; i <= 4; i++)
      a.box(i % 2 ? '#c55739' : '#eec984', x + i * 0.48, 2.83, z + 2.48, 0.475, 0.09, 1.37, 0.3)
  }
  for (let i = 0; i < 320; i++) {
    const x = a.rand() * 58 - 29,
      z = a.rand() * 44 - 22
    if (Math.abs(x) < 4 || pond(x, z) < 1.02) continue
    a.blob(a.pick(['#d5904d', '#f3ac5c', '#b87948']), x, 0.049, z, 0.23, 0.11, 0.16)
    if (i % 3 === 0)
      for (let k = 0; k < 5; k++)
        a.beam(
          '#a9a648',
          [x, 0.04, z],
          [x + a.rand() - 0.5, 0.2 + a.rand() * 0.44, z + a.rand() - 0.5],
          0.082,
          0,
        )
  }
  for (let i = 0; i < 32; i++) {
    const side = i % 2 ? 1 : -1,
      z = a.rand() * 52 - 26,
      x = a.rand() * 60 - 30
    if (Math.abs(z - 6) > 7) {
      a.blob('#e5a959', side * 34, -0.32, z, 3, 2 + a.rand() * 4, 3)
      a.land.block(side * 34, z, 5, 5)
    }
    if (Math.abs(x + 15) > 7) {
      a.blob('#f3b969', x, -0.4, side * 29, 3, 2 + a.rand() * 3, 3)
      a.land.block(x, side * 29, 5, 5)
    }
  }
}
