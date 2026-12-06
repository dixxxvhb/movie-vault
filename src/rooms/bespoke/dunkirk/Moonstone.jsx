import React, { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import Touchable from '../../Touchable.jsx'
import { Figure } from '../../figure.jsx'
import { standardMat } from '../../materials.js'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { mergeStatic } from '../../kit/mergeStatic.js'
import { Scrap } from '../../kit/notes.jsx'
import { houseLevel } from '../../houseLights.js'
import { paintTeak, paintHullSide, paintTransom, paintLifeRing, paintEnsign, paintChart, paintCanvasTop, paintRecordNote } from './dunkirkTextures.js'
import { BOAT_NAME, WORDS, RECORD, RECORD_LABEL } from './content.js'
import Clocks from './Clocks.jsx'
import Centrepiece from './LogBook.jsx'
import Game from './Game.jsx'
import { startGlide } from './Glide.jsx'
import {
  BOAT, hullHalfBreadth, sheerAt, WHEELHOUSE_Y, SALOON_Y, COACHROOF_TOP, HOOD_TOP, WHEELHOUSE, SALOON,
  COMPANION, MAST, HATCH, LADDER, ENSIGN, CHART, SOLDIER, DAWSON, PETER, DOOR, BENCH,
} from './zones.js'

// DUNKIRK: THE ROOM. Mr. Dawson's motor yacht, the Moonstone, mid-Channel
// (docs/films/dunkirk.md; references public/stills/dunkirk/room, boats, deck,
// hull, peter). A 1930s British motor yacht: white hull with sheer and flare,
// teak decks, a varnished mahogany wheelhouse with big framed windows under a
// white roof, the mast and its rigging, brass at the wheel, the binnacle and
// the bell, the saloon down three steps under the coachroof, the cockpit aft
// with the red ensign.
//
// Authored in boat-local coordinates (bow toward -z, main deck y = 0) inside
// a group at BOAT. The boat never moves; the sea rolls around her (Sea.jsx).

const GUN = 0.12            // bulwark height above the deck edge
const KEEL = (z) => {       // depth of the keel below the deck line
  if (z < -5) { const t = Math.min(1, (-5 - z) / 3); return -1.45 + 0.5 * Math.pow(t, 1.4) }
  if (z > 6) { const t = Math.min(1, (z - 6) / 2); return -1.45 + 0.42 * t * t }
  return -1.45
}
// fullness of the section: V and flared at the bow, round-bilged amidships
const FULL = (z) => (z < -2.5 ? 1.12 + 1.48 * Math.pow(Math.max(0, (z + 8) / 5.5), 1.3) : z > 5 ? 2.6 - 0.3 * Math.min(1, (z - 5) / 3) : 2.6)
const V_LO = -1.45, V_HI = 0.46

function stations() {
  const zs = []
  for (let i = 0; i <= 64; i++) {
    const u = i / 64
    zs.push(-8 + 16 * (u < 0.45 ? Math.pow(u / 0.45, 1.25) * 0.45 : u))
  }
  return zs
}
const SEC = 14

// one side of the hull (s = +1 starboard, -1 port); top = gunwale
function hullSideGeometry(s) {
  const zs = stations()
  const pos = [], uv = [], idx = []
  zs.forEach((z, i) => {
    const B = hullHalfBreadth(z), G = sheerAt(z) + GUN, K = KEEL(z), n = FULL(z)
    for (let j = 0; j <= SEC; j++) {
      const phi = (j / SEC) * Math.PI / 2
      const x = B * Math.pow(Math.sin(phi), 2 / n)
      const y = K + (G - K) * (1 - Math.pow(Math.cos(phi), 2 / n))
      pos.push(s * x, y, z)
      uv.push(s > 0 ? (8 - z) / 16 : (z + 8) / 16, (y - V_LO) / (V_HI - V_LO))
    }
  })
  const row = SEC + 1
  for (let i = 0; i < zs.length - 1; i++) {
    for (let j = 0; j < SEC; j++) {
      const a = i * row + j, b = a + 1, c = a + row, d = c + 1
      if (s > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// the varnished sheer strake: a band just under the gunwale, standing proud
function strakeGeometry(s) {
  const zs = stations().filter((z) => z > -7.95)
  const pos = [], idx = []
  zs.forEach((z) => {
    const B = hullHalfBreadth(z) + 0.012, G = sheerAt(z) + GUN
    pos.push(s * B, G - 0.2, z, s * (B + 0.004), G + 0.005, z)
  })
  for (let i = 0; i < zs.length - 1; i++) {
    const a = i * 2
    if (s > 0) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// the transom: the hull's last section, closed flat
function transomGeometry() {
  const z = 8, B = hullHalfBreadth(z), G = sheerAt(z) + GUN, K = KEEL(z), n = FULL(z)
  const shape = new THREE.Shape()
  const pts = []
  for (let j = SEC; j >= 0; j--) {
    const phi = (j / SEC) * Math.PI / 2
    pts.push([-B * Math.pow(Math.sin(phi), 2 / n), K + (G - K) * (1 - Math.pow(Math.cos(phi), 2 / n))])
  }
  for (let j = 1; j <= SEC; j++) {
    const phi = (j / SEC) * Math.PI / 2
    pts.push([B * Math.pow(Math.sin(phi), 2 / n), K + (G - K) * (1 - Math.pow(Math.cos(phi), 2 / n))])
  }
  pts.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  const g = new THREE.ShapeGeometry(shape)
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + B) / (2 * B), (p.getY(i) - K) / (G - K))
  g.translate(0, 0, z)
  return g
}

// the cap rail along both gunwales and round the transom
function capRailCurve() {
  const zs = stations().filter((z) => z > -7.9)
  const pts = []
  for (const z of [...zs].reverse()) pts.push(new THREE.Vector3(-(hullHalfBreadth(z) - 0.02), sheerAt(z) + GUN + 0.02, z))
  pts.push(new THREE.Vector3(0, sheerAt(-7.98) + GUN + 0.04, -8.0))
  for (const z of zs) pts.push(new THREE.Vector3(hullHalfBreadth(z) - 0.02, sheerAt(z) + GUN + 0.02, z))
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal')
}

// ------------------------------------------------------------------ decks
function foredeckGeometry() {
  const zs = stations().filter((z) => z <= -3.0 && z >= -7.95)
  const pos = [], uv = [], idx = []
  zs.forEach((z) => {
    const x = Math.max(0.01, hullHalfBreadth(z) - 0.07), y = sheerAt(z) + 0.002
    pos.push(-x, y, z, x, y, z)
    uv.push(-x, -z, x, -z)
  })
  for (let i = 0; i < zs.length - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// the main deck from the wheelhouse aft: side decks and the cockpit sole,
// with the coachroof and the companionway well cut out. Shape y is -z.
function mainDeckGeometry() {
  const zs = stations().filter((z) => z >= -3.05)
  const s = new THREE.Shape()
  const inner = (z) => hullHalfBreadth(z) - 0.07
  zs.forEach((z, i) => (i ? s.lineTo(inner(z), -z) : s.moveTo(inner(z), -z)))
  for (const z of [...zs].reverse()) s.lineTo(-inner(z), -z)
  s.closePath()
  const hole = new THREE.Path()
  // coachroof (x +-1.35, z 0.5..5.0) joined to the companionway well (x -1.0..-0.25, z -0.6..0.5)
  ;[[-1.35, 0.5], [-1.0, 0.5], [-1.0, -0.6], [-0.25, -0.6], [-0.25, 0.5], [1.35, 0.5], [1.35, 5.0], [-1.35, 5.0]]
    .forEach(([x, z], i) => (i ? hole.lineTo(x, -z) : hole.moveTo(x, -z)))
  hole.closePath()
  s.holes.push(hole)
  const g = new THREE.ShapeGeometry(s)
  g.rotateX(-Math.PI / 2)
  return g
}

// a wall in the z/y plane (facing +x) with round holes, extruded `t` thick
function portholeWall({ z0, z1, y0, y1, t = 0.1, holes = [], r = 0.13 }) {
  const s = new THREE.Shape()
  s.moveTo(z0, y0); s.lineTo(z1, y0); s.lineTo(z1, y1); s.lineTo(z0, y1); s.closePath()
  for (const [hz, hy] of holes) { const h = new THREE.Path(); h.absarc(hz, hy, r, 0, Math.PI * 2, true); s.holes.push(h) }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 18 })
  return g
}

// ------------------------------------------------------------------ pieces
// Anything that moves, animates or is touched lives under one of these, so
// the static merge leaves it alone.
export function Dyn({ children, ...rest }) {
  return <group userData={{ dynamic: true }} {...rest}>{children}</group>
}

function Box({ a, b, mat, ...rest }) {   // corner to corner, [x, y, z]
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} material={mat} {...rest}>
      <boxGeometry args={[Math.abs(b[0] - a[0]) || 0.001, Math.abs(b[1] - a[1]) || 0.001, Math.abs(b[2] - a[2]) || 0.001]} />
    </mesh>
  )
}

function Rod({ from, to, r = 0.01, mat }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...from), Bv = new THREE.Vector3(...to)
    const d = Bv.clone().sub(A)
    return {
      pos: A.clone().add(Bv).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
      len: d.length(),
    }
  }, [from[0], from[1], from[2], to[0], to[1], to[2]]) // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh position={pos} quaternion={quat} material={mat}><cylinderGeometry args={[r, r, len, 6]} /></mesh>
}

