import React, { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { paintBadge } from './mementoTextures.js'
import { BADGES } from './content.js'

// MEMENTO: the two cars on the lot, nose to the wall (references
// public/stills/memento/arrival.jpg).
//
//   the Chevrolet   Teddy's: a boxy dark grey sedan, a formal roofline, a
//                   chrome bumper, three red tail lights a side
//   the Jaguar XJ8  black, long and low, its trunk lid up, a cardboard box in
//                   the trunk
//
// Each body is a side profile extruded across the car's width (a car is a
// silhouette first). Car-local frame: the nose at u = 0 (toward the wall, -z),
// the tail at u = len (+z, toward you), x across, y up; the group sits at the
// nose. `env` is the lot's reflection map (Lot.jsx), so the paint, glass and
// chrome catch the sky and the pale wall.

// A profile in (u, y), extruded `w` across x and centred. `segs` rounds the
// edges more finely; `taper(u)` narrows the body along its length (1 = full).
function profileGeo(draw, w, bevel = 0.03, { segs = 2, taper, inset = false } = {}) {
  const s = new THREE.Shape()
  draw(s)
  // inset: the bevel rounds inside the profile instead of growing it
  const g = new THREE.ExtrudeGeometry(s, {
    depth: w - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: inset ? -bevel : 0, bevelSegments: segs, curveSegments: 14,
  })
  g.rotateY(-Math.PI / 2)
  g.translate(w / 2 - bevel, 0, 0)
  if (taper) {
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * taper(p.getZ(i)))
  }
  g.computeVertexNormals()
  return g
}
// The XJ8 narrows into its round tail and, a little, into its nose.
const jagTaper = (u) => 1 - 0.11 * Math.pow(Math.max(0, (u - 3.8) / 1.3), 2) - 0.05 * Math.pow(Math.max(0, (0.7 - u) / 0.7), 2)
// The boot lid: a shell, crowned across and curving down at its trailing
// edge into the tail; hinged at u = 0 (the foot of the rear window).
function lidGeo(len, w) {
  const nx = 28, ny = 18
  const pos = [], idx = []
  for (let i = 0; i <= nx; i++) {
    const u = i / nx
    for (let j = 0; j <= ny; j++) {
      const v = j / ny - 0.5
      const edge = Math.pow(Math.max(0, (u - 0.62) / 0.38), 2)
      const x = v * w * (1 - 0.1 * u * u) * (1 - 0.06 * edge)
      const y = 0.055 * (1 - 4 * v * v) - edge * 0.24 - Math.pow(Math.abs(2 * v), 6) * 0.05
      const z = u * len - edge * 0.06
      pos.push(x, y, z)
      if (i < nx && j < ny) { const a = i * (ny + 1) + j, b = a + ny + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
function useGeo(make, deps) {
  const g = useMemo(make, deps) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => g.dispose(), [g])
  return g
}

function useCarMats(env, paint) {
  return useOwned(() => {
    const m = {
      paint: new THREE.MeshStandardMaterial({ color: paint.color, roughness: paint.rough, metalness: paint.metal, envMap: env, envMapIntensity: paint.env ?? 1 }),
      glass: new THREE.MeshStandardMaterial({ color: '#10151a', roughness: 0.05, metalness: 0.85, envMap: env, envMapIntensity: 0.85 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#b9bec0', roughness: 0.22, metalness: 1, envMap: env, envMapIntensity: 0.62 }),
      tyre: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.9 }),
      under: new THREE.MeshStandardMaterial({ color: '#0d0d0e', roughness: 0.9 }),
      red: new THREE.MeshStandardMaterial({ color: '#b3121a', roughness: 0.25, metalness: 0.1, emissive: '#6a0508', emissiveIntensity: 0.35, envMap: env, envMapIntensity: 0.6 }),
      amber: new THREE.MeshStandardMaterial({ color: '#d0621c', roughness: 0.25, emissive: '#5a2006', emissiveIntensity: 0.3, envMap: env, envMapIntensity: 0.6 }),
      plate: new THREE.MeshStandardMaterial({ color: '#d8d6cc', roughness: 0.6 }),
      trim: new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.55 }),
    }
    // an array (so useOwned disposes every material) that also carries the map
    return Object.assign(Object.values(m), { m })
  }, [env, paint.color]).m
}

function Wheel({ u, x, r = 0.35, w = 0.22, mats, cap = true }) {
  return (
    <group position={[x, r, u]} rotation={[0, 0, Math.PI / 2]}>
      <mesh material={mats.tyre} castShadow><cylinderGeometry args={[r, r, w, 22]} /></mesh>
      {cap && <mesh material={mats.chrome} position={[0, Math.sign(x) * (w / 2 + 0.004), 0]}><cylinderGeometry args={[r * 0.56, r * 0.6, 0.02, 20]} /></mesh>}
      <mesh material={mats.trim} position={[0, Math.sign(x) * (w / 2 + 0.012), 0]}><cylinderGeometry args={[r * 0.14, r * 0.14, 0.02, 10]} /></mesh>
    </group>
  )
}

function Badge({ text, font, w, h, pos, rot = [0, 0, 0] }) {
  const tex = useOwned(() => makePaintedTexture(512, Math.round(512 * h / w), (c) => paintBadge(c, text, font)), [text, font])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.25, metalness: 0.6, depthWrite: false }), [tex])
  return <mesh position={pos} rotation={rot} material={mat}><planeGeometry args={[w, h]} /></mesh>
}

