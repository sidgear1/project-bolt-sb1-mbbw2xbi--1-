import * as T from 'three'
import { creature, species, type Species } from './creatures'
import type { person } from './people'
import type { exploreAudio } from './streetAudio'
import { distance, type Terrain } from './terrain'
import type { Point } from './lessons'

export const range = 7.5
type Options = {
  host: HTMLElement
  canvas: HTMLCanvasElement
  camera: T.OrthographicCamera
  scene: T.Scene
  hero: ReturnType<typeof person>
  land: Terrain
  stop: () => void
  caught: string[]
  onCatch: (id: string) => void
  audio?: ReturnType<typeof exploreAudio>
}

function spawn(scene: T.Scene, host: HTMLElement, animal: Species) {
  const model = creature(animal)
  model.position.set(animal.x, 0.7, animal.z)
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.65, 32),
    new T.MeshBasicMaterial({ color: '#244e3a', transparent: true, opacity: 0.27, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(model, shadow)
  const label = document.createElement('div')
  label.className = 'bv-critter'
  label.dataset.species = animal.id
  const name = document.createElement('strong')
  name.textContent = animal.ko
  name.lang = 'ko'
  const meter = document.createElement('span')
  const bar = document.createElement('i')
  meter.append(bar)
  label.append(name, meter)
  label.hidden = true
  host.append(label)
  return { animal, model, shadow, label, name, bar, at: model.position, hp: animal.hits as number, hit: -10 }
}
type Critter = ReturnType<typeof spawn>
const up = new T.Vector3(0, 1, 0)

export function wildlife({ scene, host, canvas, camera, hero, land, stop, caught, onCatch, audio }: Options) {
  const items = species.filter((s) => !caught.includes(s.id)).map((s) => spawn(scene, host, s))
  const player = hero.root.position
  const ray = new T.Raycaster()
  const plane = new T.Plane(up, -0.75)
  const aim = new T.Vector3(),
    muzzle = new T.Vector3(),
    end = new T.Vector3(),
    direction = new T.Vector3()
  const cursor = new T.Vector2()
  const sphere = new T.SphereGeometry(1, 16, 12)
  const glow = new T.MeshBasicMaterial({ color: '#82ffff' })
  const casing = new T.MeshLambertMaterial({ color: '#194562' })
  const white = new T.MeshLambertMaterial({ color: '#ecfff7' })
  const gold = new T.MeshLambertMaterial({ color: '#ffc443' })
  // The hand is at -Y in the arm pivot's local space.
  const tool = new T.Group()
  hero.arm.add(tool)
  tool.position.set(0.03, -0.39, 0.06)
  for (const [y, r, h, material] of [
    [-0.12, 0.135, 0.42, white],
    [-0.34, 0.138, 0.1, casing],
    [-0.42, 0.105, 0.076, glow],
    [0.06, 0.153, 0.13, casing],
  ] as const) {
    const part = new T.Mesh(new T.CylinderGeometry(r, r, h, 12), material)
    part.position.y = y
    tool.add(part)
  }
  const tip = new T.Mesh(sphere, glow)
  tip.position.y = -0.486
  tip.scale.setScalar(0.084)
  tool.add(tip)
  const light = new T.MeshBasicMaterial({
    color: '#31fff0',
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  })
  const beam = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 8), light)
  const core = new T.Mesh(beam.geometry, new T.MeshBasicMaterial({ color: '#fffde5' }))
  const dot = new T.Mesh(sphere, glow)
  const radius = new T.Mesh(
    new T.RingGeometry(range - 0.045, range, 120),
    new T.MeshBasicMaterial({ color: '#d3ffff', transparent: true, opacity: 0.6, depthWrite: false }),
  )
  radius.rotation.x = -Math.PI / 2
  scene.add(beam, core, dot, radius)

  const ball = new T.Group()
  for (const [size, y, material] of [
    [0.28, 0, casing],
    [0.269, 0.051, gold],
    [0.262, -0.059, white],
  ] as const) {
    const part = new T.Mesh(sphere, material)
    part.position.y = y
    part.scale.set(size, 0.217, size)
    ball.add(part)
  }
  const jewel = new T.Mesh(sphere, glow)
  jewel.position.set(0, 0.01, 0.269)
  jewel.scale.setScalar(0.103)
  ball.add(jewel)
  scene.add(ball)
  ball.visible = false
  const sparks = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 16)
  for (let i = 0; i < sparks.count; i++)
    sparks.setColorAt(i, new T.Color(i % 3 === 0 ? '#84ffff' : i % 3 === 1 ? '#fffbd9' : '#ffb42c'))
  sparks.frustumCulled = false
  scene.add(sparks)
  const spark = new T.Object3D()
  const burstAt = new T.Vector3()
  let time = 0,
    flash = -10,
    burst = -10,
    amount = 1
  const pop = (at: T.Vector3, strength = 1) => {
    burstAt.copy(at)
    burst = time
    amount = strength
  }
  const notice = document.createElement('div')
  notice.className = 'bv-catch-notice'
  notice.setAttribute('role', 'status')
  host.append(notice)
  let until = 0
  function message(text: string, seconds = 1.6) {
    notice.textContent = text
    until = time + seconds
  }
  const throwFrom = new T.Vector3(),
    impact = new T.Vector3()
  let flight: { item: Critter; start: number } | undefined
  let clicked: Critter | undefined, locked: Critter | undefined
  let pointing = false,
    trigger = false,
    keyboard = false,
    paused = false
  let nextShot = 0
  const reachable = (at: Point) => distance(player, at) <= range && land.unobstructed(player, at)
  const nearest = (ready: boolean) => {
    let best: Critter | undefined
    for (const c of items) {
      if (!c.model.visible || (c.hp === 0) !== ready || !reachable(c.at)) continue
      if (!best || distance(player, c.at) < distance(player, best.at)) best = c
    }
    return best
  }
  function hover() {
    if (!pointing) return
    ray.setFromCamera(cursor, camera)
    ray.ray.intersectPlane(plane, aim)
    // Keep touch targets usable on narrow screens and at minimum zoom.
    const radius = Math.max(0.96, (24 * camera.top * 2) / canvas.clientHeight)
    return items.find((c) => c.model.visible && ray.ray.distanceToPoint(c.at) < radius)
  }
  // A free shot can intersect a creature even when the cursor is beyond it.
  function alongRay() {
    let first: Critter | undefined
    const dx = aim.x - player.x,
      dz = aim.z - player.z
    const len = Math.hypot(dx, dz)
    if (len < 0.01) return
    let best = Math.min(len + 0.5, range)
    for (const c of items) {
      if (!c.model.visible || !c.hp || !reachable(c.at)) continue
      const x = c.at.x - player.x,
        z = c.at.z - player.z
      const along = (x * dx + z * dz) / len
      if (along > 0 && along < best && Math.abs(x * dz - z * dx) < len * 0.62) {
        first = c
        best = along
      }
    }
    return first
  }
  function capture() {
    if (paused || flight) return
    const selected = hover()
    const item =
      selected?.hp === 0 && reachable(selected.at)
        ? selected
        : locked?.model.visible && locked.hp === 0 && reachable(locked.at)
          ? locked
          : nearest(true)
    if (!item) {
      if (nearest(false)) message('Weaken a creature with the laser first')
      else if (items.some((c) => c.model.visible)) message('Move closer to a creature')
      else message('All six caught! Open the map to see them.')
      return
    }
    stop()
    locked = item
    trigger = keyboard = false
    until = 0
    flight = { item, start: time }
    ball.visible = true
    audio?.parkSound('throw')
  }
  function shoot(target?: Critter, manual = false) {
    if (paused || flight) return
    if (!target && manual) target = alongRay()
    if (target && !target.model.visible) return
    if (target && target.hp === 0) {
      message(reachable(target.at) ? 'Ready! Throw a ball to catch it.' : 'Move closer to throw a ball')
      trigger = false
      return
    }
    if (time < nextShot) return
    nextShot = time + 0.22
    stop()
    locked = target
    flash = time
    audio?.parkSound('laser')
    if (target) impact.copy(target.at)
    else if (manual) impact.copy(aim)
    else {
      const a = hero.root.rotation.y
      impact.set(player.x + Math.sin(a) * range, 0.75, player.z + Math.cos(a) * range)
    }
    // Clip the visible beam and the hit test to the same endpoint.
    const d = distance(player, impact)
    if (d > range) {
      impact.lerpVectors(player, impact, range / d)
      impact.y = 0.75
      if (target) message('Out of range · Move closer')
    }
    const obstructed = !land.unobstructed(player, impact)
    if (obstructed) {
      let lo = 0,
        hi = 1
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2
        if (land.unobstructed(player, end.lerpVectors(player, impact, mid))) lo = mid
        else hi = mid
      }
      impact.lerpVectors(player, impact, lo)
      impact.y = 0.75
      message('Blocked · Find a clear shot')
    }
    if (target && d <= range && !obstructed) {
      until = 0
      target.hp--
      target.hit = time
      if (!target.hp) {
        message('Ready! Throw a ball to catch ' + target.animal.id + '.', 2.2)
        audio?.parkSound('ready')
        trigger = keyboard = false
      }
    } else if (!target && !manual) {
      message(
        nearest(true)
          ? 'Ready! Throw a ball.'
          : items.some((c) => c.model.visible)
            ? 'Move within ' + range + ' m to hit a creature'
            : 'You caught every creature in the park!',
      )
    }
    pop(impact, target?.hp === 0 ? 1.4 : 0.75)
  }
  function autoFire() {
    const selected = hover()
    shoot(selected && selected.hp > 0 && reachable(selected.at) ? selected : nearest(false))
  }
  const pointer = (ev: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    cursor.set(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2)
    pointing = true
  }
  const release = () => {
    trigger = false
    clicked = undefined
  }
  const leave = () => {
    pointing = false
    release()
  }
  const reset = () => {
    leave()
    keyboard = false
  }
  const context = (e: Event) => e.preventDefault()
  canvas.addEventListener('pointermove', pointer)
  canvas.addEventListener('pointerleave', leave)
  canvas.addEventListener('contextmenu', context)
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', reset)
  window.addEventListener('blur', reset)

  function animateBall(dt: number) {
    if (!flight) return
    const { item, start } = flight
    // Wind up with the free hand and freeze the launch point on release.
    const t = time - start - 0.16
    const swing = T.MathUtils.smoothstep(t, -0.16, 0)
    const follow = 1 - T.MathUtils.smoothstep(t, 0, 0.37)
    hero.root.rotation.y = Math.atan2(item.at.x - player.x, item.at.z - player.z)
    hero.freeArm.rotation.set((0.7 - 2.64 * swing) * follow, 0, -0.21 - 0.42 * follow)
    if (t <= dt) hero.freeArm.localToWorld(throwFrom.set(-0.02, -0.46, 0.035))
    const arc = T.MathUtils.clamp(t / 0.48, 0, 1)
    ball.position.lerpVectors(throwFrom, item.at, arc)
    ball.position.y += Math.sin(arc * Math.PI) * 1.95
    ball.rotation.x = arc * Math.PI * 2
    const pull = T.MathUtils.smoothstep(t, 0.48, 0.76)
    ball.position.y += (0.31 - item.at.y) * pull
    ball.scale.setScalar(1 + 0.36 * Math.sin(pull * Math.PI))
    ball.rotation.z = Math.sin(Math.max(0, t - 0.76) * 29) * 0.5
    item.model.scale.multiplyScalar(1 - pull)
    item.shadow.scale.multiplyScalar(1 - pull)
    if (t > 1.17) {
      pop(item.at, 1.9)
      ball.visible = item.model.visible = item.shadow.visible = false
      item.label.hidden = true
      locked = flight = undefined
      audio?.parkSound('caught')
      message('Caught ' + item.animal.ko + ' · ' + item.animal.id + '!', 2.6)
      onCatch(item.animal.id)
    }
  }
  function showMeter(item: Critter, highlight: boolean) {
    const { at, label, hp, name, bar, animal } = item
    const ready = hp === 0
    const point = end.copy(at)
    point.y += 1.38
    point.project(camera)
    label.hidden =
      paused ||
      item === flight?.item ||
      Math.abs(point.x) > 0.98 ||
      Math.abs(point.y) > 0.96 ||
      (!highlight && hp === animal.hits)
    if (label.hidden) return
    label.style.left = (point.x + 1) * 50 + '%'
    label.style.top = (1 - point.y) * 50 + '%'
    label.classList.toggle('ready', ready)
    const title = ready
      ? animal.ko + ' · Ready'
      : animal.ko +
        (highlight && distance(player, at) > range ? ' · ' + Math.ceil(distance(player, at)) + ' m' : '')
    if (name.textContent !== title) name.textContent = title
    bar.style.width = (hp * 100) / animal.hits + '%'
  }
  function frame(dt: number, isPaused: boolean) {
    paused = isPaused
    if (paused) reset()
    else time += dt
    const hoverItem = hover()
    if (!paused && time >= nextShot) {
      if (keyboard) autoFire()
      else if (trigger) shoot(clicked ?? hoverItem, true)
    }
    for (const c of items) {
      if (!c.model.visible) continue
      const { animal, at, model, shadow } = c
      const t = time + animal.x
      const flying = animal.id === 'Cloud' || animal.id === 'Star'
      const reaction = Math.max(0, 1 - (time - c.hit) * 5)
      const bounce = c.hp
        ? flying
          ? 0.28 + Math.sin(t * 3) * 0.19
          : Math.max(0, Math.sin(t * 4)) ** 2 * 0.28
        : -0.054
      if (c.hp) {
        const x = animal.x + Math.sin(t * 0.87) * 0.59,
          z = animal.z + Math.cos(t * 1.17) * 0.44
        if (land.walkable(x, z)) {
          at.x = x
          at.z = z
        }
      }
      at.y = 0.72 + bounce + 0.16 * reaction
      model.rotation.set(
        -0.48 - reaction * 0.37,
        Math.sin(t * 1.43) * 0.45,
        Math.sin(t * 4) * 0.06 + reaction * 0.22,
        'YXZ',
      )
      model.scale.set(1 + 0.21 * reaction, 1 - 0.28 * reaction + 0.034 * Math.sin(t * 4), 1)
      model.material.emissive.setRGB(reaction * 0.85, reaction * 0.76, reaction * 0.41)
      shadow.position.set(at.x, 0.044, at.z)
      shadow.scale.setScalar(1 - bounce * 0.47)
      showMeter(c, c === hoverItem || (c === locked && time - flash < 1.6))
    }
    animateBall(dt)
    notice.hidden = paused || time >= until
    const progress = (time - burst) / 0.414
    sparks.visible = progress < 1
    if (sparks.visible) {
      for (let i = 0; i < sparks.count; i++) {
        const d = (0.38 + 0.088 * (i % 6)) * amount * progress
        spark.position.copy(burstAt)
        spark.position.x += Math.cos(i * 2.39) * d
        spark.position.z += Math.sin(i * 2.39) * d
        spark.position.y += progress * (1 + (i % 4) * 0.52) - 1.48 * progress * progress
        spark.rotation.set(i, progress * 8, i + progress * 5)
        spark.scale.set(0.089, 0.172, 0.089).multiplyScalar((1 - progress) * amount)
        spark.updateMatrix()
        sparks.setMatrixAt(i, spark.matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
    }
    const hot = Math.max(0, 1 - (time - flash) / 0.18)
    const followShot = hot || (locked && time - flash < 0.65 && !hoverItem)
    const target = flight?.item ?? (followShot ? locked : hoverItem)
    const aiming = !!target || trigger || !!hot
    hero.arm.rotation.set(-1.39 - hot * 0.23, 0, 0.088)
    if (!paused && aiming) {
      const look = target?.at ?? (hot ? impact : aim)
      hero.root.rotation.y = Math.atan2(look.x - player.x, look.z - player.z)
    }
    radius.visible = !paused && !flight && (!!hoverItem || !!hot)
    radius.position.set(player.x, 0.054, player.z)
    beam.visible = dot.visible = !paused && !flight
    core.visible = beam.visible && !!hot
    if (!beam.visible) return
    tip.getWorldPosition(muzzle)
    if (hot) end.copy(impact)
    else if (target && reachable(target.at)) end.copy(target.at)
    else {
      const facing = hero.root.rotation.y
      const length = target
        ? Math.min(distance(player, target.at), range)
        : trigger
          ? Math.min(distance(player, aim), range)
          : 1.7
      end.set(player.x + Math.sin(facing) * length, 0.79, player.z + Math.cos(facing) * length)
      if (!land.unobstructed(player, end)) beam.visible = dot.visible = false
    }
    dot.position.copy(end)
    dot.scale.setScalar(0.067 + 0.105 * hot)
    direction.subVectors(end, muzzle)
    const len = direction.length()
    beam.position.lerpVectors(muzzle, end, 0.5)
    beam.quaternion.setFromUnitVectors(up, direction.normalize())
    const width = 0.017 + hot * 0.099
    beam.scale.set(width, len, width)
    light.opacity = 0.7 + 0.3 * hot
    core.position.copy(beam.position)
    core.quaternion.copy(beam.quaternion)
    core.scale.set(0.04 * hot, len, 0.04 * hot)
  }
  return {
    frame,
    autoFire,
    capture,
    click(ev: PointerEvent) {
      if (ev.button !== 0 && ev.button !== 2) return false
      if (flight) return true
      pointer(ev)
      clicked = hover()
      if (!clicked && ev.button === 0) {
        if (ev.pointerType === 'touch') pointing = false
        return false
      }
      trigger = true
      shoot(clicked, true)
      return true
    },
    key(down: boolean) {
      if (flight) return
      keyboard = down
      if (down) autoFire()
    },
    reset,
    dispose() {
      canvas.removeEventListener('pointermove', pointer)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('contextmenu', context)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', reset)
      window.removeEventListener('blur', reset)
      items.forEach((item) => item.label.remove())
      notice.remove()
    },
  }
}
