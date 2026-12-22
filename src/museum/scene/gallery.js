import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { createCar } from './car'
import { createLaptop, LAPTOP_WIDTH } from './laptop'
import { mergeStatic } from './merge'
import { createQuality } from './quality'

const $ = (s) => document.querySelector(s),
  V = (...v) => new T.Vector3(...v),
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos
/**
 * The continuous 3D scene behind every section: the sculpture, desk, project
 * grounds with its car, internship pass, medal, books and contact orbit.
 *
 * Deliberately outside React (see ADR-0002). `app` is the mutable tour object
 * from `tour.js`; this module reads the scroll position from it each frame and
 * writes the project card and pin positions straight to the DOM. Rendering is
 * on demand: `wake()` asks for a frame, and frames stop once nothing moves.
 */
export function gallery(app, host) {
  // The canvas is created here, not in JSX: a disposed WebGL context can't be
  // revived on the same element, and StrictMode mounts twice.
  const canvas = document.createElement('canvas')
  canvas.id = 'scene'
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', 'Interactive 3D portfolio and sculpture')
  host.append(canvas)
  const listeners = new AbortController(),
    { signal } = listeners
  let disposed = false
  const quality = createQuality()
  let R
  try {
    R = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
  } catch (err) {
    canvas.remove()
    throw err
  }
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(38, 1, 0.06, 140)
  R.shadowMap.enabled = true
  R.shadowMap.type = T.PCFShadowMap
  R.shadowMap.autoUpdate = false
  const mats = {},
    shapes = {}
  let root = world,
    w,
    h,
    phone,
    ax = 0,
    ay = 0,
    x = 0,
    y = 0,
    last = 0,
    frame = 0,
    rotation = 0,
    turn = 0,
    drag = null,
    dark = 0,
    initial = 0,
    scene = 'home',
    moving = null
  function add(o, a = 0, b = 0, c = 0, p = root) {
    p.add(o)
    o.position.set(a, b, c)
    return o
  }
  function mat(k) {
    return k.isMaterial
      ? k
      : (mats[k] ??= new T.MeshStandardMaterial({ color: k, roughness: 0.69 }))
  }
  const solid = (k) => new T.MeshBasicMaterial({ color: k, side: T.DoubleSide })
  function make(g, k, ...a) {
    let o = add(new T.Mesh(g, mat(k)), ...a)
    o.castShadow = o.receiveShadow = true
    return o
  }
  function block(k, x, y, z, a, b, d, r = 0, p = root) {
    let key = [a, b, d, r].join()
    return make(
      (shapes[key] ??= r ? new RoundedBoxGeometry(a, b, d, 2, r) : new T.BoxGeometry(a, b, d)),
      k,
      x,
      y,
      z,
      p
    )
  }
  function cylinder(k, x, y, z, r, l, n = 56, t = r, p = root) {
    let key = ['c', r, l, n, t].join()
    return make((shapes[key] ??= new T.CylinderGeometry(t, r, l, n)), k, x, y, z, p)
  }
  function ball(k, x, y, z, r, p = root) {
    return make((shapes['s' + r] ??= new T.SphereGeometry(r, 24, 14)), k, x, y, z, p)
  }
  function tex(fn, w = 512, h = w) {
    let a = document.createElement('canvas')
    a.width = w
    a.height = h
    fn(a.getContext('2d'), w, h)
    let t = new T.CanvasTexture(a)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    return t
  }
  function print(t, x, y, z, w, h, p = root) {
    let o = make(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
      x,
      y,
      z,
      p
    )
    o.castShadow = false
    return o
  }
  const shade = tex((g) => {
    let a = g.createRadialGradient(256, 256, 0, 256, 256, 256)
    a.addColorStop(0, '#16193ba8')
    a.addColorStop(1, '#16193b00')
    g.fillStyle = a
    g.fillRect(0, 0, 512, 512)
  })
  function shadow(x, y, z, w, h, p) {
    print(shade, x, y, z, w, h, p).rotation.x = -pi / 2
  }
  const white = '#edeae1',
    stone = '#d6d4cc',
    warm = '#b7b5ad',
    blue = '#344d98',
    navy = '#0e1f63',
    ink = '#252839',
    metal = '#bbbfc7',
    lit = solid('#ffdd93')
  const hemi = add(new T.HemisphereLight(0xf6f8ff, 0xc1b6aa, 1.8))
  const sun = add(new T.DirectionalLight(0xfff8eb, 2.32), -7, 14, 6)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -13,
    right: 13,
    top: 13,
    bottom: -13,
    near: 0.1,
    far: 48,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.bias = -0.00024
  sun.shadow.normalBias = 0.018
  sun.shadow.radius = 3
  const rim = add(new T.DirectionalLight(0x9dbfff, 1.35), 5, 3, -6)
  let offset = 0
  const pickCam = cam.clone()
  R.autoClear = false
  R.setClearColor(0, 0)
  const groups = {}
  for (let id of [
    'home',
    'about',
    'skills',
    'map',
    'experience',
    'recognition',
    'education',
    'contact',
  ])
    groups[id] = add(new T.Group())
  function pose(a, b, c, d, e, f, fx = 0.5, fy = 0.5) {
    cam.position.set(a, b, c)
    cam.lookAt(d, e, f)
    cam.setViewOffset(w, h, (0.5 - fx) * w, (0.5 - fy) * h - offset, w, h)
    cam.updateProjectionMatrix()
  }
  function arch(parent, x, y, z, r, height, span, thick, color) {
    let q = new T.Shape(),
      a = span * 0.5
    q.moveTo(-a, 0)
    q.lineTo(-a, height)
    q.lineTo(a, height)
    q.lineTo(a, 0)
    q.lineTo(r, 0)
    q.lineTo(r, height - r - 0.18)
    q.absarc(0, height - r - 0.18, r, 0, pi, false)
    q.lineTo(-r, 0)
    q.closePath()
    let key = ['arch', r, height, span, thick].join()
    return make(
      (shapes[key] ??= new T.ExtrudeGeometry(q, {
        depth: thick,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        bevelSegments: 1,
        curveSegments: 24,
      })),
      color,
      x,
      y,
      z,
      parent
    )
  }
  root = groups.home
  const binding = add(new T.Group(), 0, 2.34, 0)
  // A continuous strip with a softly chamfered, elliptical cross section.
  const studio = tex(
    (g, w, h) => {
      const light = g.createLinearGradient(0, 0, 0, h)
      for (let [t, c] of [
        [0, '#7595fd'],
        [0.17, '#f4fbff'],
        [0.25, '#8daeff'],
        [0.31, '#273c87'],
        [0.45, '#030929'],
        [0.51, '#101c53'],
        [0.52, '#d5edff'],
        [0.57, '#8fa8fe'],
        [0.72, '#263f96'],
        [0.91, '#e3e6fc'],
        [1, '#ffffff'],
      ])
        light.addColorStop(t, c)
      g.fillStyle = light
      g.fillRect(0, 0, w, h)
      for (let i of [122, 414, 962, 1623, 1742]) {
        g.fillStyle = '#ffffff'
        g.fillRect(i, 80, 85, 510)
      }
    },
    2048,
    1024
  )
  studio.mapping = T.EquirectangularReflectionMapping
  const lacquer = new T.MeshStandardMaterial({
    color: 0x284bea,
    metalness: 0.83,
    roughness: 0.2,
    envMap: studio,
    envMapIntensity: 1.85,
  })
  const silver = new T.MeshStandardMaterial({
    color: 0xc8dbff,
    metalness: 0.95,
    roughness: 0.16,
    envMap: studio,
    envMapIntensity: 1.65,
  })
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 250 }, (_, i) => {
      let u = (i * pi * 2) / 250
      return V(
        0.73 * (sin(u) + 2 * sin(2 * u)),
        0.73 * (cos(u) - 2 * cos(2 * u)),
        0.84 * sin(3 * u)
      )
    }),
    true
  )
  const n = 420,
    segments = 48,
    f = path.computeFrenetFrames(n, true),
    verts = [],
    indices = [],
    geo = new T.BufferGeometry()
  const pow = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.63)
  for (let j = 0; j < n; j++) {
    const t = j / n,
      a = pi * 2 * t,
      p = path.getPointAt(t),
      across = f.normals[j].clone().applyAxisAngle(f.tangents[j], a * 2 + 0.4 * sin(3 * a)),
      up = V().crossVectors(across, f.tangents[j])
    for (let k = 0; k < segments; k++) {
      const v = (k * 2 * pi) / segments
      verts.push(
        ...p
          .clone()
          .addScaledVector(across, 0.52 * pow(cos(v)))
          .addScaledVector(up, 0.275 * pow(sin(v)))
          .toArray()
      )
    }
  }
  // The two silver edges go last, so the whole knot draws in two calls.
  const edges = [0, segments / 2]
  const faces = Array.from({ length: segments }, (_, k) => k).filter((k) => !edges.includes(k))
  for (const k of [...faces, ...edges]) {
    for (let j = 0; j < n; j++) {
      let a = j * segments,
        b = ((j + 1) % n) * segments,
        h = (k + 1) % segments
      indices.push(a + k, b + k, b + h, a + k, b + h, a + h)
    }
  }
  const seam = faces.length * n * 6
  geo.addGroup(0, seam, 0)
  geo.addGroup(seam, indices.length - seam, 1)
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  geo.center()
  const knot = new T.Mesh(geo, [lacquer, silver])
  knot.castShadow = knot.receiveShadow = true
  binding.add(knot)
  for (let j = 0; j < 4; j++)
    cylinder(j === 1 ? warm : white, 0, -0.46 + j * 0.108, 0, 3.28 - j * 0.16, 0.11, 128)
  shadow(0, -0.07, 0, 4.7, 3.7)
  const map = groups.map
  root = map
  const coords = [
    [-3.65, -3.18],
    [3.65, -3.18],
    [3.65, 2.43],
    [-3.65, 2.43],
  ]
  const deck = '#30394d',
    rail = '#a6b2ca',
    asphalt = '#121825'
  const glow = solid('#93dcff'),
    lightStrip = solid('#effaff')
  block(deck, 0, -0.37, 0, 17.84, 0.74, 13.64, 0.35)
  block('#566785', 0, -0.51, 0, 17.86, 0.06, 13.63, 0.03)
  block('#20283a', 0, 0.005, 0, 17.62, 0.07, 13.42, 0.035)
  for (let side of [-1, 1]) {
    block(rail, 0, 0.056, side * 6.58, 17.18, 0.045, 0.044)
    block(rail, 8.59 * side, 0.056, 0, 0.044, 0.045, 13.14)
  }
  const stations = [],
    rings = []
  coords.forEach(([x, z], i) => {
    const b = add(new T.Group(), x, 0, z)
    stations.push(b)
    shadow(x, 0.05, z, 5, 4.3)
    cylinder(deck, 0, 0.23, 0, 1.73, 0.35, 72, 1.73, b)
    cylinder(rail, 0, 0.42, 0, 1.73, 0.05, 72, 1.73, b)
    cylinder('#11192d', 0, 0.46, 0, 1.64, 0.07, 72, 1.64, b)
    const rim = make(new T.TorusGeometry(1.51, 0.031, 8, 72), glow, 0, 0.51, 0, b)
    rim.rotation.x = pi / 2
    rings.push(rim)
    const icon = add(new T.Group(), 0, 1.17, 0, b)
    icon.rotation.x = -0.84
    // The two exhibits in front of the first straight stay low enough to see over.
    if (i > 1) {
      icon.scale.setScalar(0.8)
      icon.position.y = 0.98
    }
    if (i === 0) {
      for (let j = 0; j < 3; j++) {
        const page = add(new T.Group(), 0.18 * (j - 1), 0, 0.21 * (j - 1), icon)
        page.rotation.z = (1 - j) * 0.26
        block(j === 2 ? white : lacquer, 0, 0, 0, 1.58, 2.15, 0.14, 0.068, page)
        if (j === 2)
          for (let k = 0; k < 4; k++)
            block(
              blue,
              k === 3 ? -0.21 : 0,
              0.46 - k * 0.31,
              0.08,
              k === 3 ? 0.66 : 1.1,
              0.105,
              0.04,
              0.018,
              page
            )
      }
    }
    if (i === 1) {
      for (let j = 0; j < 4; j++) {
        const height = [0.75, 1.35, 1.1, 2.04][j]
        block(
          j === 3 ? white : lacquer,
          (j - 1.5) * 0.6,
          -0.93 + height * 0.5,
          0,
          0.46,
          height,
          0.56,
          0.055,
          icon
        )
      }
    }
    if (i === 2) {
      block(lacquer, 0, 0, 0, 2.2, 2.1, 0.47, 0.22, icon)
      for (let j = 0; j < 2; j++)
        block(white, 0, 0, 0.32, 1.5, 0.46, 0.19, 0.065, icon).rotation.z = (j * pi) / 2
    }
    if (i === 3) {
      make(
        new T.TorusGeometry(1, 0.16, 16, 64),
        new T.MeshStandardMaterial({ color: '#dfe3ee', roughness: 0.62 }),
        0,
        0,
        0,
        icon
      )
      cylinder(lacquer, 0, 0, 0, 0.46, 0.4, 40, 0.46, icon).rotation.x = pi / 2
      for (let j = 0; j < 3; j++) {
        const a = j === 2 ? pi : j ? 1.38 : -1.38
        block(white, 0.64 * sin(a), 0.64 * cos(a), 0, 0.23, 0.76, 0.18, 0.07, icon).rotation.z =
          -a
      }
    }
  })
  // Centrepiece and track-side light bars
  cylinder(deck, 0, 0.18, 2.64, 0.96, 0.25, 56)
  const model = knot.clone()
  model.scale.setScalar(0.28)
  add(model, 0, 1.02, 2.64)
  for (let j = 0; j < 9; j++)
    block(
      j % 3 ? rail : glow,
      -7.47 + j * 0.16,
      0.06,
      2.57,
      0.069,
      0.025,
      2.65 - j * 0.17
    ).rotation.y = -0.21
  // Four entrances on one continuous road, with a hairpin at the eastern end.
  const CAR_SCALE = 0.56
  const vehicle = createCar({ lite: quality.current.name === 'lite' })
  const car = add(vehicle.group, -7.8, 0.08, -0.62)
  car.scale.setScalar(CAR_SCALE)
  shadow(0, 0.012, 0, 6, 3.4, car)
  const topZ = -0.62,
    bottomZ = 5.39,
    rightX = 7.32,
    r = 1.08
  const stops = [
    [-7.8, topZ],
    ...coords.map(([x, z]) => [x, z < 0 ? topZ : bottomZ]),
    [-7.82, bottomZ],
  ]
  const bend = new T.CurvePath()
  function seg(x, z, xx, zz) {
    bend.add(new T.LineCurve(new T.Vector2(x, z), new T.Vector2(xx, zz)))
  }
  seg(3.65, topZ, rightX - r, topZ)
  bend.add(new T.ArcCurve(rightX - r, topZ + r, r, -pi / 2, 0, false))
  seg(rightX, topZ + r, rightX, bottomZ - r)
  bend.add(new T.ArcCurve(rightX - r, bottomZ - r, r, 0, pi / 2, false))
  seg(rightX - r, bottomZ, 3.65, bottomZ)
  // The road is one ribbon along the driving line, with its markings painted in,
  // so the surface and the lines stay continuous through the bends.
  {
    const line = new T.CurvePath()
    line.add(new T.LineCurve(new T.Vector2(-8.62, topZ), new T.Vector2(3.65, topZ)))
    bend.curves.forEach((c) => line.add(c))
    line.add(new T.LineCurve(new T.Vector2(3.65, bottomZ), new T.Vector2(-8.62, bottomZ)))
    const length = line.getLength(),
      dash = 0.8,
      repeats = Math.round(length / dash / 4),
      steps = 420
    const surface = tex(
      (g, w, h) => {
        g.fillStyle = asphalt
        g.fillRect(0, 0, w, h)
        for (let i = 0; i < 9000; i++) {
          const tone = Math.random()
          g.fillStyle = tone > 0.5 ? '#ffffff0b' : '#00000026'
          g.fillRect(Math.random() * w, Math.random() * h, 2, 2)
        }
        // Worn tyre tracks, then edge lines and centre dashes.
        for (const track of [0.33, 0.67]) {
          const wear = g.createLinearGradient(0, h * (track - 0.09), 0, h * (track + 0.09))
          wear.addColorStop(0, '#00000000')
          wear.addColorStop(0.5, '#0000003a')
          wear.addColorStop(1, '#00000000')
          g.fillStyle = wear
          g.fillRect(0, h * (track - 0.09), w, h * 0.18)
        }
        g.fillStyle = '#aab6d4'
        for (const edge of [0.045, 0.94]) g.fillRect(0, h * edge, w, h * 0.017)
        g.fillStyle = '#e6e9f2'
        for (let i = 0; i < 4; i++)
          g.fillRect(((i + 0.25) * w) / 4, h * 0.488, w / 9, h * 0.024)
      },
      1024,
      512
    )
    surface.wrapS = T.RepeatWrapping
    surface.anisotropy = 8
    const verts = [],
      uvs = [],
      tris = []
    for (let i = 0; i <= steps; i++) {
      const at = i / steps,
        p = line.getPointAt(at),
        dir = line.getTangentAt(at)
      for (const side of [-1, 1]) {
        verts.push(p.x - dir.y * side * 0.68, 0.078, p.y + dir.x * side * 0.68)
        uvs.push(at * repeats, side > 0 ? 0 : 1)
      }
      if (i) tris.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i)
    }
    const ribbon = new T.BufferGeometry()
    ribbon.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    ribbon.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    ribbon.setIndex(tris)
    ribbon.computeVertexNormals()
    const street = make(
      ribbon,
      new T.MeshStandardMaterial({ map: surface, roughness: 0.93, side: T.DoubleSide })
    )
    street.castShadow = false
  }

  const card = $('#stop')
  let lastStop = -1
  $('#hideStop').addEventListener(
    'click',
    () => {
      card.hidden = true
      pins.forEach((p) => p.classList.remove('arrived'))
    },
    { signal }
  )
  let lastDistance = null,
    speed = 0
  function drive(progress, dt) {
    $('#groundsTitle').style.opacity = T.MathUtils.clamp((1.55 - progress) * 4, 0, 1)
    const d = Math.max(0, Math.min(4.999, progress - 1))
    const i = Math.floor(d),
      f = d - i,
      u = 0.46 * f + 0.54 * f * f * (3 - 2 * f)
    const [x0, z0] = stops[i],
      [x1, z1] = stops[i + 1]
    let cx = x0 + (x1 - x0) * u,
      cz = z0 + (z1 - z0) * u,
      heading = i < 2 ? 0 : -pi
    if (i === 2) {
      const v = bend.getPoint(u),
        dir = bend.getTangent(u)
      cx = v.x
      cz = v.y
      heading = -Math.atan2(Math.abs(dir.y), dir.x)
    }
    car.position.set(cx, 0.08, cz)
    car.rotation.y = heading
    const distance =
      i < 2 ? cx + 7.8 : 11.45 + (i === 2 ? u * bend.getLength() : bend.getLength() + 3.65 - cx)
    vehicle.wheels.forEach(
      (wheel) => (wheel.rotation.z = -distance / (vehicle.wheelRadius * CAR_SCALE))
    )
    const steer =
      i === 2
        ? Math.min(
            0.58,
            Math.abs(
              bend.getTangent(Math.min(1, u + 0.04)).angle() -
                bend.getTangent(Math.max(0, u - 0.04)).angle()
            )
          )
        : 0
    vehicle.frontAxles.forEach((axle) => (axle.rotation.y = -steer))
    // The car squats as it pulls away, dips and lights its brakes as it slows,
    // and leans out of the bend. Scrolling back up is reversing.
    const jump = lastDistance === null || app.reduce || Math.abs(distance - lastDistance) > 4
    const now = jump ? 0 : (distance - lastDistance) / Math.max(dt, 0.001)
    const smoothed = jump ? 0 : speed + (now - speed) * (1 - Math.exp(-dt * 9))
    const push = jump ? 0 : (smoothed - speed) / Math.max(dt, 0.001)
    lastDistance = distance
    speed = Math.abs(smoothed) < 0.004 ? 0 : smoothed
    const slowing = speed !== 0 && push * speed < -0.6
    const leaning = vehicle.react({
      pitch: T.MathUtils.clamp(push * 0.0022, -0.032, 0.032),
      roll: T.MathUtils.clamp(-steer * speed * 0.03, -0.05, 0.05),
      brake: slowing || (speed === 0 && lastStop >= 0) ? 1 : 0,
      reversing: speed < -0.05,
      night: dark,
      dt,
      still: jump,
    })
    updateStation(cx, cz, d - 1)
    return leaning || speed !== 0
  }
  function updateStation(cx, cz, position) {
    const near = stops.slice(1, 5).findIndex(([x, z]) => Math.hypot(x - cx, z - cz) < 1.42)
    const current = near >= 0 ? near : app.station(position, lastStop)
    if (current !== lastStop) {
      lastStop = current
      if (current < 0) card.hidden = true
      else app.showStop(current)
      pins.forEach((pin, j) => pin.classList.toggle('arrived', j === current))
    }
  }

  const ray = new T.Raycaster(),
    mouse = new T.Vector2()
  let active = -1
  function select(index) {
    if (index === active) return
    active = index
    pins.forEach((b, i) => b.classList.toggle('lit', i === index))
    canvas.style.cursor = index >= 0 ? 'pointer' : ''
    wake()
  }
  function hit(e) {
    const r = canvas.getBoundingClientRect()
    mouse.set(
      (2 * (e.clientX - r.left)) / r.width - 1,
      1 - (2 * (e.clientY - r.top)) / r.height
    )
    ray.setFromCamera(mouse, pickCam)
    let o = ray.intersectObjects(stations, true)[0]?.object
    while (o && o.parent !== map) o = o.parent
    return stations.indexOf(o)
  }
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (
        scene === 'map' &&
        Math.abs(travel - 3) < 0.04 &&
        !moving &&
        e.pointerType === 'mouse'
      )
        select(hit(e))
    },
    { signal }
  )
  canvas.addEventListener('pointerleave', () => select(-1), { signal })
  canvas.addEventListener(
    'click',
    (e) => {
      if (scene !== 'map' || moving || Math.abs(travel - 3) > 0.04) return
      let i = hit(e)
      if (i >= 0) {
        if (card.hidden) lastStop = -1
        app.jump(i + 4)
        wake()
      }
    },
    { signal }
  )
  stations.forEach((station, i) => mergeStatic(station, [rings[i]]))
  mergeStatic(map, [...stations, car, model])
  root = groups.about
  const desk = add(new T.Group(), 0, 0, -21.5)
  root = desk
  block('#cdc9bd', 0, 0.873, 0, 7.24, 0.169, 3.15, 0.048)
  block(white, 0, 0.935, 0, 7.285, 0.08, 3.21, 0.043)
  for (let s of [-1, 1]) block(stone, 2.93 * s, 0.44, 0, 0.43, 0.89, 2.85)
  shadow(0, 0.98, 0.1, 5.3, 3.9)
  const wall = tex(
    (g, w, h) => {
      g.scale(1.5, 1.5)
      w /= 1.5
      h /= 1.5
      let grad = g.createLinearGradient(0, 0, w, h)
      grad.addColorStop(0, '#0d205a')
      grad.addColorStop(0.5, '#5654f4')
      grad.addColorStop(1, '#efc1ec')
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 9; i++) {
        let j = i * 92
        let a = g.createLinearGradient(0, j - 166, 0, j + 300)
        a.addColorStop(0, i % 2 ? '#9888ff' : '#6ec6ff')
        a.addColorStop(0.48, '#243fca')
        a.addColorStop(1, '#0a1046')
        g.fillStyle = a
        g.beginPath()
        g.moveTo(0, 160 + j)
        g.bezierCurveTo(402, j + 300, 611, j - 372, w, j - 150)
        g.lineTo(w, h)
        g.lineTo(0, h)
        g.fill()
      }
      g.fillStyle = '#ffffff'
      g.font = '76px Georgia'
      g.textAlign = 'center'
      g.fillText('Shravan Dige', 512, 318)
      g.font = '22px Helvetica'
      g.fillText('Software   /   Applied AI', 512, 375)
      g.fillStyle = '#ffffff44'
      g.beginPath()
      g.roundRect(347, 577, 330, 62, 17)
      g.fill()
      for (let i = 0; i < 6; i++) {
        g.fillStyle = ['#77d2f9', '#fffbcf', '#ff805c', '#a2afef', '#86e59a', '#e3e2ef'][i]
        g.beginPath()
        g.roundRect(357 + i * 53, 586, 44, 44, 9)
        g.fill()
      }
      // The camera notch and the display's rounded top corners.
      g.fillStyle = '#050608'
      g.beginPath()
      g.roundRect(462, -12, 100, 32, 7)
      g.fill()
      g.beginPath()
      g.rect(0, 0, w, h)
      g.roundRect(0, 0, w, h + 40, 22)
      g.fill('evenodd')
    },
    1536,
    993
  )
  wall.anisotropy = 8
  const laptop = createLaptop({ env: studio, screen: wall })
  laptop.group.scale.setScalar(4.1 / LAPTOP_WIDTH)
  add(laptop.group, 0, 0.976, 0.06)
  for (let i = 0; i < 4; i++)
    block(
      [blue, white, navy, stone][i],
      -2.842,
      1.053 + i * 0.156,
      0.16,
      1,
      0.15,
      1.35,
      0.022
    ).rotation.y = 0.135 * i
  cylinder(white, 2.835, 1.284, -0.143, 0.283, 0.605, 36, 0.364)
  for (let i = 0; i < 11; i++) {
    let a = i * 2.4,
      o = ball(
        '#2f5b46',
        2.835 + 0.33 * cos(a),
        1.911 + 0.26 * cos(i * 4),
        -0.143 + 0.33 * sin(a),
        0.103
      )
    o.scale.set(1, 5, 1.12)
    o.rotation.z = -cos(a) * 0.69
    o.rotation.x = sin(a) * 0.69
  }
  // A continuous twisted band traced by nested elliptical orbits.
  const orbit = groups.contact,
    points = [],
    colors = []
  for (let i = 0; i < 96; i++) {
    const t = (i * pi) / 96
    const color = new T.Color('#234ae9').lerp(
      new T.Color('#b8ecff'),
      (0.5 + 0.5 * cos(4 * t + 0.5)) ** 3
    )
    for (let j = 0; j < 128; j++)
      for (let k of [j, j + 1]) {
        const u = (k * pi) / 64,
          r = 2.08 + 0.85 * cos(u) * cos(t) - 0.5 * sin(u) * sin(t)
        points.push(
          r * cos(2 * t),
          r * sin(2 * t),
          0.85 * cos(u) * sin(t) + 0.5 * sin(u) * cos(t) + 0.54 * sin(4 * t)
        )
        colors.push(color.r, color.g, color.b)
      }
  }
  const wire = new T.BufferGeometry()
  wire.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  wire.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  orbit.add(
    new T.LineSegments(
      wire,
      new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.87 })
    )
  )
  const ease = (k) => k * k * k * (10 + k * (-15 + 6 * k))
  const pins = [...document.querySelectorAll('#labels button')]
  for (const [i, b] of pins.entries()) {
    for (const type of ['mouseenter', 'focus'])
      b.addEventListener(type, () => select(i), { signal })
    for (const type of ['mouseleave', 'blur'])
      b.addEventListener(type, () => select(-1), { signal })
  }

  // Personal internship pass with a rounded enamel face and folded ribbon.
  root = groups.experience
  const hanger = add(new T.Group(), 0, 2.93, 0)
  const badge = add(new T.Group(), 0, -3.62, 0, hanger)
  function plaque(width, height, radius, depth, z, finish) {
    const s = new T.Shape(),
      a = width / 2,
      b = height / 2,
      r = radius
    s.moveTo(-a + r, -b)
    s.lineTo(a - r, -b)
    s.quadraticCurveTo(a, -b, a, -b + r)
    s.lineTo(a, b - r)
    s.quadraticCurveTo(a, b, a - r, b)
    s.lineTo(-a + r, b)
    s.quadraticCurveTo(-a, b, -a, b - r)
    s.lineTo(-a, -b + r)
    s.quadraticCurveTo(-a, -b, -a + r, -b)
    make(
      new T.ExtrudeGeometry(s, {
        depth,
        bevelThickness: 0.018,
        bevelSize: 0.019,
        bevelSegments: 4,
        curveSegments: 12,
      }),
      finish,
      0,
      0,
      z,
      badge
    )
  }
  plaque(4.08, 5.08, 0.25, 0.13, -0.095, silver)
  plaque(4.02, 5.02, 0.23, 0.04, 0.052, navy)
  const passFace = tex(
    (g, w, h) => {
      g.beginPath()
      g.roundRect(0, 0, w, h, 61)
      g.clip()
      g.fillStyle = '#f7f7f3'
      g.fillRect(0, 0, w, h)
      const field = g.createLinearGradient(30, 0, 850, 710)
      field.addColorStop(0, '#11194f')
      field.addColorStop(0.46, '#1634bb')
      field.addColorStop(1, '#406eff')
      g.fillStyle = field
      g.fillRect(0, 0, w, 688)
      g.save()
      g.beginPath()
      g.rect(0, 0, w, 688)
      g.clip()
      const filament = g.createLinearGradient(0, 0, w, 0)
      filament.addColorStop(0, '#7baeff')
      filament.addColorStop(0.37, '#efffff')
      filament.addColorStop(0.6, '#7aabff')
      filament.addColorStop(0.9, '#f7e6ff')
      g.strokeStyle = filament
      g.lineWidth = 3.6
      for (let j = 0; j < 32; j++) {
        let t = j / 31
        g.beginPath()
        g.moveTo(-40, 295 + t * 499)
        g.bezierCurveTo(380, 225 + t * 845, 558, 1020 - t * 890, 1090, 90 + 280 * t)
        g.stroke()
      }
      g.restore()
      const label = (text, x, y, font, color) => {
        g.fillStyle = color
        g.font = font
        g.fillText(text, x, y)
      }
      g.save()
      g.translate(73, 98)
      g.transform(1, -0.32, 0, 1, 0, 0)
      g.fillStyle = 'white'
      for (let j = 0; j < 3; j++) g.fillRect(j * 5, 23 * j, 79 - 10 * j, 15)
      g.restore()
      label('INTERN', 173, 127, '36px Menlo', 'white')
      label('2026', 832, 127, '42px Menlo', 'white')
      label('Shravan Dige', 65, 856, 'bold 113px Helvetica', '#101524')
      label('Flutter Developer Intern', 70, 941, '54px Helvetica', '#334266')
      g.fillStyle = '#bec4d2'
      g.fillRect(71, 1012, 882, 3)
      label('TYRANNIX', 70, 1105, 'bold 43px Helvetica', '#182447')
      label('MUMBAI', 72, 1175, '33px Menlo', '#51628a')
      label('18 MAY – 11 JUL', 630, 1175, '34px Menlo', '#344675')
      for (let i = 0; i < 8; i++) {
        g.fillStyle = '#2045d8'
        g.fillRect(632 + i * 41, 1060, 30, 47)
      }
    },
    1024,
    1280
  )
  print(passFace, 0, 0, 0.118, 4, 5, badge)
  const loop = make(new T.TorusGeometry(0.285, 0.054, 14, 56), silver, 0, 2.96, 0.03, badge)
  loop.rotation.y = 0.37
  block(silver, 0, 2.46, 0.155, 0.51, 0.56, 0.125, 0.058, badge)
  block(ink, 0, 2.45, 0.224, 0.335, 0.337, 0.016, 0.008, badge)
  cylinder(silver, 0, 2.43, 0.259, 0.112, 0.075, 44, 0.112, badge).rotation.x = pi / 2
  const ribbonTex = tex(
    (g, w, h) => {
      g.fillStyle = '#2345cc'
      g.fillRect(0, 0, w, h)
      for (let j = 0; j < w; j += 4) {
        g.fillStyle = j % 8 ? '#b9d4ff29' : '#0c174529'
        g.fillRect(j, 0, 1, h)
      }
      for (let j = 0; j < h; j += 6) {
        g.fillStyle = '#c8d8ff25'
        g.fillRect(0, j, w, 2)
      }
      for (const x of [10, w - 12]) {
        g.fillStyle = '#9fbcff'
        g.fillRect(x, 0, 2, h)
      }
    },
    256,
    1024
  )
  const fabric = new T.MeshStandardMaterial({
    map: ribbonTex,
    roughness: 0.75,
    side: T.DoubleSide,
  })
  const strap = new T.CatmullRomCurve3(
    [
      V(0, 3.21, 0.03),
      V(0.07, 3.77, 0.14),
      V(0.39, 4.07, -0.12),
      V(0.7, 3.94, -0.57),
      V(0.61, 3.05, -0.82),
      V(-0.14, 1.86, -0.83),
      V(-0.72, 2.55, -0.67),
      V(-0.43, 3.55, -0.34),
      V(0, 3.21, 0.03),
    ],
    true
  )
  const band = new T.PlaneGeometry(1, 1, 12, 112),
    attr = band.attributes.position
  for (let j = 0; j <= 112; j++) {
    const t = j / 112,
      mid = strap.getPointAt(t),
      tangent = strap.getTangentAt(t)
    const across = V(tangent.y, -tangent.x, 0)
      .normalize()
      .applyAxisAngle(tangent, 0.44 * sin(2 * pi * t))
    for (let i = 0; i <= 12; i++) {
      const pos = mid.clone().addScaledVector(across, (i / 12 - 0.5) * 0.45)
      attr.setXYZ(j * 13 + i, pos.x, pos.y, pos.z)
    }
  }
  band.computeVertexNormals()
  make(band, fabric, 0, 0, 0, badge)
  block(lacquer, 0, 3.39, 0.121, 0.48, 0.25, 0.133, 0.04, badge)
  // Four interlocking layers for the four skill groups.
  root = groups.skills
  const stack = add(new T.Group())
  stack.rotation.set(0.44, -0.58, 0)
  for (let j = 0; j < 4; j++) {
    const slab = add(new T.Group(), 0, (j - 1.5) * 1.09, 0, stack)
    slab.rotation.y = j * 0.12
    block(j === 3 ? lacquer : j % 2 ? metal : blue, 0, 0, 0, 3.86, 0.41, 3.86, 0.18, slab)
    block(glow, -1.13, 0, 1.93, 0.93, 0.046, 0.018, 0, slab)
    for (let k = 0; k <= j; k++)
      block(white, 1.53 - k * 0.17, 0, 1.93, 0.071, 0.088, 0.018, 0, slab)
  }
  root = groups.recognition
  const medal = add(new T.Group())
  medal.rotation.set(-0.18, -0.32, -0.16)
  for (let j = 0; j < 3; j++)
    cylinder(
      j === 1 ? lacquer : silver,
      0,
      0,
      j * 0.21,
      2.15 - j * 0.18,
      0.28,
      96,
      2.15 - j * 0.18,
      medal
    ).rotation.x = pi / 2
  cylinder(blue, 0, 0, 0.59, 1.69, 0.12, 96, 1.69, medal).rotation.x = pi / 2
  for (let j = 0; j < 48; j++) {
    const a = (j * pi) / 24
    block(
      white,
      1.48 * sin(a),
      1.48 * cos(a),
      0.67,
      0.025,
      j % 4 ? 0.09 : 0.21,
      0.034,
      0,
      medal
    ).rotation.z = -a
  }
  for (let j = 0; j < 3; j++)
    block(
      silver,
      0,
      0.37 - j * 0.39,
      0.78,
      1.94 - j * 0.41,
      0.24,
      0.22,
      0.06,
      medal
    ).rotation.z = 0.32
  root = groups.education
  const books = add(new T.Group())
  books.rotation.set(0.37, -0.44, -0.04)
  for (let j = 0; j < 4; j++) {
    const book = add(new T.Group(), 0, (j - 1.5) * 0.76, 0, books)
    book.rotation.y = [0.13, -0.18, 0.08, -0.25][j]
    const cover = [navy, lacquer, metal, blue][j]
    block(white, 0, 0, 0, 4.34, 0.53, 3.05, 0.06, book)
    for (const s of [-1, 1]) block(cover, 0, 0.311 * s, 0, 4.56, 0.11, 3.26, 0.045, book)
    block(cover, 0, 0, 1.53, 4.54, 0.717, 0.305, 0.139, book)
    for (let k of [-1.92, -1.72, 1.8]) block(white, k, 0, 1.683, 0.044, 0.56, 0.012, 0, book)
    const spine = tex(
      (g) => {
        g.fillStyle = j === 2 ? '#12235a' : '#fff'
        g.font = '46px Georgia'
        g.textAlign = 'center'
        g.fillText(
          ['Foundations', 'Computer Engineering', 'Business Analytics', 'Applied AI'][j],
          300,
          69
        )
      },
      600,
      100
    )
    print(spine, 0, 0, 1.692, 3.21, 0.53, book)
  }

  const clamp = (n) => Math.max(0, Math.min(1, n)),
    lerp = T.MathUtils.lerp
  const home = $('#home'),
    about = $('#about'),
    grounds = $('#map'),
    labels = $('#labels')
  let travel = null,
    odometer = null
  function framing(node) {
    const rect = node.getBoundingClientRect()
    const end =
      (phone && h < 680 ? 26 : 0) +
      node.querySelector('.intro').getBoundingClientRect().bottom -
      rect.top
    const bottom = rect.height - Math.max(49, h * 0.085)
    return { center: (bottom + end) / 2 / h, available: Math.max(0.24, (bottom - end) / h) }
  }
  // A pair of fine, twisted ribbons connects the three elevations.
  mergeStatic(desk, [laptop.group])
  for (const still of [hanger, stack, medal, books]) mergeStatic(still)
  const threads = add(new T.Group(), 0, 0, 0, world)
  let span = 0
  function weave(gap, z, anchors) {
    if (span === gap) return
    span = gap
    for (const line of threads.children) {
      line.geometry.dispose()
      line.material.dispose()
    }
    threads.clear()
    const paths = anchors.slice(0, -1).map((point, i) => {
      const end = anchors[i + 1],
        sign = i % 2 ? 1 : -1,
        // The first ribbon lands behind the open laptop, not across its screen.
        behind = i ? 0 : -2.7
      return [
        point.clone().add(V(0, -[2.45, 1.24, 1.86, 0.35, 2.86, 2.11, 1.63][i], 0)),
        point
          .clone()
          .lerp(end, 0.37)
          .add(V(sign * 0.7, 0, -0.3)),
        point
          .clone()
          .lerp(end, 0.58)
          .add(V(-sign * 1.65, 0, -0.55 + behind * 0.6)),
        point
          .clone()
          .lerp(end, 0.78)
          .add(V(sign * 0.64, 0, -0.5 + behind)),
        end.clone().add(V(0, 0, -0.4 + behind)),
      ]
    })
    for (const path of paths) {
      const curve = new T.CatmullRomCurve3(path)
      const vertices = [],
        colors = [],
        samples = 112,
        frames = curve.computeFrenetFrames(samples, false)
      for (let i = 0; i < 19; i++) {
        const r = i / 18 - 0.5
        const color = new T.Color('#2545dc').lerp(new T.Color('#9edfff'), (r + 0.5) ** 3)
        let prev
        for (let j = 0; j <= samples; j++) {
          const t = j / samples,
            angle = t * 5.8 + 0.27
          const v = curve
            .getPointAt(t)
            .addScaledVector(frames.normals[j], r * cos(angle) * 1.45)
            .addScaledVector(frames.binormals[j], r * sin(angle) * 1.45)
          if (prev) {
            vertices.push(...prev.toArray(), ...v.toArray())
            colors.push(...color.toArray(), ...color.toArray())
          }
          prev = v
        }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      threads.add(
        new T.LineSegments(
          g,
          new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })
        )
      )
    }
  }
  const order = [
    'home',
    'about',
    'skills',
    'map',
    'experience',
    'recognition',
    'education',
    'contact',
  ]
  const nodes = order.map((id) => $('#' + id))
  const aim = add(new T.Object3D())

  function layout() {
    const mobile = phone
    const scale = 0.37
    const frames = nodes.map((node, i) => (i === 3 ? null : framing(node)))
    const fit = (i, depth, width, height) =>
      mobile
        ? Math.max(height / frames[i].available, (width * h) / w)
        : Math.max(depth, ((width * h) / w) * 1.8)
    const distances = [
      fit(0, 14, 11.5, 10.9),
      fit(1, 13.4, 12.5, 8.5),
      fit(2, 14, 10, 10),
      0,
      fit(4, 14.9, 10.5, 11.8),
      fit(5, 12, 9.4, 8.2),
      fit(6, 13, 10.4, 9.3),
      fit(7, 12.2, 11.6, 10),
    ]
    const gap = Math.max(10.4, 0.55 * Math.max(...distances)),
      z = -gap * 0.39
    const anchors = order.map((_, i) => V(0, (3 - i) * gap, i < 3 ? z : i === 3 ? 0 : -z))
    weave(gap, z, anchors)
    order.forEach((id, i) => groups[id].position.copy(anchors[i]))
    groups.home.position.y -= 2.1
    groups.about.position.add(V(0, -2.1, 21.5))
    map.scale.setScalar(scale)
    const shots = anchors.map((pos, i) => ({
      pos: pos.clone(),
      r: distances[i],
      yaw: [0.075, 0.23, 0, 0, -0.09, 0.12, 0.09, 0][i],
      pitch: [0.11, 0.19, 0.09, 0, 0.085, 0.04, 0.09, 0][i],
      fx: mobile ? 0.5 : 0.728,
      fy: mobile ? frames[i]?.center : 0.5,
    }))
    const start = 1 - ease(initial)
    shots[0].r += start * 1.2
    shots[0].pitch += y * 0.022
    shots[0].yaw += x * 0.03
    // Centred between the header (or the buttons, on phones) and the footer.
    shots[0].fy -= mobile ? 0.002 : 0.014
    binding.rotation.set(
      -0.18 + y * 0.25 + 0.16 * start,
      0.09 + spin + turn + x * 0.28 + start * 0.7,
      0.24
    )
    binding.position.y = 2.86 + start * 0.32
    const passPhase = app.reduce ? 0 : Math.max(-1, Math.min(1, travel - 4))
    hanger.rotation.set(
      0.02 + (app.reduce ? 0 : y * 0.18),
      -0.34 + passPhase * 0.56 + (app.reduce ? 0 : x * 0.39),
      -0.11 + 0.16 * passPhase + (app.reduce ? 0 : x * 0.088)
    )
    hanger.position.x = 0.38
    // The laptop opens on the way down to the desk and shuts on the way back up.
    laptop.open(app.reduce ? 1 : ease(clamp((travel - 0.58) / 0.42)))
    const stackedMap = mobile && !(w >= 560 && h < 500 && w > h)
    const overview = stackedMap
      ? Math.max(56, (33 * h) / w)
      : Math.max(h < 500 ? 44 : 36, (54 * h) / w)
    const dist = overview * (1 - 0.2 * tracking.follow - 0.36 * tracking.zoom)
    const pitch =
      Math.atan2(0.853 - 0.27 / dist, Math.hypot(0.094, 0.504)) -
      0.06 * tracking.follow -
      0.12 * tracking.zoom
    shots[3] = {
      pos: V(tracking.x, 0.27 + tracking.zoom * 0.24, tracking.z).multiplyScalar(scale),
      r: Math.hypot(dist * 0.094, dist * 0.853 - 0.27, dist * 0.504) * scale,
      yaw: Math.atan2(0.094, 0.504),
      pitch,
      fx: stackedMap ? 0.5 : 0.686,
      fy: stackedMap ? 0.654 : h < 500 ? 0.545 : 0.49,
    }
    orbit.rotation.set(
      0.57 + (app.reduce ? 0 : clamp(7 - travel) * 0.58),
      -0.42,
      0.28 + clamp(7 - travel) * 1.2
    )
    return shots
  }
  function fly(t, shots) {
    const i = Math.min(shots.length - 2, Math.floor(t)),
      f = t - i,
      p = f * f * (3 - 2 * f),
      arc = Math.sin(pi * p) ** 2
    const a = shots[i],
      b = shots[i + 1],
      mix = (k) => lerp(a[k], b[k], p)
    const focus = a.pos.clone().lerp(b.pos, p)
    const yaw = mix('yaw') + 0.2 * arc * (i % 2 ? -1 : 1),
      pitch = mix('pitch') + 0.085 * arc
    const radius = mix('r') * (1 + 0.23 * arc)
    const eye = focus
      .clone()
      .add(
        V(radius * sin(yaw) * cos(pitch), radius * sin(pitch), radius * cos(yaw) * cos(pitch))
      )
    pose(...eye.toArray(), ...focus.toArray(), mix('fx'), mix('fy'))
    sun.position.copy(focus).add(V(-7, 14, 6))
    sun.target = aim
    aim.position.copy(focus)
    threads.visible = !app.reduce
    threads.children.forEach((line, j) => {
      line.visible = j === i && f > 0 && f < 1
      if (line.visible) line.material.opacity = 0.94 * ease(clamp(Math.min(f, 1 - f) * 4))
    })
  }
  // Follow the actual road position, including the curved section. Never
  // use the retained card as a zoom trigger between exhibits.
  const tracking = { x: 0, z: 0, follow: 0, zoom: 0 }
  function followCar(dt) {
    const follow = app.reduce ? 0 : ease(clamp((odometer - 1) / 0.94))
    const { x: cx, z: cz } = car.position
    let zoom = 0,
      offsetZ = 0
    for (const [i, [px, pz]] of coords.entries()) {
      const distance = Math.hypot(px - cx, stops[i + 1][1] - cz)
      const proximity = 1 - ease(clamp((distance - 0.24) / 3.05))
      zoom += proximity
      offsetZ += (pz - cz) * proximity
    }
    const desired = {
      follow,
      zoom: follow * zoom,
      x: follow * cx * (0.76 + 0.14 * zoom),
      z: follow * (cz * 0.52 + offsetZ * 0.36),
    }
    let settling = false
    for (const key of Object.keys(desired)) {
      const delta = desired[key] - tracking[key]
      if (app.reduce || Math.abs(delta) < 0.0005) tracking[key] = desired[key]
      else {
        tracking[key] += delta * (1 - Math.exp(-dt * (key === 'zoom' ? 8 : 12)))
        settling = true
      }
    }
    return settling
  }
  let spin = 0
  let running = false,
    shadowed = false
  function tick(now) {
    frame = 0
    // Only back-to-back frames say anything about speed.
    if (running && quality.measure(now - last)) size()
    running = false
    let dt = Math.min(0.06, (now - last) / 1000)
    last = now
    let a = app.reduce ? 1 : 1 - Math.exp(-dt * 6.8)
    initial = app.reduce ? 1 : Math.min(1, initial + dt * 0.63)
    x += (ax - x) * a
    y += (ay - y) * a
    turn += (rotation - turn) * a
    dark += (Number(app.dark) - dark) * a
    scene = app.state
    if (scene === 'os') return
    let unsettled = false
    R.clear()
    hemi.intensity = 1.75 - dark * 0.87
    sun.intensity = 2.39 - dark * 0.76
    rim.intensity = 1.25 + dark * 1.6
    sun.color.set(0xfff8eb).lerp(new T.Color('#a6b6ff'), dark)
    const rect = grounds.getBoundingClientRect()
    const target = app.travel ?? 0
    if (travel === null || app.reduce) travel = target
    travel += (target - travel) * (1 - Math.exp(-dt * 18))
    if (Math.abs(target - travel) < 0.001 || (target === 3 && Math.abs(travel - 3) < 0.01))
      travel = target
    else unsettled = true
    const rotating =
      !app.reduce &&
      !app.paused &&
      !drag &&
      travel < 0.96 &&
      !document.querySelector('dialog[open]')
    if (rotating) spin = (spin + (dt * 2 * pi) / 44) % (2 * pi)
    const reveal = app.reduce ? 1 : ease(clamp(1 - Math.abs(travel - 3) / 0.21))
    labels.style.opacity = reveal
    labels.style.visibility = reveal ? 'visible' : 'hidden'
    $('#groundsTitle').style.visibility = reveal ? 'visible' : 'hidden'
    const goal = app.progress
    if (odometer === null || app.reduce || Math.abs(travel - 3) > 0.2) odometer = goal
    odometer += (goal - odometer) * (1 - Math.exp(-dt * 14))
    if (Math.abs(odometer - goal) < 0.001) odometer = goal
    else unsettled = true
    if (drive(odometer, dt)) unsettled = true
    if (followCar(dt)) unsettled = true
    rings.forEach((ring, i) => {
      ring.material = lastStop === i ? lightStrip : glow
    })
    const shots = layout()
    if (!reveal || rect.bottom <= 0 || rect.top >= h) {
      card.hidden = true
      lastStop = -1
    }
    function draw(t) {
      order.forEach(
        (id, i) => (groups[id].visible = app.reduce ? i === t : Math.abs(i - t) < 0.96)
      )
      fly(t, shots)
      if (groups.map.visible) {
        if (app.progress <= 1) $('#groundsTitle').style.opacity = reveal
        if (reveal) {
          offset = rect.top
          projectPins()
          card.style.opacity = reveal
        }
      }
      const { shadows } = quality.current
      sun.shadow.intensity = shadows ? 1 : 0
      if (shadows || !shadowed) R.shadowMap.needsUpdate = shadowed = true
      R.render(world, cam)
    }
    if (app.reduce) {
      R.setScissorTest(true)
      nodes.forEach((node, i) => {
        const r = node.getBoundingClientRect()
        if (r.bottom <= 0 || r.top >= h) return
        R.setScissor(
          0,
          Math.max(0, h - r.bottom),
          w,
          Math.min(h, r.bottom) - Math.max(0, r.top)
        )
        offset = r.top
        draw(i)
      })
      R.setScissorTest(false)
    } else {
      offset = 0
      draw(travel)
    }
    function projectPins() {
      cam.updateMatrixWorld()
      pickCam.copy(cam)
      pins.forEach((pin, i) => {
        const b = stations[i],
          goal = active === i ? 0.08 : 0
        b.position.y += (goal - b.position.y) * a
        if (Math.abs(b.position.y - goal) > 0.001) unsettled = true
        const [xx, zz] = coords[i],
          // Pins 3 and 4 hang in front, clear of the car on the far straight.
          v = V(xx, i > 1 ? 0.45 : 3.05, i > 1 ? zz + 1.5 : zz)
            .multiplyScalar(map.scale.x)
            .project(cam)
        const left = (v.x + 1) * w * 0.5
        // Beside the card the board has faded out, so its pins go too.
        pin.style.visibility = !phone && !card.hidden && left < w * 0.39 ? 'hidden' : ''
        pin.style.left = left + 'px'
        pin.style.top = (1 - v.y) * h * 0.5 - offset + 'px'
      })
    }
    if (
      rotating ||
      moving ||
      unsettled ||
      initial < 1 ||
      Math.abs(x - ax) +
        Math.abs(y - ay) +
        Math.abs(turn - rotation) +
        Math.abs(Number(app.dark) - dark) >
        0.001
    ) {
      running = true
      wake()
    }
  }
  function wake() {
    if (!frame && !disposed) frame = requestAnimationFrame(tick)
  }
  function size() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    phone = w <= 780 || h > w
    const { name, sharpness } = quality.current
    canvas.dataset.quality = name
    R.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.8) * sharpness)
    R.setSize(w, h, false)
    cam.aspect = w / h
    wake()
  }
  canvas.onpointerdown = (e) => {
    if (scene === 'home') {
      canvas.setPointerCapture(e.pointerId)
      drag = [e.clientX, rotation]
    }
  }
  canvas.onlostpointercapture = () => {
    drag = null
    wake()
  }
  canvas.onpointermove = (e) => {
    if (drag && Math.abs(e.clientX - drag[0]) > 4) {
      rotation = drag[1] + (e.clientX - drag[0]) * 0.012
      wake()
    }
  }
  addEventListener(
    'pointermove',
    (e) => {
      if (
        !app.reduce &&
        e.pointerType === 'mouse' &&
        (scene === 'home' || scene === 'experience')
      ) {
        ax = e.clientX / w - 0.5
        ay = e.clientY / h - 0.5
        wake()
      }
    },
    { signal }
  )

  addEventListener('resize', size, { signal })
  size()
  // Build every shader now, so the first drive doesn't stutter.
  R.compile(world, cam)
  function dispose() {
    disposed = true
    cancelAnimationFrame(frame)
    listeners.abort()
    world.traverse((o) => {
      o.geometry?.dispose()
      for (const m of [o.material].flat())
        if (m) {
          m.map?.dispose()
          m.dispose()
        }
    })
    studio.dispose()
    vehicle.dispose()
    R.dispose()
    R.forceContextLoss()
    canvas.remove()
  }
  return {
    wake,
    dispose,
    resetStop() {
      if (card.hidden) lastStop = -1
      wake()
    },
  }
}
