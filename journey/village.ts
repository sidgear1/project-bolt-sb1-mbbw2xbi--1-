import * as T from 'three'
import { Art } from './art'
import { bridges, river, width } from './terrain'

const timber = '#873f2a',
  gold = '#ffc863',
  dark = '#482b29',
  ivory = '#fff0c1'
function lantern(a: Art, x: number, y: number, z: number) {
  a.beam(dark, [x, y, z], [x, y + 0.55, z], 0.024)
  a.post('#d84028', x, y, z, 0.19, 0.39)
  for (const s of [-1, 1]) a.post(gold, x, y + s * 0.2, z, 0.135, 0.067)
  a.post('#f78536', x, y - 0.31, z, 0.04, 0.18)
}

// Curved tile courses climb to the ridge, flaring up at each corner.
function roof(a: Art, x: number, y: number, z: number, w: number, d: number, tile: string) {
  const pos: number[] = [],
    colors: number[] = []
  const n = Math.ceil(w / 0.33),
    steps = 5
  const p = (u: number, v: number, s: number) => {
    const curl = Math.pow(Math.abs(u), 4)
    return [
      x + u * (w * 0.5 - v * 0.51),
      y + v * v * d * 0.215 + v * 0.29 + curl * (0.56 - v * 0.34),
      z + s * d * 0.5 * (1 - v),
    ]
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const u = (2 * i) / n - 1,
        r = (2 * (i + 1)) / n - 1
      const color = new T.Color(tile).multiplyScalar(0.87 + a.rand() * 0.23)
      for (let j = 0; j < steps; j++) {
        const v = j / steps,
          t = (j + 1) / steps
        const l1 = p(u, v, s),
          l2 = p(u, t, s),
          r1 = p(r, v, s),
          r2 = p(r, t, s)
        pos.push(...l1, ...r1, ...l2, ...l2, ...r1, ...r2)
        for (let k = 0; k < 6; k++) colors.push(...color.toArray())
        a.beam('#485668', l1, l2, 0.061)
        if (i === n - 1) a.beam('#485668', r1, r2, 0.06)
      }
      const l = p(u, 0, s),
        h = p(r, 0, s)
      a.beam('#f3d9aa', l, h, 0.084)
      a.beam('#365d5b', [l[0], l[1] - 0.16, l[2]], [h[0], h[1] - 0.16, h[2]], 0.115)
      a.beam('#273449', p(u, 1, s), p(r, 1, s), 0.14)
    }
    const ridge = p(s, 1, s)
    a.beam('#354051', ridge, [ridge[0] + s * 0.31, ridge[1] + 0.28, z], 0.14)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true }),
  )
  mesh.castShadow = mesh.receiveShadow = true
  a.scene.add(mesh)
}

function house(a: Art, x: number, z: number, w = 7, d = 4, sign = '', walls = '#ffe3af') {
  a.land.block(x, z + 0.25, w + 0.3, d + 1)
  a.shade(x, z, w * 0.94, d * 1.1)
  const front = z + d / 2
  a.box('#978e7c', x, 0.18, z, w + 0.45, 0.4, d + 0.38)
  a.box(walls, x, 1.58, z, w, 2.52, d)
  a.box('#77412f', x, 2.87, z, w + 0.52, 0.35, d + 0.46)
  a.box('#9b5736', x, 0.42, front + 0.42, w + 0.4, 0.22, 1.12)
  a.box('#c09569', x, 0.2, front + 1, w * 0.5, 0.34, 0.45)
  for (const side of [-1, 1]) {
    a.box(timber, x + side * w * 0.49, 1.57, z, 0.19, 2.6, d + 0.15)
    for (let j = -1; j <= 1; j++)
      a.box('#ecd5a2', x + side * w * 0.5, 1.67, z + j * d * 0.32, 0.09, 1.86, d * 0.27)
    lantern(a, x + side * (w * 0.5 - 0.27), 2.2, front + 0.85)
    for (const k of [-0.32, 0, 0.32]) {
      a.box(timber, x + k * w, 1.69, z + side * d * 0.5, w * 0.275, 1.87, 0.11)
      for (let i = -1; i <= 1; i++)
        for (let j = 0; j < 4; j++)
          a.box(
            k === 0 ? '#ffeac1' : ivory,
            x + k * w + i * 0.083 * w,
            1.13 + j * 0.37,
            z + side * (d * 0.5 + 0.055),
            w * 0.071,
            0.322,
            0.07,
          )
    }
    for (const k of [-0.48, -0.16, 0.16, 0.48]) {
      a.post(timber, x + k * w, 1.63, z + side * (d * 0.5 + 0.36), 0.12, 2.54)
      a.post('#43816a', x + k * w, 2.68, z + side * (d * 0.5 + 0.36), 0.17, 0.23)
    }
  }
  roof(a, x, 3.04, z, w + 1.65, d + 1.75, a.pick(['#293647', '#31394d', '#39465b']))
  if (sign) a.sign(sign, x, 2.59, front + 0.97, 2.28)
}

