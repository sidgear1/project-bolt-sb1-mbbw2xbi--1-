import { species } from './creatures'
import type { Area, Line, Point } from './lessons'
import type { Art } from './art'
import { tree } from './village'
import { exits } from './routes'

type Site = Point & { title: string; kind: 'mill' | 'shrine' | 'garden' | 'ruins' | 'camp' | 'tower' }
type Quest = { giver: string; word: Line; sites: Site[]; roads: string[] }
function site(x: number, z: number, title: string, kind: Site['kind']): Site {
  return { x, z, title, kind }
}
export const quests: Record<Area, Quest> = {
  grove: {
    giver: 'park-guide',
    word: ['무지개', 'mujigae', 'rainbow'],
    sites: [
      site(14, 7, 'Sunflower garden', 'garden'),
      site(-37, 6, 'West windmill', 'mill'),
      site(26, -27, 'Lantern shrine', 'shrine'),
    ],
    roads: [
      'M-56 6 L-36 6 Q-28 6 -23 7',
      'M22 3 H56',
      'M12 3 Q19 8 19 18 T19 44',
      'M20 -10 C19 -24 22 -27 26 -27 Q8 -37 -15 -29 T-37 6',
      'M-37 6 Q-38 34 -9 31 T19 30',
      'M0 13 Q-3 24 -9 31',
      'M26 -27 Q46 -18 40 3 T19 30',
    ],
  },
  ridge: {
    giver: 'ridge-trail',
    word: ['다람쥐', 'daramjwi', 'squirrel'],
    sites: [
      site(32, 6, 'Pine watchtower', 'tower'),
      site(-36, 4, 'Old stone circle', 'ruins'),
      site(-15, 28, 'South camp', 'camp'),
    ],
    roads: [
      'M20 2 Q26 6 32 6 H56',
      'M-20 4 H-36 Q-44 25 -15 28 T0 44',
      'M0 14 V44',
      'M32 6 Q38 32 0 29',
      'M-36 4 Q-36 -30 -5 -25 T32 6',
    ],
  },
  harbour: {
    giver: 'harbour-fish',
    word: ['갈매기', 'galmaegi', 'seagull'],
    sites: [
      site(-36, 0, 'Fisher camp', 'camp'),
      site(0, -29, 'North windmill', 'mill'),
      site(39, 6, 'Coast watchtower', 'tower'),
    ],
    roads: ['M0 -44 V-12', 'M-22 0 H-36 Q-44 -30 0 -29 T39 6 H56', 'M17 6 H39', 'M13 -9 Q31 -6 35 -17'],
  },
  city: {
    giver: 'books',
    word: ['도서관', 'doseogwan', 'library'],
    sites: [
      site(-47, 1, 'West book garden', 'garden'),
      site(15, -33, 'Clock square', 'tower'),
      site(47, 12, 'East lanterns', 'shrine'),
    ],
    roads: ['M-47 -31 V22', 'M47 -30 V23', 'M-47 -32 H47'],
  },
  village: {
    giver: 'welcome',
    word: ['강아지', 'gangaji', 'puppy'],
    sites: [
      site(-46, 3, 'Watermill', 'mill'),
      site(-15, 35, 'South orchard', 'garden'),
      site(45, 0, 'River shrine', 'shrine'),
    ],
    roads: [
      'M-56 3 Q-42 3 -32 0',
      'M-15 44 L-15 22',
      'M34 0 H45',
      'M-46 3 Q-46 34 -15 35',
      'M45 0 Q46 35 20 33',
      'M45 0 Q46 -35 19 -34',
      'M-46 3 Q-46 -35 -17 -34',
    ],
  },
  egypt: {
    giver: 'scribe',
    word: ['피라미드', 'piramideu', 'pyramid'],
    sites: [
      site(-44, 6, 'Sun pillars', 'ruins'),
      site(-15, -35, 'Desert camp', 'camp'),
      site(43, 7, 'Oasis garden', 'garden'),
      site(0, 32, 'Southern ruins', 'ruins'),
    ],
    roads: [
      'M-56 6 H-8',
      'M-15 -44 V-22',
      'M-44 6 Q-44 -37 -15 -35 T43 7 Q39 31 0 32 T-44 6',
      'M0 16 V32',
      'M12 17 Q32 19 43 7',
    ],
  },
}
export const fragmentId = (area: Area, i: number) => area + '-' + i
export const completedId = (area: Area) => area + '-word'

