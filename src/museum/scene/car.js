import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeStatic } from './merge'

/**
 * The car: a low mid-engine coupe modelled in code, in metres, facing +x. It is an
 * original shape, not a real make, and carries no badges.
 *
 * The body is one lofted surface. `surface(x, s)` gives any point on it, so
 * lights, vents and panel gaps are cut from the same surface and follow it.
 */

const { PI, abs, cos, exp, hypot, max, min, sin, sqrt } = Math
const WHEEL_RADIUS = 0.36
const ARCH_RADIUS = 0.41
const AXLES = [-1.36, 1.38]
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
const NOSE = 2.28
// Centre-line height, shoulder height and half width along the car. The
// shoulders stand above the bonnet over the front wheels.
const crown = through([
  [TAIL, 0.985],
  [-2.1, 0.955],
  [-1.85, 0.93],
  [-1.3, 0.93],
  [-0.5, 0.91],
  [0.3, 0.89],
  [0.9, 0.845],
  [1.38, 0.745],
  [1.8, 0.645],
  [2.1, 0.55],
  [NOSE, 0.485],
])
const shoulder = through([
  [TAIL, 0.89],
  [-2.05, 0.915],
  [-1.36, 0.945],
  [-0.75, 0.86],
  [-0.1, 0.795],
  [0.6, 0.785],
  [1.05, 0.81],
  [1.38, 0.83],
  [1.75, 0.735],
  [2.05, 0.62],
  [NOSE, 0.54],
])
const halfWidth = through([
  [TAIL, 0.93],
  [-2, 0.985],
  [-1.36, 1.015],
  [-0.8, 0.955],
  [-0.1, 0.905],
  [0.6, 0.915],
  [1.38, 0.985],
  [1.85, 0.955],
  [2.1, 0.915],
  [NOSE, 0.86],
])
// How far the side leans in, from the sill up to the shoulder. Between the
// wheels the flank is hollowed out above a fuller sill.
const flank = through([
  [0, 0.945],
  [0.25, 0.985],
  [0.55, 0.985],
  [0.75, 1],
  [0.88, 0.99],
  [1, 0.955],
])
const hollow = through([
  [0, 0],
  [0.2, 0.005],
  [0.45, 0.058],
  [0.66, 0.036],
  [0.8, 0],
  [1, 0],
])

/** Curve the nose and tail round in plan, and tuck the tail in underneath. */
function bend(p) {
  const out = abs(p.z) / 0.85
  const front = smooth((p.x - 1.76) / 0.5)
  const rear = smooth((-1.8 - p.x) / 0.42)
  p.x -= front * (0.33 * out ** 2.3 + 0.7 * (p.y - 0.34) ** 2)
  p.x += rear * (0.15 * out ** 2.6 + 0.3 * max(0, 0.68 - p.y))
  return p
}
// The last few centimetres roll over into the end faces.
const ROLL = 0.07
function rolled(x) {
  const d = clamp01(max(x - NOSE + ROLL, TAIL + ROLL - x) / ROLL)
  return ROLL * (1 - sqrt(1 - d * d))
}

const SHOULDER_AT = 0.5

/** Point on the body. `s` runs from the sill (0) over the shoulder to the centre line (1). */
function surface(x, s, bottom = SILL) {
  const inset = rolled(x)
  const top = shoulder(x) - inset
  const w = halfWidth(x)
  if (s <= SHOULDER_AT) {
    const y = bottom + (top - bottom) * (s / SHOULDER_AT)
    const t = clamp01((y - SILL) / (top - SILL))
    const doors = smooth((x + 1.05) / 0.35) * smooth((1.05 - x) / 0.5)
    let z = w * (flank(t) - hollow(t) * doors) - inset
    for (const axle of AXLES) {
      const d = hypot(x - axle, y - WHEEL_RADIUS)
      z += 0.024 * smooth(1 - abs(d - ARCH_RADIUS) / 0.1)
    }
    return bend(new T.Vector3(x, y, z))
  }
  const a = (((s - SHOULDER_AT) / (1 - SHOULDER_AT)) * PI) / 2
  const z = max(0, (w * flank(1) - inset) * max(0, cos(a)) ** 0.8)
  let y = top + (crown(x) - inset - top) * sin(a) ** 1.1
  // Two ridges run up the bonnet towards the windscreen pillars.
  y +=
    0.022 *
    exp(-(((z - 0.36 - 0.1 * (1.9 - x)) / 0.12) ** 2)) *
    smooth((x - 1.12) / 0.3) *
    smooth((2.2 - x) / 0.5)
  return bend(new T.Vector3(x, y, z))
}

