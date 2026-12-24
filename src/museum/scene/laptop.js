import * as T from 'three'
import { mergeStatic } from './merge'

/**
 * A silver 16-inch MacBook Pro, modelled in code at its real size in
 * centimetres, standing on y = 0 and facing +z. `open(0)` shuts the lid and
 * `open(1)` leans it back to its working angle. `screen` is the display texture.
 */

const WIDTH = 35.57
const DEPTH = 24.81
const BASE = 1.16
const LID = 0.44
const SHUT = Math.PI / 2
const LEAN = -0.33

// Key widths in key units, back row first. Every row adds up to 14.5.
const ROWS = [
  [1.5, ...Array(12).fill(1), 1],
  [...Array(13).fill(1), 1.5],
  [1.5, ...Array(13).fill(1)],
  [1.75, ...Array(11).fill(1), 1.75],
  [2.25, ...Array(10).fill(1), 2.25],
  [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 1],
]
const KEY = 1.9
const LEGENDS = [
  ['esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', ''],
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'delete'],
  ['tab', ...'QWERTYUIOP[]\\'],
  ['caps lock', ..."ASDFGHJKL;'", 'return'],
  ['shift', ...'ZXCVBNM,./', 'shift'],
  ['fn', 'control', 'option', 'command', '', 'command', 'option', '◀', '', '▶'],
]
/** The arrow keys are half height, with up and down sharing one place. */
const isArrow = (row, i) => row === 5 && i > 6

// The Apple logo, drawn in a 24 by 24 box.
const APPLE =
  'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701'

function logoTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const g = canvas.getContext('2d')
  g.scale(20, 20)
  g.translate(0.8, 0.8)
  g.fillStyle = '#ffffff'
  g.fill(new Path2D(APPLE))
  const texture = new T.CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

/** Calls `each` with the row, index, width and centre of every key, in key units. */
function eachKey(each) {
  ROWS.forEach((row, j) => {
    let x = 0
    row.forEach((units, i) => {
      each({ j, i, units, x: x + units / 2, y: j + 0.5 })
      x += units
    })
  })
}

/** Every key's lettering in one picture, laid just above the keycaps. */
function legendTexture() {
  const unit = 128
  const canvas = document.createElement('canvas')
  canvas.width = 14.5 * unit
  canvas.height = 6 * unit
  const g = canvas.getContext('2d')
  g.fillStyle = g.strokeStyle = '#e9ecf4'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  eachKey(({ j, i, x, y }) => {
    const label = LEGENDS[j][i]
    const arrow = isArrow(j, i)
    const long = label.length > 1
    g.font = `500 ${arrow ? 26 : long ? 27 : 50}px "Instrument Sans Variable", Helvetica, sans-serif`
    g.fillText(label, x * unit, (y + (arrow ? 0.24 : 0)) * unit)
    if (arrow && !label) {
      g.fillText('▲', x * unit, (y - 0.22) * unit)
      g.fillText('▼', x * unit, (y + 0.24) * unit)
    }
    // Touch ID.
    if (j === 0 && i === 13) {
      g.lineWidth = 4
      g.beginPath()
      g.arc(x * unit, y * unit, 34, 0, Math.PI * 2)
      g.stroke()
    }
  })
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** The drilled holes of one speaker, dark on clear. */
function speakerTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 768
  const g = canvas.getContext('2d')
  g.fillStyle = '#26282d'
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 10; x++) {
      g.beginPath()
      g.arc(7 + x * 12 + (y % 2) * 6, 6 + y * 12, 3.3, 0, Math.PI * 2)
      g.fill()
    }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function outline(width, height, radius) {
  const a = width / 2
  const b = height / 2
  const shape = new T.Shape()
  shape.moveTo(-a + radius, -b)
  shape.absarc(a - radius, -b + radius, radius, -Math.PI / 2, 0)
  shape.absarc(a - radius, b - radius, radius, 0, Math.PI / 2)
  shape.absarc(-a + radius, b - radius, radius, Math.PI / 2, Math.PI)
  shape.absarc(-a + radius, -b + radius, radius, Math.PI, Math.PI * 1.5)
  return shape
}

