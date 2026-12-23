import * as T from 'three'
import { Terrain, river, width, pond, bridges } from './terrain'

type Batch = { shape: T.BufferGeometry; matrices: T.Matrix4[]; colors: T.Color[] }
const stone = () => new T.DodecahedronGeometry(1)
const cylinder = (top: number, segments = 12) => new T.CylinderGeometry(top, 1, 1, segments)
export const up = new T.Vector3(0, 1, 0)
const plane = new T.PlaneGeometry(1, 1)

export class Art {
  private batches = new Map<string, Batch>()
  private seed = 93741
  readonly ground: CanvasRenderingContext2D
  readonly scale = 20
  private lanes: { path: Path2D; w: number }[] = []
  besideRoad(x: number, z: number) {
    const g = this.ground
    return this.lanes.some(({ path, w }) => {
      g.lineWidth = w + 1.6
      return g.isPointInStroke(path, (x + 56) * this.scale, (z + 44) * this.scale)
    })
  }
  constructor(
    readonly scene: T.Scene,
    readonly land: Terrain,
  ) {
    const c = document.createElement('canvas')
    c.width = 112 * this.scale
    c.height = 88 * this.scale
    this.ground = c.getContext('2d', { willReadFrequently: true })!
    this.ground.translate(c.width / 2, c.height / 2)
    this.ground.scale(this.scale, this.scale)
    if (land.area === 'village' || land.area === 'egypt') this.paint()
  }
  rand = () => {
    this.seed = (this.seed * 16807) % 2147483647
    return this.seed / 2147483647
  }
  pick = (choices: string[]) => choices[Math.floor(this.rand() * choices.length)]