export function tree(a: Art, x: number, z: number, size: number, kind: 'pink' | 'pine' | 'green' | 'fruit') {
  const r = a.rand,
    h = size
  a.land.block(x, z, size * 0.27, size * 0.27)
  a.shade(x, z, h * 0.67, h * 0.48)
  a.shade(x, z, h * 0.35, h * 0.23, 0.49)
  a.beam('#664029', [x, -0.1, z], [x - 0.12, h * 0.63, z], h * 0.085, 0.55)
  for (let i = 0; i < 4; i++)
    a.beam(
      '#775031',
      [x + Math.sin(i * 1.57) * 0.48, 0.04, z + Math.cos(i * 1.57) * 0.44],
      [x, h * 0.19, z],
      0.11,
      0.7,
    )
  if (kind === 'pine') {
    for (let j = 0; j < 4; j++)
      a.post(
        ['#245e4b', '#317355', '#418450', '#679f56'][j],
        x,
        h * (0.46 + j * 0.19),
        z,
        h * (0.31 - j * 0.04),
        h * 0.51,
        0,
      )
    return
  }
  const shades =
    kind === 'pink'
      ? ['#e0758b', '#fe96a5', '#ffb8bd', '#ffcfcb']
      : ['#438245', '#67a844', '#8bbb46', '#b7d952']
  for (let i = 0; i < 8; i++) {
    const t = i * 2.39,
      dist = i < 6 ? h * (0.19 + r() * 0.13) : h * 0.095
    const px = x + Math.sin(t) * dist,
      pz = z + Math.cos(t) * dist,
      py = h * (0.68 + r() * 0.14 + (i >= 6 ? 0.18 : 0))
    a.beam('#663526', [x - 0.1, h * 0.3, z], [px, py, pz], h * 0.052, 0.5)
    a.blob(shades[i % 2], px, py - 0.22, pz, h * 0.286, h * 0.235, h * 0.279)
    a.blob(shades[(i % 2) + 1], px + 0.04, py + 0.15, pz, h * 0.275, h * 0.216, h * 0.286)
    a.blob(shades[2 + (i % 2)], px - 0.13, py + h * 0.144, pz - 0.1, h * 0.189, h * 0.142, h * 0.187)
    for (let j = 0; j < 3; j++) {
      const angle = r() * 6.28,
        xx = px + Math.sin(angle) * h * 0.235,
        zz = pz + Math.cos(angle) * h * 0.235
      if (kind === 'fruit') a.blob('#ef4c27', xx, py + 0.15, zz, 0.128)
      else if (kind === 'pink') a.blob('#ffe1ce', xx, py + h * 0.15, zz, 0.105, 0.07, 0.112)
    }
  }
  if (kind === 'pink') {
    for (let i = 0; i < 24; i++) {
      const angle = r() * 6.28,
        dist = h * (0.26 + r() * 0.24)
      const px = x + Math.sin(angle) * dist,
        pz = z + Math.cos(angle) * dist
      a.blob(i % 2 ? '#ff9da7' : '#ffc0bd', px, h * (0.78 + r() * 0.19), pz, h * 0.09, h * 0.091, h * 0.1)
    }
    const g = a.ground
    for (let i = 0; i < 155; i++) {
      const t = r() * 6.28,
        d = r() * h * 0.89
      g.fillStyle = a.pick(['#f0909b', '#ffc3c4', '#fff4d8'])
      g.fillRect(x + Math.sin(t) * d, z + Math.cos(t) * d, 0.045 + r() * 0.11, 0.075)
    }
  }
}

