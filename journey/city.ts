import * as T from 'three'
import { Art } from './art'
import { avenues, cityBlocks, roadWidth, streets, type Building } from './cityPlan'
import { tree } from './village'

const white = '#fff6db',
  steel = '#33485d',
  silver = '#becfd2',
  glass = '#305776'
const blossom = ['#fc8998', '#fff3d4', '#ffc035', '#ff5378', '#ffcbcd']

function paving(a: Art) {
  const g = a.ground
  const rect = (c: string, x: number, z: number, w: number, d: number) => {
    g.fillStyle = c
    g.fillRect(x - w / 2, z - d / 2, w, d)
  }
  rect('#bcb7aa', 0, 0, 112, 88)
  for (let i = -54; i <= 54; i++)
    for (let j = -42; j <= 42; j++) {
      rect(
        a.pick(['#ded7c9', '#e4dece', '#e2dbce', '#d8d1c7', '#e8e2d5']),
        i + (j % 2) * 0.5,
        j,
        0.982,
        0.979,
      )
    }
  // Step out from the station onto tactile paving and marked crossings.
  const asphalt = '#576579'
  const half = roadWidth / 2
  for (const vertical of [false, true]) {
    g.save()
    if (vertical) g.rotate(-Math.PI / 2)
    for (const z of vertical ? avenues : streets) {
      rect('#eeeee5', 0, z, 116, roadWidth + 0.52)
      rect(asphalt, 0, z, 116, roadWidth)
      for (const side of [-1, 1]) {
        rect('#dba346', 0, z + side * (half + 0.64), 116, 0.35)
        for (let i = -56; i < 56; i += 0.3) rect('#f3c058', i, z + side * (half + 0.64), 0.27, 0.29)
        rect('#ffc66c', 0, z + side * 0.104, 116, 0.078)
        rect('#e6e3d8', 0, z + side * (half - 0.24), 116, 0.08)
        for (let i = -51; i < 55; i += 9) {
          rect('#2f4055', i, z + side * (half - 0.105), 0.68, 0.17)
          for (let j = -3; j <= 3; j++) rect('#879395', i + j * 0.09, z + side * (half - 0.105), 0.042, 0.16)
        }
      }
    }
    g.restore()
  }
  function crossing(x: number, z: number, vertical: boolean) {
    g.save()
    g.translate(x, z)
    if (vertical) g.rotate(Math.PI / 2)
    rect(asphalt, 0, 0, 2.96, roadWidth)
    for (let i = -4; i <= 4; i++) rect('#fffcef', 0, i * 0.674, 2.55, 0.379)
    for (const s of [-1, 1]) {
      rect('#f1bb47', 0, s * (half + 0.42), 2.57, 0.32)
      rect('#fcfaf1', s * 1.83, -s * 1.57, 0.15, 2.8)
    }
    g.restore()
  }
  for (const z of streets) {
    for (const x of avenues) {
      rect(asphalt, x, z, 8.85, roadWidth)
      rect(asphalt, x, z, roadWidth, 8.85)
      for (const s of [-1, 1]) {
        crossing(x + 5.23 * s, z, false)
        crossing(x, z + 5.23 * s, true)
      }
    }
    crossing(0, z, false)
  }
  for (const x of avenues) crossing(x, 16, true)
  for (const x of [-35, -8, 8, 35])
    for (const z of streets)
      for (const d of [-1, 1]) {
        g.save()
        g.translate(x, z + d * 1.6)
        g.scale(d, d)
        rect('#e6ece9', 0, 0, 1.4, 0.15)
        g.fillStyle = '#e6ece9'
        g.beginPath()
        g.moveTo(0.4, -0.44)
        g.lineTo(1.09, 0)
        g.lineTo(0.4, 0.44)
        g.fill()
        g.restore()
      }
  for (const [x, z, w, d] of [
    [-32, 17, 18, 12],
    [0.1, 17, 14, 9],
    [-22, -27, 8, 11],
    [19, -27, 7, 9],
    [-32, -11, 15, 4],
    [32, -11, 15, 4],
  ]) {
    g.beginPath()
    g.roundRect(x - w / 2, z - d / 2, w, d, 1.7)
    g.fillStyle = '#98c465'
    g.fill()
  }
  g.beginPath()
  g.arc(-31, 17, 4.55, 0, Math.PI * 2)
  g.fillStyle = '#e8cc9e'
  g.fill()
  rect('#e8cc9e', -31, 17, 2, 13)
  rect('#e8cc9e', -31, 17, 18, 2)
  for (const x of avenues) {
    rect('#e2dbce', x, 27, 6.45, 7)
    rect('#e8e4d3', x, 23.5, 6.6, 0.24)
    rect('#f1bb47', x, 23.94, 7.9, 0.26)
    for (const step of [-2, -1, 0, 1, 2]) {
      a.post(steel, x + step * 1.35, 0.361, 23.7, 0.1, 0.72)
      a.post('#ffba32', x + step * 1.35, 0.58, 23.7, 0.111, 0.098)
      a.land.block(x + step * 1.35, 23.7, 0.16, 0.16)
    }
  }
  rect('#ec987a', 0, 25.9, 112, 2.4)
  for (let x = -55; x < 56; x += 2) rect('#ffe7c0', x, 25.9, 1.2, 0.09)
  for (let i = 0; i < 50000; i++)
    rect(a.rand() < 0.5 ? '#5c441f12' : '#ffffe926', a.rand() * 102 - 51, a.rand() * 68 - 36, 0.084, 0.055)
  rect('#42b5cb', 0, 36.8, 112, 14.4)
  a.box('#48b2d0', 0, -0.08, 54, 170, 0.1, 20)
  for (let j = 0; j < 800; j++) {
    rect(
      a.pick(['#b3eced', '#61d8e6', '#34a4c5']),
      a.rand() * 104 - 52,
      30 + a.rand() * 14,
      a.rand() * 1.25,
      0.04 + a.rand() * 0.09,
    )
  }
}

