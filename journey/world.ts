import * as T from 'three'
import { encounters, places, type Point, type Area, type Encounter } from './lessons'
import { distance, river } from './terrain'
import { Art } from './art'
import { koi, satchel, timeGate } from './details'
import { person } from './people'
import { village } from './village'
import { park, groveStart } from './park'
import { wildlife } from './wildlife'
import { Landscape } from './landscape'
import { quests, fragmentId, outskirts } from './expeditions'
import {
  exits,
  harbour,
  ridge,
  signposts,
  areas,
  origins,
  localPoint,
  worldPoint,
  areaAt,
  type Exit,
} from './routes'
import { egypt } from './egypt'
import { city } from './city'
import { cityStart, cityDistrict } from './cityPlan'
import type { exploreAudio } from './streetAudio'

type Events = {
  caught: string[]
  partner?: string
  onPartner: (id?: string) => void
  onHealth: (hp: number) => void
  onExit: (area: Area, start: Point) => void
  onFind: (id: string) => void
  beaten: string[]
  onWin: (id: string) => void
  onPet: (hp: number) => void
  onCooldown: (name: string, remaining: number) => void
  onCatch: (id: string) => void
  onTalk: (who: Encounter) => void
  onNear: (who?: Encounter) => void
  onZone: (label: string) => void
  onMoving: (dest?: Encounter) => void
  labels: Map<string, HTMLElement>
  audio?: ReturnType<typeof exploreAudio>
}
function district(area: Area, { x, z }: Point) {
  if (area === 'grove') {
    if (z < -8.5) return x < 0 ? 'Cherry grove' : 'Pine trail'
    if (z > 7) return 'Picnic lawn'
    if (x > 15) return 'Seoul bus stop'
    if (x > 5 && z < -1) return 'Lotus pavilion'
    return x < -1 && z < 2 ? 'Duck pond' : 'Spring meadow'
  }
  if (area === 'harbour')
    return z > 8 ? 'Ferry pier' : x > 14 ? 'Beacon Point' : x < -3 ? 'Fish market' : 'Harbour walk'
  if (area === 'ridge')
    return z < -8 ? 'Summit lookout' : x < -5 ? 'Lantern camp' : z > 7 ? 'Coastal trail' : 'Pine forest'
  if (area === 'city') return cityDistrict(x, z)
  if (area === 'egypt')
    return x > 10 ? 'Palm oasis' : z < -4 ? 'Pyramid court' : x < -9 ? 'Scribes’ quarter' : 'Processional way'
  if (Math.abs(x - river(z)) < 3.6) return 'Blossom river'
  if (x > river(z)) return z > 7 ? 'Fishing pier' : x > 19 ? 'Potters’ lane' : 'Time gate'
  if (x < -23) return z < 0 ? 'Apple orchard' : 'Garden lane'
  return z < -14 ? 'Bell pavilion' : z > 13 ? 'South gardens' : x < -17 ? 'The old well' : 'Market square'
}

// Villagers make short trips within their neighbourhood. Their map pin is
// their home base, while a visit always routes to their current position.
const outings: Record<string, [number, number][]> = {
  station: [
    [6.12, -1.7],
    [4.58, -1.41],
  ],
  books: [
    [-25.25, -2.16],
    [-26.1, 0.33],
    [-28.12, 0.22],
  ],
  bike: [
    [29.53, 24.27],
    [27.83, 26.86],
    [25.18, 26.12],
  ],
  park: [
    [-27.48, 17.33],
    [-26.64, 19.84],
    [-24.32, 16.98],
  ],
  cinema: [
    [-8.37, -22.55],
    [-11.47, -22.64],
  ],
  welcome: [
    [-6, -1],
    [-3.4, -1.7],
    [-5, 0.82],
  ],
  orchard: [
    [-30, -5.7],
    [-30.4, -10.7],
    [-27.8, -10.7],
  ],
  potter: [
    [26, -3],
    [25, 0],
    [22, -2.4],
  ],
  pier: [
    [10.1, 12],
    [12.35, 13.2],
  ],
  scribe: [
    [-9, -5],
    [-8, -7.7],
    [-11, -5.2],
  ],
  oasis: [
    [11, 5.5],
    [10.5, 2],
  ],
}