function landmark(a: Art, { x, z: front, kind }: Site) {
  const z = front - 3.3
  const pine = '#244456',
    tile = '#d44c35',
    gold = '#ffd76a',
    timber = '#8c452d',
    cream = '#fff0c1'
  a.shade(x, z, 4, 2.7)
  if (kind === 'garden') {
    for (const side of [-1, 1]) {
      const px = x + side * 2.3
      a.land.block(px, front, 2.2, 3.8)
      a.box(timber, px, 0.19, front, 2.2, 0.39, 3.8)
      a.box('#713b29', px, 0.4, front, 1.96, 0.079, 3.59)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 5; j++) {
          const sx = px + (i - 1) * 0.63,
            sz = front + (j - 2) * 0.7,
            y = 1 + a.rand() * 0.5
          a.post('#41843a', sx, y / 2, sz, 0.052, y)
          a.blob('#70a337', sx - 0.12, 0.78, sz, 0.21, 0.08, 0.13)
          for (let k = 0; k < 7; k++)
            a.blob(
              k % 2 ? '#ffb712' : '#ffdf36',
              sx + 0.19 * Math.cos(k * 0.9),
              y + 0.17 * Math.sin(k * 0.9),
              sz,
              0.134,
              0.139,
              0.108,
            )
          a.blob('#843621', sx, y, sz + 0.09, 0.15, 0.17, 0.1)
        }
    }
    a.post(timber, x, 0.98, z, 0.09, 2)
    a.sign('꽃밭', x, 1.61, z, 1.86)
  } else if (kind === 'mill' || kind === 'tower') {
    const mill = kind === 'mill'
    a.land.block(x, z, 3.6, 3.3)
    a.post(cream, x, 2.54, z, 2.18, 5.08, 0.67)
    for (const y of [0.23, 2.7, 4.96]) a.post(timber, x, y, z, 2.26 - y * 0.132, 0.22)
    a.post(mill ? tile : pine, x, 6.1, z, 2.23, 2.21, 0.04)
    a.post(timber, x, 7.44, z, 0.068, 1.31)
    a.box(tile, x + 0.55, 7.78, z, 1.12, 0.53, 0.05)
    a.box(timber, x, 1, z + 2, 1.06, 2, 0.22)
    for (let i = 0; i < 8; i++) {
      const r = (i * Math.PI) / 4
      a.box('#267185', x + Math.sin(r) * 1.62, 3.79, z + Math.cos(r) * 1.62, 0.65, 1.04, 0.2, 0, r)
    }
    if (mill) {
      for (let i = 0; i < 4; i++) {
        const r = (i * Math.PI) / 2 + 0.63
        const part = (d: number, w: number, h: number, c: string, f: number) =>
          a.box(c, x + d * Math.sin(r), 4.67 + d * Math.cos(r), z + f, w, h, 0.12, 0, 0, -r)
        part(1.43, 0.17, 3.26, timber, 2.25)
        part(2, 0.76, 1.97, cream, 2.18)
        for (let j = 0; j < 4; j++) part(1.14 + j * 0.52, 0.83, 0.082, timber, 2.29)
      }
      a.blob(gold, x, 4.67, z + 2.42, 0.34)
    } else {
      a.blob(gold, x, 4.11, z + 1.79, 1.07, 1.07, 0.2, 0)
      a.blob(cream, x, 4.11, z + 1.95, 0.89, 0.89, 0.13, 0)
      for (const [dx, dy] of [
        [0.5, 0.3],
        [-0.15, 0.66],
      ])
        a.beam(pine, [x, 4.11, z + 2.1], [x + dx, 4.11 + dy, z + 2.1], 0.065)
    }
  } else if (kind === 'shrine') {
    for (const side of [-1, 1]) {
      a.land.block(x + side * 2, z, 0.49, 0.5)
      a.post(tile, x + side * 2, 2, z, 0.23, 4)
      a.post(pine, x + side * 2, 0.35, z, 0.35, 0.7)
      for (let j = 0; j < 4; j++) {
        const px = x + side * 2.4,
          pz = front + j * 1.6
        a.post(timber, px, 0.5, pz, 0.085, 1)
        a.blob('#ff8046', px, 1.23, pz, 0.31, 0.42, 0.31)
        a.post(pine, px, 1.65, pz, 0.38, 0.26, 0.23)
      }
    }
    a.box(tile, x, 3.25, z, 5.92, 0.21, 0.32)
    a.box(tile, x, 4.2, z, 6.41, 0.4, 0.45)
    a.box(pine, x, 4.5, z, 6.74, 0.26, 1.14)
    a.sign('행운', x, 3.76, z + 0.39, 1.36)
  } else if (kind === 'camp') {
    for (const side of [-1, 1]) {
      const px = x + side * 2.25
      a.land.block(px, z, 3.44, 2.94)
      for (const k of [-1, 1])
        a.box(k === 1 ? '#ee8651' : '#ffd489', px + k * 0.84, 1.12, z, 2.83, 0.158, 3.3, 0, 0, -k * 0.92)
      a.beam(timber, [px, 2.28, z - 1.92], [px, 2.28, z + 1.92], 0.08)
      a.box('#87442b', px, 0.23, z + 0.45, 0.84, 0.42, 1.77)
    }
    for (let i = 0; i < 6; i++)
      a.blob(i % 2 ? gold : tile, x + 0.2 * Math.cos(i), 0.38, z + 0.2 * Math.sin(i), 0.21, 0.65, 0.22)
  } else {
    for (let j = 0; j < 9; j++) {
      const r = 0.87 + j * 0.565,
        px = x + Math.sin(r) * 3.67,
        pz = front + Math.cos(r) * 3.67,
        h = j % 3 ? 3.47 : 1.75
      a.land.block(px, pz, 1, 1)
      a.post('#c79157', px, h / 2, pz, 0.58, h, 0.78)
      a.post('#378582', px, h - 0.45, pz, 0.52, 0.33)
      a.box('#ffcf89', px, h, pz, 1.35, 0.31, 1.35, 0, r)
    }
  }
}

