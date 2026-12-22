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
  ROWS.forEach((row, j) => {
    let x = -7.25
    for (const units of row) {
      const z = wellZ + (j - 2.5) * KEY
      flat(
        keycap,
        (x + units / 2) * KEY,
        BASE + 0.02,
        z,
        units * KEY - 0.24,
        KEY - 0.24,
        0.1,
        0.2
      )
      x += units
    }
  })
  for (const side of [-1, 1])
    flat(grille, side * 15.9, BASE - 0.01, wellZ, 2, 6 * KEY + 0.2, 0.025, 0.3)
  flat(trackpad, 0, BASE - 0.01, DEPTH / 2 - 5.5, 16, 9.6, 0.03, 0.6)
  // The scoop for lifting the lid, and the ports on the right-hand side.
  flat(grille, 0, BASE - 0.2, DEPTH / 2 - 0.3, 5.2, 0.7, 0.22, 0.3)
  for (const [z, length] of [
    [-8.6, 1.5],
    [-5.6, 0.9],
    [-1.6, 2.4],
  ]) {
    const port = plate(group, well, length, 0.32, 0.04, 0.15)
    port.rotation.y = Math.PI / 2
    port.position.set(WIDTH / 2 - 0.02, BASE * 0.55, z)
  }

  // The lid is built upright, screen towards +z, turning on its bottom edge.
  lid.position.set(0, BASE + 0.14, back + 0.1)
  plate(lid, silver, WIDTH, DEPTH, LID, 1.1, 0.12).position.set(0, DEPTH / 2, -LID)
  plate(lid, glass, WIDTH - 0.4, DEPTH - 0.4, 0.05, 1).position.set(0, DEPTH / 2, -0.02)
  const picture = new T.Mesh(new T.PlaneGeometry(34.5, 22.3), display)
  picture.position.set(0, DEPTH - 0.6 - 11.15, 0.06)
  lid.add(picture)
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
    open(amount) {
      lid.rotation.x = SHUT + (LEAN - SHUT) * amount
      // The display wakes once there is room to see it.
      display.color.setScalar(Math.max(0, Math.min(1, (amount - 0.15) / 0.45)))
    },
  }
}

/** The width of the real thing, for scaling it to a scene. */
export const LAPTOP_WIDTH = WIDTH
