import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Figure } from '../figure.jsx'

// THE KIT: crowds (first built for Dunkirk's Mole, docs/films/dunkirk.md).
//
// A Figure is ~35 meshes, so a queue of a hundred of them is thousands of
// draw calls. A crowd here is one draw call per pose:
//
//   <BakedCrowd figure={...} items={[{ pos, ry, s, tint }]} />
//       mounts one hidden Figure in that pose, bakes it into a single geometry
//       (vertex colours from each part's material), then draws every item as
//       an instance of it. Each instance breathes and now and then shifts its
//       weight, staggered by its index, in the vertex shader.
//       `decorate(root)` may add meshes to the posed Figure before it is baked;
//       `cell` (metres) decimates the baked geometry (see decimate()).
//   <LowCrowd items={...} color hat skin />
//       the same idea for people far enough away to be specks: a ~60 triangle
//       body, head and helmet.
//
// Both take items in the parent's frame. `tint` multiplies the baked colours
// (a little variety in a khaki queue). Static apart from the shader, so they
// cost nothing on the CPU per frame.

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _v = new THREE.Vector3()
const _s = new THREE.Vector3()
const _c = new THREE.Color()

// Bake every mesh under `root` into one geometry in root's own frame.
export function bakeMeshes(root) {
  root.updateMatrixWorld(true)
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert()
  const parts = []
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.material) return
    let g = o.geometry.clone()
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    if (!g.index) g = g.toNonIndexed()
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    const col = o.material.color || _c.set('#888888')
    const n = g.attributes.position.count
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    parts.push(g)
  })
  const indexed = parts.filter((g) => g.index)
  const merged = mergeGeometries(indexed.length === parts.length ? parts : parts.map((g) => (g.index ? g.toNonIndexed() : g)))
  parts.forEach((g) => g.dispose())
  return merged
}

// A standard material that breathes per instance. uTime is driven by the
// component that owns it.
export function crowdMaterial({ sway = 1, roughness = 0.9 } = {}) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness: 0 })
  const uniforms = { uTime: { value: 0 }, uSway: { value: sway } }
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime
    shader.uniforms.uSway = uniforms.uSway
    shader.vertexShader = 'uniform float uTime;\nuniform float uSway;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = float(gl_InstanceID) * 1.731;
        float br = sin(uTime * 1.3 + ph);
        transformed.y *= 1.0 + 0.007 * br * uSway;
        // the odd shift of weight: a slow lean that comes and goes
        float lean = sin(uTime * 0.21 + ph * 2.1) * max(0.0, sin(uTime * 0.07 + ph)) * 0.035 * uSway;
        transformed.x += lean * transformed.y;
      #endif`
    )
  }
  mat.userData.uniforms = uniforms
  mat.customProgramCacheKey = () => 'crowd-breathe'
  return mat
}

function setInstances(mesh, items) {
  const tinted = items.some((it) => it.tint)
  items.forEach((it, i) => {
    const s = it.s ?? 1
    _e.set(0, it.ry ?? 0, it.rz ?? 0)
    _q.setFromEuler(_e)
    _v.set(it.pos[0], it.pos[1], it.pos[2])
    _s.set(s, s, s)
    _m.compose(_v, _q, _s)
    mesh.setMatrixAt(i, _m)
    if (tinted) mesh.setColorAt(i, _c.set(it.tint || '#ffffff'))
  })
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  mesh.computeBoundingSphere()
}

function InstancedCrowd({ geometry, items, sway = 1, roughness }) {
  const ref = useRef()
  const mat = useMemo(() => crowdMaterial({ sway, roughness }), [sway, roughness])
  useEffect(() => () => mat.dispose(), [mat])
  useLayoutEffect(() => { if (ref.current) setInstances(ref.current, items) }, [items, geometry])
  useFrame(({ clock }) => { mat.userData.uniforms.uTime.value = clock.elapsedTime })
  if (!items.length) return null
  return <instancedMesh ref={ref} args={[geometry, mat, items.length]} frustumCulled={false} />
}

// Vertex clustering: snap every vertex to a grid of `cell` metres, average
// what lands in each cell (position and colour), drop the triangles that
// collapse. O(n), done once per pose. A Figure is ~14k triangles; at 2.5 cm
// it keeps its silhouette at a tenth of that.
export function decimate(geo, cell = 0.025) {
  const src = geo.index ? geo.toNonIndexed() : geo
  const p = src.attributes.position, c = src.attributes.color
  const cells = new Map(), sums = [], tris = []
  const idOf = (i) => {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const k = Math.round(x / cell) + ',' + Math.round(y / cell) + ',' + Math.round(z / cell)
    let id = cells.get(k)
    if (id === undefined) { id = sums.length; cells.set(k, id); sums.push([0, 0, 0, 0, 0, 0, 0]) }
    const s = sums[id]
    s[0] += x; s[1] += y; s[2] += z; s[6]++
    if (c) { s[3] += c.getX(i); s[4] += c.getY(i); s[5] += c.getZ(i) }
    return id
  }
  for (let i = 0; i < p.count; i += 3) {
    const a = idOf(i), b = idOf(i + 1), d = idOf(i + 2)
    if (a !== b && b !== d && a !== d) tris.push(a, b, d)
  }
  const pos = new Float32Array(sums.length * 3), col = new Float32Array(sums.length * 3)
  sums.forEach((s, i) => {
    pos[i * 3] = s[0] / s[6]; pos[i * 3 + 1] = s[1] / s[6]; pos[i * 3 + 2] = s[2] / s[6]
    col[i * 3] = s[3] / s[6]; col[i * 3 + 1] = s[4] / s[6]; col[i * 3 + 2] = s[5] / s[6]
  })
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  if (c) out.setAttribute('color', new THREE.BufferAttribute(col, 3))
  out.setIndex(tris)
  out.computeVertexNormals()
  if (src !== geo) src.dispose()
  return out
}