export function outskirts(a: Art) {
  const area = a.land.area,
    { roads, sites } = quests[area],
    g = a.ground
  g.save()
  const paths = roads.map((d) => new Path2D(d))
  g.lineCap = 'round'
  const desert = area === 'egypt',
    port = area === 'harbour',
    urban = area === 'city'
  const nearRoad = (x: number, z: number) =>
    paths.some((p) => g.isPointInStroke(p, (x + 56) * a.scale, (z + 44) * a.scale))
  g.lineWidth = 5
  for (let i = 0; i < 1050; i++) {
    const x = a.rand() * 101 - 50.5,
      z = a.rand() * 76 - 38
    if (
      Math.abs(x) < (urban ? 43 : area === 'village' ? 39 : 26) &&
      Math.abs(z) < (urban ? 30 : area === 'village' ? 31 : 21)
    )
      continue
    if (
      (port && z > 8) ||
      (urban && (z > 25 || Math.abs(Math.abs(x) - 19) < 5 || Math.abs(z - 6) < 5 || Math.abs(z + 17) < 5)) ||
      !a.land.walkable(x, z) ||
      species.some((c) => c.area === area && Math.abs(c.x - x) < 3 && Math.abs(c.z - z + 1) < 4) ||
      nearRoad(x, z) ||
      sites.some((p) => Math.hypot(p.x - x, p.z - z) < 6)
    )
      continue
    if (i % 7 === 0) {
      if (desert) {
        a.blob('#d99756', x, 0.26, z, 1.02, 0.58, 1.28)
        a.land.block(x, z, 1.6, 2)
      } else tree(a, x, z, 2.5 + a.rand() * 3, area === 'ridge' ? 'pine' : i % 3 ? 'green' : 'pink')
    } else {
      const c = desert ? '#e7a14f' : port ? '#d8a366' : '#537e36'
      for (let j = 0; j < 7; j++) {
        const px = x + a.rand() * 1.85 - 1,
          pz = z + a.rand() * 1.3 - 0.6
        g.fillStyle = c + '55'
        g.beginPath()
        g.ellipse(px, pz, 0.49, 0.24, 0, 0, Math.PI * 2)
        g.fill()
        if (j % 2 === 0)
          a.blob(j === 0 ? c : a.pick(['#ffe88b', '#faf6cf', '#ff9e7b']), px, 0.12, pz, 0.12, 0.17, 0.13)
      }
    }
  }
  for (const [w, color] of [
    [3.46, '#85553988'],
    [3.07, '#e5af68'],
    [2.62, '#ffda94'],
  ] as const) {
    g.lineWidth = w
    g.strokeStyle = color
    for (const p of paths) g.stroke(p)
  }
  g.restore()
  for (const entry of sites) landmark(a, entry)
  for (const side of [-1, 1])
    for (let i = -16; i <= 16; i++) {
      for (const [x, z] of [
        [side * 52, i * 2.48],
        [i * 3.12, side * 40],
      ]) {
        if (exits[area].some((e) => Math.hypot(e.x - x, e.z - z) < 6) || (port && z > 9) || (urban && z > 29))
          continue
        if (desert || urban || port)
          a.blob(desert ? '#cc874a' : '#687878', x, 0.22, z, 2.15, 1.45 + a.rand(), 2)
        else tree(a, x, z, 4 + a.rand() * 3, area === 'ridge' ? 'pine' : i % 4 ? 'green' : 'pink')
      }
    }
}