// A framed window: glass with a frame round it, in the x/y plane facing +z.
function Window({ w, h, frame = 0.05, mat, glass, bars = 0 }) {
  return (
    <group>
      <mesh material={glass}><planeGeometry args={[w, h]} /></mesh>
      <Box a={[-w / 2 - frame, h / 2, -0.03]} b={[w / 2 + frame, h / 2 + frame, 0.03]} mat={mat} />
      <Box a={[-w / 2 - frame, -h / 2 - frame, -0.03]} b={[w / 2 + frame, -h / 2, 0.04]} mat={mat} />
      <Box a={[-w / 2 - frame, -h / 2, -0.03]} b={[-w / 2, h / 2, 0.03]} mat={mat} />
      <Box a={[w / 2, -h / 2, -0.03]} b={[w / 2 + frame, h / 2, 0.03]} mat={mat} />
      {Array.from({ length: bars }, (_, i) => {
        const x = -w / 2 + (w * (i + 1)) / (bars + 1)
        return <Box key={i} a={[x - 0.015, -h / 2, -0.02]} b={[x + 0.015, h / 2, 0.02]} mat={mat} />
      })}
    </group>
  )
}

function Porthole({ pos, ry = 0, r = 0.13, brass, glass }) {
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <mesh material={brass}><torusGeometry args={[r + 0.012, 0.022, 8, 28]} /></mesh>
      <mesh material={glass}><circleGeometry args={[r, 24]} /></mesh>
    </group>
  )
}

// ------------------------------------------------------------------ the boat
function useMats() {
  return useMemo(() => ({
    mahog: standardMat({ kind: 'wood', tint: '#8a4626', wear: 0.22, seed: 'dk-mahog', roughness: 0.46 }),
    mahogDark: standardMat({ kind: 'wood', tint: '#62311a', wear: 0.25, seed: 'dk-mahog-d', roughness: 0.42 }),
    varnish: standardMat({ kind: 'wood', tint: '#b07a44', wear: 0.25, seed: 'dk-spar', roughness: 0.38 }),
    white: standardMat({ kind: 'plaster', tint: '#ecebe4', wear: 0.18, seed: 'dk-white', roughness: 0.55 }),
    cream: standardMat({ kind: 'fabric', tint: '#b9b09a', wear: 0.45, seed: 'dk-canvas', roughness: 0.9 }),
    ceiling: standardMat({ kind: 'plaster', tint: '#e8e2d2', wear: 0.2, seed: 'dk-ceil', roughness: 0.8 }),
    cushion: standardMat({ kind: 'fabric', tint: '#5d6650', wear: 0.3, seed: 'dk-cushion' }),
    rope: standardMat({ kind: 'fabric', tint: '#b7a581', wear: 0.4, seed: 'dk-rope' }),
    iron: standardMat({ kind: 'metal', tint: '#2b2b29', wear: 0.4, seed: 'dk-iron', roughness: 0.6 }),
  }), [])
}

function Hull({ mats }) {
  const texS = useOwned(() => makePaintedTexture(2048, 256, (c) => paintHullSide(c, { name: BOAT_NAME, bowAt: 1 })), [])
  const texP = useOwned(() => makePaintedTexture(2048, 256, (c) => paintHullSide(c, { name: BOAT_NAME, bowAt: 0 })), [])
  const texT = useOwned(() => makePaintedTexture(1024, 256, (c) => paintTransom(c, BOAT_NAME)), [])
  const matS = useOwned(() => new THREE.MeshStandardMaterial({ map: texS, roughness: 0.42, side: THREE.DoubleSide }), [texS])
  const matP = useOwned(() => new THREE.MeshStandardMaterial({ map: texP, roughness: 0.42, side: THREE.DoubleSide }), [texP])
  const matT = useOwned(() => new THREE.MeshStandardMaterial({ map: texT, roughness: 0.45 }), [texT])
  const geo = useMemo(() => ({
    s: hullSideGeometry(1), p: hullSideGeometry(-1), t: transomGeometry(),
    ss: strakeGeometry(1), sp: strakeGeometry(-1),
    rail: new THREE.TubeGeometry(capRailCurve(), 220, 0.045, 6, false),
  }), [])
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo])
  return (
    <group>
      <mesh geometry={geo.s} material={matS} />
      <mesh geometry={geo.p} material={matP} />
      <mesh geometry={geo.t} material={matT} />
      <mesh geometry={geo.ss} material={mats.mahog} />
      <mesh geometry={geo.sp} material={mats.mahog} />
      <mesh geometry={geo.rail} material={mats.mahog} />
    </group>
  )
}

