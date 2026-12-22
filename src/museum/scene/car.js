import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeStatic } from './merge'

/**
 * The car: a two-door coupe modelled in code, in metres, facing +x. It is an
 * original shape, not a real make, and carries no badges.
 *
 * The body is one lofted surface. `surface(x, s)` gives any point on it, so
 * lights, vents and panel gaps are cut from the same surface and follow it.
 */

const { PI, abs, cos, exp, hypot, max, min, sin, sqrt } = Math
const WHEEL_RADIUS = 0.35
const ARCH_RADIUS = 0.405
const AXLES = [-1.34, 1.36]
const SILL = 0.17
const clamp01 = (n) => max(0, min(1, n))
const smooth = (n) => {
  const t = clamp01(n)
  return t * t * (3 - 2 * t)
}

/** A smooth curve through [x, value] keys. */
function through(keys) {
  const slope = keys.map((_, i) => {
    const a = keys[max(0, i - 1)]
    const b = keys[min(keys.length - 1, i + 1)]
    return (b[1] - a[1]) / (b[0] - a[0])
  })
  return (x) => {
    let i = 0
    while (i < keys.length - 2 && x > keys[i + 1][0]) i++
    const [x0, y0] = keys[i]
    const [x1, y1] = keys[i + 1]
    const w = x1 - x0
    const t = clamp01((x - x0) / w)
    const t2 = t * t
    const t3 = t2 * t
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * w * slope[i] +
      (3 * t2 - 2 * t3) * y1 +
      (t3 - t2) * w * slope[i + 1]
    )
  }
}

const TAIL = -2.24
const NOSE = 2.26
// Centre-line height, shoulder height and half width along the car.
const crown = through([
  [TAIL, 0.86],
  [-2.05, 0.95],
  [-1.6, 0.97],
  [-1, 0.95],
  [0, 0.92],
  [0.8, 0.93],
  [1.3, 0.87],
  [1.75, 0.76],
  [2.08, 0.63],
  [NOSE, 0.49],
])
const shoulder = through([
  [TAIL, 0.78],
  [-2.05, 0.86],
  [-1.34, 0.91],
  [-0.6, 0.84],
  [0.3, 0.81],
  [1.36, 0.83],
  [1.8, 0.7],
  [2.08, 0.57],
  [NOSE, 0.44],
])
const halfWidth = through([
  [TAIL, 0.8],
  [-2.05, 0.91],
  [-1.34, 0.975],
  [-0.4, 0.895],
  [0.4, 0.89],
  [1.36, 0.955],
  [1.85, 0.89],
  [2.1, 0.76],
  [NOSE, 0.56],
])
// How far the side leans in, from the sill up to the shoulder.
const flank = through([
  [0, 0.935],
  [0.25, 0.975],
  [0.55, 0.985],
  [0.68, 1],
  [0.8, 0.99],
  [1, 0.965],
])

const SHOULDER_AT = 0.5

/** Point on the body. `s` runs from the sill (0) over the shoulder to the centre line (1). */
function surface(x, s, bottom = SILL) {
  const top = shoulder(x)
  const w = halfWidth(x)
  if (s <= SHOULDER_AT) {
    const y = bottom + (top - bottom) * (s / SHOULDER_AT)
    let z = w * flank((y - SILL) / (top - SILL))
    for (const axle of AXLES) {
      const d = hypot(x - axle, y - WHEEL_RADIUS)
      z += 0.026 * smooth(1 - abs(d - ARCH_RADIUS) / 0.13)
    }
    return new T.Vector3(x, y, z)
  }
  const a = (((s - SHOULDER_AT) / (1 - SHOULDER_AT)) * PI) / 2
  const z = w * flank(1) * max(0, cos(a)) ** 0.8
  let y = top + (crown(x) - top) * sin(a) ** 0.8
  // Two soft ridges run up the bonnet.
  y +=
    0.016 *
    exp(-(((z - 0.44) / 0.1) ** 2)) *
    smooth((x - 0.75) / 0.4) *
    smooth((2.15 - x) / 0.4)
  return new T.Vector3(x, y, z)
}

/** Lower edge of the body: the sill, lifted into a circle over each wheel. */
function hem(x) {
  for (const axle of AXLES) {
    const d = x - axle
    if (abs(d) < ARCH_RADIUS) return WHEEL_RADIUS + sqrt(ARCH_RADIUS ** 2 - d * d)
  }
  return SILL + 0.1 * smooth((-1.75 - x) / 0.45) + 0.03 * smooth((x - 1.8) / 0.4)
}