function stall(a: Art, x: number, z: number, fruit: boolean) {
  a.land.block(x, z, 4.7, 2.55)
  a.shade(x, z, 3.9, 2.25)
  a.box(timber, x, 0.52, z, 4.56, 1, 2.43)
  for (let i = 0; i < 10; i++) a.box('#c27a44', x - 2.04 + i * 0.46, 0.57, z + 1.21, 0.42, 0.88, 0.08)
  a.box('#f5b765', x, 1.02, z, 4.78, 0.14, 2.58)
  for (const s of [-1, 1]) for (const k of [-1, 1]) a.post(dark, x + 2.18 * s, 1.54, z + k, 0.08, 3.06)
  for (let i = -5; i <= 5; i++) {
    const c = i % 2 ? '#fff2cd' : fruit ? '#d84a36' : '#33877c'
    a.box(c, x + i * 0.474, 2.9, z - 0.21, 0.48, 0.12, 2.84, 0.24)
    a.box(c, x + i * 0.474, 2.39, z + 1.17, 0.47, 0.42, 0.088)
    a.blob(c, x + i * 0.474, 2.21, z + 1.17, 0.253, 0.146, 0.094)
  }
  for (let i = 0; i < 4; i++) {
    const bx = x - 1.6 + i * 1.06
    a.box('#815135', bx, 1.14, z + 0.72, 0.96, 0.2, 0.96)
    for (let j = 0; j < 9; j++)
      a.blob(
        (fruit ? ['#ec4524', '#f69918', '#afce38', '#8f466a'] : ['#fcf1d8', '#92bf62', '#ffc6b0', '#ffde89'])[
          i
        ],
        bx + ((j % 3) - 1) * 0.29,
        1.32 + a.rand() * 0.09,
        z + 0.72 + (Math.floor(j / 3) - 1) * 0.29,
        0.166,
        0.178,
        0.174,
      )
  }
  a.sign(fruit ? '과일' : '떡집', x, 2.76, z + 1.33, 1.77)
}

function jar(a: Art, x: number, z: number, r = 0.41) {
  a.shade(x, z, r * 1.5)
  a.post('#663821', x, r * 0.7, z, r * 0.72, r * 1.45, 1.32)
  a.post('#874633', x, r * 1.61, z, r * 0.96, r * 0.54, 0.76)
  a.post('#402d2a', x, r * 1.94, z, r * 0.8, r * 0.16)
  a.post('#66402d', x, r * 2.07, z, r * 0.66, r * 0.13)
}

function fence(a: Art, x: number, z: number, length: number, alongZ = false) {
  const dx = alongZ ? 0 : 1,
    dz = 1 - dx
  a.land.block(x + (dx * length) / 2, z + (dz * length) / 2, dx * length + 0.15, dz * length + 0.15)
  for (let i = 0; i <= length; i++) a.post('#97532e', x + dx * i, 0.47, z + dz * i, 0.083, 0.94)
  for (const y of [0.35, 0.74]) a.beam('#d99553', [x, y, z], [x + dx * length, y, z + dz * length], 0.081)
}

function bridge(a: Art, z: number) {
  const x = river(z),
    color = z === 0 ? '#c73b21' : '#894735'
  for (let i = 0; i <= 20; i++) {
    const t = i / 10 - 1,
      px = x + t * 4.15,
      y = 0.54 * (1 - t * t)
    a.box(i % 2 ? '#c68554' : '#d59860', px, y - 0.055, z, 0.413, 0.18, 3.28, 0, 0, -t * 0.26)
    for (const s of [-1, 1]) {
      const pz = z + 1.47 * s
      if (i % 4 === 0) {
        a.post(color, px, y + 0.55, pz, 0.128, 1.19)
        a.post(gold, px, y + 1.17, pz, 0.134, 0.09)
        a.blob('#403043', px, y + 1.32, pz, 0.13, 0.2, 0.13)
      }
      if (i < 20)
        for (const h of [0.35, 0.94])
          a.beam(
            color,
            [px, y + h, pz],
            [px + 0.416, 0.54 * (1 - (t + 0.1) ** 2) + h, pz],
            h > 0.5 ? 0.097 : 0.052,
          )
    }
  }
}

