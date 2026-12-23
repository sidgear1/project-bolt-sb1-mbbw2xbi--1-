import * as T from 'three'
import { river } from './terrain'
import type { Area } from './lessons'

// Ripples run in the current while the fish turn and swim against it.
export function koi(scene: T.Scene) {
  const orange = new T.MeshStandardMaterial({ color: '#ff8425' }),
    ivory = new T.MeshStandardMaterial({ color: '#fff4c4' })
  const bodies = new T.SphereGeometry(1, 9, 6)
  const tails = new T.ConeGeometry(0.147, 0.34, 4)
  const fish = Array.from({ length: 16 }, (_, i) => {
    const root = new T.Group()
    const body = new T.Mesh(bodies, i % 3 ? ivory : orange)
    const markings = new T.Mesh(bodies, orange)
    body.scale.set(0.131, 0.064, 0.336)
    markings.scale.set(0.116, 0.055, 0.127)
    markings.position.set(0, 0.026, 0.13)
    const tail = new T.Mesh(tails, i % 2 ? ivory : orange)
    tail.rotation.x = Math.PI / 2
    tail.scale.z = 0.24
    tail.position.z = -0.37
    root.add(body, markings, tail)
    scene.add(root)
    return { root, tail }
  })
  return (time: number) =>
    fish.forEach(({ root, tail }, i) => {
      const t = time * 0.52 + i * 1.67,
        z = 24 - ((i * 3.13 + time * 0.74) % 50)
      const x = river(z) + Math.sin(t) * 1.21
      root.position.set(x, 0.023, z)
      root.rotation.y = Math.PI - Math.cos(t) * 0.67 + 0.26 * Math.cos(z * 0.17) + 0.22 * Math.cos(z * 0.4)
      tail.position.x = Math.sin(t * 19) * 0.091
    })
}

export function timeGate(scene: T.Scene, area: Area) {
  const center: [number, number, number] = area === 'village' ? [13, 0.048, -4] : [3, 0.048, 11]
  const pad = new T.Group()
  pad.position.set(...center)
  scene.add(pad)
  const gold = new T.MeshBasicMaterial({ color: '#fff2a1', side: T.DoubleSide })
  const lilac = new T.MeshBasicMaterial({ color: '#8a60ca', transparent: true, opacity: 0.66 })
  const ring = new T.Mesh(new T.RingGeometry(1.43, 1.49, 60), gold)
  ring.rotation.x = -Math.PI * 0.5
  const halo = new T.Mesh(new T.CircleGeometry(1.46, 60), lilac)
  halo.rotation.x = -Math.PI * 0.5
  pad.add(ring, halo)
  const orb = new T.OctahedronGeometry(0.073)
  const sparks = Array.from({ length: 28 }, () => new T.Mesh(orb, gold))
  pad.add(...sparks)
  return (t: number) => {
    lilac.opacity = 0.36 + 0.14 * Math.sin(t * 2.35)
    pad.rotation.y = t * 0.51
    sparks.forEach((star, i) => {
      const theta = (i * Math.PI) / 7
      if (i < 14) {
        star.position.set(Math.sin(theta) * 1.18, 0.05, Math.cos(theta) * 1.18)
        star.scale.set(1, 1, 1.87)
        star.rotation.y = theta
      } else {
        const f = (t * 0.41 + i * 0.341) % 1
        star.position.set(Math.sin(theta) * 1.41, 0.2 + f * 2.1, Math.cos(theta) * 1.41)
        star.scale.setScalar(Math.sin(Math.PI * f) * 0.91)
      }
    })
  }
}

// Two errands show their contents on the traveller's satchel until delivered.
export function satchel(parent: T.Group) {
  const prop = new T.Group()
  parent.add(prop)
  prop.position.set(0, 0.794, -0.231)
  const pocket = new T.Mesh(
    new T.BoxGeometry(0.46, 0.3, 0.22),
    new T.MeshStandardMaterial({ color: '#a75a31' }),
  )
  const trim = new T.Mesh(
    new T.BoxGeometry(0.48, 0.068, 0.25),
    new T.MeshStandardMaterial({ color: '#f6c06c' }),
  )
  trim.position.y = 0.127
  const apple = new T.Mesh(
    new T.SphereGeometry(0.14, 12, 8),
    new T.MeshStandardMaterial({ color: '#eb4035' }),
  )
  apple.position.set(-0.088, 0.234, -0.025)
  const leaf = new T.Mesh(new T.SphereGeometry(0.07, 10, 6), new T.MeshStandardMaterial({ color: '#91d74b' }))
  leaf.position.set(-0.06, 0.14, 0)
  leaf.scale.set(1, 0.52, 0.62)
  apple.add(leaf)
  const water = new T.Mesh(
    new T.CylinderGeometry(0.082, 0.083, 0.32, 10),
    new T.MeshStandardMaterial({ color: '#49c7ed' }),
  )
  water.position.set(0.13, 0.185, 0)
  const cap = new T.Mesh(new T.CylinderGeometry(0.057, 0.06, 0.085, 10), trim.material)
  cap.position.y = 0.185
  water.add(cap)
  prop.add(apple, water, pocket, trim)
  return (done: string[]) => {
    apple.visible = done.includes('apple') && !done.includes('orchard')
    water.visible = done.includes('well') && !done.includes('pier')
    prop.visible = apple.visible || water.visible
  }
}