function grid(points, columns, faces) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      points.flatMap((p) => [p.x, p.y, p.z]),
      3
    )
  )
  const buckets = [[], [], [], []]
  const rows = points.length / columns
  for (let i = 0; i < rows - 1; i++)
    for (let j = 0; j < columns - 1; j++) {
      const a = i * columns + j
      const b = a + columns
      buckets[faces(i, j)].push(a, a + 1, b, a + 1, b + 1, b)
    }
  geometry.setIndex(buckets.flat())
  let start = 0
  buckets.forEach((bucket, material) => {
    if (bucket.length) geometry.addGroup(start, bucket.length, material)
    start += bucket.length
  })
  geometry.computeVertexNormals()
  return geometry
}

/** Bright studio panels on black, so the paint has clean highlights to catch. */
function studioLight() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const g = canvas.getContext('2d')
  const base = g.createLinearGradient(0, 0, 0, 512)
  base.addColorStop(0, '#8d97aa')
  base.addColorStop(0.42, '#39404f')
  base.addColorStop(0.5, '#141820')
  base.addColorStop(1, '#07090d')
  g.fillStyle = base
  g.fillRect(0, 0, 1024, 512)
  g.filter = 'blur(7px)'
  for (const [x, y, w, h, c] of [
    [60, 40, 330, 58, '#ffffff'],
    [560, 40, 330, 58, '#ffffff'],
    [0, 165, 210, 26, '#dfe9ff'],
    [420, 150, 250, 34, '#ffffff'],
    [820, 170, 200, 22, '#ffe9d2'],
  ]) {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.mapping = T.EquirectangularReflectionMapping
  return texture
}

function beamTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const g = canvas.getContext('2d')
  const image = g.createImageData(256, 256)
  for (let py = 0; py < 256; py++)
    for (let px = 0; px < 256; px++) {
      const u = px / 255
      const spread = 0.13 + u * 0.34
      const across = exp(-(((py / 255 - 0.5) / spread) ** 2) * 3)
      const along = smooth(u / 0.06) * (1 - smooth(u)) ** 1.3
      const i = (py * 256 + px) * 4
      image.data.set([214, 232, 255, 190 * across * along], i)
    }
  g.putImageData(image, 0, 0)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function createCar({ lite = false } = {}) {
  const env = studioLight()
  const lit = (options) => new T.MeshStandardMaterial({ envMap: env, ...options })
  const paint = new T.MeshPhysicalMaterial({
    color: '#c20a12',
    metalness: 0.55,
    roughness: 0.3,
    clearcoat: lite ? 0 : 1,
    clearcoatRoughness: 0.06,
    envMap: env,
    envMapIntensity: 1.6,
    side: T.DoubleSide,
  })
  const glass = lit({
    color: '#0a0f18',
    metalness: 0.6,
    roughness: 0.06,
    envMapIntensity: 1.3,
    transparent: true,
    opacity: 0.8,
    side: T.DoubleSide,
  })
  const trim = lit({ color: '#0b0d12', metalness: 0.2, roughness: 0.45, side: T.DoubleSide })
  const cabin = new T.MeshStandardMaterial({ color: '#191b21', roughness: 0.9 })
  const rubber = new T.MeshStandardMaterial({ color: '#101114', roughness: 0.86 })
  const alloy = lit({
    color: '#aeb4bf',
    metalness: 0.95,
    roughness: 0.24,
    envMapIntensity: 1.5,
  })
  const steel = lit({ color: '#6d727b', metalness: 0.9, roughness: 0.4 })
  const caliper = new T.MeshStandardMaterial({ color: '#f0b41c', roughness: 0.45 })
  const lamp = new T.MeshBasicMaterial({ color: '#f3f8ff', side: T.DoubleSide })
  const tail = new T.MeshBasicMaterial({ color: '#8c0d10', side: T.DoubleSide })
  const reverse = new T.MeshBasicMaterial({ color: '#3a3d44', side: T.DoubleSide })

  const car = new T.Group()
  // Everything that leans on its springs; the wheels stay on the road.
  const chassis = new T.Group()
  car.add(chassis)

  function mesh(geometry, material, x = 0, y = 0, z = 0, parent = chassis) {
    const m = new T.Mesh(geometry, material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  const box = (material, x, y, z, a, b, c, radius = 0.01, parent = chassis) =>
    mesh(
      new RoundedBoxGeometry(a, b, c, 2, min(radius, a / 2.1, b / 2.1, c / 2.1)),
      material,
      x,
      y,
      z,
      parent
    )

  // ---- Body ----------------------------------------------------------------
  const stations = []
  for (let i = 0; i <= 110; i++) stations.push(TAIL + ((NOSE - TAIL) * i) / 110)
  for (const axle of AXLES)
    for (let i = 0; i <= 28; i++) {
      const x = axle - ARCH_RADIUS * cos((i * PI) / 28)
      stations.push(x)
      if (i === 0) stations.push(x - 1e-4)
      if (i === 28) stations.push(x + 1e-4)
    }
  stations.sort((a, b) => a - b)
  const HALF = 30
  const columns = HALF * 2 + 1
  const points = []
  for (const x of stations) {
    const bottom = hem(x)
    for (let j = 0; j < columns; j++) {
      const s = 1 - abs(j - HALF) / HALF
      const p = surface(x, s, bottom)
      if (j < HALF) p.z *= -1
      points.push(p)
    }
  }
  const body = grid(points, columns, (i, j) => {
    const x = stations[i]
    const inside = abs(j + 0.5 - HALF) < HALF * 0.26
    return inside && x > -1.5 && x < 0.84 ? 1 : 0
  })
  mesh(body, [paint, cabin])
  // Close the nose and tail.
  for (const [x, dir] of [
    [NOSE, 1],
    [TAIL, -1],
  ]) {
    const ring = []
    for (let j = 0; j < columns; j++) {
      const p = surface(x, 1 - abs(j - HALF) / HALF, hem(x))
      ring.push(new T.Vector2((j < HALF ? -p.z : p.z) * -dir, p.y))
    }
    const cap = mesh(new T.ShapeGeometry(new T.Shape(ring)), paint, x)
    cap.rotation.y = (dir * PI) / 2
  }

  /** A panel lying on the body between two x positions and two `s` positions. */
  function panel(material, x0, x1, s0, s1, lift = 0.006) {
    const nx = 14
    const ns = 6
    for (const side of [-1, 1]) {
      const list = []
      for (let i = 0; i <= nx; i++)
        for (let j = 0; j <= ns; j++) {
          const v = i / nx
          const x = x0 + (x1 - x0) * v
          const a = typeof s0 === 'function' ? s0(v) : s0
          const b = typeof s1 === 'function' ? s1(v) : s1
          const s = a + ((b - a) * j) / ns
          const p = surface(x, s)
          const dx = surface(x + 0.01, s).sub(p)
          const ds = surface(x, min(1, s + 0.01)).sub(p)
          p.addScaledVector(dx.cross(ds).normalize(), lift)
          p.z *= side
          list.push(p)
        }
      const m = mesh(
        grid(list, ns + 1, () => 0),
        material
      )
      m.castShadow = false
      m.material = material
    }
  }

  // Swept headlights with a bright signature line, and the front intakes.
  panel(
    trim,
    1.72,
    2.13,
    (v) => 0.46 - v * 0.05,
    (v) => 0.6 + v * 0.02,
    0.005
  )
  panel(
    lamp,
    1.78,
    2.12,
    (v) => 0.5 - v * 0.035,
    (v) => 0.53 - v * 0.02,
    0.011
  )
  panel(trim, 1.98, 2.24, 0.06, 0.27, 0.005)
  box(trim, NOSE - 0.012, 0.31, 0, 0.05, 0.13, 0.94, 0.02)
  box(trim, 2.06, 0.165, 0, 0.42, 0.03, 1.46, 0.014)
  // Side vents, door gaps, bonnet and boot shut lines, handles.
  panel(
    trim,
    -0.94,
    -0.7,
    (v) => 0.27 - v * 0.05,
    (v) => 0.4 - v * 0.1,
    0.005
  )
  panel(trim, 0.6, 0.609, 0.08, 0.6, 0.003)
  panel(trim, -0.61, -0.601, 0.08, 0.6, 0.003)
  panel(trim, 0.92, 2.02, 0.632, 0.637, 0.003)
  panel(trim, -2.02, -1.66, 0.64, 0.646, 0.003)
  panel(alloy, -0.5, -0.32, 0.4, 0.418, 0.012)
  for (const side of [-1, 1]) box(trim, 0, 0.17, side * 0.855, 1.86, 0.06, 0.1, 0.02)
  // Dark underbody, so the wheel arches read as depth.
  box(trim, 0, 0.42, 0, 3.4, 0.54, 1.3, 0.04)
  box(trim, 0, 0.23, 0, 4.3, 0.12, 1.3, 0.04)

  // ---- Cabin ---------------------------------------------------------------
  const roof = through([
    [-1.86, 0.9],
    [-1.4, 1.075],
    [-0.9, 1.21],
    [-0.35, 1.285],
    [0.02, 1.27],
    [0.42, 1.14],
    [1.02, 0.86],
  ])
  const waist = through([
    [-1.86, 0.62],
    [-1.2, 0.76],
    [-0.3, 0.79],
    [0.4, 0.78],
    [1.02, 0.7],
  ])
  const rail = through([
    [-1.86, 0.5],
    [-1.2, 0.56],
    [-0.3, 0.59],
    [0.3, 0.6],
    [1.02, 0.64],
  ])
  const cabinX = []
  for (let i = 0; i <= 64; i++) cabinX.push(-1.86 + (2.88 * i) / 64)
  const SIDE = 7
  const RAIL = 2
  const TOP = 9
  const half = SIDE + RAIL + TOP
  const cabinPoints = []
  for (const x of cabinX) {
    const peak = roof(x)
    const base = 0.8
    const edge = peak - 0.055 * smooth((peak - 0.86) / 0.2)
    for (let j = 0; j <= half * 2; j++) {
      const k = half - abs(j - half)
      let y, z
      if (k <= SIDE) {
        const t = k / SIDE
        y = base + (edge - base) * t
        z = waist(x) + (rail(x) + 0.03 - waist(x)) * t ** 1.25
      } else {
        const t = (k - SIDE) / (RAIL + TOP)
        const turn = max(0, 1 - t) ** 0.92
        z = (rail(x) + 0.03) * turn
        y = edge + (peak - edge) * (1 - turn ** 2.4)
      }
      // The front and rear glass wrap around the cabin.
      const bow = 1 - (z / 0.7) ** 2
      const px = x + 0.13 * bow * smooth((x - 0.1) / 0.7) - 0.1 * bow * smooth((-0.8 - x) / 0.8)
      cabinPoints.push(new T.Vector3(px, y, j < half ? -z : z))
    }
  }
  const house = grid(cabinPoints, half * 2 + 1, (i, j) => {
    const x = (cabinX[i] + cabinX[i + 1]) / 2
    const k = half - abs(j + 0.5 - half)
    if (k > SIDE + RAIL) return x > 0.12 || x < -0.72 ? 1 : 0
    if (k > SIDE) return 0
    if (x < -1.12) return 0
    if (x > -0.66 && x < -0.56) return 2
    return 1
  })
  const roofMesh = mesh(house, [paint, glass, trim])
  roofMesh.renderOrder = 2
  for (const side of [-1, 1]) {
    // Seats, seen through the glass.
    box(cabin, -0.42, 0.98, side * 0.34, 0.16, 0.34, 0.42, 0.06).rotation.z = 0.22
    box(cabin, -0.49, 1.15, side * 0.34, 0.09, 0.13, 0.22, 0.04)
    // Mirrors.
    const mirror = mesh(new T.SphereGeometry(0.1, 20, 14), paint, 0.5, 0.985, side * 0.97)
    mirror.scale.set(0.72, 0.6, 1.05)
    box(trim, 0.52, 0.93, side * 0.86, 0.07, 0.035, 0.2, 0.012)
  }
  box(cabin, 0.42, 0.95, 0, 0.36, 0.08, 1.2, 0.03)
  const helm = mesh(new T.TorusGeometry(0.15, 0.018, 8, 28), trim, 0.18, 1.0, 0.34)
  helm.rotation.y = PI / 2
  helm.rotation.x = 0.3

  // ---- Tail ----------------------------------------------------------------
  box(trim, TAIL + 0.005, 0.7, 0, 0.05, 0.12, 1.52, 0.02)
  box(tail, TAIL - 0.016, 0.715, 0, 0.03, 0.032, 1.48, 0.01)
  panel(
    tail,
    -2.23,
    -2.0,
    (v) => 0.42 - v * 0.005,
    (v) => 0.46 - v * 0.02,
    0.01
  )
  box(trim, TAIL + 0.03, 0.36, 0, 0.12, 0.2, 1.36, 0.03)
  box(paint, -2.13, 0.955, 0, 0.26, 0.035, 1.42, 0.016).rotation.z = -0.13
  for (const side of [-1, 1]) {
    box(reverse, TAIL - 0.02, 0.655, side * 0.5, 0.02, 0.022, 0.2, 0.006)
    const pipe = mesh(
      new T.CylinderGeometry(0.055, 0.055, 0.14, 24, 1, true),
      alloy,
      TAIL,
      0.34,
      side * 0.46
    )
    pipe.rotation.z = PI / 2
    alloy.side = T.DoubleSide
  }

  // ---- Wheels --------------------------------------------------------------
  const tyre = new T.LatheGeometry(
    [
      [0.255, -0.115],
      [0.32, -0.128],
      [0.343, -0.112],
      [WHEEL_RADIUS, -0.08],
      [WHEEL_RADIUS, 0.08],
      [0.343, 0.112],
      [0.32, 0.128],
      [0.255, 0.115],
    ].map(([r, y]) => new T.Vector2(r, y)),
    48
  )
  const lip = new T.LatheGeometry(
    [
      [0.225, 0.02],
      [0.238, 0.1],
      [0.262, 0.122],
      [0.266, 0.112],
    ].map(([r, y]) => new T.Vector2(r, y)),
    48
  )
  const spokeShape = new T.Shape()
  spokeShape.moveTo(-0.021, 0.03)
  spokeShape.lineTo(-0.014, 0.24)
  spokeShape.lineTo(0.014, 0.24)
  spokeShape.lineTo(0.021, 0.03)
  const spoke = new T.ExtrudeGeometry(spokeShape, {
    depth: 0.02,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 1,
  })
  const disc = new T.CylinderGeometry(0.185, 0.185, 0.02, 40)
  const hubCap = new T.CylinderGeometry(0.045, 0.052, 0.035, 24)
  const wheels = []
  const frontAxles = []
  for (const axle of AXLES)
    for (const side of [-1, 1]) {
      const hub = new T.Group()
      hub.position.set(axle, WHEEL_RADIUS, side * 0.825)
      car.add(hub)
      if (axle > 0) frontAxles.push(hub)
      const wheel = new T.Group()
      hub.add(wheel)
      wheels.push(wheel)
      mesh(tyre, rubber, 0, 0, 0, wheel).rotation.x = PI / 2
      mesh(lip, alloy, 0, 0, 0, wheel).rotation.x = (side * PI) / 2
      mesh(disc, steel, 0, 0, side * 0.03, wheel).rotation.x = PI / 2
      mesh(hubCap, trim, 0, 0, side * 0.1, wheel).rotation.x = (side * PI) / 2
      for (let i = 0; i < 5; i++)
        for (const split of [-0.17, 0.17]) {
          const m = mesh(spoke, alloy, 0, 0, side > 0 ? 0.076 : -0.096, wheel)
          m.rotation.z = (i * 2 * PI) / 5 + split
        }
      box(caliper, -0.13, 0.05, side * 0.045, 0.08, 0.18, 0.05, 0.02, hub)
    }

  // ---- Light on the road -----------------------------------------------------
  const beam = new T.MeshBasicMaterial({
    map: beamTexture(),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const pool = new T.MeshBasicMaterial({
    map: beam.map,
    color: '#ff2a1c',
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0,
  })
  for (const side of [-1, 1]) {
    const m = new T.Mesh(new T.PlaneGeometry(4.2, 2.3), beam)
    m.rotation.x = -PI / 2
    m.position.set(NOSE + 1.95, 0.02, side * 0.55)
    car.add(m)
  }
  const wash = new T.Mesh(new T.PlaneGeometry(1.5, 2.6), pool)
  wash.rotation.set(-PI / 2, 0, PI)
  wash.position.set(TAIL - 0.7, 0.02, 0)
  car.add(wash)

  const off = new T.Color('#8c0d10')
  const on = new T.Color('#ff3b2a')
  const lampOff = new T.Color('#3a3d44')
  const lampOn = new T.Color('#ffffff')
  const state = { pitch: 0, roll: 0, brake: 0 }

  /**
   * Settle the body and lights towards where the driving says they should be.
   * Returns true while something is still moving.
   */
  function react({ pitch, roll, brake, reversing, night, dt, still }) {
    const target = { pitch, roll, brake }
    let moving = false
    for (const key of Object.keys(target)) {
      const delta = target[key] - state[key]
      if (still || abs(delta) < 0.0004) state[key] = target[key]
      else {
        state[key] += delta * (1 - exp(-dt * (key === 'brake' ? 12 : 7)))
        moving = true
      }
    }
    chassis.rotation.set(state.roll, 0, state.pitch)
    tail.color.lerpColors(off, on, state.brake)
    pool.opacity = state.brake * night * 0.8
    beam.opacity = 0.12 + night * 0.88
    reverse.color.copy(reversing ? lampOn : lampOff)
    return moving
  }

  // One mesh per material for the body and for each wheel.
  mergeStatic(chassis)
  wheels.forEach((wheel) => mergeStatic(wheel))

  return {
    group: car,
    wheels,
    frontAxles,
    wheelRadius: WHEEL_RADIUS,
    react,
    dispose: () => env.dispose(),
  }
}