function Decks({ mats }) {
  const teak = useOwned(() => {
    const t = makePaintedTexture(512, 1024, paintTeak)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(1 / 1.2, 1 / 2.4)
    return t
  }, [])
  const teakMat = useOwned(() => new THREE.MeshStandardMaterial({ map: teak, roughness: 0.75 }), [teak])
  const geo = useMemo(() => ({ fore: foredeckGeometry(), main: mainDeckGeometry() }), [])
  const soleShape = useMemo(() => {
    const sh = new THREE.Shape()
    ;[[-1.18, 2.98], [1.18, 2.98], [1.18, -0.48], [-0.25, -0.48], [-0.25, 0.6], [-1.0, 0.6], [-1.0, -0.48], [-1.18, -0.48]]
      .forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)))
    return sh
  }, [])
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo])
  return (
    <group>
      <mesh geometry={geo.fore} material={teakMat} />
      <mesh geometry={geo.main} material={teakMat} position={[0, 0.002, 0]} />
      {/* the wheelhouse sole, and the saloon's, in the same teak */}
      <mesh material={teakMat} position={[0, WHEELHOUSE_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <shapeGeometry args={[soleShape]} />
      </mesh>
      <mesh material={teakMat} position={[0, SALOON_Y + 0.001, (SALOON.z0 + SALOON.z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[SALOON.x1 - SALOON.x0, SALOON.z1 - SALOON.z0 + 0.1]} />
      </mesh>
      {/* the wheelhouse floor's edge, seen from the deck */}
      <Box a={[-1.2, 0, -3.0]} b={[1.2, WHEELHOUSE_Y, -2.94]} mat={mats.mahogDark} />
      <Box a={[-1.2, 0, -3.0]} b={[-1.14, WHEELHOUSE_Y, 0.5]} mat={mats.mahogDark} />
      <Box a={[1.14, 0, -3.0]} b={[1.2, WHEELHOUSE_Y, 0.5]} mat={mats.mahogDark} />
    </group>
  )
}

// ------------------------------------------------------------------ wheelhouse
function Wheelhouse({ mats, brass, glass, onWheel }) {
  const { roof } = WHEELHOUSE
  const F = 0.06          // wall thickness
  const sill = 1.22, head = 2.2, ry = 0.3
  return (
    <group>
      {/* --- the front: three big raked windows over a panelled front --- */}
      <group position={[0, 0, -3.0]}>
        <Box a={[-1.2, ry, 0]} b={[1.2, sill, F]} mat={mats.mahog} />
        {[-0.8, 0, 0.8].map((x) => (
          <group key={x} position={[x, (sill + head) / 2, 0.06]} rotation={[-0.08, 0, 0]}>
            <Window w={0.66} h={head - sill - 0.1} mat={mats.mahog} glass={glass} />
          </group>
        ))}
        <Box a={[-1.2, sill, -0.02]} b={[-1.13, head + 0.02, F + 0.1]} mat={mats.mahog} />
        <Box a={[1.13, sill, -0.02]} b={[1.2, head + 0.02, F + 0.1]} mat={mats.mahog} />
        <Box a={[-1.2, head, -0.02]} b={[1.2, roof, F + 0.14]} mat={mats.mahog} />
        {/* raised panels on the front */}
        {[-0.8, 0, 0.8].map((x) => <Box key={x} a={[x - 0.3, ry + 0.12, -0.012]} b={[x + 0.3, sill - 0.12, 0]} mat={mats.mahogDark} />)}
      </group>
      {/* --- the sides: forward window, the door (starboard) or a window (port), the aft window --- */}
      {[-1, 1].map((s) => {
        const door = s > 0
        const wx0 = s > 0 ? 1.2 - F : -1.2, wx1 = s > 0 ? 1.2 : -1.2 + F
        return (
          <group key={s}>
            <Box a={[wx0, ry, -3.0]} b={[wx1, sill, DOOR.z0]} mat={mats.mahog} />
            <Box a={[wx0, ry, DOOR.z1]} b={[wx1, sill, 0.5]} mat={mats.mahog} />
            {!door && <Box a={[wx0, ry, DOOR.z0]} b={[wx1, sill, DOOR.z1]} mat={mats.mahog} />}
            <Box a={[wx0, head, -3.0]} b={[wx1, roof, 0.5]} mat={mats.mahog} />
            <group position={[s * 1.205, (sill + head) / 2, -2.3]} rotation={[0, s * Math.PI / 2, 0]}>
              <Window w={1.16} h={head - sill - 0.1} mat={mats.mahog} glass={glass} bars={1} />
            </group>
            <group position={[s * 1.205, (sill + head) / 2, -0.125]} rotation={[0, s * Math.PI / 2, 0]}>
              <Window w={1.0} h={head - sill - 0.1} mat={mats.mahog} glass={glass} />
            </group>
            {!door && (
              <group position={[s * 1.205, (sill + head) / 2, (DOOR.z0 + DOOR.z1) / 2]} rotation={[0, s * Math.PI / 2, 0]}>
                <Window w={DOOR.z1 - DOOR.z0 - 0.1} h={head - sill - 0.1} mat={mats.mahog} glass={glass} />
              </group>
            )}
            {/* posts between the openings */}
            {[-1.66, DOOR.z0, DOOR.z1, -0.69].map((z) => (
              <Box key={z} a={[s * 1.2 - 0.04, ry, z - 0.045]} b={[s * 1.2 + 0.04, head, z + 0.045]} mat={mats.mahog} />
            ))}
          </group>
        )
      })}
      {/* the starboard door, slid back outside over the aft window, and its steps up */}
      <group position={[1.275, 0, -0.18]}>
        <Box a={[-0.02, ry + 0.02, -0.42]} b={[0.02, sill + 0.05, 0.42]} mat={mats.mahog} />
        <Box a={[-0.02, sill + 0.05, -0.42]} b={[0.02, head - 0.05, -0.37]} mat={mats.mahog} />
        <Box a={[-0.02, sill + 0.05, 0.37]} b={[0.02, head - 0.05, 0.42]} mat={mats.mahog} />
        <Box a={[-0.02, head - 0.05, -0.42]} b={[0.02, head, 0.42]} mat={mats.mahog} />
        <mesh position={[0.025, (sill + head) / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={glass}><planeGeometry args={[0.74, head - sill - 0.1]} /></mesh>
        <Box a={[0.02, 0.95, -0.4]} b={[0.05, 1.15, -0.37]} mat={brass} />
      </group>
      <Box a={[1.12, 0, DOOR.z0]} b={[1.27, 0.15, DOOR.z1]} mat={mats.mahogDark} />
      <Box a={[0.96, 0, DOOR.z0]} b={[1.12, 0.22, DOOR.z1]} mat={mats.mahogDark} />
      <Box a={[DOOR.x0, 0, DOOR.z0]} b={[0.96, WHEELHOUSE_Y - 0.02, DOOR.z1]} mat={mats.mahogDark} />
      <Box a={[1.18, 0.15, DOOR.z0]} b={[1.27, 0.17, DOOR.z1]} mat={brass} />
      {/* --- the aft wall: windows above the coachroof, the companionway opening to port under one --- */}
      <group position={[0, 0, 0.44]}>
        <Box a={[-1.2, 2.08, 0]} b={[1.2, roof, F]} mat={mats.mahog} />
        <Box a={[-1.2, ry, 0]} b={[-1.0, 2.08, F]} mat={mats.mahog} />
        <Box a={[-1.0, HOOD_TOP, 0]} b={[-0.25, HOOD_TOP + 0.06, F]} mat={mats.mahog} />
        <Box a={[-0.25, ry, 0]} b={[1.2, COACHROOF_TOP + 0.05, F]} mat={mats.mahog} />
        <Box a={[-0.25, ry, 0]} b={[-0.1, 2.08, F]} mat={mats.mahog} />
        <Box a={[1.16, COACHROOF_TOP + 0.05, 0]} b={[1.2, 2.08, F]} mat={mats.mahog} />
        <group position={[0.53, (COACHROOF_TOP + 0.05 + 2.08) / 2, F / 2]}>
          <Window w={1.16} h={2.08 - COACHROOF_TOP - 0.15} mat={mats.mahog} glass={glass} bars={1} />
        </group>
        <group position={[-0.625, (HOOD_TOP + 0.06 + 2.08) / 2, F / 2]}>
          <Window w={0.66} h={2.08 - HOOD_TOP - 0.16} mat={mats.mahog} glass={glass} />
        </group>
      </group>
      {/* --- the roof: white, overhanging, a little camber --- */}
      <Box a={[-1.3, roof, -3.14]} b={[1.3, roof + 0.07, 0.6]} mat={mats.white} />
      <mesh position={[0, roof + 0.07, -1.27]} scale={[1, 1, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={mats.white}>
        <cylinderGeometry args={[1.3, 1.3, 3.74, 24, 1, false, Math.PI / 2, Math.PI]} />
      </mesh>
      <Box a={[-1.32, roof - 0.04, -3.16]} b={[1.32, roof, 0.62]} mat={mats.mahog} />
      {/* --- inside: the console, the wheel, the binnacle --- */}
      <Box a={[-1.14, ry, -2.94]} b={[1.14, 1.14, -2.55]} mat={mats.mahog} />
      <Box a={[-1.16, 1.14, -2.96]} b={[1.16, 1.19, -2.5]} mat={mats.mahogDark} />
      {[-0.5, -0.25].map((x) => (
        <group key={x} position={[x, 0.98, -2.548]}>
          <mesh material={brass}><torusGeometry args={[0.055, 0.008, 6, 20]} /></mesh>
          <mesh position={[0, 0, -0.002]}><circleGeometry args={[0.052, 20]} /><meshStandardMaterial color="#e9e2cf" roughness={0.6} /></mesh>
        </group>
      ))}
      {/* take the wheel: the glide (Glide.jsx) */}
      <Dyn>
        <Touchable reach={2.0} foley="creak" anchor={[DAWSON.x, 1.32, -2.42]} onUse={onWheel}>
          <Wheel pos={[DAWSON.x, 1.32, -2.42]} brass={brass} wood={mats.varnish} />
        </Touchable>
      </Dyn>
      <group position={[DAWSON.x, 1.19, -2.74]}>
        <mesh position={[0, 0.08, 0]} material={brass}><cylinderGeometry args={[0.1, 0.12, 0.16, 18]} /></mesh>
        <mesh position={[0, 0.18, 0]} material={brass}><sphereGeometry args={[0.105, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, 0.19, 0]} material={glass}><sphereGeometry args={[0.09, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      </group>
      {/* the engine controls */}
      {[0.86, 0.96].map((x, i) => (
        <group key={x} position={[x, 1.19, -2.62]} rotation={[0.4 - i * 0.5, 0, 0]}>
          <mesh position={[0, 0.11, 0]} material={brass}><cylinderGeometry args={[0.009, 0.009, 0.22, 6]} /></mesh>
          <mesh position={[0, 0.23, 0]}><sphereGeometry args={[0.022, 10, 8]} /><meshStandardMaterial color="#1a1a1a" roughness={0.4} /></mesh>
        </group>
      ))}
      <ChartTable mats={mats} brass={brass} />
      <Companionway mats={mats} brass={brass} />
      {/* the bell on its bracket at the starboard front corner, outside */}
      <group position={[1.2, 1.98, -3.12]}>
        <Box a={[-0.02, 0.1, -0.02]} b={[0.02, 0.14, 0.12]} mat={brass} />
        <mesh position={[0, -0.02, -0.06]} material={brass}>
          <latheGeometry args={[BELL, 18]} />
        </mesh>
      </group>
    </group>
  )
}

function Wheel({ pos, brass, wood }) {
  return (
    <group position={pos}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.1]} material={brass}><cylinderGeometry args={[0.025, 0.025, 0.22, 10]} /></mesh>
      <mesh material={wood}><torusGeometry args={[0.3, 0.022, 8, 40]} /></mesh>
      <mesh material={brass} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.055, 0.055, 0.06, 16]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <group key={i} rotation={[0, 0, a]}>
            <mesh position={[0, 0.2, 0]} material={wood}><cylinderGeometry args={[0.012, 0.016, 0.3, 6]} /></mesh>
            <mesh position={[0, 0.39, 0]} material={wood}><cylinderGeometry args={[0.016, 0.012, 0.13, 6]} /></mesh>
          </group>
        )
      })}
    </group>
  )
}

function ChartTable({ mats, brass }) {
  const chart = useOwned(() => makePaintedTexture(1024, 768, paintChart), [])
  const chartMat = useOwned(() => new THREE.MeshStandardMaterial({ map: chart, roughness: 0.85 }), [chart])
  const top = WHEELHOUSE_Y + CHART.top
  const cx = (CHART.x0 + CHART.x1) / 2, cz = (CHART.z0 + CHART.z1) / 2
  const dx = CHART.x1 - CHART.x0, dz = CHART.z1 - CHART.z0
  return (
    <group>
      {/* against the starboard wall aft of the door; the top slopes toward you */}
      <Box a={[CHART.x0 + 0.04, WHEELHOUSE_Y, CHART.z0]} b={[CHART.x1, top - 0.06, CHART.z1]} mat={mats.mahog} />
      {[0.3, 0.58].map((h) => <Box key={h} a={[CHART.x0 + 0.03, WHEELHOUSE_Y + h, CHART.z0 + 0.06]} b={[CHART.x0 + 0.04, WHEELHOUSE_Y + h + 0.22, CHART.z1 - 0.06]} mat={mats.mahogDark} />)}
      {[0.41, 0.69].map((h) => <Box key={h} a={[CHART.x0 + 0.015, WHEELHOUSE_Y + h, cz - 0.07]} b={[CHART.x0 + 0.03, WHEELHOUSE_Y + h + 0.02, cz + 0.07]} mat={brass} />)}
      <group position={[cx, top, cz]} rotation={[0, 0, 0.17]}>
        <Box a={[-dx / 2 - 0.02, -0.05, -dz / 2]} b={[dx / 2, 0, dz / 2]} mat={mats.mahog} />
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} material={chartMat}>
          <planeGeometry args={[dz - 0.08, dx - 0.07]} />
        </mesh>
        {/* the fiddle rail that keeps things on it in a sea */}
        <Box a={[-dx / 2 - 0.02, 0, -dz / 2]} b={[-dx / 2, 0.035, dz / 2]} mat={mats.mahog} />
        <Box a={[-dx / 2, 0, -dz / 2]} b={[dx / 2, 0.035, -dz / 2 + 0.02]} mat={mats.mahog} />
        <Box a={[-dx / 2, 0, dz / 2 - 0.02]} b={[dx / 2, 0.035, dz / 2]} mat={mats.mahog} />
      </group>
      {/* the chart lamp on the wall above it */}
      <group position={[1.12, WHEELHOUSE_Y + 1.5, -0.69]} rotation={[0, -Math.PI / 2, 0]}>
        <Box a={[-0.02, -0.08, -0.02]} b={[0.02, 0.0, 0.0]} mat={brass} />
        <mesh position={[0, -0.02, 0.08]} rotation={[-0.5, 0, 0]} material={brass}><cylinderGeometry args={[0.03, 0.07, 0.1, 14, 1, true]} /></mesh>
        <mesh position={[0, -0.05, 0.1]}><sphereGeometry args={[0.025, 10, 8]} /><meshStandardMaterial color="#fff2d6" emissive="#ffd9a0" emissiveIntensity={2.4} /></mesh>
      </group>
      {/* no real light here: the bulb glows, the sun through the windows does the rest */}
    </group>
  )
}

function Companionway({ mats, brass }) {
  const { x0, x1, zTop, zFoot } = COMPANION
  const n = 5
  const steps = Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1)
    return { z: zTop + (zFoot - zTop) * t, y: WHEELHOUSE_Y + (SALOON_Y - WHEELHOUSE_Y) * t }
  })
  return (
    <group>
      {steps.map((s, i) => (
        <Box key={i} a={[x0 + 0.03, s.y - 0.04, s.z - 0.14]} b={[x1 - 0.03, s.y, s.z + 0.14]} mat={mats.varnish} />
      ))}
      {/* stringers */}
      {[x0 + 0.02, x1 - 0.02].map((x) => (
        <mesh key={x} position={[x, (WHEELHOUSE_Y + SALOON_Y) / 2 - 0.1, (zTop + zFoot) / 2]} rotation={[-Math.atan2(WHEELHOUSE_Y - SALOON_Y, zFoot - zTop), 0, 0]} material={mats.mahog}>
          <boxGeometry args={[0.04, 0.2, Math.hypot(zFoot - zTop, WHEELHOUSE_Y - SALOON_Y) + 0.1]} />
        </mesh>
      ))}
      {/* the rail along the well, and the brass handrail down it */}
      <Box a={[x1, WHEELHOUSE_Y, zTop + 0.1]} b={[x1 + 0.05, WHEELHOUSE_Y + 0.9, 0.42]} mat={mats.mahog} />
      <Rod from={[x1 + 0.03, WHEELHOUSE_Y + 0.95, zTop + 0.05]} to={[x1 + 0.03, SALOON_Y + 0.95, zFoot + 0.1]} r={0.016} mat={brass} />
      {/* the locker that makes the stair's port wall */}
      <Box a={[-1.18, WHEELHOUSE_Y, -0.62]} b={[x0, WHEELHOUSE_Y + 0.85, 0.42]} mat={mats.mahog} />
      {/* below the wheelhouse floor, the well's walls */}
      <Box a={[x0 - 0.03, SALOON_Y, zTop]} b={[x0, WHEELHOUSE_Y, zFoot]} mat={mats.mahogDark} />
      <Box a={[x1, SALOON_Y, zTop]} b={[x1 + 0.03, WHEELHOUSE_Y, zFoot]} mat={mats.mahogDark} />
      <Box a={[x0, SALOON_Y, zTop - 0.03]} b={[x1, WHEELHOUSE_Y, zTop]} mat={mats.mahogDark} />
    </group>
  )
}