function atmosphere(scene: T.Scene, area: Area, rand: () => number) {
  const desert = area === 'egypt'
  const dust = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: desert ? '#fff5b4' : '#ffd0d4' }),
    desert ? 80 : 460,
  )
  const water = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ color: '#e4ffff', transparent: true, opacity: 0.75 }),
    110,
  )
  dust.frustumCulled = water.frustumCulled = false
  scene.add(dust, water)
  water.visible = area !== 'ridge'
  if (area === 'ridge') dust.material.color.set('#fff2a1')
  if (area === 'harbour') dust.visible = false
  const seeds = Array.from({ length: Math.max(water.count, dust.count) }, () => [
    rand(),
    rand(),
    rand(),
    rand(),
  ])
  const m = new T.Object3D()
  return (time: number) => {
    for (let i = 0; dust.visible && i < dust.count; i++) {
      const [x, z, f, p] = seeds[i]
      const t = time + p * 9,
        r = (desert ? 0.034 : 0.067) * (1 + f)
      m.position.set(
        ((x * 80 + time * 0.66) % 80) - 40 + Math.sin(t),
        6 - ((f * 6 + time * 0.65) % 6),
        z * 60 - 30 + 0.42 * Math.cos(t),
      )
      m.rotation.set(t, t * 0.64, t * 1.22)
      m.scale.set(r, 0.021, r * 0.54)
      m.updateMatrix()
      dust.setMatrixAt(i, m.matrix)
    }
    if (dust.visible) dust.instanceMatrix.needsUpdate = true
    if (!water.visible) return
    for (let i = 0; i < water.count; i++) {
      const [x, z, f, p] = seeds[i],
        t = time + f * 10
      const pz = ((z * 60 + time * 0.53) % 60) - 30
      if (area === 'grove') {
        const theta = p * 6.28 + time * 0.033
        m.position.set(
          -5.8 + Math.cos(theta) * Math.sqrt(x) * 5.03,
          0.024,
          -4.4 + Math.sin(theta) * Math.sqrt(x) * 3.76,
        )
      } else if (area === 'harbour') m.position.set(x * 74 - 37, 0.024, 10 + (pz + 30) * 0.25)
      else if (area === 'city') m.position.set(x * 96 - 48, 0.023, 30.05 + (pz + 30) * 0.22)
      else if (desert)
        m.position.set(18 + Math.sin(p * 6.28) * x * 4.8, 0.022, 6 + Math.cos(p * 6.28) * x * 7)
      else m.position.set(river(pz) + (x - 0.5) * 4, 0.024, pz)
      m.rotation.set(-Math.PI / 2, 0, 0.115)
      m.scale.set((area === 'grove' ? 0.14 : 0.42) * (1 + Math.sin(t * 2)), 0.04, 1)
      m.updateMatrix()
      water.setMatrixAt(i, m.matrix)
    }
    water.instanceMatrix.needsUpdate = true
  }
}

