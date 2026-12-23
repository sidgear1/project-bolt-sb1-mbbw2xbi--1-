import { Terrain, distance } from './terrain'
import type { Area, Point } from './lessons'
import { areas, areaAt, exits, worldPoint, localPoint } from './routes'

// Scenery, paths and saves use district coordinates. The camera, travellers
// and combat simulation stay in one common coordinate system.
export class Landscape {
  maps = new Map(
    areas.map((area) => {
      const land = new Terrain(area)
      land.crossings = exits[area]
      return [area, land]
    }),
  )
  get(area: Area) {
    return this.maps.get(area)!
  }
  walkable(x: number, z: number) {
    const area = areaAt({ x, z }),
      p = localPoint(area, { x, z })
    return this.get(area).walkable(p.x, p.z)
  }
  elevation(x: number, z: number) {
    const area = areaAt({ x, z }),
      p = localPoint(area, { x, z })
    return this.get(area).elevation(p.x, p.z)
  }
  unobstructed(a: Point, b: Point) {
    const first = areaAt(a),
      last = areaAt(b)
    if (first === last) return this.get(first).unobstructed(localPoint(first, a), localPoint(last, b))
    return this.clear(a, b)
  }
  clear(a: Point, b: Point) {
    const first = areaAt(a),
      last = areaAt(b)
    if (first === last) return this.get(first).clear(localPoint(first, a), localPoint(last, b))
    const n = Math.ceil(distance(a, b) * 10)
    for (let i = 1; i <= n; i++)
      if (!this.walkable(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false
    return true
  }
  path(a: Point, b: Point): Point[] {
    const from = areaAt(a),
      to = areaAt(b)
    if (this.clear(a, b) && this.walkable(b.x, b.z)) return [b]
    const start = localPoint(from, a)
    if (from === to)
      return this.get(from)
        .path(start, localPoint(from, b))
        .map((p) => worldPoint(from, p))
    const gate = exits[from].find((g) => g.to === to)
    if (!gate) return []
    const path = this.get(from).path(start, gate)
    if (!path.length || distance(path[path.length - 1], gate) > 0.5) return []
    const arrival = worldPoint(to, gate.arrival)
    return [...path.map((p) => worldPoint(from, p)), arrival, ...this.path(arrival, b)]
  }
}