// ------------------------------------------------------------------ coachroof + saloon
const PORTS = [1.6, 2.5, 3.4, 4.3]
const BELL = [[0.0, 0.12], [0.03, 0.12], [0.045, 0.08], [0.055, 0.0], [0.075, -0.06], [0.08, -0.075], [0.0, -0.07]].map(([x, y]) => new THREE.Vector2(x, y))
const PORT_Y = SALOON_Y + 1.5
const CEIL = COACHROOF_TOP - 0.08

function Coachroof({ mats, brass, glass }) {
  const canvasTex = useOwned(() => {
    const t = makePaintedTexture(1024, 1024, paintCanvasTop)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(1 / 4.1, 1 / 4.1)
    return t
  }, [])
  const canvasMat = useOwned(() => new THREE.MeshStandardMaterial({ map: canvasTex, roughness: 0.92 }), [canvasTex])
  const geo = useMemo(() => {
    const side = portholeWall({ z0: 0.5, z1: 5.0, y0: SALOON_Y, y1: COACHROOF_TOP, holes: PORTS.map((z) => [z, PORT_Y]) })
    const aft = portholeWall({ z0: -1.35, z1: 1.35, y0: SALOON_Y, y1: COACHROOF_TOP, holes: [[-0.72, PORT_Y], [0.72, PORT_Y]], r: 0.12 })
    // the top, with the skylight and the hood cut out (shape y = -z)
    const s = new THREE.Shape()
    ;[[-1.42, -0.5], [1.42, -0.5], [1.42, -5.06], [-1.42, -5.06]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
    s.closePath()
    const sky = new THREE.Path(); [[-0.475, -2.275], [-0.475, -3.525], [0.475, -3.525], [0.475, -2.275]].forEach(([x, y], i) => (i ? sky.lineTo(x, y) : sky.moveTo(x, y))); sky.closePath()
    const hood = new THREE.Path(); [[-1.075, -0.53], [-1.075, -1.225], [-0.175, -1.225], [-0.175, -0.53]].forEach(([x, y], i) => (i ? hood.lineTo(x, y) : hood.moveTo(x, y))); hood.closePath()
    s.holes.push(sky, hood)
    const top = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false })
    top.rotateX(-Math.PI / 2)
    return { side, aft, top }
  }, [])
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo])
  return (
    <group>
      {/* sides: the shape is in z/y, extruded along +x then turned */}
      <mesh geometry={geo.side} material={mats.mahog} position={[1.35, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
      <mesh geometry={geo.side} material={mats.mahog} position={[-1.25, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
      <mesh geometry={geo.aft} material={mats.mahog} position={[0, 0, 4.9]} />
      <mesh geometry={geo.top} material={canvasMat} position={[0, COACHROOF_TOP, 0]} />
      <TopGear mats={mats} />
      {/* a varnished capping where the top meets the sides */}
      {[-1, 1].map((s) => <Box key={s} a={[s * 1.43 - 0.03, COACHROOF_TOP - 0.06, 0.48]} b={[s * 1.43 + 0.03, COACHROOF_TOP + 0.08, 5.08]} mat={mats.mahog} />)}
      <Box a={[-1.46, COACHROOF_TOP - 0.06, 5.04]} b={[1.46, COACHROOF_TOP + 0.08, 5.1]} mat={mats.mahog} />
      {/* grab rails along the top, on little blocks */}
      {[-1, 1].map((s) => (
        <group key={'g' + s}>
          <Box a={[s * 1.12 - 0.02, COACHROOF_TOP + 0.13, 1.5]} b={[s * 1.12 + 0.02, COACHROOF_TOP + 0.16, 4.6]} mat={mats.varnish} />
          {[1.5, 2.3, 3.1, 3.9, 4.6].map((z) => <Box key={z} a={[s * 1.12 - 0.02, COACHROOF_TOP + 0.07, z - 0.04]} b={[s * 1.12 + 0.02, COACHROOF_TOP + 0.13, z + 0.04]} mat={mats.varnish} />)}
        </group>
      ))}
      {/* the aft face's panelling, seen from the cockpit */}
      {[0.12, 0.9].map((y) => <Box key={y} a={[-1.35, y, 5.0]} b={[1.35, y + 0.05, 5.025]} mat={mats.mahogDark} />)}
      {[-1.0, 0, 1.0].map((x) => <Box key={x} a={[x - 0.025, 0.12, 5.0]} b={[x + 0.025, 0.95, 5.025]} mat={mats.mahogDark} />)}
      {/* portholes, brass both sides of the wall */}
      {[-1, 1].flatMap((s) => PORTS.flatMap((z) => [
        <Porthole key={s + ':' + z + 'o'} pos={[s * 1.36, PORT_Y, z]} ry={s * Math.PI / 2} brass={brass} glass={glass} />,
        <Porthole key={s + ':' + z + 'i'} pos={[s * 1.24, PORT_Y, z]} ry={s * Math.PI / 2} brass={brass} glass={glass} />,
      ]))}
      {[-0.72, 0.72].flatMap((x) => [
        <Porthole key={x + 'ao'} pos={[x, PORT_Y, 5.01]} r={0.12} brass={brass} glass={glass} />,
        <Porthole key={x + 'ai'} pos={[x, PORT_Y, 4.89]} r={0.12} brass={brass} glass={glass} />,
      ])}
      {/* the skylight: a varnished box with pitched glass and brass bars */}
      <group position={[0, COACHROOF_TOP, 2.9]}>
        <Box a={[-0.5, 0, -0.65]} b={[0.5, 0.2, -0.6]} mat={mats.mahog} />
        <Box a={[-0.5, 0, 0.6]} b={[0.5, 0.2, 0.65]} mat={mats.mahog} />
        <Box a={[-0.5, 0, -0.65]} b={[-0.45, 0.2, 0.65]} mat={mats.mahog} />
        <Box a={[0.45, 0, -0.65]} b={[0.5, 0.2, 0.65]} mat={mats.mahog} />
        <Box a={[-0.03, 0.2, -0.65]} b={[0.03, 0.34, 0.65]} mat={mats.mahog} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.24, 0.27, 0]} rotation={[0, 0, -s * 0.5]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} material={glass}><planeGeometry args={[0.55, 1.22]} /></mesh>
            {[-0.4, -0.2, 0, 0.2, 0.4].map((z) => <mesh key={z} position={[0, 0.02, z]} rotation={[0, 0, Math.PI / 2]} material={brass}><cylinderGeometry args={[0.008, 0.008, 0.55, 6]} /></mesh>)}
          </group>
        ))}
      </group>
      {/* the companionway hood over the stair, its sliding hatch */}
      <group>
        <Box a={[-1.1, COACHROOF_TOP, 0.5]} b={[-1.05, HOOD_TOP, 1.25]} mat={mats.mahog} />
        <Box a={[-0.2, COACHROOF_TOP, 0.5]} b={[-0.15, HOOD_TOP, 1.25]} mat={mats.mahog} />
        <Box a={[-1.1, COACHROOF_TOP, 1.2]} b={[-0.15, HOOD_TOP, 1.25]} mat={mats.mahog} />
        <Box a={[-1.14, HOOD_TOP, 0.46]} b={[-0.11, HOOD_TOP + 0.05, 1.29]} mat={mats.white} />
        <Box a={[-1.0, HOOD_TOP + 0.05, 0.6]} b={[-0.25, HOOD_TOP + 0.08, 1.1]} mat={mats.mahog} />
      </group>
    </group>
  )
}

