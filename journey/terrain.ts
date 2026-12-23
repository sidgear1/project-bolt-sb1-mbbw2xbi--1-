import { places, type Area, type Point } from './lessons'

export const bridges = [-16, 0, 17]
export const river = (z: number) => 6.7 + 1.55 * Math.sin(z * 0.17) + 0.55 * Math.sin(z * 0.4)
export const width = (z: number) => 2.45 + 0.22 * Math.cos(z * 0.58)
export const lotusPond = (x: number, z: number) => ((x + 5.8) / 5.7) ** 2 + ((z + 4.4) / 4.3) ** 2
export const pond = (x: number, z: number) => ((x - 18) / 5.2) ** 2 + ((z - 6) / 7.6) ** 2
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)

export class Terrain {
  crossings: Point[] = []
  readonly bounds
  readonly blocks: { x: number; z: number; w: number; d: number }[] = []
  constructor(readonly area: Area) {
    this.bounds = places[area]
    if (area === 'village')
      for (const z of bridges)
        for (const side of [-1, 1]) {
          this.block(river(z), z + side * 1.52, 7.5, 0.1)
        }
  }

  block(x: number, z: number, w: number, d: number) {
    this.blocks.push({ x, z, w: w / 2 + 0.25, d: d / 2 + 0.25 })
  }

  elevation(x: number, z: number) {
    if (this.area !== 'village') return 0
    for (const b of bridges) {
      const t = (x - river(b)) / 4.3
      if (Math.abs(t) < 1 && Math.abs(z - b) < 1.55) return 0.54 * (1 - t * t)
    }
    return 0
  }

  private dry(x: number, z: number) {
    if (
      this.area === 'harbour' &&
      z > 9 &&
      (z > 18 || ![-14, 1, 14].some((dock) => Math.abs(x - dock) < 1.86))
    )
      return false
    if (this.area === 'city' && z > 29) return false
    if (this.area === 'ridge' && z < -35) return false
    if (Math.abs(x) > 51 || Math.abs(z) > 39) {
      if (
        !this.crossings.some(
          (g) =>
            Math.abs(g.x - x) < (Math.abs(g.x) === 54 ? 5 : 2.13) &&
            Math.abs(g.z - z) < (Math.abs(g.z) === 42 ? 5 : 2.13),
        )
      )
        return false
    }
    if (this.area === 'grove' && lotusPond(x, z) < 1.07) return false
    if (Math.abs(x) > this.bounds.x || Math.abs(z) > this.bounds.z) return false
    if (this.area === 'village') {
      if (Math.abs(x - river(z)) < width(z) + 0.18 && !bridges.some((b) => Math.abs(z - b) < 1.22))
        return false
    } else if (this.area === 'egypt' && pond(x, z) < 1.08) return false
    return true
  }

  walkable(x: number, z: number) {
    return this.dry(x, z) && !this.blocks.some((r) => Math.abs(x - r.x) < r.w && Math.abs(z - r.z) < r.d)
  }

  // Test the whole line against the expanded footprint, including tiny corners
  // between grid samples. Only the curved shoreline needs point sampling.
  unobstructed(a: Point, b: Point) {
    const dx = b.x - a.x,
      dz = b.z - a.z
    for (const box of this.blocks) {
      const x = box.x - a.x,
        z = box.z - a.z
      if (
        Math.abs(x - dx * 0.5) >= box.w + Math.abs(dx * 0.5) ||
        Math.abs(z - dz * 0.5) >= box.d + Math.abs(dz * 0.5)
      )
        continue
      if (Math.abs(x * dz - z * dx) < box.w * Math.abs(dz) + box.d * Math.abs(dx)) return false
    }
    return true
  }

  clear(a: Point, b: Point) {
    if (!this.unobstructed(a, b)) return false
    const dx = b.x - a.x,
      dz = b.z - a.z
    const n = Math.ceil(distance(a, b) * 12)
    for (let i = 1; i <= n; i++) if (!this.dry(a.x + (dx * i) / n, a.z + (dz * i) / n)) return false
    return true
  }

  // Cache a half-metre navigation grid after scenery placement. Clicks in water or
  // on a building land at the nearest reachable point on its perimeter.
  private cells?: Uint8Array
  path(start: Point, goal: Point) {
    const w = 4 * this.bounds.x + 1,
      h = 4 * this.bounds.z + 1
    const point = (i: number) => ({
      x: (i % w) * 0.5 - this.bounds.x,
      z: Math.floor(i / w) * 0.5 - this.bounds.z,
    })
    const clear = (a: Point, b: Point) => this.clear(a, b)
    if (this.walkable(goal.x, goal.z) && clear(start, goal)) return [goal]
    if (!this.cells)
      this.cells = Uint8Array.from({ length: w * h }, (_, i) => {
        const p = point(i)
        return Number(this.walkable(p.x, p.z))
      })
    let head = 0,
      tail = 0,
      best = -1,
      score = Infinity
    const queue = new Int32Array(w * h),
      from = new Int32Array(w * h).fill(-1)
    const cx = Math.round((start.x + this.bounds.x) * 2),
      cz = Math.round((start.z + this.bounds.z) * 2)
    for (let row = cz - 2; row <= cz + 2; row++)
      for (let col = cx - 2; col <= cx + 2; col++) {
        const i = row * w + col
        if (!this.cells[i]) continue
        const p = point(i)
        if (distance(p, start) < 0.8 && clear(start, p)) {
          queue[tail++] = i
          from[i] = i
        }
      }
    while (head < tail) {
      const i = queue[head++],
        p = point(i),
        dist = distance(p, goal)
      if (dist < score) {
        score = dist
        best = i
      }
      if (dist < 0.25) break
      for (const next of [i - 1, i + 1, i - w, i + w, i - w + 1, i + w - 1, i + w + 1, i - w - 1]) {
        if (!this.cells[next] || from[next] !== -1 || Math.abs((i % w) - (next % w)) > 1) continue
        if (!clear(p, point(next))) continue
        queue[tail++] = next
        from[next] = i
      }
    }
    const route: Point[] = []
    for (let i = best; i !== -1; i = from[i]) {
      route.push(point(i))
      if (from[i] === i) break
    }
    const result: Point[] = []
    for (let i = route.length - 1; i >= 0; i--) {
      while (i > 0 && clear(result[result.length - 1] ?? start, route[i - 1])) i--
      result.push(route[i])
    }
    return result
  }
}
