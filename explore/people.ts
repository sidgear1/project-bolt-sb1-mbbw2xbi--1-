import * as T from 'three'
import type { Encounter } from './lessons'

export function person(scene: T.Scene, coat: string, look: Encounter['look'], player = false) {
  const root = new T.Group(),
    body = new T.Group()
  root.add(body)
  scene.add(root)
  const hair = '#30212a',
    skin = '#ffcca1',
    white = '#fff4d7'
  const sphere = new T.SphereGeometry(1, 14, 9),
    box = new T.BoxGeometry()
  const paints = new Map<string, T.MeshStandardMaterial>()
  function mesh(
    parent: T.Group,
    geometry: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
  ) {
    if (!paints.has(c)) paints.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.92 }))
    const m = new T.Mesh(geometry, paints.get(c))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    parent.add(m)
    return m
  }
  const ball = (c: string, x: number, y: number, z: number, w: number, h = w, d = w) =>
    mesh(body, sphere, c, x, y, z, w, h, d)
  const modern = ['bob', 'short', 'ponytail', 'headphones', 'baseball'].includes(look)
  const dress = look === 'bun'
  if (dress)
    mesh(body, new T.CylinderGeometry(0.214, 0.39, 0.57, 16), player ? '#126478' : '#433956', 0, 0.46, 0)
  mesh(body, new T.CylinderGeometry(0.235, 0.26, 0.45, 14), coat, 0, 0.81, 0)
  if (modern) {
    ball('#314568', 0, 0.536, 0, 0.259, 0.153, 0.201)
    ball(coat, 0, 1.005, -0.183, 0.331, 0.181, 0.178)
    if (player) {
      ball('#455b92', 0, 0.78, -0.235, 0.252, 0.281, 0.172)
      ball('#82b4cb', 0, 0.722, -0.35, 0.187, 0.134, 0.097)
    }
  } else
    mesh(body, new T.CylinderGeometry(0.257, 0.26, 0.083, 14), player ? '#dc5439' : '#eaa136', 0, 0.666, 0)
  const limbs: T.Group[] = []
  for (const s of [-1, 1]) {
    const leg = new T.Group()
    leg.position.set(s * 0.133, 0.49, 0)
    root.add(leg)
    mesh(leg, sphere, modern ? '#30486b' : '#443347', 0, -0.17, 0, 0.116, 0.255, 0.119)
    mesh(leg, sphere, modern ? white : hair, 0, -0.393, 0.036, 0.137, 0.103, 0.188)
    const arm = new T.Group()
    arm.position.set(s * 0.244, 0.943, 0)
    body.add(arm)
    mesh(arm, sphere, coat, 0, -0.142, 0, 0.15, 0.233, 0.15)
    mesh(arm, sphere, white, 0, -0.274, 0, 0.139, 0.064, 0.136)
    mesh(arm, sphere, skin, 0, -0.342, 0.026, 0.097, 0.113, 0.099)
    if (modern) {
      mesh(body, box, white, s * 0.073, 0.912, 0.243, 0.023, 0.174, 0.022).rotation.z = s * 0.1
      if (player)
        mesh(body, box, '#455b92', s * 0.193, 0.848, 0.153, 0.055, 0.345, 0.057).rotation.z = s * 0.13
    } else mesh(body, box, white, s * 0.085, 0.92, 0.208, 0.075, 0.319, 0.058).rotation.z = s * 0.65
    limbs.push(leg, arm)
  }
  if (!modern) ball(player ? '#d3442b' : '#8c2634', 0.07, 0.786, 0.263, 0.069)
  ball(skin, 0, 1.332, 0.042, 0.418, 0.407, 0.392)
  ball(hair, 0, 1.431, -0.054, 0.459, 0.456, 0.411)
  for (const s of [-1, 1]) {
    ball(skin, s * 0.407, 1.294, 0.014, 0.078, 0.104, 0.074)
    ball(hair, s * 0.286, 1.598, 0.252, 0.177, 0.142, 0.159).rotation.z = -s * 0.94
    ball('#361f24', s * 0.157, 1.343, 0.407, 0.042, 0.061, 0.027)
    ball('#fff9dc', s * 0.148, 1.362, 0.43, 0.013)
    ball('#f19279', s * 0.259, 1.257, 0.342, 0.071, 0.036, 0.021)
  }
  ball(hair, -0.075, 1.702, 0.24, 0.254, 0.125, 0.177)
  ball('#b75c4c', 0, 1.215, 0.421, 0.047, 0.019, 0.016)
  if (modern) {
    if (look === 'headphones') {
      mesh(body, new T.TorusGeometry(0.466, 0.047, 8, 28, Math.PI), white, 0, 1.433, -0.079)
      for (const s of [-1, 1]) {
        ball(white, s * 0.446, 1.39, -0.056, 0.124, 0.211, 0.185)
        ball('#e2a039', s * 0.536, 1.39, -0.056, 0.044, 0.134, 0.118)
      }
    } else if (look === 'baseball') {
      ball(coat, 0, 1.702, -0.012, 0.476, 0.248, 0.433)
      ball(white, 0, 1.688, 0.385, 0.407, 0.054, 0.286)
      ball(white, 0, 1.944, -0.014, 0.055)
    } else if (look === 'bob') {
      ball(hair, 0, 1.277, -0.176, 0.471, 0.437, 0.331)
      for (const s of [-1, 1]) ball(hair, s * 0.393, 1.303, 0.086, 0.117, 0.342, 0.171)
    } else if (look === 'ponytail') {
      ball(coat, 0, 1.714, -0.38, 0.162)
      ball(hair, 0, 1.39, -0.475, 0.203, 0.423, 0.157).rotation.x = 0.38
    } else {
      ball(hair, 0.163, 1.735, 0.256, 0.256, 0.121, 0.147).rotation.z = -0.52
    }
  } else if (look === 'gat') {
    mesh(body, new T.CylinderGeometry(0.65, 0.657, 0.055, 24), hair, 0, 1.765, 0)
    mesh(body, new T.CylinderGeometry(0.213, 0.29, 0.401, 18), '#252332', 0, 1.964, 0)
    mesh(body, new T.CylinderGeometry(0.29, 0.295, 0.06, 18), '#e3ad52', 0, 1.84, 0)
  } else if (dress) {
    ball(hair, 0, 1.88, -0.169, 0.259, 0.236, 0.227)
    for (let i = 0; i < 5; i++) {
      const t = i * Math.PI * 0.4
      ball(
        player ? '#f35738' : '#ffb0ac',
        0.228 + 0.088 * Math.sin(t),
        1.849 + 0.084 * Math.cos(t),
        0.077,
        0.074,
      )
    }
    ball('#ffe79c', 0.228, 1.849, 0.139, 0.06)
  } else {
    const cloth = look === 'cap' ? '#3a3644' : '#fff1c8'
    ball(cloth, 0, 1.722, -0.05, 0.462, 0.268, 0.421)
    mesh(
      body,
      new T.CylinderGeometry(0.46, 0.456, 0.096, 18),
      look === 'cap' ? '#90574c' : '#dca042',
      0,
      1.726,
      0,
    )
    if (look === 'linen') for (const s of [-1, 1]) ball(cloth, s * 0.416, 1.346, -0.13, 0.16, 0.46, 0.274)
  }
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.54, 24),
    new T.MeshBasicMaterial({ color: '#32231d', transparent: true, opacity: 0.19, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.045
  root.add(shadow)
  const inner = shadow.clone()
  inner.scale.setScalar(0.7)
  root.add(inner)
  if (player) {
    const ring = new T.Mesh(
      new T.RingGeometry(0.584, 0.638, 40),
      new T.MeshBasicMaterial({ color: '#fff4aa', side: T.DoubleSide }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.067
    root.add(ring)
    root.scale.setScalar(1.09)
  }
  // Only the city player needs the rental and takeaway props.
  const bike = new T.Group(),
    cup = new T.Group()
  const wheels: T.Group[] = []
  if (player && modern) {
    root.add(bike)
    const teal = '#12bc95',
      tire = '#243445'
    for (const s of [-1, 1]) {
      const wheel = new T.Group()
      wheel.position.set(0, 0.348, s * 0.474)
      bike.add(wheel)
      wheels.push(wheel)
      mesh(wheel, new T.TorusGeometry(0.309, 0.046, 7, 24), tire, 0, 0, 0).rotation.y = Math.PI / 2
      mesh(wheel, new T.TorusGeometry(0.26, 0.021, 5, 20), white, 0, 0, 0).rotation.y = Math.PI / 2
      for (let j = 0; j < 4; j++)
        mesh(wheel, box, '#a9c2c8', 0, 0, 0, 0.03, 0.515, 0.018).rotation.x = (j * Math.PI) / 4
      mesh(wheel, sphere, teal, 0, 0, 0, 0.093, 0.076, 0.076)
    }
    mesh(bike, box, teal, 0, 0.36, 0, 0.09, 0.08, 0.92)
    mesh(bike, box, teal, 0, 0.554, -0.23, 0.075, 0.65, 0.075).rotation.x = 0.86
    mesh(bike, box, teal, 0, 0.53, 0.2, 0.08, 0.528, 0.088).rotation.x = 0.795
    mesh(bike, box, teal, 0, 0.704, 0.42, 0.071, 0.811, 0.083).rotation.x = -0.19
    mesh(bike, box, tire, 0, 1.121, 0.347, 0.66, 0.067, 0.068)
    mesh(bike, box, tire, 0, 0.686, -0.046, 0.249, 0.087, 0.31)
    mesh(bike, box, '#b48451', 0, 1, 0.6, 0.46, 0.294, 0.311)
    mesh(bike, box, '#edbb75', 0, 1.135, 0.6, 0.51, 0.069, 0.364)
    mesh(bike, sphere, '#fefad7', 0, 1.912, -0.008, 0.487, 0.311, 0.471)
    mesh(bike, sphere, teal, 0, 1.93, -0.016, 0.498, 0.298, 0.128)
    limbs[3].add(cup)
    cup.position.set(0.085, -0.406, 0.024)
    mesh(cup, new T.CylinderGeometry(0.114, 0.08, 0.289, 12), '#8f5127', 0, 0.073, 0)
    mesh(cup, new T.CylinderGeometry(0.116, 0.104, 0.128, 12), white, 0, 0.074, 0)
    mesh(cup, new T.CylinderGeometry(0.122, 0.122, 0.042, 12), teal, 0, 0.217, 0)
    mesh(cup, box, white, -0.044, 0.304, 0, 0.025, 0.173, 0.024)
  }
  let phase = 0
  function pose(time: number, dt: number, moving: boolean, angle: number, riding = false, coffee = false) {
    const diff = angle - root.rotation.y
    root.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 17))
    bike.visible = riding
    cup.visible = coffee && !riding
    if (moving) phase += dt * (player ? 14 : 7.6)
    if (riding) {
      body.position.y = 0.208
      body.rotation.z = 0.026 * Math.sin(phase)
      for (const wheel of wheels) wheel.rotation.x = phase * 2
      limbs.forEach((limb, i) => {
        if (i % 2) {
          limb.rotation.set(-1.43, 0, 0)
        } else {
          const crank = phase + (i === 0 ? 0 : Math.PI)
          limb.position.y = 0.697 + 0.092 * Math.cos(crank)
          limb.rotation.x = -0.251 - 0.285 * Math.sin(crank)
        }
      })
      return
    }
    const stride = moving ? Math.sin(phase) : 0
    body.position.y = moving ? Math.abs(stride) * 0.08 : Math.sin(time * 2.7 + root.position.x) * 0.019
    body.rotation.z = stride * 0.039
    limbs.forEach((limb, i) => {
      const side = i < 2 ? -1 : 1
      limb.rotation.x = side * stride * (i % 2 ? 0.54 : -0.68)
      if (i % 2) limb.rotation.z = side * (0.21 + Math.sin(time * 2.5 + root.position.x) * 0.045)
      else limb.position.y = 0.49
      if (i === 3 && cup.visible) {
        limb.rotation.x = -1.38
        limb.rotation.z = 0.16
        cup.rotation.x = 1.38
      }
    })
  }
  const wave = (up: boolean) => {
    const arm = limbs[player ? 1 : 3]
    arm.rotation.z = up ? (player ? -2.04 : 2.04) : 0
  }
  return { root, pose, wave, arm: limbs[3], freeArm: limbs[1] }
}