export function BakedCrowd({ figure, items, sway = 1, decorate, cell = 0 }) {
  const src = useRef()
  const [geo, setGeo] = useState(null)
  const key = JSON.stringify(figure)
  useEffect(() => {
    if (!src.current) return undefined
    if (decorate) decorate(src.current)
    let g = bakeMeshes(src.current)
    if (cell > 0) { const d = decimate(g, cell); g.dispose(); g = d }
    setGeo(g)
    return () => g.dispose()
  }, [key, cell])
  return (
    <>
      {!geo && <group ref={src} visible={false}><Figure {...figure} breathe={false} /></group>}
      {geo && <InstancedCrowd geometry={geo} items={items} sway={sway} />}
    </>
  )
}

// ~60 triangles: legs, a body that widens to the shoulders, a head, a helmet.
export function lowFigureGeometry({ color = '#4e4a36', hat = '#3f4636', skin = '#9c7c66', legs } = {}) {
  const parts = []
  const add = (g, col, x, y, z, sx = 1, sy = 1, sz = 1) => {
    g = g.index ? g.toNonIndexed() : g
    g.scale(sx, sy, sz); g.translate(x, y, z)
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    const c = new THREE.Color(col)
    const n = g.attributes.position.count
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    parts.push(g)
  }
  const legC = legs || '#' + new THREE.Color(color).multiplyScalar(0.7).getHexString()
  add(new THREE.CylinderGeometry(0.15, 0.12, 0.84, 6, 1), legC, 0, 0.42, 0, 1, 1, 0.7)
  add(new THREE.CylinderGeometry(0.23, 0.17, 0.62, 7, 1), color, 0, 1.15, 0, 1, 1, 0.62)
  add(new THREE.SphereGeometry(0.1, 6, 4), skin, 0, 1.56, 0.01)
  add(new THREE.CylinderGeometry(0.17, 0.19, 0.06, 8, 1), hat, 0, 1.62, 0, 1, 1, 1.08)
  add(new THREE.SphereGeometry(0.12, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 1.63, 0, 1, 0.65, 1.05)
  const g = mergeGeometries(parts)
  parts.forEach((p) => p.dispose())
  return g
}

// A man at 40 to 300 m: two legs with daylight between them, a body that
// widens to the shoulders, a head, a tin hat (brim disc and dome). ~90
// triangles. pose 'sit' folds the legs forward and drops the body.
export function speckFigureGeometry({ color = '#6e6448', hat = '#555c4a', skin = '#9a7a64', legs, pose = 'stand' } = {}) {
  const parts = []
  const add = (g, col, rx = 0) => {
    g = g.index ? g.toNonIndexed() : g
    if (rx) g.rotateX(rx)
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    const c = new THREE.Color(col), n = g.attributes.position.count, arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    parts.push(g)
  }
  const legC = legs || '#' + new THREE.Color(color).multiplyScalar(0.82).getHexString()
  const sit = pose === 'sit'
  const hip = sit ? 0.22 : 0.84
  for (const x of [-0.075, 0.075]) {
    if (sit) add(new THREE.BoxGeometry(0.12, 0.13, 0.62).translate(x, 0.1, 0.28), legC)
    else add(new THREE.BoxGeometry(0.11, 0.84, 0.15).translate(x, 0.42, 0), legC)
  }
  const torso = new THREE.BoxGeometry(0.3, 0.6, 0.2)
  const tp = torso.attributes.position
  for (let i = 0; i < tp.count; i++) if (tp.getY(i) > 0) { tp.setX(i, tp.getX(i) * 1.42); tp.setZ(i, tp.getZ(i) * 1.1) }
  torso.translate(0, hip + 0.3, sit ? -0.04 : 0)
  if (sit) torso.rotateX(0.18)
  add(torso, color)
  add(new THREE.OctahedronGeometry(0.1, 0).scale(0.85, 1.05, 0.95).translate(0, hip + 0.72, 0.01), skin)
  add(new THREE.CylinderGeometry(0.165, 0.165, 0.02, 7, 1).translate(0, hip + 0.8, 0), hat)
  add(new THREE.ConeGeometry(0.115, 0.09, 7, 1).translate(0, hip + 0.85, 0), hat)
  const g = mergeGeometries(parts)
  parts.forEach((x) => x.dispose())
  return g
}

export function LowCrowd({ items, sway = 0.6, kind = 'low', pose = 'stand', ...look }) {
  const geo = useMemo(() => (kind === 'speck' ? speckFigureGeometry({ ...look, pose }) : lowFigureGeometry(look)), [kind, pose, look.color, look.hat, look.skin, look.legs]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => geo.dispose(), [geo])
  return <InstancedCrowd geometry={geo} items={items} sway={sway} roughness={0.95} />
}