  private add(
    key: string,
    shape: () => T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: T.Quaternion,
  ) {
    let batch = this.batches.get(key)
    if (!batch) {
      batch = { shape: shape(), matrices: [], colors: [] }
      this.batches.set(key, batch)
    }
    batch.matrices.push(new T.Matrix4().compose(new T.Vector3(x, y, z), r, new T.Vector3(w, h, d)))
    batch.colors.push(new T.Color(c))
  }
  box(c: string, x: number, y: number, z: number, w: number, h: number, d: number, rx = 0, ry = 0, rz = 0) {
    this.add(
      'box',
      () => new T.BoxGeometry(),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
    )
  }
  blob(c: string, x: number, y: number, z: number, w: number, h = w, d = w, yaw = this.rand() * 6.28) {
    this.add('rock', stone, c, x, y, z, w, h, d, new T.Quaternion().setFromAxisAngle(up, yaw))
  }
  post(c: string, x: number, y: number, z: number, r: number, h: number, top = 1) {
    this.add('post' + top, () => cylinder(top), c, x, y, z, r, h, r, new T.Quaternion())
  }
  beam(c: string, from: number[], to: number[], r: number, top = 1) {
    const a = new T.Vector3(...from),
      b = new T.Vector3(...to),
      mid = a.clone().lerp(b, 0.5)
    this.add(
      'beam' + top,
      () => cylinder(top, 7),
      c,
      mid.x,
      mid.y,
      mid.z,
      r,
      a.distanceTo(b),
      r,
      new T.Quaternion().setFromUnitVectors(up, b.sub(a).normalize()),
    )
  }
  shade(x: number, z: number, r: number, d = r, alpha = 0.33) {
    const g = this.ground
    g.save()
    g.translate(x, z)
    g.scale(r, d)
    const grad = g.createRadialGradient(0, 0, 0.24, 0, 0, 1)
    grad.addColorStop(0, 'rgba(39,44,32,' + alpha + ')')
    grad.addColorStop(1, 'rgba(39,44,32,0)')
    g.fillStyle = grad
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  sign(text: string, x: number, y: number, z: number, w: number) {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 76
    const g = c.getContext('2d', { willReadFrequently: true })!
    g.fillStyle = '#452d2b'
    g.fillRect(0, 0, 256, 76)
    g.strokeStyle = '#e3b978'
    g.lineWidth = 3
    g.strokeRect(4, 4, 248, 68)
    g.font = 'bold 54px "Malgun Gothic", sans-serif'
    g.textAlign = 'center'
    g.fillStyle = '#fff4c4'
    g.fillText(text, 128, 56, 228)
    const board = new T.Mesh(plane.clone(), new T.MeshBasicMaterial({ map: colorMap(c) }))
    board.scale.set(w, w * 0.296, 1)
    board.position.set(x, y, z)
    board.rotation.x = -0.38
    this.scene.add(board)
  }
  flush(target: T.Group | T.Scene = this.scene, castShadow = true) {
    const mat = new T.MeshStandardMaterial({ roughness: 1, flatShading: true })
    for (const { shape, matrices, colors } of this.batches.values()) {
      const inst = new T.InstancedMesh(shape, mat, matrices.length)
      matrices.forEach((m, i) => {
        inst.setMatrixAt(i, m)
        inst.setColorAt(i, colors[i])
      })
      inst.castShadow = castShadow
      inst.receiveShadow = true
      target.add(inst)
    }
    this.batches.clear()
  }
  finish() {
    this.flush()
    const base = new T.Mesh(
      new T.PlaneGeometry(112, 88),
      new T.MeshLambertMaterial({ map: colorMap(this.ground.canvas) }),
    )
    base.rotation.x = -Math.PI / 2
    base.receiveShadow = true
    this.scene.add(base)
  }
  private paint() {
    const g = this.ground,
      desert = this.land.area === 'egypt',
      rand = this.rand
    g.fillStyle = desert ? '#eebd77' : '#98bd58'
    g.fillRect(-56, -44, 112, 88)
    const dot = (x: number, z: number, r: number, d: number, c: string) => {
      g.fillStyle = c
      g.beginPath()
      g.ellipse(x, z, r, d, 0, 0, Math.PI * 2)
      g.fill()
    }
    for (let i = 0; i < 5800; i++) {
      const x = rand() * 112 - 56,
        z = rand() * 88 - 44
      dot(
        x,
        z,
        rand() * 3,
        rand() * 1.7,
        desert
          ? this.pick(['#ffe19f55', '#d9995550'])
          : this.pick(['#d0db6450', '#6fa74f50', '#80b55b70', '#579f6340']),
      )
    }
    const roads = this.lanes
    const road = (v: number[][], w: number) => {
      const path = new Path2D()
      path.moveTo(v[0][0], v[0][1])
      for (let i = 1; i < v.length - 1; i++) {
        const [x, z] = v[i]
        path.quadraticCurveTo(x, z, (x + v[i + 1][0]) / 2, (z + v[i + 1][1]) / 2)
      }
      path.lineTo(v[v.length - 1][0], v[v.length - 1][1])
      roads.push({ path, w })
    }
    if (!desert) {
      for (const z of bridges)
        road(
          [
            [-38, z - 1],
            [-29, z + 2],
            [-21, z],
            [-11, z - 1],
            [-5, z],
            [5, z],
            [11, z],
            [19, z - 0.5],
            [29, z + 1],
            [37, z],
          ],
          z === 0 ? 3.8 : 2.4,
        )
      road(
        [
          [-7, -28],
          [-5, -20],
          [-6, -10],
          [-5, -4],
          [-5, 5],
          [-4, 12],
          [-7, 24],
          [-6, 30],
        ],
        3.4,
      )
      road(
        [
          [-22, -28],
          [-24, -14],
          [-22, -4],
          [-23, 13],
          [-19, 27],
        ],
        2.25,
      )
      road(
        [
          [18, -26],
          [17, -16],
          [18, -6],
          [17, 6],
          [14, 11],
          [17, 18],
          [21, 26],
        ],
        2.5,
      )
      road(
        [
          [32, -23],
          [30, -4],
          [29, 7],
          [32, 16],
          [28, 26],
        ],
        1.8,
      )
      for (const [x, z, end] of [
        [-13, 0, -4],
        [-1, 0, -6],
        [-11, 0, 11],
        [-20, 0, 5],
        [24, 0, -6],
        [13, 0, -4],
        [-11, -16, -21],
        [-28, 0, -7],
        [12, 17, 11],
      ])
        road(
          [
            [x, z],
            [x, end],
          ],
          2,
        )
      road(
        [
          [-17, -10],
          [-15, -4],
          [-13, -3],
          [-1, -3],
          [0, -7],
        ],
        1.6,
      )
      road(
        [
          [-11, 8],
          [-6, 8],
          [-4, 7],
          [1, 8],
        ],
        1.7,
      )
      road(
        [
          [14, 12],
          [23, 11],
          [27, 8],
          [30, 8],
        ],
        1.7,
      )
      g.lineJoin = g.lineCap = 'round'
      for (const [color, pad] of [
        ['#bbbd60', 0.85],
        ['#d8bd73', 0.42],
        ['#e7c888', 0.24],
        ['#f5d69c', 0],
      ] as const) {
        g.strokeStyle = color
        for (const { path, w } of roads) {
          g.lineWidth = w + pad
          g.stroke(path)
        }
      }
      // Set the busy crossroads apart from the quieter dirt lanes.
      for (const [x, z, r] of [
        [-5, 0, 2.52],
        [13, -3.9, 1.56],
        [-11, -17, 1.35],
      ]) {
        g.save()
        g.translate(x, z)
        dot(0, 0, r, r, '#c7a364')
        for (let band = 0; band < 4; band++) {
          const count = 5 + band * 6
          for (let i = 0; i < count; i++) {
            const start = (i * 2 * Math.PI) / count + band,
              end = ((i + 1) * 2 * Math.PI) / count + band
            g.beginPath()
            g.arc(0, 0, (r * (band + 1)) / 4 - 0.02, start + 0.009, end - 0.009)
            g.arc(0, 0, (r * band) / 4 + 0.018, end - 0.009, start + 0.009, true)
            g.fillStyle = this.pick(['#efd5a2', '#f7dfb0', '#e9c993', '#f6d69d'])
            g.fill()
          }
        }
        dot(0, 0, 0.49, 0.49, '#b59256')
        dot(0, 0, 0.41, 0.41, '#64837b')
        for (let i = 0; i < 8; i++) {
          g.rotate(Math.PI / 4)
          dot(0, 0.239, 0.062, 0.133, '#ffecb7')
        }
        g.restore()
      }
      for (let i = 0; i < 2400; i++) {
        const x = rand() * 76 - 38,
          z = rand() * 60 - 30
        dot(x, z, 0.1 + rand() * 0.33, 0.063 + rand() * 0.15, '#fdfac12e')
      }
      for (let i = 0; i < 340; i++) {
        const x = rand() * 74 - 37,
          z = rand() * 55 - 27.5
        if (
          !roads.some(({ path, w }) => {
            g.lineWidth = w - 0.7
            return g.isPointInStroke(path, (x + 56) * this.scale, (z + 44) * this.scale)
          })
        )
          continue
        if (Math.hypot(x + 5, z) < 3) continue
        for (let j = 0; j < 4; j++) {
          const xx = x + rand() * 0.63,
            zz = z + rand() * 0.35,
            rx = rand() * 0.19 + 0.07
          dot(xx, zz, rx, 0.093, '#c78e524d')
          dot(xx, zz - 0.034, rx, 0.077, '#ffebc1c9')
        }
      }
      const bank = (extra: number, c: string) => {
        g.beginPath()
        for (let z = -44; z <= 44; z += 0.15) g.lineTo(river(z) - width(z) - extra, z)
        for (let z = 44; z >= -44; z -= 0.15) g.lineTo(river(z) + width(z) + extra, z)
        g.closePath()
        g.fillStyle = c
        g.fill()
      }
      bank(0.36, '#ceb76e')
      bank(0.16, '#977849')
      bank(0.07, '#67c2ac')
      bank(-0.22, '#43bec0')
      bank(-0.62, '#36afbb')
      bank(-1.35, '#329ab1')
    } else {
      for (let i = 0; i < 180; i++) {
        const x = rand() * 72 - 36,
          z = rand() * 52 - 26
        g.beginPath()
        g.moveTo(x - 3, z + 1)
        g.quadraticCurveTo(x, z - 0.6, x + 4, z)
        g.strokeStyle = '#ffeab448'
        g.lineWidth = 0.11
        g.stroke()
      }
      for (const [r, c] of [
        [1.14, '#b1b154'],
        [1.04, '#83bd72'],
        [1, '#73ddd2'],
        [0.93, '#36bac0'],
        [0.72, '#2ea0ad'],
      ] as const)
        dot(18, 6, 5.2 * r, 7.6 * r, c)
      for (let i = -3; i <= 3; i++)
        for (let j = -12; j <= 16; j++) {
          g.fillStyle = this.pick(['#f6d295', '#f3c987', '#f9d59a'])
          g.fillRect(i * 0.78, j * 0.98, 0.75, 0.93)
        }
    }
    for (let i = 0; i < 63000; i++) {
      const x = rand() * 90 - 45,
        z = rand() * 68 - 34,
        r = rand() ** 3 * 0.12 + 0.02
      g.fillStyle = rand() < 0.52 ? '#fffee34a' : '#6b4c281e'
      g.fillRect(x, z, r, r * 0.75)
    }
    for (let i = 0; i < 850; i++) {
      const z = rand() * 70 - 35,
        x = desert ? rand() * 10 + 13 : river(z) + (rand() - 0.5) * 4.7
      if (desert && pond(x, z) > 0.95) continue
      dot(x, z, rand() * 0.32, 0.017 + rand() * 0.03, '#e1fff66b')
    }
  }
}

function colorMap(canvas: HTMLCanvasElement) {
  // Upload the painted pixels directly so the map and signs do not depend on
  // the browser copying a GPU-backed 2D canvas into a separate WebGL context.
  const { width, height } = canvas
  const pixels = canvas.getContext('2d')!.getImageData(0, 0, width, height).data
  const bytes = new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.byteLength)
  const texture = new T.DataTexture(bytes, width, height)
  texture.flipY = true
  texture.colorSpace = T.SRGBColorSpace
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}
