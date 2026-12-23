import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const species = [
  {
    area: 'grove',
    id: 'Sprout',
    ko: '새싹',
    reading: 'saessak',
    x: -2.94,
    z: 4.52,
    coat: '#7fd747',
    hits: 3,
  },
  {
    area: 'grove',
    id: 'Peach',
    ko: '복숭아',
    reading: 'boksunga',
    x: -10,
    z: 12,
    coat: '#ff8792',
    hits: 4,
  },
  { area: 'grove', id: 'Cloud', ko: '구름', reading: 'gureum', x: -33, z: -16, coat: '#c3aeff', hits: 4 },
  { area: 'grove', id: 'Acorn', ko: '도토리', reading: 'dotori', x: -19, z: 25, coat: '#e68a40', hits: 5 },
  { area: 'grove', id: 'Star', ko: '별', reading: 'byeol', x: 35, z: -19, coat: '#ffb826', hits: 5 },
  {
    area: 'grove',
    id: 'Droplet',
    ko: '물방울',
    reading: 'mulbangul',
    x: 27,
    z: 22,
    coat: '#44cbe6',
    hits: 4,
  },
  { area: 'harbour', id: 'Shell', ko: '조개', reading: 'jogae', x: -27, z: 2, coat: '#f399bb', hits: 6 },
  { area: 'harbour', id: 'Wave', ko: '파도', reading: 'pado', x: 8, z: 3, coat: '#439ee1', hits: 7 },
  { area: 'harbour', id: 'Moon', ko: '달', reading: 'dal', x: 27, z: -18, coat: '#ffcb57', hits: 8 },
  { area: 'ridge', id: 'Fox', ko: '여우', reading: 'yeou', x: 14, z: -6, coat: '#f58731', hits: 6 },
  { area: 'ridge', id: 'Pine', ko: '소나무', reading: 'sonamu', x: -29, z: -8, coat: '#349e76', hits: 7 },
  { area: 'ridge', id: 'Snow', ko: '눈', reading: 'nun', x: 12, z: 24, coat: '#a2dffa', hits: 8 },
  { area: 'grove', id: 'Butterfly', ko: '나비', reading: 'nabi', x: -9, z: -27, coat: '#ee79da', hits: 5 },
  { area: 'grove', id: 'Frog', ko: '개구리', reading: 'gaeguri', x: -14, z: -1, coat: '#80cf43', hits: 4 },
  { area: 'ridge', id: 'Deer', ko: '사슴', reading: 'saseum', x: -9, z: -17, coat: '#ce7340', hits: 8 },
  { area: 'ridge', id: 'Owl', ko: '부엉이', reading: 'bueongi', x: 37, z: 13, coat: '#92588b', hits: 7 },
  {
    area: 'harbour',
    id: 'Turtle',
    ko: '거북이',
    reading: 'geobugi',
    x: -28,
    z: -23,
    coat: '#38c8aa',
    hits: 8,
  },
  { area: 'harbour', id: 'Crab', ko: '게', reading: 'ge', x: 32, z: 2, coat: '#fc5e38', hits: 7 },
] as const
export type Species = (typeof species)[number]