/** Lower edge of the body: the sill, lifted into a circle over each wheel. */
function hem(x) {
  for (const axle of AXLES) {
    const d = x - axle
    if (abs(d) < ARCH_RADIUS) return WHEEL_RADIUS + sqrt(ARCH_RADIUS ** 2 - d * d)
  }
  return SILL + 0.12 * smooth((-1.77 - x) / 0.4) + 0.03 * smooth((x - 1.8) / 0.4)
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

function flareTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const g = canvas.getContext('2d')
  const light = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  light.addColorStop(0, '#ffffff')
  light.addColorStop(0.18, '#e4eeffcc')
  light.addColorStop(0.5, '#a9c6ff38')
  light.addColorStop(1, '#a9c6ff00')
  g.fillStyle = light
  g.fillRect(0, 0, 128, 128)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

// Two quick blinks of the headlights, in seconds.
const BLINK = 0.34
const FLASH = BLINK * 2

export function createCar({ lite = false } = {}) {
  const env = studioLight()
  const lit = (options) => new T.MeshStandardMaterial({ envMap: env, ...options })
  const paint = new T.MeshPhysicalMaterial({
    color: '#c4060f',
    metalness: 0.18,
    roughness: 0.42,
    specularIntensity: 0.55,
    clearcoat: lite ? 0 : 1,
    clearcoatRoughness: 0.06,
    envMap: env,
    envMapIntensity: 1.25,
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
  for (let i = 1; i < 8; i++) {
    const d = ROLL * (1 - sin((i * PI) / 16))
    stations.push(NOSE - d, TAIL + d)
  }
  for (const axle of AXLES)
    for (let i = 0; i <= 28; i++) {
      const x = axle - ARCH_RADIUS * cos((i * PI) / 28)
      stations.push(x)
      if (i === 0) stations.push(x - 1e-4)
      if (i === 28) stations.push(x + 1e-4)
    }
  stations.sort((a, b) => a - b)
  const HALF = 36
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
    const inside = abs(j + 0.5 - HALF) < HALF * (x < -0.5 ? 0.17 : 0.26)
    return inside && x > -1.25 && x < 0.86 ? 1 : 0
  })
  mesh(body, [paint, cabin])
  /** A point on the flat of the nose (`dir` 1) or tail (-1). */
  const face = (dir, y, z) => bend(new T.Vector3(dir > 0 ? NOSE : TAIL, y, z))
  // Close the nose and tail.
  for (const [x, dir] of [
    [NOSE, 1],
    [TAIL, -1],
  ]) {
    const cap = []
    for (let j = 0; j <= HALF; j++) {
      const p = surface(x, j / HALF, hem(x))
      for (let k = -8; k <= 8; k++) cap.push(face(dir, p.y, (p.z * k) / 8))
    }
    const m = mesh(
      grid(cap, 17, () => 0),
      paint
    )
  }
  /** A panel on the nose or tail, between two heights, mirrored if off centre. */
  function facing(material, dir, z0, z1, low, high, lift = 0.008) {
    for (const side of z0 === -z1 ? [1] : [-1, 1]) {
      const list = []
      for (let i = 0; i <= 16; i++)
        for (let j = 0; j <= 4; j++) {
          const v = i / 16
          const a = typeof low === 'function' ? low(v) : low
          const b = typeof high === 'function' ? high(v) : high
          const p = face(dir, a + ((b - a) * j) / 4, side * (z0 + (z1 - z0) * v))
          p.x += dir * lift
          list.push(p)
        }
      const m = mesh(
        grid(list, 5, () => 0),
        material
      )
      m.castShadow = false
    }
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
          const dx = surface(x - 0.01, s)
            .sub(p)
            .negate()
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

  // Swept headlights: a dark lens, a bright signature line and three lamps.
  panel(
    trim,
    1.7,
    2.2,
    (v) => 0.55 + v * 0.05,
    (v) => 0.6 + v * 0.14,
    0.007
  )
  panel(
    lamp,
    1.72,
    2.18,
    (v) => 0.578 + v * 0.127,
    (v) => 0.594 + v * 0.133,
    0.013
  )
  for (let i = 0; i < 3; i++) {
    const x = 1.95 + i * 0.075
    panel(lamp, x, x + 0.05, 0.593 + i * 0.014, 0.625 + i * 0.018, 0.013)
  }
  // Front intakes, each split by a body-coloured blade, over a flat splitter.
  facing(
    trim,
    1,
    0.3,
    0.74,
    (v) => 0.23 + v * 0.01,
    (v) => 0.3 + v * 0.12
  )
  facing(trim, 1, -0.24, 0.24, 0.23, 0.31)
  facing(
    paint,
    1,
    0.5,
    0.53,
    () => 0.23,
    () => 0.37,
    0.02
  )
  const splitter = []
  for (let i = 0; i <= 24; i++) {
    const z = -0.9 + (1.8 * i) / 24
    splitter.push(
      face(1, 0.18, z)
        .setY(0.19)
        .add(new T.Vector3(0.05, 0, 0))
    )
    splitter.push(new T.Vector3(1.8, 0.19, z))
  }
  mesh(
    grid(splitter, 2, () => 0),
    trim
  )
  // Bonnet vents.
  panel(
    trim,
    1.36,
    1.6,
    (v) => 0.7 + v * 0.03,
    (v) => 0.84 - v * 0.04,
    0.005
  )
  // Side intakes that open towards the rear wheels, and their upper blade.
  panel(
    trim,
    -0.93,
    -0.3,
    (v) => 0.14 + v * 0.15,
    (v) => 0.41 - v * 0.09,
    0.005
  )
  panel(
    paint,
    -0.93,
    -0.52,
    (v) => 0.26 + v * 0.03,
    (v) => 0.285 + v * 0.02,
    0.03
  )
  // Door, bonnet and engine-cover shut lines, and flush handles.
  panel(trim, 0.68, 0.688, 0.07, 0.6, 0.003)
  panel(trim, -0.42, -0.412, 0.33, 0.6, 0.003)
  panel(trim, 1, 2.08, 0.655, 0.66, 0.003)
  panel(trim, -2.08, -1.5, 0.655, 0.661, 0.003)
  panel(trim, -0.32, -0.12, 0.425, 0.437, 0.006)
  for (const side of [-1, 1]) box(trim, 0, 0.165, side * 0.865, 1.88, 0.05, 0.12, 0.02)
  // Liners behind the wheels keep daylight and paint out of the arches.
  for (const axle of AXLES)
    for (const side of [-1, 1]) {
      const liner = new T.CylinderGeometry(
        ARCH_RADIUS - 0.004,
        ARCH_RADIUS - 0.004,
        0.4,
        40,
        1,
        true,
        PI * 0.46,
        PI * 1.08
      )
      mesh(liner, trim, axle, WHEEL_RADIUS, side * 0.755).rotation.x = PI / 2
    }
  // Dark underbody, so the wheel arches read as depth.
  box(trim, 0, 0.4, 0, 3.2, 0.44, 1.34, 0.04)
  box(trim, -0.05, 0.23, 0, 3.8, 0.1, 1.34, 0.04)

  // ---- Cabin ---------------------------------------------------------------
  const roof = through([
    [-1.8, 0.88],
    [-1.35, 1.005],
    [-0.85, 1.115],
    [-0.35, 1.185],
    [0, 1.185],
    [0.35, 1.105],
    [0.75, 0.95],
    [1.14, 0.755],
  ])
  const waist = through([
    [-1.8, 0.5],
    [-1.2, 0.66],
    [-0.4, 0.765],
    [0.4, 0.77],
    [1.14, 0.68],
  ])
  const rail = through([
    [-1.8, 0.4],
    [-1.2, 0.48],
    [-0.4, 0.55],
    [0.3, 0.57],
    [1.14, 0.62],
  ])
  const cabinX = []
  for (let i = 0; i <= 64; i++) cabinX.push(-1.8 + (2.94 * i) / 64)
  const SIDE = 7
  const RAIL = 2
  const TOP = 9
  const half = SIDE + RAIL + TOP
  const cabinPoints = []
  for (const x of cabinX) {
    const peak = roof(x)
    const base = 0.74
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
    if (k > SIDE + RAIL) return x > 0.14 || x < -0.62 ? 1 : 0
    if (k > SIDE) return 0
    if (x < -0.86) return 0
    if (x < -0.5) return 2
    return 1
  })
  const roofMesh = mesh(house, [paint, glass, trim])
  roofMesh.renderOrder = 2
  for (const side of [-1, 1]) {
    // Seats, seen through the glass.
    box(cabin, -0.3, 0.9, side * 0.34, 0.16, 0.34, 0.42, 0.06).rotation.z = 0.22
    box(cabin, -0.37, 1.06, side * 0.34, 0.09, 0.13, 0.22, 0.04)
    // Mirrors.
    const mirror = mesh(new T.SphereGeometry(0.1, 20, 14), paint, 0.56, 0.935, side * 0.93)
    mirror.scale.set(0.8, 0.52, 1.05)
    mirror.rotation.y = side * 0.25
    box(paint, 0.6, 0.885, side * 0.84, 0.06, 0.03, 0.2, 0.012).rotation.x = -side * 0.3
  }
  // Louvres over the engine, stepping down the rear glass.
  for (let i = 0; i < 5; i++) {
    const x = -0.92 - i * 0.155
    const slat = box(
      paint,
      x - 0.09,
      roof(x) + 0.012,
      0,
      0.085,
      0.018,
      2 * rail(x) * 0.84,
      0.008
    )
    slat.rotation.z = Math.atan2(roof(x + 0.05) - roof(x - 0.05), 0.1) - 0.12
  }
  box(cabin, 0.5, 0.87, 0, 0.36, 0.08, 1.1, 0.03)
  const helm = mesh(new T.TorusGeometry(0.15, 0.018, 8, 28), trim, 0.27, 0.93, 0.34)
  helm.rotation.y = PI / 2
  helm.rotation.x = 0.3

  // ---- Tail ----------------------------------------------------------------
  // One dark band holds a light bar that hooks down at the ends.
  facing(
    trim,
    -1,
    -0.8,
    0.8,
    () => 0.655,
    () => 0.785
  )
  facing(tail, -1, -0.78, 0.78, 0.742, 0.768, 0.018)
  facing(
    tail,
    -1,
    0.52,
    0.78,
    (v) => 0.735 - v * 0.055,
    (v) => 0.742 - v * 0.03,
    0.018
  )
  facing(reverse, -1, 0.2, 0.36, 0.68, 0.7, 0.018)
  panel(
    tail,
    -2.2,
    -2.02,
    (v) => 0.4 + v * 0.015,
    (v) => 0.432 - v * 0.004,
    0.01
  )
  // The lip of the ducktail, the diffuser and its fins.
  panel(trim, -2.2, -2.15, 0.52, 1, 0.012)
  facing(
    trim,
    -1,
    -0.74,
    0.74,
    () => 0.29,
    (v) => 0.5 - 0.09 * (2 * v - 1) ** 4
  )
  for (const z of [-0.5, -0.25, 0.25, 0.5])
    box(trim, face(-1, 0.27, z).x + 0.09, 0.27, z, 0.26, 0.15, 0.022, 0.008)
  alloy.side = T.DoubleSide
  for (const side of [-1, 1]) {
    const pipe = mesh(
      new T.CylinderGeometry(0.062, 0.062, 0.16, 28, 1, true),
      alloy,
      face(-1, 0.41, 0).x + 0.02,
      0.41,
      side * 0.12
    )
    pipe.rotation.z = PI / 2
    const bore = mesh(new T.CircleGeometry(0.06, 24), cabin, 0, 0.41, side * 0.12)
    bore.position.x = face(-1, 0.41, 0).x - 0.012
    bore.rotation.y = -PI / 2
  }

  // ---- Wheels --------------------------------------------------------------
  const tyre = new T.LatheGeometry(
    [
      [0.28, -0.12],
      [0.325, -0.138],
      [0.35, -0.125],
      [WHEEL_RADIUS, -0.09],
      [WHEEL_RADIUS, 0.09],
      [0.35, 0.125],
      [0.325, 0.138],
      [0.28, 0.12],
    ].map(([r, y]) => new T.Vector2(r, y)),
    56
  )
  const lip = new T.LatheGeometry(
    [
      [0.25, 0.01],
      [0.262, 0.1],
      [0.284, 0.128],
      [0.29, 0.118],
    ].map(([r, y]) => new T.Vector2(r, y)),
    56
  )
  // Each spoke forks into a Y before it meets the rim.
  const spokeShape = new T.Shape()
  spokeShape.moveTo(-0.026, 0.03)
  spokeShape.lineTo(-0.02, 0.13)
  spokeShape.lineTo(-0.074, 0.258)
  spokeShape.lineTo(-0.045, 0.266)
  spokeShape.lineTo(0, 0.165)
  spokeShape.lineTo(0.045, 0.266)
  spokeShape.lineTo(0.074, 0.258)
  spokeShape.lineTo(0.02, 0.13)
  spokeShape.lineTo(0.026, 0.03)
  const spoke = new T.ExtrudeGeometry(spokeShape, {
    depth: 0.022,
    bevelSize: 0.004,
    bevelThickness: 0.005,
    bevelSegments: 1,
  })
  const disc = new T.CylinderGeometry(0.205, 0.205, 0.02, 40)
  const hubCap = new T.CylinderGeometry(0.036, 0.046, 0.035, 24)
  const wheels = []
  const frontAxles = []
  for (const axle of AXLES)
    for (const side of [-1, 1]) {
      const hub = new T.Group()
      hub.position.set(axle, WHEEL_RADIUS, side * (axle > 0 ? 0.835 : 0.86))
      car.add(hub)
      if (axle > 0) frontAxles.push(hub)
      const wheel = new T.Group()
      hub.add(wheel)
      wheels.push(wheel)
      mesh(tyre, rubber, 0, 0, 0, wheel).rotation.x = PI / 2
      mesh(lip, alloy, 0, 0, 0, wheel).rotation.x = (side * PI) / 2
      mesh(disc, steel, 0, 0, side * 0.03, wheel).rotation.x = PI / 2
      mesh(hubCap, trim, 0, 0, side * 0.1, wheel).rotation.x = (side * PI) / 2
      for (let i = 0; i < 7; i++)
        mesh(spoke, alloy, 0, 0, side > 0 ? 0.08 : -0.102, wheel).rotation.z = (i * 2 * PI) / 7
      box(caliper, -0.15, 0.05, side * 0.045, 0.08, 0.2, 0.05, 0.02, hub)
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

  // The burst around each headlight when they're flashed.
  const flare = new T.SpriteMaterial({
    map: flareTexture(),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0,
  })
  for (const side of [-1, 1]) {
    const burst = new T.Sprite(flare)
    burst.scale.setScalar(1.7)
    burst.position.set(NOSE + 0.1, 0.62, side * 0.62)
    car.add(burst)
  }

  const off = new T.Color('#8c0d10')
  const on = new T.Color('#ff3b2a')
  const lampOff = new T.Color('#3a3d44')
  const lampOn = new T.Color('#ffffff')
  const state = { pitch: 0, roll: 0, brake: 0 }
  let flashing = 0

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
    if (flashing) {
      flashing = max(0, flashing - dt)
      moving = true
    }
    const burst = sin((PI * (flashing % BLINK)) / BLINK) ** 2
    flare.opacity = burst
    beam.opacity = min(1, 0.12 + night * 0.68 + burst * 0.6)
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
    /** Blink the headlights at whoever clicked the car. */
    flash: () => (flashing = FLASH),
    dispose: () => env.dispose(),
  }
}