// ------------------------------------------------------------------ the Chevrolet
export function Chevrolet({ pos, env }) {
  const L = 5.35, W = 1.96
  const mats = useCarMats(env, { color: '#3a3e44', rough: 0.36, metal: 0.35, env: 0.6 })
  const body = useGeo(() => profileGeo((s) => {
    s.moveTo(0.06, 0.27)
    s.lineTo(0.62, 0.27); s.lineTo(0.62, 0.36)
    s.absarc(1.05, 0.36, 0.43, Math.PI, 0, true)
    s.lineTo(1.48, 0.27); s.lineTo(3.57, 0.27); s.lineTo(3.57, 0.36)
    s.absarc(4.0, 0.36, 0.43, Math.PI, 0, true)
    s.lineTo(4.43, 0.27); s.lineTo(5.24, 0.27)
    s.lineTo(5.3, 0.4); s.lineTo(5.31, 0.62); s.lineTo(5.29, 0.93)
    s.lineTo(5.08, 0.975); s.lineTo(3.92, 0.99)
    s.lineTo(1.86, 0.98); s.lineTo(0.15, 0.91)
    s.lineTo(0.05, 0.84); s.lineTo(0.0, 0.58); s.lineTo(0.0, 0.33)
    s.closePath()
  }, W, 0.035), [])
  // the greenhouse: glass, and the formal roof over it
  const glass = useGeo(() => profileGeo((s) => {
    s.moveTo(1.9, 0.96); s.lineTo(2.62, 1.37); s.lineTo(3.5, 1.4); s.lineTo(3.98, 0.97); s.closePath()
  }, 1.66, 0.02), [])
  const roof = useGeo(() => profileGeo((s) => {
    s.moveTo(2.58, 1.35); s.lineTo(3.52, 1.38); s.lineTo(3.53, 1.43); s.lineTo(2.62, 1.41); s.closePath()
  }, 1.74, 0.02), [])
  // the wide C pillars of a formal roof, one each side
  const cPillar = useGeo(() => profileGeo((s) => {
    s.moveTo(3.18, 0.97); s.lineTo(3.98, 0.97); s.lineTo(3.52, 1.41); s.lineTo(3.24, 1.4); s.closePath()
  }, 0.05, 0.01), [])
  const tailX = [-0.84, -0.66, -0.48]
  const rear = L - 0.015
  return (
    <group position={pos}>
      <mesh geometry={body} material={mats.paint} castShadow receiveShadow />
      <mesh geometry={glass} material={mats.glass} castShadow />
      <mesh geometry={roof} material={mats.paint} castShadow />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={cPillar} material={mats.paint} position={[s * 0.83, 0, 0]} />
          {/* the B pillar and the drip rail */}
          <mesh material={mats.paint} position={[s * 0.82, 1.17, 2.98]} rotation={[0.05, 0, 0]}><boxGeometry args={[0.05, 0.42, 0.08]} /></mesh>
          <mesh material={mats.chrome} position={[s * 0.85, 1.375, 3.05]}><boxGeometry args={[0.02, 0.02, 0.98]} /></mesh>
          {/* the chrome strip down the flank and the wheel-arch trim */}
          <mesh material={mats.chrome} position={[s * (W / 2 + 0.004), 0.69, L / 2]}><boxGeometry args={[0.01, 0.025, L - 0.4]} /></mesh>
        </group>
      ))}
      {/* the rear: three red lenses a side between chrome bars, the plate,
          the bumper, the lettering on the deck lid's face */}
      {[-1, 1].map((s) => tailX.map((x, i) => (
        <group key={s + ':' + i}>
          <mesh material={mats.red} position={[s * -x, 0.7, rear]}><boxGeometry args={[0.165, 0.13, 0.03]} /></mesh>
          <mesh material={mats.chrome} position={[s * -(x - 0.092), 0.7, rear + 0.004]}><boxGeometry args={[0.016, 0.15, 0.03]} /></mesh>
        </group>
      )))}
      <mesh material={mats.chrome} position={[0, 0.7, rear + 0.002]}><boxGeometry args={[1.82, 0.012, 0.03]} /></mesh>
      <mesh material={mats.chrome} position={[0, 0.775, rear + 0.002]}><boxGeometry args={[1.82, 0.012, 0.03]} /></mesh>
      <mesh material={mats.plate} position={[0, 0.66, rear + 0.01]}><boxGeometry args={[0.31, 0.16, 0.01]} /></mesh>
      <mesh material={mats.trim} position={[0, 0.66, rear + 0.005]}><boxGeometry args={[0.34, 0.19, 0.01]} /></mesh>
      <Badge text={BADGES.chevrolet} font="700 46px 'Josefin Sans', Arial, sans-serif" w={0.5} h={0.06} pos={[0, 0.865, rear + 0.008]} />
      {/* the bumper: chrome, a rubber strip, the guards */}
      <mesh material={mats.chrome} position={[0, 0.41, L + 0.04]} castShadow><boxGeometry args={[W + 0.02, 0.22, 0.14]} /></mesh>
      <mesh material={mats.trim} position={[0, 0.43, L + 0.115]}><boxGeometry args={[W - 0.1, 0.05, 0.02]} /></mesh>
      {[-0.5, 0.5].map((x) => <mesh key={x} material={mats.trim} position={[x, 0.41, L + 0.13]}><boxGeometry args={[0.1, 0.2, 0.04]} /></mesh>)}
      <mesh material={mats.chrome} position={[0, 0.42, -0.04]}><boxGeometry args={[W + 0.02, 0.2, 0.12]} /></mesh>
      {/* underneath, so the gap under the sills is dark */}
      <mesh material={mats.under} position={[0, 0.2, L / 2]}><boxGeometry args={[W - 0.2, 0.14, L - 0.5]} /></mesh>
      {[[1.05, -1], [1.05, 1], [4.0, -1], [4.0, 1]].map(([u, s]) => <Wheel key={u + ':' + s} u={u} x={s * (W / 2 - 0.12)} mats={mats} />)}
    </group>
  )
}