function board(
  a: Art,
  x: number,
  y: number,
  z: number,
  width: number,
  h: number,
  bg: string,
  title: string,
  fg = white,
  tilt = -0.46,
) {
  const canvas = document.createElement('canvas')
  canvas.height = 128
  canvas.width = Math.round((width / h) * 128)
  const g = canvas.getContext('2d')!
  g.fillStyle = bg
  g.fillRect(0, 0, canvas.width, 128)
  g.fillStyle = fg
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = '900 83px "Malgun Gothic","Noto Sans KR",sans-serif'
  g.fillText(title, canvas.width / 2, 67, canvas.width * 0.91)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const face = new T.Mesh(new T.PlaneGeometry(width, h), new T.MeshBasicMaterial({ map }))
  face.position.set(x, y, z)
  face.rotation.x = tilt
  a.scene.add(face)
  return face
}

function flowers(a: Art, x: number, y: number, z: number, width = 1.25) {
  a.box('#ac5d45', x, y + 0.19, z, width, 0.38, 0.53)
  a.box('#e08f62', x, y + 0.365, z, width + 0.07, 0.11, 0.58)
  const c = a.pick(blossom)
  for (let i = 0; i < width * 5; i++) {
    const px = x - width * 0.43 + a.rand() * width * 0.86
    const lz = z + a.rand() * 0.27 - 0.135
    const h = y + 0.44 + a.rand() * 0.17
    a.blob(a.pick(['#62944d', '#3a844f', '#81b13e']), px, h, lz, 0.21, 0.195, 0.2)
    a.blob(a.rand() < 0.24 ? white : c, px, h + 0.154, lz + 0.046, 0.113, 0.098, 0.109)
  }
}

function awning(a: Art, x: number, y: number, z: number, w: number, c: string) {
  const n = 2 * Math.ceil(w * 1.06) + 1
  for (let i = 0; i < n; i++) {
    const px = x + w * ((i + 0.5) / n - 0.5)
    const color = i % 2 ? white : c
    a.box(color, px, y, z + 0.59, w / n, 0.105, 1.32, 0.37)
    a.box(color, px, y - 0.34, z + 1.18, w / n, 0.24, 0.093)
    a.blob(color, px, y - 0.45, z + 1.19, (w / n) * 0.52, 0.094, 0.048)
  }
}