export function pavilion(a: Art, x: number, z: number, bell = false, title = '시간의 문') {
  const w = bell ? 4.7 : 5.8
  if (bell) a.land.block(x, z, w, 3.4)
  else for (const i of [-1, 1]) a.land.block(x + i * w * 0.42, z, 0.4, 3.22)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const bx = x + w * s * 0.42,
        bz = z + t * 1.39
      a.post('#9b3226', bx, 1.75, bz, 0.21, 3.5)
      a.post('#a8977b', bx, 0.28, bz, 0.33, 0.56)
      a.post('#327469', bx, 3.13, bz, 0.32, 0.49)
    }
    lantern(a, x + 1.33 * s, 2.29, z + 1.56)
  }
  a.box('#26635a', x, 3.41, z, w, 0.3, 3.61)
  a.box('#bd4a2d', x, 3.64, z, w + 0.26, 0.16, 3.85)
  roof(a, x, 3.81, z, w + 1.64, 4.79, '#303949')
  if (bell) {
    // Suspend the bell in the front bay so it clears the eaves in the overhead view.
    const front = z + 1.45
    a.post(dark, x, 2.73, front, 0.105, 1.62)
    a.post('#ad6b29', x, 1.34, front, 0.78, 1.58, 0.71)
    a.post('#f5b948', x, 0.56, front, 0.91, 0.21)
    a.post(gold, x, 1.92, front, 0.65, 0.11)
    a.post(gold, x, 0.88, front, 0.79, 0.08)
    a.blob('#673e24', x, 0.33, front, 0.19)
    a.sign('종각', x, 3.62, z + 2.55, 1.7)
  } else a.sign(title, x, 3.45, z + 2.55, 2.5)
}

function lights(a: Art, x: number, z: number, length: number) {
  const pos = (t: number) => [x + length * t, 3.8 - Math.sin(t * Math.PI) * 0.74, z]
  for (const s of [0, 1]) {
    a.post(timber, x + s * length, 1.92, z, 0.079, 3.84)
    a.post(gold, x + s * length, 3.83, z, 0.107, 0.18)
    a.land.block(x + s * length, z, 0.17, 0.17)
  }
  for (let i = 0; i < 8; i++) {
    a.beam(dark, pos(i / 8), pos((i + 1) / 8), 0.022)
    const [px, y, pz] = pos((i + 0.5) / 8)
    a.beam(timber, [px, y, pz], [px, y - 0.19, pz], 0.024)
    a.blob(i % 2 ? '#ef5f39' : '#ffce67', px, y - 0.36, pz, 0.235, 0.287, 0.235)
    for (const dy of [-0.61, -0.12]) a.post(timber, px, y + dy, pz, 0.125, 0.061)
    a.post('#c1371d', px, y - 0.736, pz, 0.034, 0.206)
  }
}

function flowers(a: Art, x: number, z: number) {
  const rand = a.rand
  a.post('#834829', x, 0.25, z, 0.34, 0.5, 1.32)
  a.post('#ac5931', x, 0.48, z, 0.47, 0.12)
  a.post('#573422', x, 0.55, z, 0.4, 0.06)
  a.shade(x, z, 0.67)
  for (let i = 0; i < 16; i++) {
    const t = i * 2.39,
      px = x + Math.sin(t) * 0.32,
      pz = z + Math.cos(t) * 0.32
    a.blob(i % 2 ? '#428348' : '#78a442', px, 0.63, pz, 0.193, 0.165, 0.172)
    a.blob(i % 3 ? '#ffe59c' : '#f27063', px, 0.745 + rand() * 0.1, pz, 0.105, 0.094, 0.1)
  }
}