// On the coachroof top, where things get left: a coil of line, a tarpaulin
// folded and lashed, a cork lifejacket.
function TopGear({ mats }) {
  const y = COACHROOF_TOP + 0.07
  const tarp = standardMat({ kind: 'fabric', tint: '#5d6250', wear: 0.5, seed: 'dk-tarp' })
  const cork = standardMat({ kind: 'fabric', tint: '#b89f72', wear: 0.4, seed: 'dk-cork' })
  return (
    <group>
      <group position={[0.72, y, 4.35]}>
        {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, 0.02 + k * 0.032, 0]} rotation={[Math.PI / 2, 0, k * 0.4]} material={mats.rope}><torusGeometry args={[0.24 - k * 0.035, 0.022, 6, 28]} /></mesh>)}
        <mesh position={[0.3, 0.02, 0.12]} rotation={[0, 0, Math.PI / 2]} material={mats.rope}><cylinderGeometry args={[0.02, 0.02, 0.5, 6]} /></mesh>
      </group>
      <group position={[-0.62, y, 1.85]} rotation={[0, 0.12, 0]}>
        <Box a={[-0.42, 0, -0.3]} b={[0.42, 0.12, 0.3]} mat={tarp} />
        <Box a={[-0.4, 0.12, -0.28]} b={[0.4, 0.17, 0.26]} mat={tarp} />
        {[-0.2, 0.2].map((x) => <Box key={x} a={[x - 0.015, 0, -0.31]} b={[x + 0.015, 0.18, 0.31]} mat={mats.rope} />)}
      </group>
      <group position={[0.15, y + 0.03, 4.0]} rotation={[0, -0.5, 0]}>
        {[-0.13, 0, 0.13].map((x) => <Box key={x} a={[x - 0.055, 0, -0.18]} b={[x + 0.055, 0.06, 0.18]} mat={cork} />)}
        <Box a={[-0.2, 0.06, -0.02]} b={[0.2, 0.07, 0.02]} mat={mats.rope} />
      </group>
    </group>
  )
}