// Merge the static pieces, keeping feet and wings on their own joints.
export function creature({ id, coat }: Species) {
  const parts: T.BufferGeometry[] = []
  function part(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    roll = 0,
    cone = false,
  ) {
    const g = cone ? new T.ConeGeometry(1, 2, 9) : new T.SphereGeometry(1, 14, 10)
    g.scale(w, h, d).rotateZ(roll).translate(x, y, z)
    const rgb = new T.Color(color)
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(g)
  }
  const cream = '#fff2ca',
    ink = '#301e39',
    blush = '#fa9678',
    jade = '#146457'
  const pair = (fn: (s: number) => void) => {
    fn(-1)
    fn(1)
  }
  const eyes = (w: number, y: number, z: number, r = 0.09) =>
    pair((s) => {
      part(ink, s * w, y, z, r, r * 1.24, r * 0.83)
      part('#fff', s * w - 0.022, y + r * 0.48, z + r * 0.68, r * 0.34)
    })
  const pointed = (c: string, x: number, y: number, z: number, w: number, h: number, roll = 0) =>
    part(c, x, y, z, w, h, w * 0.83, roll, true)
  const four = ['Deer', 'Fox', 'Pine', 'Turtle', 'Frog'].includes(id)
  const air = ['Cloud', 'Star', 'Butterfly', 'Owl', 'Moon', 'Wave'].includes(id)
  if (id === 'Fox' || id === 'Deer') {
    const deer = id === 'Deer'
    part(coat, 0, -0.08, -0.13, 0.46, 0.39, 0.78)
    part(cream, 0, -0.095, 0.4, 0.36, 0.37, 0.31)
    part(coat, 0, 0.25, 0.45, 0.54, 0.49, 0.45)
    pair((s) => {
      pointed(coat, s * 0.36, 0.82, 0.39, 0.235, 0.354, -s * 0.35)
      pointed(ink, s * 0.38, 0.86, 0.54, 0.112, 0.19, -s * 0.35)
      part(cream, s * 0.257, 0.17, 0.782, 0.236, 0.153, 0.149, s * 0.26)
      if (deer) {
        for (let i = 0; i < 3; i++) part(cream, s * 0.315, 0.14, -0.25 * i, 0.084)
        part('#714533', s * 0.238, 1, 0.26, 0.061, 0.46, 0.061, s * 0.12)
        part('#714533', s * 0.335, 1.13, 0.26, 0.057, 0.216, 0.054, -s * 0.76)
      }
    })
    part(cream, 0, 0.168, 0.91, 0.198, 0.14, 0.132)
    part(ink, 0, 0.218, 1.04, 0.082)
    eyes(0.21, 0.374, 0.863)
    part(coat, 0.208, 0.12, -0.87, 0.29, 0.29, deer ? 0.28 : 0.59)
    part(cream, 0.208, 0.237, deer ? -0.982 : -1.31, 0.2, 0.208, 0.28)
  } else if (id === 'Pine' || id === 'Turtle') {
    const pine = id === 'Pine'
    part('#aed957', 0, -0.2, 0, 0.66, 0.23, 0.81)
    part(jade, 0, -0.055, -0.066, 0.7, 0.466, 0.84)
    part(coat, 0, 0.008, 0.712, 0.376, 0.345, 0.36)
    eyes(0.16, 0.104, 1.016, 0.071)
    for (let i = 0; i < 7; i++)
      part('#80b548', 0.47 * Math.sin(i * 0.9), 0.244, 0.52 * Math.cos(i * 0.9) - 0.11, 0.17, 0.085, 0.2)
    if (pine)
      for (let k = 0; k < 3; k++)
        pointed(k === 2 ? '#b4e544' : coat, 0, 0.56 + k * 0.33, -0.148, 0.618 - 0.145 * k, 0.408)
    else part('#93e4bd', 0, 0.35, -0.1, 0.268, 0.116, 0.271)
  } else if (id === 'Crab' || id === 'Shell') {
    part(coat, 0, -0.11, 0, 0.713, 0.362, 0.49)
    pair((s) => {
      part(cream, 0.275 * s, 0.22, 0.29, 0.135, 0.21, 0.128)
      part(coat, s * 0.75, -0.08, 0.12, 0.32, 0.073, 0.12, s * 0.55)
      part(coat, s * 0.961, 0.17, 0.26, 0.231, 0.267, 0.18)
      for (const d of [-1, 1]) pointed('#ff9165', s * 0.96 + d * 0.133, 0.42, 0.25, 0.104, 0.18, d * 0.23)
      if (id === 'Shell')
        for (let i = 0; i < 4; i++)
          part(
            i % 2 ? '#d14179' : '#ffb39a',
            s * i * 0.17,
            0.46 - 0.054 * i,
            -0.153,
            0.163,
            0.532,
            0.16,
            -s * 0.276 * i,
          )
    })
    eyes(0.275, 0.27, 0.39)
  } else if (id === 'Butterfly' || id === 'Cloud' || id === 'Owl' || id === 'Moon') {
    const slim = id === 'Butterfly'
    part(coat, 0, 0, 0, slim ? 0.178 : 0.539, 0.642, 0.414)
    part(cream, 0, -0.174, 0.312, slim ? 0.122 : 0.374, 0.385, 0.169)
    part(coat, 0, 0.265, 0.236, slim ? 0.303 : 0.576, 0.38, 0.379)
    pair((s) => {
      if (!slim) part(cream, s * 0.22, 0.269, 0.56, 0.22, 0.23, 0.077)
      if (id === 'Owl') pointed(coat, s * 0.38, 0.649, 0.21, 0.172, 0.252, -s * 0.38)
      if (id === 'Moon') part('#fff3b7', s * 0.415, 0.73, 0.11, 0.119, 0.496, 0.14, -s * 0.46)
      if (slim) part(ink, s * 0.132, 0.68, 0.26, 0.027, 0.207, 0.04, -s * 0.41)
      if (id === 'Cloud')
        for (let i = 0; i < 3; i++) part('#eeeaff', s * i * 0.18, 0.56 - i * 0.05, 0.19, 0.228)
    })
    eyes(slim ? 0.112 : 0.216, 0.283, 0.618, slim ? 0.064 : 0.12)
    if (!slim) pointed('#fb8425', 0, 0.128, 0.678, 0.1, 0.132, Math.PI)
  } else if (id === 'Wave' || id === 'Droplet') {
    part(coat, 0, 0, -0.13, 0.531, 0.48, 0.927)
    part(cream, 0, -0.23, 0.23, 0.434, 0.269, 0.563)
    pair((s) => {
      part('#1865bf', s * 0.56, -0.1, 0, 0.382, 0.088, 0.212, -s * 0.3)
      part(coat, s * 0.217, 0.083, -0.942, 0.312, 0.106, 0.318)
    })
    pointed('#3b82d4', 0, 0.44, -0.168, 0.218, 0.314)
    eyes(0.219, 0.116, 0.713)
    if (id === 'Droplet') part('#adffff', 0, 0.53, 0.281, 0.172, 0.345, 0.19, -0.25)
  } else if (id === 'Star') {
    for (let i = 0; i < 5; i++) {
      const t = i * 1.25664
      pointed('#ff9826', Math.sin(t) * 0.5, Math.cos(t) * 0.5, 0, 0.34, 0.484, -t)
    }
    part(coat, 0, 0, 0, 0.55, 0.55, 0.396)
    eyes(0.186, 0.09, 0.374)
    pair((s) => part(blush, s * 0.279, -0.066, 0.345, 0.091, 0.053, 0.039))
  } else if (id === 'Frog') {
    part(coat, 0, -0.133, 0, 0.718, 0.389, 0.573)
    part(cream, 0, -0.242, 0.3, 0.538, 0.226, 0.319)
    pair((s) => {
      part(coat, s * 0.324, 0.192, 0.252, 0.272)
      part(cream, s * 0.324, 0.21, 0.419, 0.197)
    })
    eyes(0.326, 0.245, 0.582, 0.119)
    part(ink, 0, -0.09, 0.596, 0.219, 0.025, 0.02)
  } else {
    const bunny = id === 'Peach',
      nut = id === 'Acorn'
    part(coat, 0, 0, 0, bunny ? 0.482 : 0.605, bunny ? 0.697 : 0.554, 0.535)
    part(cream, 0, -0.151, 0.313, 0.44, 0.313, 0.265)
    pair((s) => {
      part(coat, s * 0.506, -0.134, 0.043, 0.144, 0.204, 0.172, s * 0.55)
      part(blush, s * 0.32, -0.047, 0.491, 0.084, 0.049, 0.043)
      if (bunny) {
        part(coat, s * 0.295, 0.936, 0, 0.164, 0.596, 0.148, -s * 0.242)
        part('#ffe3d7', s * 0.295, 0.956, 0.104, 0.091, 0.435, 0.062, -s * 0.242)
      } else if (nut) {
        part('#994125', s * 0.538, 0.123, -0.164, 0.194)
        part(coat, 0.407, 0.286, -0.552, 0.38, 0.618, 0.374, -0.5)
      } else {
        part(jade, s * 0.256, 0.711, 0, 0.151, 0.426, 0.11, -s * 0.94)
        part('#b5ef50', s * 0.248, 0.762, 0.058, 0.11, 0.326, 0.081, -s * 0.94)
      }
    })
    if (nut) {
      part('#793d2b', 0, 0.407, 0, 0.661, 0.284, 0.536)
      part(ink, 0.053, 0.738, 0, 0.061, 0.17, 0.062, -0.4)
    }
    eyes(0.197, 0.099, 0.508)
    part(ink, 0, -0.048, 0.578, 0.056, 0.037, 0.036)
  }
  const body = new T.Mesh(mergeGeometries(parts), new T.MeshLambertMaterial({ vertexColors: true }))
  parts.forEach((g) => g.dispose())
  const joints: { pivot: T.Group; sign: number; wing: boolean }[] = []
  const limb = (
    joint: T.Group,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => {
    const m = new T.Mesh(new T.SphereGeometry(1, 10, 7), new T.MeshLambertMaterial({ color: c }))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    joint.add(m)
  }
  pair((s) => {
    if (air) {
      if (id === 'Star' || id === 'Wave') return
      const wing = new T.Group()
      body.add(wing)
      wing.position.set(s * 0.16, 0, -0.096)
      const spread = id === 'Butterfly'
      limb(wing, spread ? '#702981' : coat, s * 0.484, 0.088, 0, 0.548, 0.425, 0.126)
      limb(wing, spread ? '#ffc062' : cream, s * 0.572, 0.167, 0.089, 0.294, 0.206, 0.067)
      for (let j = 0; j < 3; j++)
        limb(
          wing,
          spread ? '#ed58b0' : cream,
          s * (0.291 + j * 0.183),
          -0.302 + j * 0.082,
          0,
          0.178,
          0.255,
          0.112,
        )
      joints.push({ pivot: wing, sign: s, wing: true })
      return
    }
    const crab = id === 'Crab' || id === 'Shell'
    const count = crab ? 3 : four ? 2 : 1
    for (let i = 0; i < count; i++) {
      const leg = new T.Group()
      body.add(leg)
      leg.position.set(
        s * (crab ? 0.54 : four ? 0.33 : 0.252),
        -0.231,
        (i - (count - 1) / 2) * (crab ? 0.296 : 0.813),
      )
      limb(leg, coat, crab ? s * 0.172 : 0, -0.17, 0, 0.124, 0.222, 0.134)
      limb(
        leg,
        id === 'Deer' || id === 'Fox' ? ink : cream,
        crab ? s * 0.228 : 0,
        -0.345,
        0.068,
        crab ? 0.096 : 0.14,
        0.112,
        0.2,
      )
      joints.push({ pivot: leg, sign: i % 2 ? -s : s, wing: false })
    }
  })
  return Object.assign(body, {
    air,
    step(phase: number, weight: number, clock: number) {
      for (const { pivot, sign, wing } of joints) {
        if (wing) pivot.rotation.z = sign * (0.23 + Math.sin(clock * 9) * 0.58)
        else {
          const swing = sign * Math.sin(phase)
          pivot.rotation.x = swing * 0.72 * weight
          pivot.position.y = -0.231 + Math.max(0, sign * Math.cos(phase)) * 0.107 * weight
        }
      }
    },
  })
}
