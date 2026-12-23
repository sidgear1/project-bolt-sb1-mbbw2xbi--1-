import * as T from 'three'
import { creature, species, type Species } from './creatures'
import type { person } from './people'
import type { exploreAudio } from './streetAudio'
import { distance } from './terrain'
import type { Point } from './lessons'

import type { Landscape } from './landscape'
import { worldPoint } from './routes'

export const delays: Record<string, number> = { laser: 0.9, catch: 1.35, throw: 2, pulse: 5, heal: 12 }
export const range = 7.5
type Options = {
  host: HTMLElement
  canvas: HTMLCanvasElement
  camera: T.OrthographicCamera
  scene: T.Scene
  hero: ReturnType<typeof person>
  land: Landscape
  onFind: (id: string) => void
  beaten: string[]
  onWin: (id: string) => void
  aimAt: (angle: number) => void
  onPet: (hp: number) => void
  onCooldown: (name: string, remaining: number) => void
  stop: () => void
  caught: string[]
  partner?: string
  onHealth: (value: number) => void
  onPartner: (id?: string) => void
  onCatch: (id: string) => void
  audio?: ReturnType<typeof exploreAudio>
}

function spawn(scene: T.Scene, host: HTMLElement, animal: Species) {
  const model = creature(animal)
  const home = worldPoint(animal.area, animal)
  model.position.set(home.x, 0.7, home.z)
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
  return {
    animal,
    home,
    model,
    shadow,
    label,
    name,
    bar,
    at: model.position,
    hp: animal.hits * 10,
    hit: -10,
    attack: Infinity,
    angry: -10,
    cast: -10,
  }
}
type Critter = ReturnType<typeof spawn>
const up = new T.Vector3(0, 1, 0)