function Saloon({ mats, brass, glass }) {
  const Y = SALOON_Y
  const shelfY = Y + 1.02
  return (
    <group>
      {/* the lining below the coachroof sides, panelled */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box a={[s * 1.25 - (s > 0 ? 0.04 : 0), Y, 1.0]} b={[s * 1.25 + (s < 0 ? 0.04 : 0), 0, 4.9]} mat={mats.mahogDark} />
          {[1.0, 2.05, 2.95, 3.85, 4.88].map((z) => (
            <Box key={z} a={[s * 1.235 - 0.015, Y, z - 0.03]} b={[s * 1.235 + 0.015, CEIL, z + 0.03]} mat={mats.mahog} />
          ))}
          <Box a={[s * 1.235 - 0.02, 0.0, 1.0]} b={[s * 1.235 + 0.02, 0.05, 4.9]} mat={mats.mahog} />
        </group>
      ))}
      {/* the forward bulkhead, open to port where the stair comes down */}
      <Box a={[COMPANION.x1, Y, 0.96]} b={[1.25, CEIL, 1.0]} mat={mats.mahogDark} />
      <Box a={[-1.25, Y, 0.96]} b={[COMPANION.x0, CEIL, 1.0]} mat={mats.mahogDark} />
      {[0.1, 0.55, 1.0].map((x) => <Box key={x} a={[x - 0.03, Y, 1.0]} b={[x + 0.03, CEIL, 1.02]} mat={mats.mahog} />)}
      {/* the ceiling and its beams */}
      <Box a={[-1.25, CEIL, 1.25]} b={[1.25, COACHROOF_TOP, 2.3]} mat={mats.ceiling} />
      <Box a={[-0.15, CEIL, 1.0]} b={[1.25, COACHROOF_TOP, 1.25]} mat={mats.ceiling} />
      <Box a={[-1.25, CEIL, 3.5]} b={[1.25, COACHROOF_TOP, 4.9]} mat={mats.ceiling} />
      <Box a={[-1.25, CEIL, 2.3]} b={[-0.45, COACHROOF_TOP, 3.5]} mat={mats.ceiling} />
      <Box a={[0.45, CEIL, 2.3]} b={[1.25, COACHROOF_TOP, 3.5]} mat={mats.ceiling} />
      {[1.45, 1.85, 2.25, 3.55, 4.05, 4.55].map((z) => <Box key={z} a={[-1.25, CEIL - 0.06, z - 0.035]} b={[1.25, CEIL, z + 0.035]} mat={mats.varnish} />)}
      {/* port: the dinette, bench and table */}
      <Box a={[-1.25, Y, 1.7]} b={[-0.8, Y + 0.38, 4.1]} mat={mats.mahog} />
      <Box a={[-1.22, Y + 0.38, 1.72]} b={[-0.8, Y + 0.48, 4.08]} mat={mats.cushion} />
      <Box a={[-1.23, Y + 0.48, 1.72]} b={[-1.12, Y + 0.88, 4.08]} mat={mats.cushion} />
      <group position={[-0.49, 0, 2.85]}>
        <Box a={[-0.31, Y + 0.7, -0.8]} b={[0.31, Y + 0.74, 0.8]} mat={mats.mahog} />
        <Box a={[-0.32, Y + 0.74, -0.81]} b={[0.32, Y + 0.765, -0.78]} mat={mats.mahog} />
        <Box a={[-0.32, Y + 0.74, 0.78]} b={[0.32, Y + 0.765, 0.81]} mat={mats.mahog} />
        <Box a={[0.29, Y + 0.74, -0.81]} b={[0.32, Y + 0.765, 0.81]} mat={mats.mahog} />
        <mesh position={[0, Y + 0.35, 0]} material={mats.mahogDark}><cylinderGeometry args={[0.06, 0.08, 0.7, 12]} /></mesh>
        <mesh position={[0, Y + 0.02, 0]} material={mats.mahogDark}><cylinderGeometry args={[0.28, 0.3, 0.04, 16]} /></mesh>
      </group>
      {/* starboard: the settee */}
      <Box a={[0.85, Y, 1.3]} b={[1.25, Y + 0.38, 4.2]} mat={mats.mahog} />
      <Box a={[0.85, Y + 0.38, 1.32]} b={[1.22, Y + 0.48, 4.18]} mat={mats.cushion} />
      <Box a={[1.12, Y + 0.48, 1.32]} b={[1.23, Y + 0.88, 4.18]} mat={mats.cushion} />
      {/* THE THREE SHELVES (empty; Phase 2 fills them): port, starboard, the
          overhead rail under the skylight, and the aft bulkhead where they meet */}
      <Shelf x0={-1.25} x1={-1.03} z0={1.45} z1={4.9} y={shelfY} mat={mats.mahog} brass={brass} side={1} />
      <Shelf x0={1.03} x1={1.25} z0={1.45} z1={4.9} y={shelfY} mat={mats.mahog} brass={brass} side={-1} />
      {/* along the aft bulkhead, both shelves turn in to meet in the middle */}
      <Box a={[-1.25, shelfY - 0.03, 4.68]} b={[1.25, shelfY, 4.9]} mat={mats.mahog} />
      <Box a={[-1.25, shelfY, 4.66]} b={[1.25, shelfY + 0.04, 4.68]} mat={mats.mahog} />
      <Box a={[-0.32, shelfY, 4.6]} b={[0.32, shelfY + 0.07, 4.9]} mat={mats.mahogDark} />
      <Box a={[-0.34, shelfY + 0.07, 4.58]} b={[0.34, shelfY + 0.09, 4.9]} mat={mats.mahog} />
      {/* the overhead rail: a narrow shelf hung just under the beams on brass rods,
          running aft into the clock on the bulkhead where the hands meet */}
      <group>
        <Box a={[-0.09, Y + 1.83, 1.45]} b={[0.09, Y + 1.855, 4.78]} mat={mats.mahog} />
        <Rod from={[-0.09, Y + 1.88, 1.45]} to={[-0.09, Y + 1.88, 4.78]} r={0.007} mat={brass} />
        <Rod from={[0.09, Y + 1.88, 1.45]} to={[0.09, Y + 1.88, 4.78]} r={0.007} mat={brass} />
        {[1.5, 2.25, 3.55, 4.3].map((z) => <Rod key={z} from={[0, Y + 1.855, z]} to={[0, CEIL, z]} r={0.008} mat={brass} />)}
      </group>
      {/* the two lamps */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.2, Y + 1.36, 2.95]} rotation={[0, -s * Math.PI / 2, 0]}>
          <mesh material={brass} position={[0, -0.05, 0.02]}><boxGeometry args={[0.08, 0.14, 0.03]} /></mesh>
          <mesh material={brass} position={[0, 0.02, 0.07]}><cylinderGeometry args={[0.012, 0.012, 0.1, 6]} /></mesh>
          <mesh position={[0, 0.1, 0.09]}><cylinderGeometry args={[0.045, 0.06, 0.12, 14]} /><meshStandardMaterial color="#f3dcb4" emissive="#ffb766" emissiveIntensity={1.15} /></mesh>
          <mesh material={brass} position={[0, 0.165, 0.09]}><cylinderGeometry args={[0.03, 0.048, 0.025, 14]} /></mesh>
        </group>
      ))}
      <pointLight position={[0, Y + 1.32, 3.0]} intensity={2.0} distance={4.4} decay={2} color="#ffd29c" />
    </group>
  )
}

function Shelf({ x0, x1, z0, z1, y, mat, brass, side }) {
  const front = side > 0 ? x1 : x0
  return (
    <group>
      <Box a={[x0, y - 0.03, z0]} b={[x1, y, z1]} mat={mat} />
      {/* the fiddle at its front edge */}
      <Box a={[front - 0.012, y, z0]} b={[front + 0.012, y + 0.045, z1]} mat={mat} />
      {[z0 + 0.15, (z0 + z1) / 2, z1 - 0.25].map((z) => (
        <mesh key={z} position={[(x0 + x1) / 2, y - 0.08, z]} material={brass} rotation={[0, 0, side * Math.PI / 4]}>
          <boxGeometry args={[0.02, 0.15, 0.02]} />
        </mesh>
      ))}
    </group>
  )
}

// ------------------------------------------------------------------ mast + fittings
function Rigging({ mats, brass }) {
  const line = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a3833', roughness: 0.7 }), [])
  useEffect(() => () => line.dispose(), [line])
  const mz = MAST.z, top = MAST.h, cross = 6.0
  const chain = (s) => [s * (hullHalfBreadth(mz) - 0.04), sheerAt(mz) + GUN, mz + 0.1]
  return (
    <group>
      <mesh position={[MAST.x, top / 2, mz]} material={mats.varnish}><cylinderGeometry args={[0.05, 0.095, top, 12]} /></mesh>
      <mesh position={[MAST.x, 0.1, mz]} material={mats.mahog}><cylinderGeometry args={[0.16, 0.18, 0.2, 12]} /></mesh>
      <Box a={[-0.78, cross - 0.03, mz - 0.03]} b={[0.78, cross + 0.03, mz + 0.03]} mat={mats.varnish} />
      <mesh position={[MAST.x, top + 0.04, mz]} material={mats.white}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Rod from={[s * 0.78, cross, mz]} to={chain(s)} r={0.006} mat={line} />
          <Rod from={[0, top - 0.25, mz]} to={[s * 0.78, cross, mz]} r={0.006} mat={line} />
          <Rod from={[0, cross - 0.6, mz]} to={chain(s)} r={0.005} mat={line} />
        </group>
      ))}
      {/* the forestay to the stem head */}
      <Rod from={[0, top - 0.15, mz]} to={[0, sheerAt(-7.9) + GUN + 0.1, -7.9]} r={0.006} mat={line} />
      {/* a halyard with flags down the starboard side, a pennant at the masthead */}
      <Rod from={[0.1, top - 0.3, mz]} to={[0.42, sheerAt(mz) + GUN + 0.3, mz - 0.4]} r={0.003} mat={line} />
      <Flag pos={[0.0, top - 0.05, mz]} w={0.7} h={0.18} colors={['#b8302a', '#f0ede4']} pennant phase={0.3} />
      <Flag pos={[0.2, top - 2.0, mz - 0.13]} w={0.42} h={0.3} colors={['#23356f', '#f0ede4']} phase={1.4} />
      <Flag pos={[0.28, top - 3.2, mz - 0.22]} w={0.42} h={0.3} colors={['#f0ede4', '#23356f']} phase={2.2} />
    </group>
  )
}

