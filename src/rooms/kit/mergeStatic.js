import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// THE KIT: merge a built set of static meshes into one mesh per material
// (first built for Dunkirk's Moonstone, ~1,400 draw calls down to a few dozen).
//
// A room authored as many small boxes (frames, stiles, rails, panels) is easy
// to write and expensive to draw: every box is its own draw call. Once the
// room has mounted, mergeStatic(root) walks it, groups every visible mesh by
// material (and by its shadow flags), bakes each group's world transforms into
// one geometry in root's frame, adds the merged meshes to root and hides the
// originals. Hidden objects cost nothing to render.
//
// Leave out anything that moves, animates, is touched or swaps material: put
// it under a group with userData.dynamic = true and the walk skips that whole
// subtree. Returns an undo that removes the merged meshes, disposes their
// geometry and shows the originals again (for unmount or a rebuild).

const KEEP = ['position', 'normal', 'uv']

function prep(g, m) {
  let geo = g.index ? g.toNonIndexed() : g.clone()
  for (const k of Object.keys(geo.attributes)) if (!KEEP.includes(k)) geo.deleteAttribute(k)
  if (!geo.attributes.normal) geo.computeVertexNormals()
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2))
  geo.morphAttributes = {}
  geo.applyMatrix4(m)
  return geo
}

export function mergeStatic(root, { minGroup = 2 } = {}) {
  root.updateMatrixWorld(true)
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert()
  const groups = new Map()
  const walk = (o) => {
    if (o.userData?.dynamic || o.userData?.merged) return
    if (o.visible === false) return
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry && o.material && !Array.isArray(o.material)) {
      const key = o.material.uuid + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + o.renderOrder
      if (!groups.has(key)) groups.set(key, { material: o.material, cast: o.castShadow, receive: o.receiveShadow, order: o.renderOrder, meshes: [] })
      groups.get(key).meshes.push(o)
    }
    for (const c of o.children) walk(c)
  }
  walk(root)
  const added = [], hidden = []
  const m = new THREE.Matrix4()
  for (const grp of groups.values()) {
    if (grp.meshes.length < minGroup) continue
    const parts = grp.meshes.map((o) => prep(o.geometry, m.multiplyMatrices(inv, o.matrixWorld)))
    const merged = mergeGeometries(parts)
    parts.forEach((p) => p.dispose())
    if (!merged) continue
    const mesh = new THREE.Mesh(merged, grp.material)
    mesh.castShadow = grp.cast; mesh.receiveShadow = grp.receive; mesh.renderOrder = grp.order
    mesh.userData.merged = true
    root.add(mesh)
    added.push(mesh)
    for (const o of grp.meshes) { o.visible = false; hidden.push(o) }
  }
  return function undo() {
    for (const mesh of added) { root.remove(mesh); mesh.geometry.dispose() }
    for (const o of hidden) o.visible = true
  }
}