export function startWorld(host: HTMLElement, area: Area, start: Point, events: Events) {
  const canvas = document.createElement('canvas')
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  scene.background = new T.Color(area === 'egypt' ? '#f8ce90' : area === 'city' ? '#9ed0e2' : '#94b764')
  const camera = new T.OrthographicCamera(-16, 16, 9, -9, 0.1, 148)
  const land = new Landscape()
  const sun = new T.DirectionalLight('#fff0d6', 2.03)
  sun.position.set(-29, 53, 24)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -48, right: 48, bottom: -48, top: 48, near: 1, far: 125 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.044
  sun.shadow.bias = -0.00018
  sun.shadow.radius = 2
  scene.add(sun, new T.HemisphereLight('#fff8f1', '#ffdbbc', 1.64))
  scene.add(sun.target)
  const tiles = areas.map((id) => {
    const group = new T.Scene()
    group.position.set(origins[id].x, 0, origins[id].z)
    const art = new Art(group, land.get(id))
    const drive = id === 'city' ? city(art) : null
    if (id === 'grove') park(art)
    if (id === 'harbour') harbour(art)
    if (id === 'ridge') ridge(art)
    if (id === 'village') village(art)
    if (id === 'egypt') egypt(art)
    outskirts(art)
    signposts(art)
    art.finish()
    scene.add(group)
    return {
      id,
      group,
      drive,
      swim: id === 'village' ? koi(group) : null,
      portal: id === 'egypt' || id === 'village' ? timeGate(group, id) : null,
      animate: atmosphere(group, id, art.rand),
    }
  })
  const cityScene = tiles.find((t) => t.id === 'city')!
  const trafficFocus = new T.Vector3()
  // Cut away just the patch of a roof or tree in front of the player. View
  // space is in metres with this orthographic camera, even at different zooms.
  const actorViews = Array.from({ length: 5 }, () => new T.Vector3(999, 999, 999))
  const heroView = actorViews[0]
  scene.traverse((obj) => {
    if (!(obj instanceof T.Mesh) || !(obj.material instanceof T.MeshStandardMaterial)) return
    obj.material.onBeforeCompile = (shader) => {
      shader.uniforms.actorViews = { value: actorViews }
      shader.fragmentShader =
        'uniform vec3 actorViews[5];\n' +
        shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
        for(int actor=0;actor<5;actor++) {
        vec3 delta = -vViewPosition - actorViews[actor];
        if(delta.z > .38 && dot(delta.xy, delta.xy)<2.56) {
          float d = length(vec2(delta.x, max(abs(delta.y)-.36,0.)));
          float alpha = smoothstep(.72,1.22,d);
          if(alpha < fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))) discard;
        } }`,
        )
    }
  })
  const hero = person(scene, '#ff632f', 'headphones', true)
  const setItems = satchel(hero.root)
  let riding = false,
    coffeeUntil = 0
  const player = hero.root.position
  const staminaTrack = new T.Mesh(
    new T.RingGeometry(0.69, 0.78, 64),
    new T.MeshBasicMaterial({ color: '#204935', side: T.DoubleSide }),
  )
  const staminaFill = new T.Mesh(
    new T.RingGeometry(0.69, 0.78, 64),
    new T.MeshBasicMaterial({ color: '#79ef70', side: T.DoubleSide }),
  )
  for (const [index, ring] of [staminaTrack, staminaFill].entries()) {
    ring.rotation.set(-Math.PI / 2, 0, Math.PI / 2)
    ring.visible = false
    ring.renderOrder = 1 + index
    scene.add(ring)
  }
  let stamina = 1,
    sprinting = false,
    exhausted = false,
    sprintToggle = false,
    recoveryDelay = 0
  if (!land.get(area).walkable(start.x, start.z))
    start =
      area === 'harbour' || area === 'ridge'
        ? { x: 0, z: 0 }
        : area === 'grove'
          ? groveStart
          : area === 'city'
            ? cityStart
            : area === 'village'
              ? { x: -5, z: 4 }
              : { x: 0, z: 8 }
  const initial = worldPoint(area, start)
  player.set(initial.x, land.elevation(initial.x, initial.z), initial.z)
  const locals = encounters.map((home, i) => {
    const e = { ...home, ...worldPoint(home.area, home) }
    const model = e.look === 'object' ? null : person(scene, e.coat, e.look)
    model?.root.position.set(e.x, 0, e.z)
    const stops = (outings[e.id] ?? []).map(([x, z]) => worldPoint(e.area, { x, z }))
    if (stops.length) stops.push({ x: e.x, z: e.z })
    return {
      e,
      model,
      label: events.labels.get(e.id),
      anchor: new T.Vector3(e.x, e.look === 'object' ? 1.7 : 2.54, e.z),
      stops,
      index: 0,
      waiting: 3 + ((i * 3) % 8),
      route: [] as Point[],
    }
  })
  const marker = new T.Mesh(
    new T.RingGeometry(0.36, 0.44, 36),
    new T.MeshBasicMaterial({ color: '#fff7dd', side: T.DoubleSide }),
  )
  marker.rotation.x = -Math.PI * 0.5
  marker.visible = false
  scene.add(marker)
  host.appendChild(canvas)
  let zoom = 1,
    w = 0,
    h = 0
  const resize = () => {
    w = Math.max(host.clientWidth, 1)
    h = Math.max(host.clientHeight, 1)
    renderer.setSize(w, h, false)
    const ideal = area === 'grove' ? 19.5 : area === 'egypt' ? 26 : 21.6
    const height = Math.min(29, Math.max(17, (14 * h) / w, ideal * Math.min(1, h / 620))) / zoom
    camera.top = height / 2
    camera.bottom = -height / 2
    camera.left = (-height * w) / h / 2
    camera.right = -camera.left
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  let path: Point[] = [],
    target: Encounter | undefined,
    near: Encounter | undefined,
    zone = ''
  const rings = new T.InstancedMesh(
    new T.RingGeometry(0.978, 1, 56),
    new T.MeshBasicMaterial({
      color: '#fff29e',
      transparent: true,
      opacity: 0.76,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    3,
  )
  rings.visible = false
  rings.frustumCulled = false
  scene.add(rings)
  const pulse = new T.Object3D()
  let rung = -10
  let conversation = false,
    angle = 0,
    paused = false,
    frame = 0,
    last = performance.now(),
    elapsed = 0
  const held = new Set<string>()
  const focus = player.clone()
  const arrival = area === 'egypt' && start.z === 0.6
  const stop = () => {
    if (target) events.onMoving()
    target = undefined
    path = []
    marker.visible = false
  }
  const talk = (who: Encounter) => {
    held.clear()
    stop()
    paused = true
    conversation = true
    angle = Math.atan2(who.x - player.x, who.z - player.z)
    events.onTalk(who)
  }
  const go = (dest: Point, who?: Encounter) => {
    if (paused) return
    stop()
    if (who && distance(player, who) < 2.13) {
      talk(who)
      return
    }
    path = land.path(player, dest)
    if (!path.length) return
    target = who
    if (who) events.onMoving(who)
    const last = path[path.length - 1]
    marker.position.set(last.x, land.elevation(last.x, last.z) + 0.066, last.z)
    marker.visible = true
  }
  const hunt = wildlife({
    beaten: events.beaten,
    onWin: events.onWin,
    onFind: events.onFind,
    aimAt(value) {
      angle = value
    },
    onPet: events.onPet,
    onCooldown: events.onCooldown,
    host,
    canvas,
    scene,
    camera,
    hero,
    land,
    stop,
    caught: events.caught,
    partner: events.partner,
    onPartner: events.onPartner,
    onHealth: events.onHealth,
    onCatch: events.onCatch,
    audio: events.audio,
  })
  const walkExit = (gate: Exit) => go(worldPoint(gate.to, gate.arrival))
  const gates = areas.flatMap((id) =>
    exits[id].map((gate) => {
      const button = document.createElement('button')
      button.className = 'bv-exit'
      button.textContent =
        (gate.x === 54 ? '→ ' : gate.x === -54 ? '← ' : gate.z === 42 ? '↓ ' : '↑ ') + places[gate.to].title
      button.onclick = () => walkExit(gate)
      host.append(button)
      const p = worldPoint(id, gate)
      return {
        id,
        button,
        anchor: new T.Vector3(
          p.x + (Math.abs(gate.x) === 54 ? -Math.sign(gate.x) * 2 : 3.85),
          2.58,
          p.z + (Math.abs(gate.x) === 54 ? -3.2 : -Math.sign(gate.z) * 2),
        ),
      }
    }),
  )
  let journal = new Set<string>(),
    lessons = new Set<string>()
  const finds = areas.flatMap((id) =>
    quests[id].sites.map((site, index) => {
      const p = worldPoint(id, site)
      const key = fragmentId(id, index),
        glyph = quests[id].word[0][index]
      const el = document.createElement('button')
      el.className = 'bv-fragment'
      el.textContent = glyph
      el.title = site.title
      el.lang = 'ko'
      el.hidden = true
      el.onclick = () => go(p)
      host.append(el)
      const gem = new T.Mesh(
        new T.OctahedronGeometry(0.39),
        new T.MeshStandardMaterial({ color: '#fff287', emissive: '#d67811', flatShading: true }),
      )
      gem.position.set(p.x, 0.92, p.z)
      scene.add(gem)
      return { id, key, site, el, gem, p, glyph }
    }),
  )
  function changeArea(next: Area) {
    area = next
    riding = false
    stop()
    near = undefined
    events.onNear()
    events.onExit(area, localPoint(area, player))
    hunt.checkpoint(player)
    zone = ''
  }
  const click = (ev: PointerEvent) => {
    if (paused || hunt?.click(ev) || ev.button !== 0) return
    const rect = canvas.getBoundingClientRect()
    const x = ev.clientX - rect.left,
      y = ev.clientY - rect.top
    const projected = new T.Vector3()
    for (const { e, model } of locals) {
      if (!model) continue
      projected.copy(model.root.position)
      projected.y = 1.16
      projected.project(camera)
      if (
        Math.hypot(x - ((projected.x + 1) * w) / 2, y - ((1 - projected.y) * h) / 2) <
        (h / camera.top) * 0.46
      ) {
        go(e, e)
        return
      }
    }
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2((x / w) * 2 - 1, 1 - (2 * y) / h), camera)
    const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
    if (hit) go(hit)
  }
  const scale = (change: number) => {
    zoom = Math.min(1.63, Math.max(0.78, zoom * change))
    resize()
  }
  const wheel = (ev: WheelEvent) => {
    if (paused) return
    ev.preventDefault()
    scale(Math.exp(-ev.deltaY * 0.0012))
  }
  const movement = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft']
  const down = (ev: KeyboardEvent) => {
    if (paused || ev.ctrlKey || ev.altKey || ev.metaKey) return
    if (['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].includes(ev.code)) {
      ev.preventDefault()
      if (!ev.repeat) hunt.use(Number(ev.code.slice(-1)))
    } else if (hunt && (ev.code === 'Space' || ev.code === 'KeyF')) {
      ev.preventDefault()
      if (!ev.repeat) {
        if (ev.code === 'Space') hunt.key(true)
        else hunt.capture()
      }
    } else if (ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') {
      held.add(ev.code)
    } else if (movement.includes(ev.code)) {
      ev.preventDefault()
      held.add(ev.code)
      stop()
    } else if (!ev.repeat && ev.code === 'KeyE' && near) {
      ev.preventDefault()
      talk(near)
    }
  }
  const keyup = (ev: KeyboardEvent) => {
    held.delete(ev.code)
    if (ev.code === 'Space') hunt?.key(false)
  }
  const blur = () => held.clear()
  const on = (key: string, arrow: string) => Number(held.has(key) || held.has(arrow))
  function update(dt: number) {
    const dx = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'),
      dz = on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp')
    const mag = Math.hypot(dx, dz)
    const wantsSprint = sprintToggle || held.has('ShiftLeft') || held.has('ShiftRight')
    sprinting = !riding && !exhausted && stamina > 0 && wantsSprint && (mag > 0 || path.length > 0)
    const step = dt * (riding ? 9.25 : sprinting ? 8.85 : 5.45)
    const x = player.x,
      z = player.z
    if (mag) {
      const nx = x + (step * dx) / mag,
        nz = z + (step * dz) / mag
      if (land.walkable(nx, z)) player.x = nx
      if (land.walkable(player.x, nz)) player.z = nz
    } else if (path.length) {
      const p = path[0],
        dist = distance(player, p),
        f = dist < 0.001 ? 1 : Math.min(1, step / dist)
      player.x += (p.x - x) * f
      player.z += (p.z - z) * f
      if (f === 1) path.shift()
      if (target && distance(player, target) <= 1.58) talk(target)
      else if (!path.length) stop()
    }
    player.y = land.elevation(player.x, player.z)
    const moved = player.x !== x || player.z !== z
    const nextArea = areaAt(player)
    if (nextArea !== area) changeArea(nextArea)
    if (moved && !paused) angle = Math.atan2(player.x - x, player.z - z)
    let closest: Encounter | undefined,
      min = 2.14
    for (const { e } of locals) {
      const d = distance(player, e)
      if (d < min) {
        closest = e
        min = d
      }
    }
    if (near !== closest) {
      near = closest
      events.onNear(near)
    }
    const pos = localPoint(area, player)
    const current = quests[area].sites.find((s) => distance(pos, s) < 6)?.title ?? district(area, pos)
    if (current !== zone) {
      zone = current
      events.onZone(zone)
    }
    return moved
  }
  function walkLocal(local: (typeof locals)[number], dt: number) {
    const { e, model, stops } = local
    if (!model) return
    const d = distance(player, e)
    if (d > 56) return
    let facing = d < 3.6 ? Math.atan2(player.x - e.x, player.z - e.z) : Math.sin(elapsed * 0.46 + e.z) * 0.25
    let walking = false
    if (!paused && target !== e && stops.length && d > 2.65) {
      local.waiting -= dt
      if (local.waiting <= 0) {
        if (!local.route.length) {
          local.route = land.path(e, stops[local.index])
          local.index = (local.index + 1) % stops.length
        }
        const goal = local.route[0]
        if (goal) {
          const dx = goal.x - e.x,
            dz = goal.z - e.z
          const t = Math.min(1, (dt * 1.52) / Math.max(0.001, Math.hypot(dx, dz)))
          e.x += dx * t
          e.z += dz * t
          facing = Math.atan2(dx, dz)
          walking = true
          if (t === 1) local.route.shift()
        }
        if (!local.route.length) local.waiting = 3.5 + local.index
      }
    }
    const y = land.elevation(e.x, e.z)
    local.anchor.set(e.x, 2.54 + y, e.z)
    model.root.position.set(e.x, y, e.z)
    model.pose(elapsed, dt, walking, facing)
  }
  let talkOffset = 0
  function draw(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    elapsed += dt
    sprinting = false
    const moving = !paused && update(dt)
    const running = moving && sprinting
    if (running) {
      stamina = Math.max(0, stamina - dt / 5)
      recoveryDelay = 0.65
      if (stamina === 0) exhausted = true
    } else {
      recoveryDelay = Math.max(0, recoveryDelay - dt)
      if (recoveryDelay === 0) stamina = Math.min(1, stamina + dt / 3.8)
      if (stamina >= 0.35) exhausted = false
    }
    for (const ring of [staminaTrack, staminaFill]) {
      ring.visible = !paused && !riding && (running || stamina < 1)
      ring.position.set(player.x, player.y + 0.081, player.z)
    }
    staminaFill.geometry.setDrawRange(0, Math.round(stamina * 64) * 6)
    hero.pose(elapsed, running ? dt * 1.42 : dt, moving, angle, riding, elapsed < coffeeUntil)
    focus.lerp(player, 1 - Math.exp(-dt * 9))
    // Open the time jump on the skyline, then drift down to the player.
    const reveal = arrival ? Math.max(0, 1 - elapsed / 2.7) : 0
    const drift = reveal * reveal * (3 - 2 * reveal)
    talkOffset += ((conversation ? camera.top * 0.55 : 0) - talkOffset) * (1 - Math.exp(-dt * 9))
    const aimZ = focus.z + talkOffset - (area === 'egypt' ? 2 : 1.04) - drift * 14
    if (arrival && camera.zoom !== 1 - drift * 0.36) {
      camera.zoom = 1 - drift * 0.36
      camera.updateProjectionMatrix()
    }
    camera.position.set(focus.x, 51, aimZ + 43)
    camera.lookAt(focus.x, 0, aimZ)
    camera.updateMatrixWorld()
    heroView.copy(player)
    heroView.y += 1.1
    heroView.applyMatrix4(camera.matrixWorldInverse)
    const pin = new T.Vector3()
    for (const f of finds) {
      const active = lessons.has(quests[f.id].giver) && !journal.has(f.key) && distance(player, f.p) < 25
      f.gem.visible = active
      if (!active || paused) {
        f.el.hidden = true
        continue
      }
      f.gem.rotation.y = elapsed * 2.7
      f.gem.position.y = 0.98 + Math.sin(elapsed * 3) * 0.14
      pin.copy(f.gem.position)
      pin.y += 0.59
      pin.project(camera)
      f.el.hidden = Math.abs(pin.x) > 0.98 || Math.abs(pin.y) > 0.94
      f.el.style.left = (pin.x + 1) * 50 + '%'
      f.el.style.top = (1 - pin.y) * 50 + '%'
      if (distance(player, f.p) < 1.17) {
        journal.add(f.key)
        f.el.hidden = true
        f.gem.visible = false
        events.onFind(f.key)
        hunt.message(f.site.title + '   ·   ' + f.glyph + '  ✓')
      }
    }
    for (const { id, button, anchor } of gates) {
      pin.copy(anchor).project(camera)
      const top = ((1 - pin.y) * h) / 2
      button.hidden = id !== area || paused || Math.abs(pin.x) > 1 - 100 / w || top < 103 || top > h - 55
      button.style.left = Math.max(65, Math.min(w - 65, ((pin.x + 1) * w) / 2)) + 'px'
      button.style.top = top + 'px'
    }
    for (const local of locals) {
      walkLocal(local, dt)
      const { label, anchor } = local
      if (label) {
        pin.copy(anchor).project(camera)
        const x = ((pin.x + 1) * w) / 2,
          y = ((1 - pin.y) * h) / 2
        label.hidden = x < 30 || x > w - 30 || y < 34 || y > h
        label.style.transform =
          'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-100%)'
      }
    }
    marker.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.14)
    if (rings.visible) {
      for (let i = 0; i < 3; i++) {
        const f = Math.max(0, Math.min(1, (elapsed - rung - i * 0.57) / 1.2))
        pulse.position.set(origins.village.x - 11, 1.85 + f, -20.4)
        pulse.scale.setScalar(f === 0 || f === 1 ? 0 : 1 + f * 3)
        pulse.rotation.x = -Math.PI * 0.48
        pulse.updateMatrix()
        rings.setMatrixAt(i, pulse.matrix)
      }
      rings.instanceMatrix.needsUpdate = true
      if (elapsed - rung > 2.36) rings.visible = false
    }
    const sx = Math.round(focus.x / 24) * 24,
      sz = Math.round(focus.z / 24) * 24
    if (sun.target.position.x !== sx || sun.target.position.z !== sz) {
      sun.target.position.set(sx, 0, sz)
      sun.position.set(sx - 29, 53, sz + 24)
      renderer.shadowMap.needsUpdate = true
    }
    for (const tile of tiles) {
      const pos = tile.group.position
      const visible =
        Math.abs(pos.x - focus.x) < 56 + camera.right + 10 &&
        Math.abs(pos.z - focus.z) < 44 + camera.top * 1.5 + 19
      if (tile.group.visible !== visible) renderer.shadowMap.needsUpdate = true
      tile.group.visible = visible
      if (!visible) continue
      tile.swim?.(elapsed)
      tile.portal?.(elapsed)
      tile.animate(elapsed)
    }
    trafficFocus.copy(player).sub(cityScene.group.position)
    const traffic = cityScene.group.visible ? (cityScene.drive?.(dt, trafficFocus) ?? []) : []
    events.audio?.update(
      dt,
      area === 'city' ? trafficFocus : player,
      area === 'city' ? traffic : [],
      moving && !riding,
      running,
    )
    hunt.frame(dt, paused)
    hunt.placeViews(actorViews)
    renderer.render(scene, camera)
    frame = requestAnimationFrame(draw)
  }
  canvas.addEventListener('pointerdown', click)
  canvas.addEventListener('wheel', wheel, { passive: false })
  window.addEventListener('keydown', down)
  window.addEventListener('keyup', keyup)
  window.addEventListener('blur', blur)
  frame = requestAnimationFrame(draw)
  return {
    hunt,
    walkTo: (dest: Point) => go(worldPoint(area, dest)),
    walkExit,
    travel(id: Area, at: Point) {
      const p = worldPoint(id, at)
      if (!land.walkable(p.x, p.z)) return
      player.set(p.x, land.elevation(p.x, p.z), p.z)
      focus.copy(player)
      changeArea(id)
      hunt.travel()
    },
    progress(done: string[], found: string[]) {
      journal = new Set(found)
      lessons = new Set(done)
      setItems(done)
    },
    ringBell() {
      rung = elapsed
      rings.visible = true
    },
    stop,
    setItems,
    sprint(value: boolean) {
      sprintToggle = value
    },
    ride(value: boolean) {
      riding = area === 'city' && value
    },
    takeaway() {
      coffeeUntil = elapsed + 34
    },
    portrait() {
      const friendModel = locals.find((l) => l.e.id === 'park')?.model
      const friend = friendModel?.root
      if (!friend) return ''
      const center = new T.Vector3(-27.66, 1.68, 16.85 + origins.city.z)
      // Landscape postcard at a fixed aspect ratio, even on a portrait phone.
      const width = 7.23,
        height = 4.82
      const shot = new T.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 148)
      // Pose together on the east edge of the fountain for a single render.
      // A fixed mark keeps the nearby cherry trees out of the picture.
      const saved = [player.clone(), friend.position.clone()]
      const ring = hero.root.children.find((o) => o instanceof T.Mesh && o.geometry instanceof T.RingGeometry)
      shot.position.copy(center).add(new T.Vector3(18, 7.54, 0.25))
      shot.near = shot.position.distanceTo(center) - 1.72
      shot.updateProjectionMatrix()
      shot.lookAt(center)
      const poses = [hero.root.rotation.y, friend.rotation.y]
      try {
        renderer.setSize(1080, 720, false)
        actorViews.forEach((v) => v.set(999, 999, 999))
        if (ring) ring.visible = false
        player.set(center.x, 0, center.z + 0.73)
        friend.position.set(center.x, 0, center.z - 0.73)
        hero.root.rotation.y = 1.69
        friend.rotation.y = 1.42
        hero.wave(true)
        friendModel?.wave(true)
        renderer.render(scene, shot)
        return canvas.toDataURL('image/jpeg', 0.94)
      } finally {
        if (ring) ring.visible = true
        hero.wave(false)
        friendModel?.wave(false)
        player.copy(saved[0])
        friend.position.copy(saved[1])
        hero.root.rotation.y = poses[0]
        friend.rotation.y = poses[1]
        renderer.setSize(w, h, false)
        heroView.copy(player)
        heroView.y += 1.1
        heroView.applyMatrix4(camera.matrixWorldInverse)
        renderer.render(scene, camera)
      }
    },
    visit(who: Encounter) {
      const live = locals.find((local) => local.e.id === who.id)
      if (live) go(live.e, live.e)
    },
    pause(value: boolean) {
      paused = value
      hunt?.reset()
      held.clear()
      if (value) stop()
      else conversation = false
    },
    position: (): Point => localPoint(area, player),
    scale,
    dispose() {
      cancelAnimationFrame(frame)
      finds.forEach((f) => f.el.remove())
      gates.forEach((g) => g.button.remove())
      hunt?.dispose()
      observer.disconnect()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', keyup)
      window.removeEventListener('blur', blur)
      canvas.removeEventListener('pointerdown', click)
      canvas.removeEventListener('wheel', wheel)
      const materials = new Set<T.Material>(),
        geometries = new Set<T.BufferGeometry>()
      scene.traverse((m) => {
        if (m instanceof T.InstancedMesh) m.dispose()
        if (m instanceof T.Mesh) {
          geometries.add(m.geometry)
          materials.add(m.material)
        }
      })
      for (const m of materials) {
        if ('map' in m && m.map instanceof T.Texture) m.map.dispose()
        m.dispose()
      }
      geometries.forEach((g) => g.dispose())
      sun.shadow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