// A small flag on a short vertical hoist, streaming aft (+z) in the apparent wind.
// The wind has a little north in it: flags stream aft and to starboard (WIND_RY).
const WIND_RY = 0.62
function Flag({ pos, w, h, colors, pennant = false, phase = 0, map, ry = WIND_RY }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 10, 3)
    g.translate(w / 2, -h / 2, 0)
    g.rotateY(-Math.PI / 2)          // the fly runs toward +z
    if (pennant) {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) { const t = p.getZ(i) / w; p.setY(i, -h / 2 + (p.getY(i) + h / 2) * (1 - t * 0.85)) }
    }
    g.userData.base = g.attributes.position.array.slice()
    return g
  }, [w, h, pennant])
  useEffect(() => () => geo.dispose(), [geo])
  const own = useOwned(() => (map ? null : makePaintedTexture(64, 32, (c) => {
    const ctx = c.getContext('2d')
    ctx.fillStyle = colors[0]; ctx.fillRect(0, 0, 64, 32)
    ctx.fillStyle = colors[1]; ctx.fillRect(pennant ? 32 : 21, 0, pennant ? 32 : 22, 32)
  })), [map])
  const tex = map || own
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.85 }), [tex])
  useFrame(({ clock }) => {
    const p = geo.attributes.position, b = geo.userData.base, t = clock.elapsedTime
    for (let i = 0; i < p.count; i++) {
      const z = b[i * 3 + 2], k = z / w
      p.setX(i, b[i * 3] + Math.sin(z * 7 - t * 7 + phase) * 0.06 * k * w)
    }
    p.needsUpdate = true
  })
  return <mesh ref={ref} position={pos} rotation={[0, ry, 0]} geometry={geo} material={mat} userData={{ dynamic: true }} />
}

function Ensign({ mats }) {
  const tex = useOwned(() => makePaintedTexture(256, 128, paintEnsign), [])
  return (
    <group position={[ENSIGN.x, sheerAt(ENSIGN.z) + GUN, ENSIGN.z]} rotation={[0.26, 0, 0]}>
      <mesh position={[0, 1.15, 0]} material={mats.varnish}><cylinderGeometry args={[0.022, 0.03, 2.3, 8]} /></mesh>
      <mesh position={[0, 2.31, 0]} material={mats.varnish}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
      <Flag pos={[0, 2.25, 0.02]} w={0.92} h={0.48} colors={['#b3241f', '#b3241f']} map={tex} phase={0.8} />
    </group>
  )
}

function LifeRing({ pos, ry = 0 }) {
  const tex = useOwned(() => makePaintedTexture(512, 512, (c) => paintLifeRing(c, BOAT_NAME)), [])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.4, roughness: 0.7 }), [tex])
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <mesh scale={[1, 1, 0.6]}><torusGeometry args={[0.25, 0.075, 12, 32]} /><meshStandardMaterial color="#efece3" roughness={0.7} /></mesh>
      <mesh position={[0, 0, 0.047]} material={mat}><ringGeometry args={[0.175, 0.325, 48, 1]} /></mesh>
    </group>
  )
}

function Foredeck({ mats, brass }) {
  const hz = HATCH.z, hy = sheerAt(hz)
  return (
    <group>
      {/* the hatch Collins sits on */}
      <group position={[HATCH.x, hy, hz]}>
        <Box a={[-HATCH.w / 2, 0, -HATCH.d / 2]} b={[HATCH.w / 2, HATCH.h - 0.05, HATCH.d / 2]} mat={mats.mahog} />
        <Box a={[-HATCH.w / 2 - 0.03, HATCH.h - 0.05, -HATCH.d / 2 - 0.03]} b={[HATCH.w / 2 + 0.03, HATCH.h, HATCH.d / 2 + 0.03]} mat={mats.cream} />
        {[-0.25, 0.25].map((x) => <Box key={x} a={[x - 0.06, HATCH.h, HATCH.d / 2 - 0.1]} b={[x + 0.06, HATCH.h + 0.02, HATCH.d / 2 - 0.05]} mat={brass} />)}
      </group>
      {/* the samson post and the coils of rope at the bow */}
      <Box a={[-0.07, sheerAt(-7.2), -7.27]} b={[0.07, sheerAt(-7.2) + 0.42, -7.13]} mat={mats.mahog} />
      {[[-0.45, -6.3, 0], [0.5, -6.55, 0.6]].map(([x, z, r], i) => (
        <group key={i} position={[x, sheerAt(z) + 0.03, z]} rotation={[0, r, 0]}>
          {[0, 1, 2].map((k) => <mesh key={k} position={[0, k * 0.035, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.rope}><torusGeometry args={[0.2 - k * 0.03, 0.02, 6, 24]} /></mesh>)}
        </group>
      ))}
      {/* the anchor, stowed on deck */}
      <group position={[-0.2, sheerAt(-6.9) + 0.03, -6.9]} rotation={[0, 0.25, 0]}>
        <Box a={[-0.02, 0, -0.45]} b={[0.02, 0.04, 0.35]} mat={mats.iron} />
        <Box a={[-0.3, 0, 0.3]} b={[0.3, 0.04, 0.35]} mat={mats.iron} />
        <mesh position={[0, 0.02, -0.47]} rotation={[0, 0, Math.PI / 2]} material={mats.iron}><torusGeometry args={[0.05, 0.012, 6, 12]} /></mesh>
      </group>
      {/* cleats */}
      {[[-1.2, -4.1], [1.2, -4.1], [-1.55, 6.9], [1.55, 6.9]].map(([x, z]) => (
        <Box key={x + ':' + z} a={[x - 0.05, sheerAt(z), z - 0.12]} b={[x + 0.05, sheerAt(z) + 0.06, z + 0.12]} mat={brass} />
      ))}
    </group>
  )
}

// White stanchions and a guard wire round the side decks; a stern rail.
function Rails({ mats }) {
  const pts = useMemo(() => {
    const out = []
    for (const s of [-1, 1]) for (let z = -6.6; z <= 7.6; z += 1.1) out.push([s * (hullHalfBreadth(z) - 0.06), sheerAt(z) + GUN, z])
    for (let x = -1.3; x <= 1.31; x += 0.65) out.push([x, GUN, 7.88])
    return out
  }, [])
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e8e6df', metalness: 0.3, roughness: 0.4 }), [])
  useEffect(() => () => white.dispose(), [white])
  const wire = (s) => {
    const p = []
    for (let z = -6.6; z <= 7.6; z += 0.55) p.push(new THREE.Vector3(s * (hullHalfBreadth(z) - 0.06), sheerAt(z) + GUN + 0.58, z))
    return new THREE.CatmullRomCurve3(p)
  }
  const geo = useMemo(() => ({ s: new THREE.TubeGeometry(wire(1), 80, 0.012, 5), p: new THREE.TubeGeometry(wire(-1), 80, 0.012, 5) }), []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { geo.s.dispose(); geo.p.dispose() }, [geo])
  return (
    <group>
      {pts.map(([x, y, z], i) => <mesh key={i} position={[x, y + 0.3, z]} material={white}><cylinderGeometry args={[0.014, 0.016, 0.6, 6]} /></mesh>)}
      <mesh geometry={geo.s} material={white} />
      <mesh geometry={geo.p} material={white} />
      <Box a={[-1.62, GUN + 0.56, 7.86]} b={[1.62, GUN + 0.6, 7.9]} mat={white} />
      {/* fenders, hung over the side */}
      {[-1, 1].flatMap((s) => [-1.0, 1.6, 4.2].map((z) => (
        <group key={s + ':' + z} position={[s * (hullHalfBreadth(z) + 0.11), -0.32, z]}>
          <mesh material={mats.white}><capsuleGeometry args={[0.1, 0.32, 4, 10]} /></mesh>
          <Rod from={[0, 0.25, 0]} to={[-s * 0.1, 0.45, 0]} r={0.006} mat={mats.rope} />
        </group>
      )))}
    </group>
  )
}

function Cockpit({ mats }) {
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box a={[s > 0 ? 1.32 : -1.75, 0, s > 0 ? BENCH.stbd : BENCH.port]} b={[s > 0 ? 1.75 : -1.32, 0.36, BENCH.end]} mat={mats.mahog} />
          {Array.from({ length: Math.floor(((BENCH.end - (s > 0 ? BENCH.stbd : BENCH.port)) + 0.04) / 0.36) }, (_, k) => {
            const z0 = (s > 0 ? BENCH.stbd : BENCH.port) + 0.02 + k * 0.36
            return <Box key={k} a={[s > 0 ? 1.32 : -1.75, 0.36, z0]} b={[s > 0 ? 1.75 : -1.32, 0.4, z0 + 0.3]} mat={mats.varnish} />
          })}
        </group>
      ))}
    </group>
  )
}

