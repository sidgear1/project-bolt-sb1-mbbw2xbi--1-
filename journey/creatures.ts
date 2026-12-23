import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const species = [
  { id: 'Sprout', ko: '새싹', reading: 'saessak', x: -2.94, z: 4.52, coat: '#7fd747', hits: 3 },
  { id: 'Peach', ko: '복숭아', reading: 'boksunga', x: 5.25, z: 0.27, coat: '#ff8792', hits: 4 },
  { id: 'Cloud', ko: '구름', reading: 'gureum', x: -19.45, z: -11, coat: '#c3aeff', hits: 4 },
  { id: 'Acorn', ko: '도토리', reading: 'dotori', x: -11.65, z: 11, coat: '#e68a40', hits: 5 },
  { id: 'Star', ko: '별', reading: 'byeol', x: 17.12, z: -11.48, coat: '#ffb826', hits: 5 },
  { id: 'Droplet', ko: '물방울', reading: 'mulbangul', x: 11.86, z: 10, coat: '#44cbe6', hits: 4 },
] as const
export type Species = (typeof species)[number]

// One draw per critter. Build the silhouette in local space, with the face
// turned slightly upwards so it is readable from the overhead camera.
export function creature({ id, coat }: Species) {
  const parts: T.BufferGeometry[] = []
  const round = (color: string, x: number, y: number, z: number, w: number, h = w, d = w, roll = 0) => {
    const g = new T.SphereGeometry(1, 14, 10)
    g.scale(w, h, d).rotateZ(roll).translate(x, y, z)
    const rgb = new T.Color(color)
    const count = g.attributes.position.count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) rgb.toArray(colors, 3 * i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(g)
  }
  const vanilla = '#fff5cb',
    cocoa = '#382039'
  round(coat, 0, 0, 0, 0.616, 0.578, 0.545)
  round(vanilla, 0, -0.165, 0.281, 0.477, 0.393, 0.292)
  for (const s of [-1, 1]) {
    round(id === 'Sprout' ? '#327354' : coat, s * 0.31, -0.444, 0.05, 0.183, 0.143, 0.26)
    round(cocoa, s * 0.222, 0.058, 0.523, 0.074, 0.101, 0.054)
    round('#ffffff', s * 0.224 - 0.013, 0.098, 0.563, 0.027)
    round('#ff7780', s * 0.343, -0.046, 0.478, 0.089, 0.049, 0.043)
    round(coat, s * 0.575, -0.158, 0.048, 0.125, 0.186, 0.166, s * 0.56)
    if (id === 'Sprout') {
      round('#218758', s * 0.213, 0.749, 0, 0.139, 0.361, 0.132, -s * 1.04)
      round('#a0ef4a', s * 0.248, 0.804, 0.074, 0.09, 0.26, 0.061, -s * 1.04)
      round('#337451', s * 0.406, 0.369, -0.154, 0.17, 0.215, 0.16)
    } else if (id === 'Peach') {
      round('#e45c79', s * 0.328, 0.568, -0.092, 0.181, 0.439, 0.159, -s * 0.345)
      round('#ffe0cf', s * 0.328, 0.593, 0.025, 0.096, 0.313, 0.056, -s * 0.345)
      round('#559947', s * 0.113, 0.506, 0.227, 0.072, 0.191, 0.078, -s * 1.21)
    } else if (id === 'Cloud') {
      round('#9883e6', s * 0.426, 0.48, -0.07, 0.19, 0.336, 0.16, -s * 0.414)
      for (let j = 0; j < 3; j++)
        round('#ebebff', s * (0.543 + j * 0.109), -0.1 + j * 0.109, -0.017, 0.274 - j * 0.038)
      round('#f7f3ff', s * 0.233, 0.4, 0.172, 0.248)
    } else if (id === 'Acorn') {
      round('#a04a27', s * 0.529, 0.135, -0.19, 0.228, 0.201, 0.197)
      round('#f9c389', s * 0.529, 0.146, -0.044, 0.126, 0.112, 0.085)
      round('#ffdb91', s * 0.316, -0.24, 0.49, 0.032)
    } else if (id === 'Droplet') {
      round('#327ed4', s * 0.573, 0.158, -0.047, 0.17, 0.36, 0.15, -s * 0.93)
      round('#a6f6ff', s * 0.67, 0.205, 0.05, 0.101, 0.2, 0.08, -s * 0.89)
    }
  }
  round(cocoa, 0, -0.051, 0.574, 0.049, 0.036, 0.035)
  if (id === 'Sprout') round('#276846', 0, 0.6, 0, 0.056, 0.19, 0.054)
  if (id === 'Cloud') round('#fffaff', 0, 0.551, 0.154, 0.242)
  if (id === 'Acorn') {
    round('#804022', 0, 0.397, 0, 0.648, 0.32, 0.558)
    round('#502a28', 0.036, 0.752, 0, 0.075, 0.144, 0.069, -0.26)
    for (let i = -3; i <= 3; i++)
      round('#ad6134', Math.sin(i * 0.39) * 0.55, 0.392, Math.cos(i * 0.39) * 0.464, 0.109, 0.149, 0.106, 0.4)
  }
  if (id === 'Droplet') {
    round('#44cbe6', -0.063, 0.465, -0.094, 0.324, 0.41, 0.275, 0.49)
    round('#a2ffff', -0.192, 0.687, 0.06, 0.073, 0.139, 0.073, 0.49)
  }
  if (id === 'Star') {
    for (let j = 0; j < 5; j++) {
      const t = j * Math.PI * 0.4
      round('#ff973b', Math.sin(t) * 0.578, Math.cos(t) * 0.578, -0.118, 0.22, 0.371, 0.21, -t)
    }
    round('#fff8ac', 0, 0.413, 0.363, 0.095, 0.134, 0.061)
  }
  const body = new T.Mesh(mergeGeometries(parts), new T.MeshLambertMaterial({ vertexColors: true }))
  parts.forEach((g) => g.dispose())
  return body
}