function building(a: Art, b: Building) {
  const group = new T.Group()
  const { x, front: z, width: w, depth: d, floors, name, wall, accent: c, style } = b
  const t = 3.88 + (floors - 1) * 2.65
  const mid = z - d / 2
  const office = style === 'office',
    museum = style === 'museum',
    cinema = style === 'cinema'
  const frame = style === 'cafe' || cinema ? '#503637' : steel
  a.land.block(x, mid, w, d + 0.42)
  a.shade(x, mid + 0.32, w * 0.89, d * 0.93, 0.48)
  a.box(wall, x, t / 2, mid, w, t, d)
  a.box('#bac1ba', x, 0.216, z, w, 0.43, 0.33)
  // Recessed display windows, sliding entry doors and shop-specific stock.
  const bay = (w - 2.36) / 2
  for (const s of [-1, 1]) {
    const px = x + s * (0.94 + bay / 2)
    a.box(frame, px, 1.42, z + 0.085, bay, 2.38, 0.21)
    a.box(glass, px, 1.43, z + 0.211, bay - 0.14, 2.12, 0.06)
    a.box('#6a98a5', px, 2.25, z + 0.262, bay - 0.14, 0.39, 0.06)
    a.box(white, px, 0.32, z + 0.27, bay + 0.09, 0.12, 0.43)
    a.box(frame, x + s * 0.43, 1.32, z + 0.112, 0.834, 2.61, 0.14)
    a.box('#497b8b', x + s * 0.43, 1.42, z + 0.212, 0.72, 2.18, 0.06)
    a.box('#f8df98', x + s * 0.122, 1.17, z + 0.279, 0.05, 0.44, 0.081)
    if (style === 'grocer' || name === '동네 서점' || name === '약국') {
      for (let shelf = 0; shelf < 3; shelf++) {
        const py = 0.59 + shelf * 0.43
        a.box(silver, px, py, z + 0.358, bay - 0.18, 0.07, 0.27)
        for (let i = 0; i < 8; i++) {
          const h = 0.2 + a.rand() * 0.17
          a.box(
            a.pick([white, '#fd9746', '#68c9ce', '#8bb958', '#fe7979']),
            px + (bay * (i - 3.5)) / 9,
            py + h / 2,
            z + 0.34,
            bay / 11,
            h,
            0.16,
          )
        }
      }
    } else if (style === 'cafe') {
      if (name === '꽃집') flowers(a, px, 0.36, z + 0.5, bay * 0.94)
      else {
        a.box('#a55b39', px, 0.81, z + 0.28, bay - 0.16, 0.86, 0.27)
        for (let j = -1; j < 2; j++) a.post(white, px + j * 0.55, 1.39, z + 0.369, 0.11, 0.29, 1.27)
      }
      a.post(steel, px, 2.19, z + 0.34, 0.034, 0.7)
      a.post('#ffbd43', px, 1.85, z + 0.36, 0.28, 0.24, 0.31)
      a.blob('#fff2ae', px, 1.74, z + 0.36, 0.165)
    } else {
      a.box('#87b3c2', px, 1.44, z + 0.29, 0.124, 1.48, 0.04, 0, 0, -0.38)
      a.box('#87b3c2', px + 0.22, 1.44, z + 0.29, 0.065, 1.48, 0.04, 0, 0, -0.38)
    }
    a.box(frame, px, 1.4, z + 0.483, 0.077, 2.31, 0.064)
    a.box(white, x + s * (w / 2 - 0.155), 1.37, z + 0.11, 0.286, 2.74, 0.244)
    if (museum) {
      a.post('#eee2be', px, 2, z + 0.9, 0.31, 4)
      a.post(white, px, 0.32, z + 0.9, 0.44, 0.64)
      a.post(white, px, 3.8, z + 0.9, 0.44, 0.4)
    }
  }
  a.box(c, x, 3.17, z + 0.285, w - 0.1, 1.18, 0.63)
  a.box(white, x, 3.87, z + 0.193, w, 0.15, 0.65)
  if (style === 'grocer') {
    for (const s of [-1, 1])
      a.box(s > 0 ? '#99cd41' : '#ffb334', x, 3.17 + s * 0.484, z + 0.639, w - 0.1, 0.145, 0.045)
  }
  const signZ = museum ? 1.42 : cinema ? 1.68 : 0.78
  if (museum || cinema) a.box(c, x, 3.19, z + signZ / 2, w, 1.05, signZ - 0.23)
  group.add(
    board(
      a,
      x,
      3.29,
      z + signZ,
      style === 'grocer' ? w * 0.65 : w - 0.36,
      style === 'grocer' ? 0.88 : 1.04,
      c,
      name,
    ),
  )
  if (style === 'cafe' || name === '동네 서점' || name === '분식') awning(a, x, 2.73, z, w - 0.3, c)
  if (name === '약국' || name === '우체국' || name === '편의점' || name === '호텔') {
    const px = x + w * 0.39
    a.box(c, px, 4.76, z + 0.93, 1.13, 1.24, 0.19)
    a.box(steel, px, 4.66, z + 0.38, 0.08, 0.08, 0.86)
    group.add(
      board(
        a,
        px,
        4.76,
        z + 1.23,
        1.04,
        1.2,
        white,
        name === '약국' ? '✚' : name === '편의점' ? '24' : name === '우체국' ? '✉' : 'H',
        c,
      ),
    )
  }
  if (cinema) for (let i = -13; i <= 13; i++) a.blob('#ffe077', x + i * 0.35, 2.74, z + 1.91, 0.083)
  const cols = Math.floor(w / 2.3)
  for (let f = 1; f < floors; f++) {
    const py = 2.57 + f * 2.65
    for (let i = 0; i < cols; i++) {
      const px = x + w * ((i + 0.5) / cols - 0.5)
      const width = office ? w / cols - 0.19 : w / cols - 0.65
      a.box(white, px, py, z + 0.039, width + 0.125, 1.82, 0.14)
      a.box(a.pick(['#46708a', '#6492ac', '#52788a', '#385871']), px, py, z + 0.113, width, 1.66, 0.08)
      a.box('#92bbc7', px, py + 0.5, z + 0.162, width, 0.47, 0.03)
      a.box(silver, px, py, z + 0.18, 0.077, 1.66, 0.065)
      a.box(white, px, py - 0.896, z + 0.14, width + 0.22, 0.118, 0.41)
      if (!office && i !== 1 && a.rand() < 0.35) flowers(a, px, py - 0.88, z + 0.35, width * 0.82)
      if (style === 'apartment') {
        a.box(silver, px, py - 0.91, z + 0.4, width + 0.12, 0.188, 0.95)
        a.box('#819db0', px, py - 0.51, z + 0.814, width, 0.7, 0.07)
      }
    }
    if (office || style === 'apartment') a.box(c, x, py + 1.13, mid, w + 0.071, 0.156, d + 0.089)
    if (wall === '#c56b50' || cinema)
      for (let j = 0; j < 20; j++) {
        a.box(
          '#d58565',
          x + (a.rand() - 0.5) * (w - 0.45),
          py + Math.round((a.rand() - 0.5) * 12) * 0.18,
          z + 0.014,
          0.32,
          0.116,
          0.032,
        )
      }
  }
  a.box(white, x, t, mid, w + 0.133, 0.173, d + 0.18)
  a.box(office ? '#7295a0' : '#788e85', x, t + 0.11, mid, w - 0.26, 0.12, d - 0.25)
  for (const s of [-1, 1]) {
    a.box(wall, x, t + 0.313, mid + s * (d / 2 - 0.09), w, 0.45, 0.18)
    a.box(wall, x + s * (w / 2 - 0.09), t + 0.313, mid, 0.18, 0.45, d)
  }
  if (style === 'cafe' || name === '김밥' || name === '동네 서점' || museum) {
    for (let i = -1; i <= 1; i++) flowers(a, x + i * w * 0.29, t + 0.18, mid + d * 0.34, w * 0.285)
    for (const s of [-1, 1]) {
      const px = x + w * 0.33 * s
      a.post('#a65633', px, t + 0.52, mid - 0.97, 0.41, 0.69, 1.22)
      a.post('#724733', px, t + 1.02, mid - 0.97, 0.093, 0.68)
      a.blob('#52904a', px, t + 1.58, mid - 0.97, 0.74, 0.72, 0.69)
      a.blob('#85b745', px - 0.11, t + 1.91, mid - 0.91, 0.54, 0.51, 0.5)
    }
    for (let j = 0; j < 7; j++) a.box('#c59161', x, t + 0.189, mid - 0.89 + j * 0.34, w * 0.44, 0.054, 0.295)
  } else
    for (let i = 0; i < 2; i++) {
      const px = x - w * 0.29 + i * 1.52
      a.box('#d2d2c9', px, t + 0.65, mid - 1, 1.3, 1, 1.44)
      a.post(steel, px, t + 1.16, mid - 1, 0.46, 0.085)
      for (let blade = 0; blade < 3; blade++)
        a.box('#70808a', px, t + 1.21, mid - 1, 0.116, 0.02, 0.78, 0, blade * 1.04)
    }
  if (museum) {
    for (const [color, r, dz] of [
      [c, 1.48, 0.44],
      [white, 1.32, 0.56],
    ] as const)
      a.beam(color, [x, 5.48, z + 0.18], [x, 5.48, z + dz], r)
    for (let i = 0; i < 12; i++) {
      const p = (i * Math.PI) / 6
      a.blob(c, x + Math.sin(p) * 1.088, 5.48 + Math.cos(p) * 1.088, z + 0.58, 0.068)
    }
    a.beam(c, [x, 5.48, z + 0.61], [x - 0.55, 5.87, z + 0.61], 0.068)
    a.beam(c, [x, 5.48, z + 0.61], [x + 0.42, 6.21, z + 0.61], 0.054)
  }
  a.flush(group)
  a.scene.add(group)
}