// ------------------------------------------------------------------ the Jaguar
export function Jaguar({ pos, env, trunkOpen = 1.48 }) {
  const L = 5.08, W = 1.84
  const mats = useCarMats(env, { color: '#08090b', rough: 0.24, metal: 0.1, env: 0.3 })
  const card = useOwned(() => new THREE.MeshStandardMaterial({ color: '#a57f52', roughness: 0.95 }), [])
  const inside = useOwned(() => new THREE.MeshStandardMaterial({ color: '#141312', roughness: 0.95 }), [])
  const deckU = 4.3, lipU = 4.98
  // the body with the trunk well open (full width), long and low, round at the tail
  const body = useGeo(() => profileGeo((s) => {
    s.moveTo(0.08, 0.3)
    s.lineTo(0.62, 0.3); s.lineTo(0.62, 0.36)
    s.absarc(1.0, 0.36, 0.39, Math.PI, 0, true)
    s.lineTo(1.39, 0.3); s.lineTo(3.48, 0.3); s.lineTo(3.48, 0.36)
    s.absarc(3.87, 0.36, 0.39, Math.PI, 0, true)
    s.lineTo(4.26, 0.3); s.lineTo(4.92, 0.3)
    s.quadraticCurveTo(5.07, 0.33, 5.08, 0.52)
    s.quadraticCurveTo(5.08, 0.74, lipU, 0.8)
    s.lineTo(lipU - 0.05, 0.56); s.lineTo(deckU + 0.04, 0.56)
    s.lineTo(deckU, 0.86)
    s.lineTo(2.02, 0.86)
    s.quadraticCurveTo(0.9, 0.84, 0.2, 0.74)
    s.quadraticCurveTo(0.02, 0.68, 0.0, 0.52)
    s.lineTo(0.02, 0.36)
    s.closePath()
  }, W, 0.1, { segs: 5, taper: jagTaper, inset: true }), [])
  // the trunk's sides, up to the beltline, so the well is a cavity
  const cheek = useGeo(() => profileGeo((s) => {
    s.moveTo(deckU - 0.02, 0.55); s.lineTo(lipU - 0.03, 0.55)
    s.quadraticCurveTo(5.07, 0.74, lipU, 0.8)
    s.quadraticCurveTo(4.8, 0.86, deckU - 0.02, 0.87)
    s.closePath()
  }, 0.07, 0.02), [])
  const glass = useGeo(() => profileGeo((s) => {
    s.moveTo(2.04, 0.85); s.lineTo(2.86, 1.3); s.lineTo(3.56, 1.32); s.lineTo(4.28, 0.86); s.closePath()
  }, 1.6, 0.03), [])
  const roof = useGeo(() => profileGeo((s) => {
    s.moveTo(2.83, 1.29); s.lineTo(3.58, 1.31); s.lineTo(3.56, 1.355); s.lineTo(2.88, 1.34); s.closePath()
  }, 1.66, 0.025), [])
  // the lid: a curved shell hinged at the foot of the rear window, swung up
  const lid = useGeo(() => lidGeo(0.86, W - 0.16), [])
  const lidMat = useOwned(() => { const m = mats.paint.clone(); m.side = THREE.DoubleSide; return m }, [mats.paint])
  // the tail lamps: big rounded wedges wrapping each rear corner
  const lampRear = useGeo(() => new RoundedBoxGeometry(0.36, 0.16, 0.05, 3, 0.03), [])
  const lampSide = useGeo(() => new RoundedBoxGeometry(0.2, 0.14, 0.05, 3, 0.03), [])
  const lampLow = useGeo(() => new RoundedBoxGeometry(0.3, 0.05, 0.05, 2, 0.02), [])
  const rear = L
  return (
    <group position={pos}>
      <mesh geometry={body} material={mats.paint} castShadow receiveShadow />
      {[-1, 1].map((s) => <mesh key={s} geometry={cheek} material={mats.paint} position={[s * (W / 2 - 0.1) * 0.96, 0, 0]} />)}
      <mesh geometry={glass} material={mats.glass} castShadow />
      <mesh geometry={roof} material={mats.paint} castShadow />
      {/* the well: dark carpet, and the cardboard box in it */}
      <mesh material={inside} position={[0, 0.57, (deckU + lipU) / 2]}><boxGeometry args={[W - 0.2, 0.02, lipU - deckU - 0.06]} /></mesh>
      <group position={[0.18, 0.58, 4.62]} rotation={[0, 0.12, 0]}>
        <mesh material={card} position={[0, 0.17, 0]} castShadow><boxGeometry args={[0.6, 0.34, 0.42]} /></mesh>
        {/* the flaps, folded open */}
        <mesh material={card} position={[0, 0.35, 0.27]} rotation={[-1.1, 0, 0]}><boxGeometry args={[0.58, 0.01, 0.2]} /></mesh>
        <mesh material={card} position={[0.36, 0.35, 0]} rotation={[0, 0, -1.05]}><boxGeometry args={[0.2, 0.01, 0.4]} /></mesh>
      </group>
      {/* the lid, up */}
      <group position={[0, 0.88, deckU + 0.02]} rotation={[-trunkOpen, 0, 0]}>
        <mesh geometry={lid} material={lidMat} castShadow />
      </group>
      {/* the struts */}
      {[-1, 1].map((s) => <mesh key={s} material={mats.chrome} position={[s * 0.72, 1.05, deckU + 0.14]} rotation={[-0.35, 0, 0]}><cylinderGeometry args={[0.008, 0.008, 0.42, 6]} /></mesh>)}
      {/* the tail lights: red over amber, wrapping the corners */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <group position={[s * 0.55, 0.64, rear - 0.012]} rotation={[0, s * 0.18, 0]}>
            <mesh geometry={lampRear} material={mats.red} />
            <mesh geometry={lampLow} material={mats.amber} position={[s * 0.02, -0.1, 0.002]} />
          </group>
          <group position={[s * 0.79, 0.635, rear - 0.2]} rotation={[0, s * 1.2, 0]}>
            <mesh geometry={lampSide} material={mats.red} />
          </group>
        </group>
      ))}
      <mesh material={mats.chrome} position={[0, 0.79, lipU + 0.02]}><boxGeometry args={[1.2, 0.018, 0.02]} /></mesh>
      <mesh material={mats.plate} position={[0, 0.55, rear + 0.005]}><boxGeometry args={[0.3, 0.15, 0.01]} /></mesh>
      <Badge text={BADGES.jaguar} font="600 44px 'Josefin Sans', Arial, sans-serif" w={0.3} h={0.04} pos={[-0.55, 0.47, rear - 0.02]} />
      <Badge text={BADGES.xj8} font="700 52px 'Josefin Sans', Arial, sans-serif" w={0.12} h={0.04} pos={[0.6, 0.47, rear - 0.02]} />
      {/* the bumper, body coloured with a chrome line */}
      <mesh material={mats.paint} position={[0, 0.4, rear - 0.02]} castShadow><boxGeometry args={[W - 0.06, 0.16, 0.14]} /></mesh>
      <mesh material={mats.chrome} position={[0, 0.43, rear + 0.052]}><boxGeometry args={[W - 0.3, 0.014, 0.01]} /></mesh>
      <mesh material={mats.under} position={[0, 0.22, L / 2]}><boxGeometry args={[W - 0.24, 0.14, L - 0.5]} /></mesh>
      {[[1.0, -1], [1.0, 1], [3.87, -1], [3.87, 1]].map(([u, s]) => <Wheel key={u + ':' + s} u={u} x={s * (W / 2 - 0.13)} r={0.34} mats={mats} />)}
    </group>
  )
}
