import * as T from 'three'

/**
 * The band of fine lines that leads from one section's object to the next.
 *
 * All seven legs share one wave: each swings to the opposite side from the last
 * and leaves its object in the direction the previous leg arrived, so the line
 * reads as continuous. A leg gathers to a thread behind the object at each end
 * and makes a single half turn between them. A light runs down it with the scroll.
 */
const STRANDS = 26
const SAMPLES = 128
const SWING = 1.7
const WIDTH = 1.6

// Where each leg leaves its object, and where it arrives behind or inside the
// next one, measured from the centre of each.
const LEAVE = [
  [0, -2.45, 0],
  [0, -1.24, 0],
  [0, -1.7, 0],
  [0, -0.35, 0],
  [0.38, -2.6, -0.3],
  [0, -1.9, -0.2],
  [0, -1.5, 0],
]
const ARRIVE = [
  // Down behind the open laptop, to below the desk top.
  [0, -3, -3.1],
  // Down behind the stack.
  [0, 0.6, -2.5],
  // Under the far edge of the project board.
  [0, -2.9, -4.2],
  [0.38, -0.7, -1.1],
  [0, 0.3, -0.5],
  [0, 0.4, -2.3],
  // Into the open middle of the wire loop.
  [0, 0.5, -0.4],
]

const vertexShader = /* glsl */ `
  attribute float along;
  attribute float strand;
  varying float vAlong;
  varying float vStrand;
  void main() {
    vAlong = along;
    vStrand = strand;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const fragmentShader = /* glsl */ `
  uniform float head;
  uniform float night;
  uniform float opacity;
  varying float vAlong;
  varying float vStrand;
  void main() {
    // The outer strands trail a little, so the light arrives as a slanted front.
    float at = vAlong + (vStrand - 0.5) * 0.09;
    float light = exp(-pow((at - head) / 0.085, 2.0));
    float drawn = 1.0 - smoothstep(head - 0.03, head + 0.12, at);
    vec3 deep = mix(vec3(0.02, 0.05, 0.42), vec3(0.03, 0.1, 0.95), night);
    vec3 pale = mix(vec3(0.05, 0.17, 0.75), vec3(0.2, 0.55, 1.0), night);
    vec3 spark = mix(vec3(0.02, 0.2, 1.0), vec3(0.55, 0.82, 1.0), night);
    vec3 color = mix(mix(deep, pale, pow(vStrand, 2.2)), spark, light * 0.85);
    gl_FragColor = vec4(color, opacity * min(1.0, 0.34 + 0.6 * drawn + 0.55 * light));
    #include <colorspace_fragment>
  }
`

function buildLeg(from, to, side) {
  const middle = (t) =>
    new T.Vector3(
      T.MathUtils.lerp(from.x, to.x, t) + side * SWING * Math.sin(Math.PI * t),
      T.MathUtils.lerp(from.y, to.y, t),
      // Settle to the far depth early, so the band is already behind what it meets.
      T.MathUtils.lerp(from.z, to.z, T.MathUtils.smoothstep(t, 0, 0.62))
    )
  const forward = new T.Vector3(0, 0, 1)
  const rows = []
  for (let j = 0; j <= SAMPLES; j++) {
    const t = j / SAMPLES
    const centre = middle(t)
    const tangent = middle(Math.min(1, t + 0.004))
      .sub(middle(Math.max(0, t - 0.004)))
      .normalize()
    // A frame held square to the visitor. It can't flip, so the band never pinches.
    const across = new T.Vector3().crossVectors(tangent, forward).normalize()
    const depth = new T.Vector3().crossVectors(across, tangent)
    const turn = side * (-0.62 + Math.PI * T.MathUtils.smoothstep(t, -0.1, 1.05))
    across.multiplyScalar(Math.cos(turn)).addScaledVector(depth, Math.sin(turn))
    rows.push({ centre, across, width: 0.05 + WIDTH * Math.sin(Math.PI * t) ** 0.7 })
  }

  const position = []
  const along = []
  const strand = []
  for (let i = 0; i < STRANDS; i++) {
    const s = i / (STRANDS - 1)
    for (let j = 0; j < SAMPLES; j++)
      for (const k of [j, j + 1]) {
        const { centre, across, width } = rows[k]
        position.push(...centre.clone().addScaledVector(across, (s - 0.5) * width))
        along.push(k / SAMPLES)
        strand.push(s)
      }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geometry.setAttribute('along', new T.Float32BufferAttribute(along, 1))
  geometry.setAttribute('strand', new T.Float32BufferAttribute(strand, 1))
  return geometry
}

export function createRibbon() {
  const group = new T.Group()
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { head: { value: 0 }, night: { value: 1 }, opacity: { value: 1 } },
    transparent: true,
    depthWrite: false,
  })

  return {
    group,
    /** Lay the band through `anchors`, the centre of every section's object. */
    weave(anchors) {
      group.children.forEach((leg) => leg.geometry.dispose())
      group.clear()
      LEAVE.forEach((leave, i) => {
        const from = anchors[i].clone().add(new T.Vector3(...leave))
        const to = anchors[i + 1].clone().add(new T.Vector3(...ARRIVE[i]))
        group.add(new T.LineSegments(buildLeg(from, to, i % 2 ? -1 : 1), material))
      })
    },
    /** Show the leg being travelled, `at` 0 to 1 of the way along it. */
    show(leg, at, night) {
      group.children.forEach((line, j) => {
        line.visible = j === leg && at > 0 && at < 1
      })
      material.uniforms.head.value = -0.12 + at * 1.24
      material.uniforms.night.value = night
      material.uniforms.opacity.value = T.MathUtils.smoothstep(Math.min(at, 1 - at), 0, 0.2)
    },
  }
}