function bench(a: Art, x: number, z: number) {
  a.land.block(x, z, 2.09, 0.57)
  a.shade(x, z, 1.57, 0.61)
  for (const s of [-1, 1]) a.box(steel, x + s * 0.82, 0.28, z, 0.12, 0.56, 0.52)
  for (let j = -1; j <= 1; j++) a.box('#bf7445', x, 0.544, z + 0.191 * j, 2.12, 0.083, 0.162)
  for (const s of [-1, 1]) {
    a.box(steel, x + s * 0.82, 0.77, z - 0.25, 0.083, 0.65, 0.084)
    a.box('#db8e50', x, 0.918 + 0.101 * s, z - 0.23, 2.12, 0.164, 0.085)
  }
}

function streetTree(a: Art, x: number, z: number, size: number, pink = false) {
  a.box('#aaa89c', x, 0.098, z, 1.66, 0.192, 1.66)
  a.box('#728f48', x, 0.172, z, 1.45, 0.086, 1.45)
  tree(a, x, z, size, pink ? 'pink' : 'green')
}

function station(a: Art) {
  const x = 9.27,
    z = -0.56
  a.land.block(x, z, 3.54, 4)
  a.box('#16283f', x, 0.03, z, 3.48, 0.06, 3.91)
  for (let i = 0; i < 9; i++) {
    const c = new T.Color('#8a9db2').multiplyScalar(0.08 + 0.92 * (i / 8) ** 2)
    a.box('#' + c.getHexString(), x, 0.068, z - 1.6 + i * 0.397, 3.28, 0.046, 0.362)
  }
  for (const s of [-1, 1]) {
    const px = x + s * 1.72
    a.box('#657b8f', px, 0.38, z, 0.28, 0.76, 4)
    a.box('#acc7c4', px, 0.765, z, 0.28, 0.078, 4)
    for (const side of [-1, 1]) a.post(silver, px, 1, z + side * 1.9, 0.064, 0.48)
    a.box(steel, px, 1.26, z, 0.118, 0.123, 4.05)
    a.box(steel, px, 1.62, z - 1.84, 0.175, 3.24, 0.175)
  }
  a.box('#294257', x, 2.95, z - 1.82, 3.95, 0.889, 0.28)
  a.box('#23b365', x, 3.46, z - 1.82, 3.98, 0.16, 0.34)
  board(a, x, 2.98, z - 1.45, 3.8, 0.85, '#294257', '봄내역  ①')
  a.post(steel, x - 1.69, 1.62, z + 1.81, 0.086, 3.24)
  a.beam('#00a565', [x - 1.69, 3.23, z + 1.716], [x - 1.69, 3.23, z + 1.96], 0.63)
  board(a, x - 1.69, 3.22, z + 2.128, 0.65, 0.81, '#00a565', '2')
}

