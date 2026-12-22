import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Join every fixed mesh under `root` that shares a material into one, so the
 * scene looks the same but asks far less of the graphics chip. Anything that
 * moves or changes on its own goes in `keep`, and is left alone with its children.
 */
export function mergeStatic(root, keep = []) {
  root.updateWorldMatrix(true, true)
  const toRoot = root.matrixWorld.clone().invert()
  const batches = new Map()

  function collect(parent) {
    for (const child of parent.children) {
      if (keep.includes(child)) continue
      collect(child)
      const { material } = child
      // Transparent surfaces need their own place in the drawing order.
      if (!child.isMesh || child.children.length || Array.isArray(material)) continue
      if (material.transparent || child.matrixWorld.determinant() < 0) continue
      const key = [material.uuid, child.castShadow, child.receiveShadow].join()
      batches.set(key, [...(batches.get(key) ?? []), child])
    }
  }
  collect(root)

  for (const meshes of batches.values()) {
    if (meshes.length < 2) continue
    const [{ material, castShadow, receiveShadow }] = meshes
    const parts = meshes.map((mesh) => {
      const { attributes, index } = mesh.geometry
      const part = new T.BufferGeometry()
      for (const name of material.map ? ['position', 'normal', 'uv'] : ['position', 'normal'])
        part.setAttribute(name, attributes[name].clone())
      part.setIndex(
        index ? index.clone() : Array.from({ length: attributes.position.count }, (_, i) => i)
      )
      return part.applyMatrix4(toRoot.clone().multiply(mesh.matrixWorld))
    })
    const merged = new T.Mesh(mergeGeometries(parts), material)
    Object.assign(merged, { castShadow, receiveShadow })
    meshes.forEach((mesh) => mesh.removeFromParent())
    root.add(merged)
  }
}