// The boarding ladder over the port quarter: the way back to the Mole.
function BoardingLadder({ mats, onUse }) {
  return (
    <group position={[LADDER.x, 0, LADDER.z]}>
      <Touchable reach={2.4} foley="creak" anchor={[0, 0.3, 0]} onUse={onUse}>
        <group rotation={[0, 0, -0.12]}>
          {[-0.2, 0.2].map((dz) => (
            <group key={dz}>
              <Box a={[-0.02, -1.1, dz - 0.025]} b={[0.02, 0.35, dz + 0.025]} mat={mats.varnish} />
              {/* the hooks over the cap rail */}
              <Box a={[0.0, 0.31, dz - 0.02]} b={[0.22, 0.35, dz + 0.02]} mat={mats.iron} />
              <Box a={[0.18, 0.18, dz - 0.02]} b={[0.22, 0.35, dz + 0.02]} mat={mats.iron} />
            </group>
          ))}
          {[-1.0, -0.7, -0.4, -0.1, 0.2].map((y) => <Box key={y} a={[-0.03, y - 0.02, -0.2]} b={[0.03, y + 0.02, 0.2]} mat={mats.varnish} />)}
        </group>
      </Touchable>
    </group>
  )
}

// ------------------------------------------------------------------ the people
function People() {
  return (
    <group>
      {/* Mr. Dawson at the wheel */}
      <Figure pos={[DAWSON.x, WHEELHOUSE_Y, DAWSON.z]} rot={[0, Math.PI, 0]} pose="stand" color="#3f3c34"
        dressed skin="#b38c74" hair="#8f8a82" shirt="#d6d1c3" legs="#2f2d28" build={1.05} />
      {/* Peter, on the starboard side deck by the wheelhouse, looking out ahead */}
      <Figure pos={[PETER.x, 0, PETER.z]} rot={[0, 2.35, 0]} pose="stand" color="#5c1f22"
        dressed skin="#c69d84" hair="#c8a96c" shirt={false} legs="#3a352e" />
      {/* Collins on the foredeck hatch, in wet flying kit, the Mae West still on */}
      <group position={[HATCH.x - 0.22, sheerAt(HATCH.z) + HATCH.h - 0.5, HATCH.z + 0.05]} rotation={[0, -0.35, 0]}>
        <Figure pose="sit" color="#3b4454" dressed skin="#b48b72" hair="#2a241e" shirt="#cfd2d4" legs="#2c323c" shoes="#151515" />
        <mesh position={[0, 0.86, 0.0]} scale={[1.12, 1, 0.82]}><cylinderGeometry args={[0.2, 0.19, 0.24, 14]} /><meshStandardMaterial color="#9e8b40" roughness={0.6} /></mesh>
      </group>
      {/* the shivering soldier, in the cockpit against the coachroof, a blanket round him */}
      <group position={[SOLDIER.x, 0, SOLDIER.z]}>
        <Figure pose="huddle" color="#5a5440" dressed skin="#b08a74" hair="#2b2622" shirt={false} legs="#4a4532" />
        <mesh position={[0, 0.33, -0.04]}>
          <cylinderGeometry args={[0.2, 0.42, 0.62, 16, 1, true, Math.PI * 0.14, Math.PI * 1.72]} />
          <meshStandardMaterial color="#6b6253" roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.63, -0.06]} rotation={[0.3, 0, 0]} scale={[1, 0.4, 0.85]}><sphereGeometry args={[0.21, 14, 8, Math.PI * 0.2, Math.PI * 1.6, 0, Math.PI / 2]} /><meshStandardMaterial color="#6b6253" roughness={0.95} side={THREE.DoubleSide} /></mesh>
      </group>
    </group>
  )
}

// ------------------------------------------------------------------ his words, the record
// His words that are not on an object: at the stern rail looking back at the
// wake, and at the bow facing the flotilla. (The rest are on their objects:
// Clocks.jsx, LogBook.jsx.)
function Words() {
  return (
    <group>
      <Scrap text={WORDS.stern} pos={[0.35, 0.5, 7.83]} ry={Math.PI} w={0.44} size={60} />
      <group position={[0.05, sheerAt(-6.35) + 0.008, -6.35]} rotation={[0, 0.06, 0]}>
        <group rotation={[-Math.PI / 2, 0, 0]}><Scrap text={WORDS.bow} pos={[0, 0, 0]} w={0.42} size={78} /></group>
      </group>
    </group>
  )
}

// The record: a note pinned over the wheelhouse's port window, there only when
// the house lights are up. Only the sheet's facts.
function RecordNote() {
  const tex = useOwned(() => makePaintedTexture(1024, 980, (c) => paintRecordNote(c, RECORD, RECORD_LABEL)), [])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.35, transparent: true, opacity: 0, depthWrite: false }), [tex])
  const ref = useRef()
  useFrame(() => {
    const t = houseLevel()
    mat.opacity = t
    if (ref.current) ref.current.visible = t > 0.01
  })
  return (
    <mesh ref={ref} position={[-1.13, 1.7, -1.17]} rotation={[0, Math.PI / 2, 0]} material={mat} visible={false}>
      <planeGeometry args={[0.66, 0.66 * 980 / 1024]} />
    </mesh>
  )
}

// ------------------------------------------------------------------ assembly
// A little sky for the brass and the glass to reflect: metal with nothing to
// reflect renders black. Built once per visit from a gradient, no network.
function useSkyEnv() {
  const { gl } = useThree()
  return useMemo(() => {
    const scene = new THREE.Scene()
    const geo = new THREE.SphereGeometry(10, 32, 16)
    const col = []
    const top = new THREE.Color('#eef1ef'), hor = new THREE.Color('#d6dddd'), sea = new THREE.Color('#3f565c'), c = new THREE.Color()
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 10
      if (y > 0) c.copy(hor).lerp(top, Math.min(1, y * 1.6)); else c.copy(hor).lerp(sea, Math.min(1, -y * 6))
      col.push(c.r, c.g, c.b)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }))
    scene.add(mesh)
    const pm = new THREE.PMREMGenerator(gl)
    const tex = pm.fromScene(scene, 0.03).texture
    pm.dispose(); geo.dispose(); mesh.material.dispose()
    return tex
  }, [gl])
}

export default function Moonstone({ onLadder, onBinoculars }) {
  const mats = useMats()
  const env = useSkyEnv()
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9a8458', metalness: 0.8, roughness: 0.34, envMap: env, envMapIntensity: 1.0 }), [env])
  const glass = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#c3d0d3', transparent: true, opacity: 0.14, roughness: 0.5, metalness: 0.0, depthWrite: false, side: THREE.DoubleSide, envMap: env, envMapIntensity: 0.4,
  }), [env])
  useEffect(() => () => { brass.dispose(); glass.dispose(); env.dispose() }, [brass, glass, env])
  const group = useRef()
  // everything aboard casts and takes the sun's shadow (the saloon sits in
  // the coachroof's shade); glass does neither
  useEffect(() => {
    const apply = () => group.current?.traverse((o) => {
      if (!o.isMesh) return
      const clear = o.material?.transparent && o.material.opacity < 0.5
      o.castShadow = !clear
      o.receiveShadow = !clear
    })
    apply()
    // then fold every static mesh into one per material (kit/mergeStatic.js):
    // ~1,400 draw calls down to a few dozen. Moving and touched things sit
    // under userData.dynamic groups and are left alone.
    let undo = null
    const t = setTimeout(() => {
      if (!group.current) return
      apply()
      undo = mergeStatic(group.current)
      window.dispatchEvent(new CustomEvent('dunkirk:shadows'))
    }, 1500)
    return () => { clearTimeout(t); if (undo) undo() }
  }, [])
  return (
    <group ref={group} position={[BOAT.x, 0, BOAT.z]}>
      <Hull mats={mats} />
      <Decks mats={mats} />
      <Wheelhouse mats={mats} brass={brass} glass={glass} onWheel={() => startGlide()} />
      <Coachroof mats={mats} brass={brass} glass={glass} />
      <Saloon mats={mats} brass={brass} glass={glass} />
      <Rigging mats={mats} brass={brass} />
      <Foredeck mats={mats} brass={brass} />
      <Rails mats={mats} />
      <Cockpit mats={mats} />
      <Dyn><Ensign mats={mats} /></Dyn>
      <LifeRing pos={[0.62, 0.84, -3.09]} ry={Math.PI} />
      <Dyn><BoardingLadder mats={mats} onUse={onLadder} /></Dyn>
      <Dyn><People /></Dyn>
      <Clocks brass={brass} />
      <Centrepiece frame={{ pos: [(CHART.x0 + CHART.x1) / 2, WHEELHOUSE_Y + CHART.top, (CHART.z0 + CHART.z1) / 2], rot: [0, 0, 0.17] }}
        brass={brass} onBinoculars={onBinoculars} />
      <Game brass={brass} />
      <Dyn><Words /></Dyn>
      <Dyn><RecordNote /></Dyn>
    </group>
  )
}