function furniture(a: Art) {
  station(a)
  // Café terrace with two drinks, a striped umbrella and a chalkboard.
  const x = -7.08
  a.land.block(x, -1.69, 2.04, 1.27)
  a.shade(x, -1.69, 1.87, 1)
  a.post(steel, x, 0.46, -1.69, 0.105, 0.92)
  a.post('#efba72', x, 0.98, -1.69, 0.64, 0.12)
  for (const s of [-1, 1]) {
    a.post('#f6ede0', x + s * 0.37, 1.19, -1.69, 0.104, 0.29, 1.28)
    a.post('#724132', x + s * 0.37, 1.339, -1.69, 0.126, 0.024)
    a.post(steel, x + s * 0.94, 0.28, -1.69, 0.068, 0.56)
    a.post('#3a9087', x + s * 0.94, 0.56, -1.69, 0.32, 0.115)
  }
  a.post('#8c5835', x, 1.5, -1.69, 0.053, 3)
  a.post('#df684c', x, 2.68, -1.69, 1.36, 0.63, 0.12)
  a.post(white, x, 2.92, -1.69, 0.472, 0.205, 0.168)
  a.post(white, x, 2.36, -1.69, 1.37, 0.095)
  a.box('#ae6639', -2, 0.665, -3.19, 0.921, 1.27, 0.14, -0.27)
  board(a, -2, 0.746, -3.026, 0.769, 0.75, '#2c4d4a', '☕')
  a.land.block(-2, -3.19, 0.805, 0.466)
  for (const px of [1.32, 3.24, 5.16]) {
    for (const j of [0, 1]) flowers(a, px, 0.33 - j * 0.3, -4.24 + j * 0.643, 1.9)
    a.box('#ad7245', px, 0.15, -4.24, 1.86, 0.3, 0.652)
    a.land.block(px, -3.91, 1.9, 1.2)
  }
  // Red post box and a vending machine beside the minimarket.
  a.box('#cf4032', 6.26, 0.94, -23.63, 0.88, 1.88, 0.84)
  a.box('#792c25', 6.26, 1.39, -23.19, 0.62, 0.16, 0.074)
  a.box(white, 6.26, 0.87, -23.187, 0.5, 0.277, 0.072)
  a.land.block(6.26, -23.63, 0.94, 0.892)
  a.box('#df5147', -9.16, 1.245, -3.99, 1.35, 2.49, 0.924)
  a.box('#ecf8f6', -9.16, 1.64, -3.494, 1.17, 1.36, 0.082)
  for (let i = 0; i < 15; i++)
    a.post(
      a.pick(['#df5147', '#2666bd', '#3baa8b', '#ffc946']),
      -9.59 + (i % 5) * 0.216,
      1.27 + Math.floor(i / 5) * 0.394,
      -3.43,
      0.076,
      0.25,
    )
  a.box(steel, -9.16, 0.41, -3.48, 0.9, 0.248, 0.18)
  a.land.block(-9.16, -3.99, 1.34, 0.94)
  for (const [px, pz] of [
    [-11.79, 1.5],
    [13.2, 1.52],
    [-25.51, 20.86],
    [-37.8, 14],
    [4.66, 20.7],
    [0.46, 12.8],
    [34.6, 1.42],
    [-14, -21.6],
    [13, -13.02],
    [-5, 28],
    [18, 28],
    [-32, 28],
  ])
    bench(a, px, pz)
  for (const [px, pz, h, pink] of [
    [-14.93, -0.7, 4.55, 1],
    [-9.48, 1.52, 3.44, 0],
    [3.06, 1.32, 3.65, 1],
    [14.93, -2.39, 4.4, 0],
    [-14.58, 11.44, 4.2, 0],
    [3.46, 11.83, 4.55, 1],
    [14.56, 12.47, 3.5, 0],
    [-30.78, 1.23, 4.25, 1],
    [-38.88, -1, 4, 0],
    [24.29, -1.46, 4, 1],
    [37.2, -1.76, 3.4, 0],
    [-36, -22.67, 4.1, 1],
    [-24, -22.81, 3.48, 0],
    [4.36, -22.68, 3.16, 1],
    [14.47, -23.14, 4, 0],
    [25, -21.5, 3.2, 1],
    [39, 21, 3.82, 1],
    [24, 21, 3.2, 0],
    [-13, 23.31, 4, 1],
    [-4.7, 21.5, 3.6, 0],
    [7, 22.64, 4, 1],
    [16, 23.66, 3, 0],
  ])
    streetTree(a, px, pz, h, !!pink)
  for (const [px, pz] of [
    [-2.27, 2.25],
    [2.22, 9.74],
    [-15, 2.07],
    [15.2, 2.09],
    [-23, 9.9],
    [23, 9.9],
    [-15, -13],
    [15, -21],
    [23, -13],
    [-23, -21],
    [-2.2, -21],
    [2.2, -13],
  ]) {
    a.post(steel, px, 1.612, pz, 0.085, 3.224)
    a.post(steel, px, 0.42, pz, 0.153, 0.84)
    a.box(steel, px, 3.23, pz, 0.781, 0.454, 0.31)
    for (const s of [-1, 1])
      a.blob(s < 0 ? '#ab4550' : '#74ffc6', px + 0.17 * s, 3.252, pz + 0.167, 0.142, 0.133, 0.066)
    a.box('#ffca48', px, 1.27, pz + 0.062, 0.254, 0.372, 0.176)
    a.land.block(px, pz, 0.17, 0.17)
  }
  for (const px of [-37, -23, -10, 11, 26, 38]) {
    for (const pz of [-12.8, 10.05, 27.87]) {
      a.post(steel, px, 1.72, pz, 0.082, 3.44)
      a.post(steel, px, 0.27, pz, 0.19, 0.54)
      a.post('#fff3bf', px, 3.54, pz, 0.218, 0.44, 1.29)
      a.post(steel, px, 3.87, pz, 0.36, 0.226, 0.29)
      a.land.block(px, pz, 0.146, 0.146)
    }
  }
}