export function createLaptop({ env, screen }) {
  const group = new T.Group()
  const lid = new T.Group()

  const silver = new T.MeshStandardMaterial({
    color: '#cbccce',
    metalness: 0.4,
    roughness: 0.36,
    envMap: env,
    envMapIntensity: 0.7,
  })
  const trackpad = new T.MeshStandardMaterial({ color: '#b9babd', roughness: 0.5 })
  const grille = new T.MeshStandardMaterial({ color: '#8f9195', roughness: 0.8 })
  const well = new T.MeshStandardMaterial({ color: '#0b0c0f', roughness: 0.8 })
  const keycap = new T.MeshStandardMaterial({ color: '#23252b', roughness: 0.6 })
  const glass = new T.MeshStandardMaterial({ color: '#050608', roughness: 0.3 })
  const display = new T.MeshBasicMaterial({ map: screen })

  /** A rounded plate, `thick` along its own z, with softened edges. */
  function plate(parent, material, width, height, thick, radius, bevel = 0) {
    const geometry = new T.ExtrudeGeometry(
      outline(width - bevel * 2, height - bevel * 2, radius),
      {
        depth: thick - bevel * 2,
        bevelEnabled: bevel > 0,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 3,
        curveSegments: 10,
      }
    ).translate(0, 0, bevel)
    const mesh = new T.Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  /** The same plate lying flat, its underside at height `y`. */
  function flat(material, x, y, z, width, depth, thick, radius, bevel) {
    const mesh = plate(group, material, width, depth, thick, radius, bevel)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, y, z)
    return mesh
  }

  flat(silver, 0, 0.08, 0, WIDTH, DEPTH, BASE - 0.08, 1.1, 0.16)
  // Feet, so the body floats just off the desk.
  for (const x of [-14, 14]) for (const z of [-9, 9]) flat(well, x, 0, z, 2, 2, 0.12, 0.9)

  const back = -DEPTH / 2
  const wellZ = back + 7.9
  flat(well, 0, BASE - 0.01, wellZ, 14.5 * KEY + 0.4, 6 * KEY + 0.4, 0.03, 0.5)
  const keyboard = 14.5 * KEY
  eachKey(({ j, i, units, x, y }) => {
    const cap = (z, depth) =>
      flat(
        keycap,
        x * KEY - keyboard / 2,
        BASE + 0.02,
        z,
        units * KEY - 0.24,
        depth,
        0.12,
        Math.min(0.24, depth / 3),
        0.03
      )
    const z = wellZ + (y - 3) * KEY
    if (!isArrow(j, i)) return cap(z, KEY - 0.24)
    cap(z + KEY * 0.22, KEY * 0.42)
    if (i === 8) cap(z - KEY * 0.22, KEY * 0.42)
  })
  /** A picture lying on the body, with clear areas around its marks. */
  function decal(map, x, y, z, width, depth) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(width, depth),
      new T.MeshStandardMaterial({ map, roughness: 0.7, transparent: true, depthWrite: false })
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    group.add(mesh)
  }
  decal(legendTexture(), 0, BASE + 0.155, wellZ, keyboard, 6 * KEY)
  const holes = speakerTexture()
  for (const side of [-1, 1]) decal(holes, side * 15.9, BASE + 0.015, wellZ, 2, 6 * KEY + 0.2)
  // A fine groove around the trackpad, then the pad itself.
  flat(grille, 0, BASE - 0.015, DEPTH / 2 - 5.5, 16.14, 9.74, 0.03, 0.65)
  flat(trackpad, 0, BASE - 0.01, DEPTH / 2 - 5.5, 16, 9.6, 0.03, 0.6)
  // The scoop for lifting the lid, and the ports along both sides.
  flat(grille, 0, BASE - 0.2, DEPTH / 2 - 0.3, 5.2, 0.7, 0.22, 0.3)
  for (const [side, z, length] of [
    // Card slot, USB-C and HDMI on the right. MagSafe, two USB-C and headphones on the left.
    [1, -2.6, 2.4],
    [1, -5.8, 0.9],
    [1, -8.6, 1.5],
    [-1, -9.4, 1.7],
    [-1, -7, 0.9],
    [-1, -5.2, 0.9],
    [-1, -3.4, 0.36],
  ]) {
    const port = plate(group, well, length, 0.32, 0.04, 0.15)
    port.rotation.y = (side * Math.PI) / 2
    port.position.set(side * (WIDTH / 2 - 0.02), BASE * 0.55, z)
  }
  // The cooling vent that runs along the back edge.
  const vent = plate(group, well, 26, 0.3, 0.04, 0.14)
  vent.rotation.y = Math.PI
  vent.position.set(0, BASE * 0.6, back + 0.02)

  // The lid is built upright, screen towards +z, turning on its bottom edge.
  lid.position.set(0, BASE + 0.14, back + 0.1)
  plate(lid, silver, WIDTH, DEPTH, LID, 1.1, 0.12).position.set(0, DEPTH / 2, -LID)
  plate(lid, glass, WIDTH - 0.4, DEPTH - 0.4, 0.05, 1).position.set(0, DEPTH / 2, -0.02)
  const picture = new T.Mesh(new T.PlaneGeometry(34.5, 22.3), display)
  picture.position.set(0, DEPTH - 0.6 - 11.15, 0.06)
  lid.add(picture)
  // Polished into the back of the lid, upright when the laptop is open.
  const logo = new T.Mesh(
    new T.PlaneGeometry(6.2, 6.2),
    new T.MeshStandardMaterial({
      color: '#5d6067',
      metalness: 0.7,
      roughness: 0.2,
      envMap: env,
      envMapIntensity: 0.6,
      map: logoTexture(),
      transparent: true,
      depthWrite: false,
    })
  )
  logo.rotation.y = Math.PI
  logo.position.set(0, DEPTH / 2, -LID - 0.02)
  logo.receiveShadow = true
  lid.add(logo)
  group.add(lid)

  const hinge = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 27, 20), well)
  hinge.rotation.z = Math.PI / 2
  hinge.position.set(0, BASE - 0.12, back + 0.38)
  group.add(hinge)

  mergeStatic(lid)
  mergeStatic(group, [lid])

  return {
    group,
    lid,
    picture,
    open(amount) {
      lid.rotation.x = SHUT + (LEAN - SHUT) * amount
      // The display wakes once there is room to see it.
      display.color.setScalar(Math.max(0, Math.min(1, (amount - 0.15) / 0.45)))
    },
  }
}

/** The width of the real thing, for scaling it to a scene. */
export const LAPTOP_WIDTH = WIDTH