export function wildlife({
  scene,
  host,
  canvas,
  camera,
  hero,
  land,
  stop,
  caught,
  partner,
  aimAt,
  onHealth,
  onPet,
  onCooldown,
  onFind,
  beaten,
  onWin,
  onPartner,
  onCatch,
  audio,
}: Options) {
  const collection = new Set(caught)
  const items = species.filter((s) => !collection.has(s.id)).map((s) => spawn(scene, host, s))
  for (const c of items) if (beaten.includes(c.animal.id)) c.hp = 0
  const player = hero.root.position
  const ray = new T.Raycaster()
  const plane = new T.Plane(up, -0.75)
  const aim = new T.Vector3(),
    end = new T.Vector3(),
    direction = new T.Vector3()
  const cursor = new T.Vector2()
  const sphere = new T.SphereGeometry(1, 16, 12)
  const glow = new T.MeshBasicMaterial({ color: '#ff3434' })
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
    color: '#ff1729',
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  })
  const beam = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 8), light)
  const core = new T.Mesh(beam.geometry, new T.MeshBasicMaterial({ color: '#ff6965' }))
  const dot = new T.Mesh(sphere, glow)
  scene.add(beam, core, dot)
  const wave = new T.Mesh(
    new T.RingGeometry(0.9, 1, 48),
    new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false }),
  )
  wave.rotation.x = -Math.PI / 2
  wave.visible = false
  scene.add(wave)
  let waveAt = -10
  function ripple(p: T.Vector3, color: string) {
    waveAt = time
    wave.position.copy(p)
    wave.position.y = 0.12 + land.elevation(p.x, p.z)
    wave.material.color.set(color)
  }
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
  const jewel = new T.Mesh(sphere, new T.MeshBasicMaterial({ color: '#84ffff' }))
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
  // A beam is sampled just once per shot. Holding the trigger samples the new cursor each time.
  const throwFrom = new T.Vector3(),
    impact = new T.Vector3(),
    origin = new T.Vector3()
  let flight: { item: Critter; start: number } | undefined
  let pointing = false,
    trigger = false,
    keyboard = false,
    paused = false
  const readyAt: Record<string, number> = {}
  const cooling: Record<string, number> = {}
  function startDelay(name: string) {
    readyAt[name] = time + delays[name]
  }
  let health = 100,
    lastDamage = -10,
    lastFight = -10,
    nextHeal = 0
  let lastHit: Critter | undefined, target: Critter | undefined
  const checkpoint = player.clone()
  const reachable = (at: Point) => distance(player, at) <= range && land.unobstructed(player, at)
  const floats: { el: HTMLDivElement; point: T.Vector3; start: number }[] = []
  const bolts: {
    mesh: T.Mesh
    start: number
    duration: number
    from: T.Vector3
    to: T.Vector3
    victim?: Critter
    pet?: ReturnType<typeof creature>
    power: number
  }[] = []
  const ember = new T.MeshBasicMaterial({ color: '#ff672a' })
  const aqua = new T.MeshBasicMaterial({ color: '#42fdd0' })
  const companionRing = new T.Mesh(new T.RingGeometry(0.69, 0.77, 48), aqua)
  companionRing.rotation.x = -Math.PI / 2
  companionRing.visible = false
  scene.add(companionRing)
  const partnerModels = new Map<string, ReturnType<typeof creature>>()
  let buddy: ReturnType<typeof creature> | undefined,
    nextHelp = 0,
    allyCast = -10,
    replan = 0
  let trail: Point[] = []

  function damageNumber(at: T.Vector3, value: number, kind: 'laser' | 'ally' | 'enemy') {
    const el = document.createElement('div')
    el.className = 'bv-damage ' + kind
    el.textContent = String(value)
    const point = at.clone()
    // Keep hits above the name plate at every camera zoom.
    point.y += kind === 'enemy' ? 2.45 : 1.38
    host.append(el)
    floats.push({ el, point, start: time })
  }
  let petHP = 100,
    lastPet: string | undefined = partner
  const petLife = new Map<string, number>()
  let deployed: string | undefined
  let toss: { from: T.Vector3; to: T.Vector3; start: number } | undefined
  const lastPlayer = player.clone()
  const heading = new T.Vector3(0, 0, 1)
  let stride = 0,
    pace = 0
  function deploy(id?: string, restore = false) {
    if (!restore && (flight || toss)) return
    if (id && !restore && time < readyAt.throw) {
      message('Companion resting')
      return
    }
    const animal = species.find((a) => a.id === id)
    if (id && (!animal || !collection.has(id))) return
    if (deployed) petLife.set(deployed, petHP)
    deployed = id
    if (buddy) buddy.visible = false
    buddy = undefined
    trail = []
    companionRing.visible = false
    if (animal) {
      buddy = partnerModels.get(animal.id)
      if (!buddy) {
        buddy = creature(animal)
        partnerModels.set(animal.id, buddy)
        scene.add(buddy)
      }
      buddy.visible = true
      buddy.position.copy(player)
      buddy.position.y = player.y + 0.72
      lastPet = animal.id
      petHP = petLife.get(animal.id) ?? 100
      onPet(petHP)
      if (!restore) {
        const angle = hero.root.rotation.y
        const destination = new T.Vector3(
          player.x + Math.sin(angle) * 2.65,
          0.72,
          player.z + Math.cos(angle) * 2.65,
        )
        if (!land.clear(player, destination)) destination.copy(player)
        destination.y = land.elevation(destination.x, destination.z) + 0.72
        toss = { from: player.clone().add(new T.Vector3(0, 1, 0)), to: destination, start: time }
        buddy.visible = false
        startDelay('throw')
        audio?.parkSound('throw')
      }
      nextHelp = time + 0.18
      replan = time
      if (!restore) message(animal.ko + ' · ' + animal.id + ' joined you')
    }
    onPartner(animal?.id)
  }
  if (partner) deploy(partner, true)
  function strike(c: Critter, power: number, kind: 'laser' | 'ally') {
    if (!c.hp || !c.model.visible) return
    const value = Math.min(power, c.hp)
    c.hp -= value
    damageNumber(c.at, value, kind)
    c.hit = lastFight = time
    c.angry = time + 7
    if (!Number.isFinite(c.attack)) c.attack = time + 0.26
    if (!c.hp) {
      onWin(c.animal.id)
      message('+10 XP  ·  ' + c.animal.ko + '  ·  Ready to catch', 2.25)
      audio?.parkSound('ready')
      if (target === c) target = undefined
      trigger = keyboard = false
    }
    pop(c.at, c.hp ? 0.71 : 1.36)
  }
  function launch(from: T.Vector3, to: T.Vector3, power: number, victim?: Critter) {
    const mesh = new T.Mesh(sphere, victim ? aqua : ember)
    mesh.scale.setScalar(victim ? 0.155 : 0.182)
    mesh.position.copy(from)
    scene.add(mesh)
    bolts.push({
      mesh,
      start: time,
      duration: 0.19 + distance(from, to) * 0.042,
      from: from.clone(),
      to: to.clone(),
      power,
      victim,
      pet: victim ? undefined : buddy,
    })
  }
  function fight(dt: number) {
    for (const c of items) {
      if (!c.model.visible || !c.hp || c.angry <= time) {
        c.attack = Infinity
        continue
      }
      if (time >= c.attack && reachable(c.at)) {
        c.attack = time + 1.54
        c.cast = time
        if (!toss)
          launch(
            c.at,
            buddy?.position ?? new T.Vector3(player.x, player.y + 0.93, player.z),
            7 + c.animal.hits,
          )
      }
    }
    const mx = player.x - lastPlayer.x,
      mz = player.z - lastPlayer.z
    if (Math.hypot(mx, mz) > 0.001) heading.set(mx, 0, mz).normalize()
    lastPlayer.copy(player)
    if (toss && buddy) {
      const f = Math.min(1, (time - toss.start) / 0.51)
      ball.visible = true
      ball.scale.setScalar(0.87)
      ball.position.lerpVectors(toss.from, toss.to, f)
      ball.position.y += Math.sin(Math.PI * f) * 1.6
      ball.rotation.x = f * Math.PI * 2
      if (f === 1) {
        buddy.position.copy(toss.to)
        buddy.visible = true
        ball.visible = false
        toss = undefined
        pop(buddy.position)
        replan = time
      }
    }
    if (buddy && !toss) {
      const p = buddy.position
      const focus = target && target.hp && reachable(target.at) ? target : undefined
      if (time >= replan) {
        replan = time + 0.14
        const aim = focus ? focus.at.clone().sub(player).setY(0).normalize() : heading
        const lead = focus ? Math.min(3.3, Math.max(1, distance(player, focus.at) - 1.4)) : 2.04
        const side = focus ? 0.32 : 0.82
        const goal = { x: player.x + aim.x * lead + aim.z * side, z: player.z + aim.z * lead - aim.x * side }
        const follow =
          land.walkable(goal.x, goal.z) && land.clear(player, goal) ? goal : { x: player.x, z: player.z }
        trail = land.clear(p, follow) ? [follow] : land.path(p, follow)
      }
      const next = trail[0]
      let yaw = buddy.rotation.y
      let travelled = 0
      if (next) {
        const d = distance(p, next)
        pace = T.MathUtils.damp(pace, Math.min(12, d * 6), 12, dt)
        travelled = Math.min(dt * pace, d)
        if (d > 0.018) {
          yaw = Math.atan2(next.x - p.x, next.z - p.z)
          p.x += ((next.x - p.x) * travelled) / d
          p.z += ((next.z - p.z) * travelled) / d
        }
        if (d < 0.09) trail.shift()
      }
      if (distance(p, player) > 15) {
        p.copy(player)
        trail = []
        replan = time
      }
      if (focus) yaw = Math.atan2(focus.at.x - p.x, focus.at.z - p.z)
      const delta = yaw - buddy.rotation.y
      const facing =
        buddy.rotation.y + Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 13))
      stride += travelled * 3.93
      const weight = Math.min(1, travelled / Math.max(0.001, dt * 2))
      buddy.step(stride, weight, time)
      const ground = land.elevation(p.x, p.z)
      p.y = ground + (buddy.air ? 1.06 + 0.05 * Math.sin(time * 3) : 0.7)
      companionRing.visible = true
      companionRing.position.set(p.x, ground + 0.056, p.z)
      buddy.rotation.set(
        -0.087 - 0.11 * Math.max(0, 1 - (time - allyCast) * 5),
        facing,
        Math.sin(stride) * weight * 0.033,
        'YXZ',
      )
      if (
        focus &&
        time >= nextHelp &&
        land.unobstructed(p, focus.at) &&
        distance(p, focus.at) < range + 1.9
      ) {
        launch(p, focus.at, 7, focus)
        nextHelp = time + 0.89
        allyCast = time
      }
    }
    for (let i = bolts.length - 1; i >= 0; i--) {
      const bolt = bolts[i],
        t = Math.min(1, (time - bolt.start) / bolt.duration)
      bolt.mesh.position.lerpVectors(bolt.from, bolt.to, t)
      bolt.mesh.position.y += Math.sin(t * Math.PI) * 0.44
      if (t < 1) continue
      scene.remove(bolt.mesh)
      bolts.splice(i, 1)
      if (bolt.victim) {
        if (distance(bolt.victim.at, bolt.to) < 1.07) strike(bolt.victim, bolt.power, 'ally')
      } else if (bolt.pet) {
        if (buddy === bolt.pet && !toss && distance(buddy.position, bolt.to) < 1.12) {
          const hit = Math.min(petHP, bolt.power)
          petHP -= hit
          lastFight = time
          damageNumber(buddy.position, hit, 'enemy')
          onPet(petHP)
          if (!petHP) {
            deploy()
            if (lastPet) petLife.set(lastPet, 100)
            readyAt.throw = time + 8
            message('Companion resting · 8s')
          }
        }
      } else if (!buddy && distance(player, bolt.to) < 0.97) {
        const hit = Math.min(health, bolt.power)
        damageNumber(player, hit, 'enemy')
        lastDamage = lastFight = time
        health -= hit
        onHealth(health)
        host.classList.add('bv-hurt')
        if (!health) {
          stop()
          reset()
          for (const other of bolts) scene.remove(other.mesh)
          bolts.length = 0
          for (const c of items) {
            c.angry = -10
            c.attack = Infinity
          }
          if (flight) {
            flight = undefined
            ball.visible = false
          }
          target = undefined
          player.copy(checkpoint)
          trail = []
          replan = time
          health = 100
          onHealth(health)
          message('Back at the trailhead · Your collection is safe', 2.6)
          break
        }
      } else pop(bolt.to, 0.58)
    }
    if (time - lastDamage > 0.23) host.classList.remove('bv-hurt')
    if ((health < 100 || (buddy && petHP < 100)) && time - lastFight > 5 && time >= nextHeal) {
      nextHeal = time + 0.4
      if (buddy) {
        petHP = Math.min(100, petHP + 4)
        onPet(petHP)
      }
      health = Math.min(100, health + 4)
      onHealth(health)
    }
  }

  function hover() {
    if (!pointing) return
    ray.setFromCamera(cursor, camera)
    ray.ray.intersectPlane(plane, aim)
    return items.find((c) => c.model.visible && ray.ray.distanceToPoint(c.at) < 0.69)
  }
  function capture() {
    if (paused || flight || toss || time < readyAt.catch) return
    const selected = hover()
    const ready = items.filter((c) => c.model.visible && !c.hp && reachable(c.at))
    const item =
      ready.find((c) => c === selected) ??
      ready.find((c) => c === lastHit) ??
      ready.sort((a, b) => distance(a.at, player) - distance(b.at, player))[0]
    if (!item) {
      message(
        items.some((c) => c.model.visible)
          ? 'Weaken a creature, then move within 7.5 m'
          : 'Area cleared · Check your map for more trails',
      )
      return
    }
    stop()
    trigger = keyboard = false
    until = 0
    startDelay('catch')
    flight = { item, start: time }
    ball.visible = true
    audio?.parkSound('throw')
  }

  function shoot(pulse = false) {
    if (paused || flight || time < readyAt.laser || (pulse && time < readyAt.pulse)) return
    const selected = hover()
    if (selected && !reachable(selected.at)) return
    if (selected && !selected.hp) {
      message('Ready! Press F or throw a ball')
      trigger = keyboard = false
      return
    }
    // Project the pointer onto the target's height only on an actual body hit.
    if (selected) ray.ray.intersectPlane(plane.set(up, -selected.at.y), aim)
    plane.set(up, -0.75)
    const angle = pointing ? Math.atan2(aim.x - player.x, aim.z - player.z) : hero.root.rotation.y
    const dx = Math.sin(angle),
      dz = Math.cos(angle)
    let victim: Critter | undefined
    let length = range
    for (const c of items) {
      if (!c.model.visible || !c.hp || !reachable(c.at)) continue
      const x = c.at.x - player.x,
        z = c.at.z - player.z
      const along = x * dx + z * dz,
        miss = Math.abs(x * dz - z * dx)
      // Body radius plus up to twelve centimetres of forgiveness, never a persistent lock.
      if (along < 0 || along > length || miss > 0.545 + Math.min(0.12, along * 0.03)) continue
      length = along
      victim = c
    }
    if (!victim) return
    impact.set(player.x + dx * length, victim.at.y, player.z + dz * length)
    if (!land.unobstructed(player, impact)) return
    startDelay('laser')
    if (pulse) {
      startDelay('pulse')
      ripple(victim.at, '#ffd44a')
    }
    flash = time
    stop()
    aimAt(angle)
    hero.root.rotation.y = angle
    hero.arm.rotation.set(-1.39, 0, 0.088)
    audio?.parkSound('laser')
    until = 0
    lastHit = target = victim
    strike(victim, pulse ? 23 : 10, 'laser')
  }

  let armed = 0
  const discovered = new Set<string>()
  function use(slot: number, fromBar = false) {
    if (paused || flight) return
    if (fromBar && (slot === 1 || slot === 4)) {
      if (time < readyAt.laser || (slot === 4 && time < readyAt.pulse)) return
      armed = armed === slot ? 0 : slot
      canvas.dataset.aim = String(armed)
      return
    }
    armed = 0
    canvas.dataset.aim = '0'
    if (slot === 1) shoot()
    if (slot === 2) capture()
    if (slot === 3) {
      if (buddy) deploy()
      else if (collection.size) deploy(lastPet ?? Array.from(collection).at(-1))
      else message('Catch a creature first')
    }
    if (slot === 4) shoot(true)
    if (slot === 5 && !(time < readyAt.heal) && (health < 100 || (buddy && petHP < 100))) {
      startDelay('heal')
      health = Math.min(100, health + 35)
      onHealth(health)
      if (buddy) {
        petHP = Math.min(100, petHP + 35)
        onPet(petHP)
      }
      ripple(player, '#44ffad')
    }
  }

  const pointer = (ev: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    cursor.set(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2)
    pointing = true
  }
  const release = () => {
    trigger = false
  }
  const leave = () => {
    pointing = false
    release()
  }
  const reset = () => {
    leave()
    armed = 0
    canvas.dataset.aim = '0'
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
      flight = undefined
      audio?.parkSound('caught')
      message('Caught ' + item.animal.ko + ' · ' + item.animal.id + '!   Q to deploy', 2.6)
      collection.add(item.animal.id)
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
      (!highlight && hp === animal.hits * 10)
    if (label.hidden) return
    label.style.left = (point.x + 1) * 50 + '%'
    label.style.top = (1 - point.y) * 50 + '%'
    label.classList.toggle('ready', ready)
    const title = ready
      ? animal.ko + ' · Ready'
      : animal.ko +
        (highlight && distance(player, at) > range ? ' · ' + Math.ceil(distance(player, at)) + ' m' : '')
    if (name.textContent !== title) name.textContent = title
    bar.style.width = (hp * 100) / (animal.hits * 10) + '%'
  }
  function frame(dt: number, isPaused: boolean) {
    paused = isPaused
    if (paused) reset()
    else time += dt
    const f = (time - waveAt) / 0.49
    wave.visible = f < 1
    if (wave.visible) {
      wave.scale.setScalar(0.32 + f * 2.06)
      wave.material.opacity = 1 - f
    }
    for (const name in readyAt) {
      const remaining = Math.max(0, Math.ceil((readyAt[name] - time) * 10) / 10)
      if (cooling[name] !== remaining) {
        cooling[name] = remaining
        onCooldown(name, remaining)
      }
    }
    const hoverItem = hover()
    if (!paused && (keyboard || trigger)) shoot()
    if (!paused) fight(dt)
    for (let i = floats.length - 1; i >= 0; i--) {
      const { el, point, start } = floats[i]
      const age = (time - start) / 0.84
      if (age >= 1) {
        el.remove()
        floats.splice(i, 1)
        continue
      }
      const q = end.copy(point).project(camera)
      el.hidden = paused
      el.style.left = (q.x + 1) * 50 + '%'
      el.style.top = 'calc(' + (1 - q.y) * 50 + '% - ' + age * 67 + 'px)'
      el.style.opacity = String(Math.min(1, (1 - age) * 3.2))
    }
    for (const c of items) {
      if (!c.model.visible) continue
      const { animal, home, at, model, shadow } = c
      if (!paused && !discovered.has(animal.id) && distance(at, player) < 10) {
        discovered.add(animal.id)
        onFind(animal.id)
      }
      const t = time + animal.x
      const flying = model.air
      const reaction = Math.max(0, 1 - (time - c.hit) * 5)
      const angry = c.angry > time && c.hp > 0
      const cast = Math.max(0, 1 - (time - c.cast) * 4)
      const bounce = c.hp ? (flying ? 0.28 + Math.sin(t * 3) * 0.19 : 0.015 * Math.sin(t * 4)) : -0.054
      if (c.hp) {
        const x = home.x + Math.sin(t * 0.87) * 0.59,
          z = home.z + Math.cos(t * 1.17) * 0.44
        if (land.walkable(x, z)) {
          at.x = x
          at.z = z
        }
      }
      model.step(t * 4, c.hp ? 0.56 : 0, time)
      at.y = 0.72 + bounce + 0.16 * reaction
      model.rotation.set(
        -0.19 - reaction * 0.37 + cast * 0.43,
        angry ? Math.atan2(player.x - at.x, player.z - at.z) : Math.sin(t * 1.43) * 0.45,
        Math.sin(t * 4) * 0.06 + reaction * 0.22,
        'YXZ',
      )
      model.scale.set(1 + 0.21 * reaction, 1 - 0.28 * reaction + 0.034 * Math.sin(t * 4), 1)
      model.material.emissive.setRGB(reaction * 0.85, reaction * 0.76, reaction * 0.41)
      shadow.position.set(at.x, 0.044, at.z)
      shadow.scale.setScalar(1 - bounce * 0.47)
      showMeter(c, c === hoverItem || angry)
    }
    if (!paused) animateBall(dt)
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
    const hot = Math.max(0, 1 - (time - flash) / 0.156)
    hero.arm.rotation.set(-1.39 - hot * 0.13, 0, 0.088)
    if (!paused && !flight && hot) hero.root.rotation.y = Math.atan2(impact.x - player.x, impact.z - player.z)
    beam.visible = dot.visible = core.visible = !paused && !flight && hot > 0
    if (!beam.visible) return
    dot.position.copy(impact)
    dot.scale.setScalar(0.063 + 0.138 * hot)
    tip.getWorldPosition(origin)
    direction.subVectors(impact, origin)
    const len = direction.length()
    beam.position.lerpVectors(origin, impact, 0.5)
    beam.quaternion.setFromUnitVectors(up, direction.normalize())
    beam.scale.set(0.117, len, 0.117)
    light.opacity = 0.46 * hot
    core.position.copy(beam.position)
    core.quaternion.copy(beam.quaternion)
    core.scale.set(0.054, len, 0.054)
  }
  return {
    frame,
    use,
    message,
    placeViews(views: T.Vector3[]) {
      let n = 1
      if (buddy?.visible) views[n++].copy(buddy.position).applyMatrix4(camera.matrixWorldInverse)
      for (const c of items) {
        if (n === views.length) break
        if (c.model.visible && distance(player, c.at) < 12)
          views[n++].copy(c.at).applyMatrix4(camera.matrixWorldInverse)
      }
      while (n < views.length) views[n++].set(999, 999, 999)
    },
    checkpoint: (at: T.Vector3) => checkpoint.copy(at),
    travel() {
      reset()
      target = undefined
      lastHit = undefined
      for (const bolt of bolts) scene.remove(bolt.mesh)
      bolts.length = 0
      for (const c of items) {
        c.angry = -10
        c.attack = Infinity
      }
      if (buddy) {
        buddy.position.copy(player)
        buddy.visible = true
      }
      flight = toss = undefined
      ball.visible = false
      replan = time
      trail = []
      lastPlayer.copy(player)
    },
    deploy,
    capture,
    click(ev: PointerEvent) {
      if (ev.button !== 0 && ev.button !== 2) return false
      if (flight) return true
      pointer(ev)
      const selected = hover()
      if (armed) {
        shoot(armed === 4)
        armed = 0
        canvas.dataset.aim = '0'
        return true
      }
      if (!selected && ev.button === 0) {
        if (ev.pointerType === 'touch') pointing = false
        return false
      }
      trigger = true
      shoot()
      return true
    },
    key(down: boolean) {
      if (flight) return
      keyboard = down
      if (down) shoot()
    },
    reset,
    dispose() {
      canvas.removeEventListener('pointermove', pointer)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('contextmenu', context)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', reset)
      window.removeEventListener('blur', reset)
      ember.dispose()
      items.forEach((item) => item.label.remove())
      floats.forEach((f) => f.el.remove())
      host.classList.remove('bv-hurt')
      notice.remove()
    },
  }
}