function park(a: Art) {
  for (const [px, pz] of [
    [-38, 12],
    [-35, 13],
    [-25, 12.4],
    [-39, 20],
    [-36.5, 22],
    [-32.5, 21.6],
    [-23.6, 19.5],
    [-5, 14.4],
    [-2, 19.4],
    [5, 18.64],
    [-3, 16.3],
    [22, -26],
    [-23, -27],
  ]) {
    tree(a, px, pz, 3.5 + a.rand() * 1.7, a.rand() > 0.48 ? 'pink' : 'green')
    for (let i = 0; i < 16; i++) {
      const x = px + a.rand() * 3 - 1.5,
        z = pz + a.rand() * 2.2 - 1.1
      a.blob('#70a44b', x, 0.103, z, 0.217, 0.14, 0.164)
      a.blob(a.pick(blossom), x, 0.251, z, 0.077)
    }
  }
  const x = -31,
    z = 17
  a.land.block(x, z, 4.21, 4.21)
  a.post('#a2a3a4', x, 0.274, z, 2.43, 0.557)
  a.post(white, x, 0.55, z, 2.57, 0.18)
  a.post('#53c8da', x, 0.654, z, 2.33, 0.06)
  a.post('#dbbe90', x, 1.14, z, 0.44, 0.98, 0.62)
  a.post(white, x, 1.66, z, 0.38, 0.55, 2.95)
  a.post('#72d9e3', x, 1.946, z, 1.03, 0.026)
  for (let i = 0; i < 8; i++) {
    const p = (i * Math.PI) / 4
    const jet = (j: number) => [
      x + Math.cos(p) * (1 + j * 0.104),
      1.93 + 0.166 * j - 0.033 * j * j,
      z + Math.sin(p) * (1 + j * 0.104),
    ]
    for (let j = 0; j < 9; j++) a.beam('#a9effb', jet(j), jet(j + 1), 0.061)
    const [px, , pz] = jet(9)
    a.blob('#e4ffff', px, 0.699, pz, 0.171, 0.089, 0.192)
  }
  for (let i = -54; i <= 54; i += 2) {
    a.post(steel, i, 0.54, 29.52, 0.066, 1.08)
    for (const y of [0.42, 0.986]) a.box(steel, i + 1, y, 29.52, 2, 0.075, 0.075)
  }
  a.box('#91867a', 0, 0.064, 29.53, 112, 0.124, 0.34)
  for (const x of [23.08, 25.18, 28.28, 30.38, 32.48]) {
    const z = 22.66
    for (const s of [-1, 1]) {
      const px = x + s * 0.58
      a.beam(steel, [px, 0.42, z - 0.077], [px, 0.42, z + 0.077], 0.42)
      a.beam('#d4e5e6', [px, 0.42, z - 0.091], [px, 0.42, z + 0.091], 0.334)
      a.beam('#019779', [px, 0.42, z + 0.1], [x, 0.44, z + 0.1], 0.047)
      a.beam('#019779', [px, 0.42, z + 0.1], [px - 0.18, 1.21, z + 0.1], 0.045)
      a.beam('#019779', [x, 0.44, z + 0.1], [px - 0.14, 0.99, z + 0.1], 0.044)
    }
    a.box(steel, x - 0.722, 1.225, z, 0.36, 0.116, 0.22)
    a.box(steel, x + 0.401, 1.225, z, 0.102, 0.104, 0.67)
    a.land.block(x, z, 1.98, 0.43)
  }
}