export function village(a: Art) {
  const rand = a.rand
  for (const z of bridges) bridge(a, z)
  house(a, -0.42, -7.12, 6.65, 4.2, '찻집')
  house(a, -12.1, -11, 8.35, 4.36)
  house(a, -30, 6.7, 7.7, 4.6, '사랑채')
  house(a, -28, -22.3, 8.2, 4.65)
  house(a, 24.3, -8, 7.4, 4.42, '도자기')
  house(a, 24, 5.55, 6.5, 4.5, '서당')
  house(a, 25, 21.6, 7.8, 4.4)
  house(a, -13.6, 21.75, 7.7, 4.53)
  house(a, 25, -22, 8, 4.6)
  house(a, -28, 21.6, 7.5, 4.1)
  house(a, -0.1, 21.8, 6.7, 4.3)
  stall(a, -13, -5.18, true)
  stall(a, -11, 6.1, false)
  pavilion(a, 13, -5.95)
  pavilion(a, -11, -21.5, true)
  for (const [x, z, r] of [
    [-18, -4, 0.56],
    [-17, -4, 0.39],
    [-17.5, -3, 0.43],
    [-17.5, 11, 0.59],
    [-16.4, 11, 0.38],
    [3.46, -5.18, 0.41],
    [-25, 8, 0.57],
    [-25, 7, 0.45],
    [1, 15, 0.53],
    [25, 8.9, 0.55],
    [26, 9, 0.5],
    [28, -5, 0.56],
    [27, -5, 0.39],
    [28, -4, 0.36],
    [21.4, -5, 0.54],
    [22, -4, 0.45],
    [21, -4, 0.37],
  ])
    jar(a, x, z, r)

  // A stone well with its bucket and windlass.
  a.land.block(-20, 4.65, 2.1, 2.1)
  a.post('#3a9699', -20, 0.72, 4.65, 0.85, 0.28)
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6
    a.box(i % 2 ? '#a4937d' : '#b8ab92', -20 + Math.sin(t), 0.51, 4.65 + Math.cos(t), 0.52, 1.02, 0.37, 0, t)
  }
  for (const s of [-1, 1]) a.post(timber, -20 + s, 1.61, 4.65, 0.096, 2.25)
  a.beam(dark, [-21.45, 2.44, 4.65], [-18.6, 2.44, 4.65], 0.107)
  a.post('#91613a', -20, 1.9, 4.65, 0.028, 1.01)
  a.post('#cc8241', -20, 1.37, 4.65, 0.22, 0.38, 1.32)
  for (let i = 0; i < 10; i++)
    a.box(i % 2 ? '#b1764a' : '#d09154', 9.29 + i * 0.32, 0.09, 12, 0.31, 0.18, 2.4)
  for (const s of [-1, 1]) a.post(timber, 9.52, 0.23, 12 + s * 1.14, 0.12, 0.87)
  for (const [x, z, s] of [
    [-17.35, -7.1, 4.8],
    [1.65, 7, 4.45],
    [-16.8, 6.1, 3.54],
    [-8.75, -6.9, 3.47],
    [-1.4, -12.27, 3.65],
    [-15, -21, 4.7],
    [-31, 12, 4.1],
    [12.35, 6.4, 4.5],
    [21, 14, 4.8],
    [20.7, -13, 3.25],
    [33, -4, 4.35],
    [-9, 15, 2.85],
    [-2, 25, 4.75],
    [13, -22, 4.6],
    [29, 23, 4],
  ]) {
    tree(a, x, z, s, 'pink')
  }
  for (const [x, z, s] of [
    [-1.6, 12.4, 3.7],
    [-19.4, -11, 5],
    [-25, 12.2, 3.87],
    [17, 22, 3.4],
    [32, 13, 4],
    [33, -10, 4.4],
    [12, -12, 4.5],
    [-34, -3, 3.42],
    [-24, -16, 3.4],
    [1.8, -19, 4.4],
    [-20, 19, 3.5],
    [-18, 14, 3.7],
  ]) {
    tree(a, x, z, s, 'green')
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) tree(a, -32 + 3.46 * i, -12.8 + j * 4.44, 3.06 + rand() * 0.45, 'fruit')
  for (const [x, z, l] of [
    [-33.8, -15, 10],
    [-33.8, -3.3, 4],
    [-26.5, -3.3, 2],
    [-18, 14, 7],
    [20, -14, 8],
    [-19.6, -14, 9],
    [20, 14.4, 6],
    [-17, -7.65, 6],
    [-1.2, 10, 3],
  ])
    fence(a, x, z, l)
  fence(a, -34, -15, 11, true)
  fence(a, -19, 6, 6, true)
  fence(a, 20, 4, 5, true)
  for (const [x, z] of [
    [-18.1, 8.15],
    [32, 4],
    [-32, -26],
    [21, -26],
  ]) {
    for (let i = 0; i < 3; i++) {
      a.box('#9b6133', x + i * 1.09, 0.025, z, 0.92, 0.07, 5)
      for (let j = 0; j < 8; j++) {
        const pz = z + 2.25 - j * 0.64
        a.blob('#529238', x + i * 1.09, 0.18, pz, 0.42, 0.3, 0.34)
        a.blob(i === 1 ? '#e98435' : '#a6ce48', x + i * 1.09, 0.33, pz, 0.29, 0.26, 0.27)
      }
    }
  }

  for (let i = 0; i < 150; i++) {
    const z = rand() * 65 - 32,
      s = rand() < 0.5 ? -1 : 1,
      x = river(z) + s * (width(z) + rand() * 0.34 - 0.17)
    if (bridges.some((b) => Math.abs(z - b) < 2)) continue
    a.blob(
      a.pick(['#a59c7d', '#899079', '#c1ab84']),
      x,
      0.06,
      z,
      0.21 + rand() * 0.38,
      0.13 + rand() * 0.37,
      0.34 + rand() * 0.19,
    )
    if (rand() < 0.43) {
      const px = x - 0.74 * s
      a.post('#6cae48', px, 0.043, z, 0.29, 0.046)
      a.post('#489256', px - 0.31, 0.043, z + 0.25, 0.19, 0.046)
      if (rand() < 0.41) a.blob('#ffb8ae', px, 0.16, z, 0.144, 0.158, 0.146)
    }
  }
  lights(a, -7.97, -4.95, 5.51)
  lights(a, 14.7, 7.2, 5.68)
  lights(a, -24.95, 12.44, 6.12)
  for (const [x, z] of [
    [-16.25, -3.75],
    [-9.88, -4.3],
    [-13.91, 7.36],
    [-8.26, 7.13],
    [2.5, -4.1],
    [-3.4, -4.15],
    [2.25, 2.04],
    [11.3, -4.34],
    [14.87, -4.3],
    [-24.72, 7.8],
    [-15, 18.9],
  ])
    flowers(a, x, z)
  for (let i = 0; i < 640; i++) {
    const x = rand() * 75 - 37.5,
      z = rand() * 57 - 28.5
    if (
      Math.abs(x - river(z)) < width(z) + 0.39 ||
      bridges.some((b) => Math.abs(z - b) < 2.33) ||
      [-22, -5, 17, 30].some((k) => Math.abs(x - k) < 2.4) ||
      !a.land.walkable(x, z) ||
      a.besideRoad(x, z)
    )
      continue
    const flower = a.pick(['#fff9ce', '#ffd83d', '#fff3e4', '#fb8382', '#ed916e', '#ddacff'])
    if (rand() < 0.19 && Math.abs(z) > 3.15) {
      a.shade(x, z, 1.31)
      a.blob('#478440', x, 0.31, z, 0.81, 0.62, 0.7)
      a.blob('#86bc43', x + 0.31, 0.5, z, 0.59, 0.56, 0.58)
      a.blob('#a0c843', x - 0.39, 0.33, z + 0.3, 0.52, 0.45, 0.46)
    }
    for (let j = 0; j < 7; j++) {
      const px = x + rand() * 1.7 - 0.85,
        pz = z + rand() * 1.4 - 0.7
      a.post(a.pick(['#74a33e', '#86ab3a', '#b9ce53']), px, 0.095, pz, 0.086, 0.18 + rand() * 0.25, 0)
      if (j % 2 === 0) a.blob(flower, px, 0.232, pz, 0.092, 0.084, 0.093)
    }
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 32; i++) {
      const x = -42 + i * 2.7
      if (Math.abs(x - 6) > 4) tree(a, x, s * (29 + rand() * 4), 3.7 + rand() * 4, 'pine')
      if (i < 26) tree(a, s * (38 + rand() * 3), -33 + i * 2.66, 4 + rand() * 3, 'pine')
      if (i % 2 === 0) {
        a.blob('#698c69', x, 0.5, s * 37, 6, 3 + rand() * 5, 5)
        a.blob('#698c69', s * 45, 0.5, x, 5, 4 + rand() * 3, 6)
      }
    }
}