function wheels(a: Art, x: number, z: number, length: number, width: number) {
  for (const s of [-1, 1]) {
    const px = x + s * length * 0.315
    a.beam('#202738', [px, 0.436, z - width * 0.53], [px, 0.436, z + width * 0.53], 0.445)
    a.beam('#a9bbbd', [px, 0.436, z - width * 0.54], [px, 0.436, z + width * 0.54], 0.27)
    a.beam(steel, [px, 0.436, z - width * 0.55], [px, 0.436, z + width * 0.55], 0.129)
  }
}

function traffic(a: Art) {
  // Each vehicle is batched in local space, with a moving contact shadow.
  const vehicles = [
    { bus: true, dir: 1, x: -9, z: 7.54 },
    { bus: false, dir: -1, x: 24, z: 4.48 },
    { bus: false, dir: 1, x: -28, z: -15.46 },
    { bus: true, dir: -1, x: 12, z: -18.56 },
  ].map((v) => {
    const bus = v.bus
    const length = bus ? 6.6 : 3.85,
      w = bus ? 2.16 : 1.75
    const color = bus ? (v.dir > 0 ? '#2085dd' : '#41a467') : '#ff9226'
    const group = new T.Group()
    a.box(color, 0, 0.92, 0, length, 0.96, w)
    a.box(steel, 0, 1.58, 0, bus ? length : 2.66, bus ? 1.27 : 0.66, w - 0.086)
    a.box(white, 0, 1.213, 0, length + 0.015, 0.12, w + 0.02)
    a.box(color, 0, bus ? 2.31 : 1.94, 0, bus ? length : 2.65, 0.21, w - 0.065)
    wheels(a, 0, 0, length, w)
    for (const s of [-1, 1]) {
      const n = bus ? 6 : 2
      for (let j = 0; j < n; j++) {
        const span = bus ? 6.41 : 2.52
        const px = span * ((j + 0.5) / n - 0.5)
        a.box(
          '#467b9a',
          px,
          bus ? 1.745 : 1.552,
          s * (w / 2 - 0.022),
          span / n - 0.08,
          bus ? 0.818 : 0.46,
          0.061,
        )
        a.box('#8bbdd5', px, bus ? 2.02 : 1.68, s * w * 0.5, span / n - 0.082, 0.115, 0.049)
      }
      a.box(steel, 0, 0.51, s * (w / 2), length - 0.12, 0.095, 0.044)
      a.box(white, length / 2, 0.845, s * 0.608, 0.104, 0.204, 0.355)
      a.box('#e64f3c', -length / 2, 0.834, s * 0.604, 0.117, 0.211, 0.32)
      a.box(steel, (s * length) / 2, 0.53, 0, 0.157, 0.211, w)
    }
    if (bus) {
      a.box(silver, -0.34, 2.483, 0, 2.91, 0.146, 1.58)
      for (let i = 0; i < 8; i++) a.box('#788e9a', i * 0.187 - 0.864, 2.567, 0, 0.103, 0.033, 1.21)
      for (const s of [-1, 1]) a.box('#fdf4d7', 0, 0.932, s * (w / 2 + 0.033), 0.939, 0.22, 0.031)
    } else {
      for (const s of [-1, 1]) {
        a.box('#467b9a', s * 1.345, 1.611, 0, 0.12, 0.721, w - 0.153, 0, 0, s * 0.392)
        a.box(color, s * 1.24, 2.029, 0, 0.219, 0.08, w - 0.079, 0, 0, -s * 0.2)
        a.box('#ffe0b0', 0.29, 1.106, s * (w * 0.5 + 0.016), 0.154, 0.039, 0.037)
        for (let i = -2; i <= 2; i++)
          a.box(
            '#49352b',
            i * 0.187,
            0.908 + (i % 2 === 0 ? 0.054 : -0.054),
            s * (w * 0.5 + 0.012),
            0.167,
            0.106,
            0.031,
          )
      }
      a.box('#fffca1', 0, 2.133, 0, 0.53, 0.2, 0.29)
      for (let i = -1; i <= 1; i++) a.box(steel, i * 0.126, 2.15, 0.151, 0.068, 0.091, 0.022)
    }
    a.flush(group, false)
    const shadow = new T.Mesh(
      new T.CircleGeometry(1, 24),
      new T.MeshBasicMaterial({ color: '#162238', transparent: true, opacity: 0.27, depthWrite: false }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = 0.024
    shadow.scale.set(length * 0.64, w * 0.69, 1)
    group.add(shadow)
    group.rotation.y = v.dir < 0 ? Math.PI : 0
    group.position.set(v.x, 0, v.z)
    a.scene.add(group)
    return { ...v, group, length, delay: bus ? 2.6 : 0 }
  })
  const sounds = vehicles.map((v) => ({ point: v.group.position, bus: v.bus, moving: false }))
  return (dt: number, player: T.Vector3) => {
    for (const [i, v] of vehicles.entries()) {
      sounds[i].moving = false
      const p = v.group.position
      const gap = (player.x - p.x) * v.dir - v.length * 0.5
      if (v.delay > 0) {
        v.delay -= dt
        continue
      }
      if (Math.abs(player.z - v.z) < 1.92 && gap > 0 && gap < 1.78) continue
      const next = p.x + v.dir * dt * (v.bus ? 3.15 : 4.96)
      if (v.bus && p.x * v.dir < -9 && next * v.dir >= -9) v.delay = 3.1
      p.x = next * v.dir > 54 ? -54 * v.dir : next
      sounds[i].moving = true
    }
    return sounds
  }
}

function stopAndMarket(a: Art) {
  // A glass shelter with a route panel and a low bench.
  bench(a, -5.66, 11.86)
  for (const x of [-7.34, -3.85]) a.box(steel, x, 1.39, 12.24, 0.146, 2.78, 0.154)
  a.box('#86b9c9', -5.62, 1.662, 12.24, 3.37, 1.79, 0.075)
  a.box('#2175b9', -5.62, 2.78, 11.79, 4.07, 0.145, 1.64)
  a.box('#9bdeec', -5.62, 2.87, 11.79, 3.66, 0.06, 1.37)
  a.land.block(-5.59, 12.26, 3.49, 0.12)
  a.post(steel, -8.84, 1.35, 10.48, 0.078, 2.7)
  board(a, -8.84, 2.46, 10.65, 1.21, 0.88, '#2464a7', '버스')
  a.box(white, -8.84, 1.365, 10.48, 0.644, 1.15, 0.109)
  for (let i = 0; i < 5; i++)
    a.box(i % 2 ? '#e46855' : '#337ab9', -8.84, 1.062 + i * 0.153, 10.55, 0.499, 0.077, 0.05)
  a.land.block(-8.84, 10.48, 0.55, 0.18)
  // Street food truck, service counter and steaming fishcake skewers.
  const x = 10,
    z = 13
  a.land.block(x, z, 5.75, 2.44)
  a.shade(x, z, 4.32, 1.87)
  wheels(a, x, z, 5.76, 2.32)
  a.box('#e85433', x, 0.974, z, 5.76, 1, 2.32)
  a.box('#ffe2a5', x - 0.77, 2.04, z, 4.15, 1.87, 2.32)
  a.box('#e85433', x + 2.059, 1.86, z, 1.633, 1.08, 2.18)
  a.box(glass, x + 2.086, 1.892, z, 1.4, 0.833, 2.251)
  a.box('#7e4131', x - 0.77, 2, z + 1.153, 3.8, 1.48, 0.097)
  a.box(white, x - 0.77, 1.24, z + 1.35, 4.2, 0.131, 0.663)
  awning(a, x - 0.77, 2.79, z + 1.137, 4.24, '#ed5a3c')
  board(a, x - 0.77, 3.45, z + 0.7, 3.63, 0.88, '#e84e2a', '떡볶이')
  a.box('#ce3526', x - 0.77, 3.012, z, 4.22, 0.169, 2.39)
  for (let i = 0; i < 3; i++) {
    a.box(silver, x - 2 + i * 1.14, 1.38, z + 1.407, 0.97, 0.15, 0.46)
    for (let j = 0; j < 5; j++) {
      const px = x - 2.37 + i * 1.14 + j * 0.18
      a.post('#edb569', px, 1.677, z + 1.41, 0.016, 0.47)
      a.blob(i === 0 ? '#ff6439' : '#ffc470', px, 1.59, z + 1.41, 0.089, 0.147, 0.089)
    }
  }
  for (const px of [8.37, 12.34]) {
    a.post(steel, px, 0.41, 18.79, 0.054, 0.82)
    a.post('#e34e3a', px, 0.87, 18.79, 0.65, 0.1)
    for (const s of [-1, 1]) a.post('#3678c1', px + s * 0.877, 0.236, 18.79, 0.232, 0.472, 1.22)
    a.land.block(px, 18.79, 2, 0.97)
    a.shade(px, 18.79, 1.46, 0.78)
  }
}

export function city(a: Art) {
  const drive = traffic(a)
  paving(a)
  a.flush()
  for (const block of cityBlocks) building(a, block)
  for (let x = -44; x <= 44; x += 8) {
    if (Math.abs(Math.abs(x) - 19) < 3) continue
    for (const s of [-1, 1]) {
      if (s === 1) continue
      const z = -39
      a.land.block(x, z, 7.77, 6)
      const h = 6 + Math.floor(a.rand() * 9)
      a.box(a.pick(['#7193a5', '#c1cad1', '#d8cbb1']), x, h / 2, z, 7.77, h, 6)
      for (let i = 0; i < h - 1; i += 2) a.box('#527d9a', x, i + 1, z, 7.87, 1.1, 6.12)
    }
  }
  for (const s of [-1, 1])
    for (let z = -30; z <= 26; z += 4)
      if (Math.abs(z - 6) > 3) tree(a, s * 42.4, z, 4 + a.rand() * 1.8, z % 3 ? 'green' : 'pink')
  furniture(a)
  stopAndMarket(a)
  park(a)
  return drive
}
