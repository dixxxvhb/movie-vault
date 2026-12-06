import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import Touchable from '../../Touchable.jsx'
import { Figure } from '../../figure.jsx'
import { BakedCrowd, LowCrowd } from '../../kit/crowd.jsx'
import { standardMat } from '../../materials.js'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { mergeStatic } from '../../kit/mergeStatic.js'
import { SeaSurface, SkyDome, Smoke, SpitfirePass, LittleBoat, fogScaled } from './Sea.jsx'
import { paintMolePlanks, paintTownBand, paintLeafletPaper, paintLeafletFace } from './dunkirkTextures.js'
import { LEAFLET_WORDS } from './content.js'
import { MOLE, BOLTON, BINOCULARS, LEAFLET, THRESHOLD_BOAT } from './zones.js'

// DUNKIRK: THE ARRIVAL. The East Mole, a grey morning in 1940
// (docs/films/dunkirk.md, references public/stills/dunkirk/arrival, mole,
// bolton, beach, queues).
//
// Hero frame from spawn: at the landward head looking out to sea along the
// walkway. The queue packed down the left side, thinning into the haze; the
// hospital ship far down on the right; the beach curving away on the left with
// its lines of men into the surf; two smoke columns leaning across a low white
// sky. Nothing explains any of it.

const W = MOLE.halfW
const WY = MOLE.waterY

// The shore: a long gentle curve on the left, leaving the Mole's root at 12
// degrees off its line and bending away. Land is inside the circle.
export const SHORE = (() => {
  const R = 2400, a = THREE.MathUtils.degToRad(12)
  const p0 = [-3, 14]
  const t = [-Math.sin(a), -Math.cos(a)]
  const n = [t[1], -t[0]]                   // left of the shore's direction: the land
  return { R, cx: p0[0] + n[0] * R, cz: p0[1] + n[1] * R, theta0: a }
})()
const shorePoint = (thetaDeg, inland = 0) => {
  const th = THREE.MathUtils.degToRad(thetaDeg), r = SHORE.R - inland
  return [SHORE.cx + Math.cos(th) * r, SHORE.cz - Math.sin(th) * r]
}

// ------------------------------------------------------------------ the Mole
function Walkway() {
  const planks = useOwned(() => {
    const t = makePaintedTexture(512, 1024, paintMolePlanks)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(1, (MOLE.rootZ - MOLE.endZ) / 3.2)
    return t
  }, [])
  const deck = useOwned(() => new THREE.MeshStandardMaterial({ map: planks, roughness: 0.92, color: '#d8d4ca' }), [planks])
  const paint = standardMat({ kind: 'plaster', tint: '#d6d3c8', wear: 0.45, seed: 'dk-rail', roughness: 0.8 })
  const timber = standardMat({ kind: 'wood', tint: '#463d31', wear: 0.6, seed: 'dk-pile' })
  const beam = standardMat({ kind: 'wood', tint: '#5d564a', wear: 0.5, seed: 'dk-beam' })
  const len = MOLE.rootZ - MOLE.endZ
  const midZ = (MOLE.rootZ + MOLE.endZ) / 2

  // rail posts and piles, instanced
  const posts = useRef(), piles = useRef(), braces = useRef()
  const N_POST = Math.floor(len / 2.4), N_PILE = Math.floor(len / 3.0)
  useEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < N_POST; i++) {
      for (const s of [-1, 1]) {
        o.position.set(s * (W - 0.05), MOLE.railY / 2, MOLE.rootZ - 0.6 - i * 2.4)
        o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix()
        posts.current.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), o.matrix)
      }
    }
    posts.current.instanceMatrix.needsUpdate = true
    for (let i = 0; i < N_PILE; i++) {
      for (const s of [-1, 1]) {
        const z = MOLE.rootZ - 1.5 - i * 3.0
        o.position.set(s * (W - 0.15), (WY - 3.4 - 0.3) / 2, z)
        o.rotation.set(0, 0, 0); o.updateMatrix()
        piles.current.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), o.matrix)
        // a cross brace between each pair of piles
        o.position.set(s * (W - 0.15), WY * 0.62, z - 1.5)
        o.rotation.set(s * 0.95, 0, 0); o.updateMatrix()
        braces.current.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), o.matrix)
      }
    }
    piles.current.instanceMatrix.needsUpdate = true
    braces.current.instanceMatrix.needsUpdate = true
  }, [N_POST, N_PILE])

  return (
    <group>
      {/* the boards */}
      <mesh position={[0, -0.05, midZ]} material={deck}>
        <boxGeometry args={[W * 2, 0.1, len]} />
      </mesh>
      {/* the stringers along the edges, the deck's thickness seen from the side */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (W + 0.03), -0.22, midZ]} material={beam}>
          <boxGeometry args={[0.16, 0.36, len]} />
        </mesh>
      ))}
      {/* the rails: a cap and a mid rail each side, white paint gone grey */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (W - 0.05), MOLE.railY, midZ]} material={paint}><boxGeometry args={[0.15, 0.08, len]} /></mesh>
          <mesh position={[s * (W - 0.05), MOLE.railY * 0.52, midZ]} material={paint}><boxGeometry args={[0.09, 0.1, len]} /></mesh>
        </group>
      ))}
      <instancedMesh ref={posts} args={[null, paint, N_POST * 2]} frustumCulled={false}>
        <boxGeometry args={[0.11, MOLE.railY, 0.11]} />
      </instancedMesh>
      <instancedMesh ref={piles} args={[null, timber, N_PILE * 2]} frustumCulled={false}>
        <cylinderGeometry args={[0.17, 0.2, 3.4 - WY, 8]} />
      </instancedMesh>
      <instancedMesh ref={braces} args={[null, timber, N_PILE * 2]} frustumCulled={false}>
        <boxGeometry args={[0.1, 0.12, 3.0]} />
      </instancedMesh>
    </group>
  )
}

// ------------------------------------------------------------------ the queue
const KHAKI = ['#7a6c4c', '#806f4f', '#736546', '#7c7052', '#6f6345']
const HELMET = '#5c6152'
const SKIN = '#9c7c66'
const HAIR = '#2b231c'
const soldier = (pose, i) => ({
  pose, color: KHAKI[i % KHAKI.length], hat: 'helmet', hatColor: HELMET, dressed: true,
  skin: SKIN, shirt: false, legs: '#5e5540', shoes: '#1d1a15',
})

// Under a tin hat the kit's head is bare skin all round, which from behind
// reads as a bald mannequin. Give every head the back of a haircut: find the
// head sphere (radius 0.105, figure.jsx H.head) and add a dark cap behind it.
const hairGeo = new THREE.SphereGeometry(0.1, 12, 10)
export function addHair(root, color = HAIR) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95 })
  const heads = []
  root.traverse((o) => {
    const p = o.geometry?.parameters
    if (o.isMesh && o.geometry.type === 'SphereGeometry' && p && Math.abs(p.radius - 0.105) < 1e-4) heads.push(o)
  })
  for (const h of heads) {
    const m = new THREE.Mesh(hairGeo, mat)
    m.position.set(0, -0.012, -0.03)
    m.scale.set(0.95, 0.96, 1.0)
    m.userData.dkHair = true
    h.parent.add(m)
  }
  return mat
}
// the nearest men (baked like the rest, lightly decimated: they breathe and
// now and then shift their weight in the crowd shader)
const NEAR = [
  { file: 0, z: 7.8, pose: 'crouch', ry: 0.15 }, { file: 1, z: 7.6, pose: 'huddle', ry: -0.3 },
  { file: 0, z: 7.2, pose: 'kneel', ry: -0.1 }, { file: 1, z: 7.0, pose: 'crouch', ry: 0.25 },
  { file: 0, z: 6.6, pose: 'huddle', ry: 0.4 }, { file: 1, z: 6.4, pose: 'stand', ry: 0.05 },
  { file: 0, z: 6.0, pose: 'crouch', ry: -0.2 }, { file: 1, z: 5.8, pose: 'kneel', ry: 0.1 },
  { file: 0, z: 5.4, pose: 'hold', ry: 0.0 }, { file: 1, z: 5.2, pose: 'crouch', ry: -0.15 },
  { file: 2, z: 8.6, pose: 'huddle', ry: 1.2 }, { file: 2, z: 6.9, pose: 'huddle', ry: 1.4 },
]

function Queue() {
  const POSES = ['crouch', 'huddle', 'stand', 'hold', 'kneel']
  const empty = () => Object.fromEntries(POSES.map((p) => [p, []]))
  // the nearest dozen, placed by hand
  const near = useMemo(() => {
    const by = empty()
    NEAR.forEach((m, i) => by[m.pose].push({
      pos: [(m.file === 2 ? -1.86 : MOLE.files[m.file]) + (i % 3 - 1) * 0.06, 0, m.z], ry: Math.PI + m.ry, s: 1.02,
    }))
    return by
  }, [])
  // the next stretch, packed, as baked Figures: one draw call per pose
  const baked = useMemo(() => {
    let s = 7
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    const by = empty()
    for (let z = 4.6; z > -24; z -= 0.56 + r() * 0.16 + Math.max(0, (-z - 10) * 0.004)) {
      for (const f of [0, 1]) {
        if (r() < 0.06) continue
        const far = Math.min(1, (4 - z) / 28)
        const pick = r()
        const pose = pick < 0.34 - far * 0.2 ? 'crouch' : pick < 0.52 - far * 0.25 ? 'huddle' : pick < 0.62 - far * 0.3 ? 'kneel' : pick < 0.8 ? 'stand' : 'hold'
        by[pose].push({
          pos: [MOLE.files[f] + (r() - 0.5) * 0.18, 0, z + (r() - 0.5) * 0.2],
          ry: Math.PI + (r() - 0.5) * 0.7, s: 0.96 + r() * 0.1,
          tint: ['#ffffff', '#f0ede4', '#e4e1d6', '#f6f2ea'][Math.floor(r() * 4)],
        })
      }
    }
    return by
  }, [])
  // and the rest, thinning into the haze, as specks; a few sitting
  const far = useMemo(() => {
    let s = 19
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    const stand = [], sit = []
    for (let z = -24; z > MOLE.endZ + 20; ) {
      const f01 = Math.min(1, (-24 - z) / 300)
      for (const f of [0, 1]) {
        if (r() < 0.08 + f01 * 0.55) continue
        const it = { pos: [MOLE.files[f] + (r() - 0.5) * 0.25, 0, z], ry: Math.PI + (r() - 0.5) * 0.6, rz: (r() - 0.5) * 0.08, s: 0.95 + r() * 0.12 }
        ;(r() < 0.22 ? sit : stand).push(it)
      }
      if (z < -80 && r() < 0.2) stand.push({ pos: [0.4 + r() * 1.2, 0, z], ry: r() * 6, s: 1 })
      z -= 0.62 + f01 * 2.6 + (r() < 0.04 ? 6 + r() * 14 : 0)
    }
    return { stand, sit }
  }, [])
  return (
    <group>
      {POSES.map((pose, i) => near[pose].length > 0 && (
        <BakedCrowd key={'n' + pose} figure={soldier(pose, i)} items={near[pose]} decorate={addHair} cell={0.018} />
      ))}
      {POSES.map((pose, i) => (
        <BakedCrowd key={pose} figure={soldier(pose, i + 1)} items={baked[pose]} decorate={addHair} cell={0.045} />
      ))}
      <LowCrowd kind="speck" items={far.stand} color="#6c6246" hat={HELMET} skin={SKIN} />
      <LowCrowd kind="speck" pose="sit" items={far.sit} color="#6c6246" hat={HELMET} skin={SKIN} />
    </group>
  )
}

// Past Bolton the lane is taken: a stretcher down on the boards, two men by
// it. Behind the spawn, kit piled against the rail. They are why you stop.
function Blockers() {
  const canvas = standardMat({ kind: 'fabric', tint: '#8a8266', wear: 0.4, seed: 'dk-stretcher' })
  const pole = standardMat({ kind: 'wood', tint: '#5a4a34', wear: 0.4, seed: 'dk-pole' })
  const crate = standardMat({ kind: 'wood', tint: '#6a5e45', wear: 0.6, seed: 'dk-crate' })
  return (
    <group>
      <group position={[0.65, 0, -10.6]} rotation={[0, 1.45, 0]}>
        <mesh position={[0, 0.16, 0]} material={canvas}><boxGeometry args={[0.58, 0.03, 1.9]} /></mesh>
        {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 0.16, 0]} material={pole}><boxGeometry args={[0.04, 0.04, 2.3]} /></mesh>)}
        {[-0.85, 0.85].flatMap((z) => [-0.28, 0.28].map((x) => <mesh key={x + ':' + z} position={[x, 0.07, z]} material={pole}><boxGeometry args={[0.04, 0.14, 0.04]} /></mesh>))}
        <Figure pos={[0, 0.2, 0.15]} pose="lie" color={KHAKI[2]} dressed skin={SKIN} shirt={false} legs="#4c4632" hat="helmet" hatColor={HELMET} breathe />
      </group>
      <Figure pos={[1.35, 0, -10.0]} rot={[0, -2.3, 0]} pose="kneel" {...soldier('kneel', 3)} />
      <Figure pos={[-0.1, 0, -11.4]} rot={[0, 0.9, 0]} pose="crouch" {...soldier('crouch', 1)} />
      {/* behind the spawn */}
      <group position={[1.15, 0, 11.4]}>
        <mesh position={[0, 0.25, 0]} material={crate}><boxGeometry args={[0.8, 0.5, 0.6]} /></mesh>
        <mesh position={[0.05, 0.68, 0.05]} rotation={[0, 0.3, 0]} material={crate}><boxGeometry args={[0.6, 0.36, 0.5]} /></mesh>
        <mesh position={[-0.55, 0.18, 0.4]} material={canvas}><sphereGeometry args={[0.3, 10, 8]} /></mesh>
      </group>
      <Figure pos={[0.2, 0, 11.8]} rot={[0, 2.8, 0]} pose="huddle" {...soldier('huddle', 4)} />
    </group>
  )
}

// ------------------------------------------------------------------ Bolton
function Bolton() {
  const navy = '#161a24'
  const g = useRef()
  useEffect(() => {
    if (!g.current) return undefined
    const mat = addHair(g.current, '#8a847a')
    return () => mat.dispose()
  }, [])
  return (
    <group position={BOLTON.pos} rotation={[0, BOLTON.ry, 0]}>
      <group ref={g}>
        <Figure pose="stand" color={navy} coat dressed skin="#b48d77" hair={false} shirt="#dcd6c6" legs="#11141c" shoes="#0b0b0c" build={1.08} />
      </group>
      {/* the peaked cap, seated down over the brow: white cover, black band, the peak, a small badge */}
      <group position={[0, 1.655, 0.014]} rotation={[-0.06, 0, 0]}>
        <mesh position={[0, 0.058, -0.006]}><cylinderGeometry args={[0.13, 0.11, 0.034, 22]} /><meshStandardMaterial color="#efece4" roughness={0.75} /></mesh>
        <mesh position={[0, 0.022, 0]}><cylinderGeometry args={[0.11, 0.107, 0.042, 22]} /><meshStandardMaterial color="#0d0e12" roughness={0.6} /></mesh>
        <mesh position={[0, 0.004, 0.093]} rotation={[0.42, 0, 0]}><cylinderGeometry args={[0.078, 0.078, 0.008, 16, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#08090b" roughness={0.3} /></mesh>
        <mesh position={[0, 0.026, 0.108]}><boxGeometry args={[0.03, 0.026, 0.008]} /><meshStandardMaterial color="#9a9682" roughness={0.6} metalness={0.3} /></mesh>
      </group>
    </group>
  )
}

function Binoculars({ onUse }) {
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.55, metalness: 0.2 }), [])
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a3a44', roughness: 0.2, metalness: 0.6 }), [])
  useEffect(() => () => { black.dispose(); glass.dispose() }, [black, glass])
  return (
    <group position={BINOCULARS.pos} rotation={[0, 0.25, 0]}>
      <Touchable reach={2.3} foley="thunk" anchor={[0, 0, 0]} onUse={onUse}>
        {[-0.045, 0.045].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={black}><cylinderGeometry args={[0.034, 0.03, 0.15, 14]} /></mesh>
            <mesh position={[0, 0, -0.078]} rotation={[Math.PI / 2, 0, 0]} material={glass}><circleGeometry args={[0.03, 14]} /></mesh>
          </group>
        ))}
        <mesh position={[0, 0.012, 0.02]} material={black}><boxGeometry args={[0.07, 0.02, 0.05]} /></mesh>
        {/* the strap, coiled beside them */}
        <mesh position={[0.02, -0.03, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={black}><torusGeometry args={[0.05, 0.006, 6, 18]} /></mesh>
      </Touchable>
    </group>
  )
}

// ------------------------------------------------------------------ the beach
function Beach() {
  const geo = useMemo(() => {
    const inner = SHORE.R - 320, outer = SHORE.R + 18
    const t0 = THREE.MathUtils.degToRad(4), t1 = THREE.MathUtils.degToRad(44)
    const g = new THREE.RingGeometry(inner, outer, 220, 22, t0, t1 - t0)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    const col = new Float32Array(p.count * 3)
    const wet = new THREE.Color('#6b675e'), dry = new THREE.Color('#9b9585'), dune = new THREE.Color('#8e8979')
    const c = new THREE.Color()
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i)
      const r = Math.hypot(x, z)
      const d = SHORE.R - r                         // metres inland
      const th = Math.atan2(-z, x)
      let y = d < 0 ? d * 0.045 : d * 0.03
      if (d > 70) y += (Math.min(1, (d - 70) / 50)) * (2.2 + Math.sin(th * 900) * 0.9 + Math.sin(th * 2300) * 0.5)
      p.setY(i, WY + y)
      if (d < 12) c.copy(wet).lerp(dry, Math.max(0, d) / 12)
      else if (d > 80) c.copy(dry).lerp(dune, Math.min(1, (d - 80) / 40))
      else c.copy(dry)
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), [])

  // the queues: lines of men from the dunes into the surf, facing the sea.
  // Two or three abreast, ragged, with gaps where the line has broken, each
  // man leaning a little his own way, a few sitting down where they stand.
  const queues = useMemo(() => {
    let s = 3
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    const stand = [], sit = []
    for (const th of [12.9, 13.9, 15.1, 16.5, 18.1, 20.0]) {
      const a = THREE.MathUtils.degToRad(th + (r() - 0.5) * 0.3)
      const dir = [Math.cos(a), -Math.sin(a)]            // seaward
      const across = [-dir[1], dir[0]]
      const facing = Math.atan2(dir[0], dir[1])
      const len = 45 + r() * 25
      const abreast = 2 + Math.floor(r() * 2)
      const ragged = 0.1 + r() * 0.5
      let drift = 0
      for (let d = -5; d < len; d += 0.55 + r() * 0.25) {
        if (r() < 0.035) d += 1.2 + r() * 3.5
        drift += (r() - 0.5) * ragged * 0.3
        drift *= 0.94
        for (let k = 0; k < abreast; k++) {
          if (r() < 0.14) continue
          const off = (k - (abreast - 1) / 2) * 0.6 + drift + (r() - 0.5) * 0.25 * (1 + ragged)
          const dd = d + (r() - 0.5) * 0.35
          const rr = SHORE.R - dd
          const x = SHORE.cx + dir[0] * rr + across[0] * off
          const z = SHORE.cz + dir[1] * rr + across[1] * off
          const y = WY + (dd < 0 ? dd * 0.045 - 0.15 : dd * 0.03)
          const it = { pos: [x, y, z], ry: facing + (r() - 0.5) * 0.7, rz: (r() - 0.5) * 0.1, s: 0.9 + r() * 0.2 }
          ;(dd > 3 && r() < 0.07 ? sit : stand).push(it)
        }
      }
    }
    return { stand, sit }
  }, [])
  return (
    <group>
      <mesh geometry={geo} material={mat} position={[SHORE.cx, 0, SHORE.cz]} />
      <LowCrowd kind="speck" items={queues.stand} color="#6e6448" hat="#525946" skin="#937560" sway={0.4} />
      <LowCrowd kind="speck" pose="sit" items={queues.sit} color="#6e6448" hat="#525946" skin="#937560" sway={0.3} />
    </group>
  )
}

// The town beyond the dunes, and its smoke. Hazed by hand: the scene fog
// would erase anything this far out.
function Town({ hazeRef }) {
  const texA = useOwned(() => makePaintedTexture(2048, 256, (c) => paintTownBand(c, 3)), [])
  const texB = useOwned(() => makePaintedTexture(2048, 256, (c) => paintTownBand(c, 8)), [])
  const mats = useOwned(() => [texA, texB].map((map, i) => fogScaled(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), 0.2 + i * 0.03)), [texA, texB])
  const panels = useMemo(() => [[17, 170, 380, 26, 0], [24, 200, 520, 34, 1], [31, 190, 620, 40, 0], [38, 200, 700, 44, 1]].map(([th, inland, w, h, m]) => {
    const [x, z] = shorePoint(th, inland)
    const a = THREE.MathUtils.degToRad(th)
    return { x, z, w, h, m, ry: Math.atan2(Math.cos(a), -Math.sin(a)) }
  }), [])
  const s1 = shorePoint(46, 120), s2 = shorePoint(32, 260)
  return (
    <group>
      {panels.map((p, i) => (
        <mesh key={i} position={[p.x, WY + p.h * 0.42, p.z]} rotation={[0, p.ry, 0]} material={mats[p.m]} renderOrder={-3}>
          <planeGeometry args={[p.w, p.h]} />
        </mesh>
      ))}
      <Smoke base={[s1[0], WY + 6, s1[1]]} height={560} lean={[1.0, 0, 0.12]} size0={36} size1={300} puffs={34} haze={0.42} hazeRef={hazeRef} />
      <Smoke base={[s2[0], WY + 6, s2[1]]} height={330} lean={[0.42, 0, 0.1]} size0={22} size1={175} puffs={28} haze={0.3} hazeRef={hazeRef} rate={0.0031} />
    </group>
  )
}

// ------------------------------------------------------------------ the ship
// A hospital ship moored alongside, far down on the right, grey in the haze.
function HospitalShip() {
  // a hospital ship: white hull and upperworks, a green band round her, red
  // crosses on the hull and the funnel, so she reads even in the haze
  const white = standardMat({ kind: 'plaster', tint: '#e4e2da', wear: 0.35, seed: 'dk-ship-w' })
  const green = standardMat({ kind: 'plaster', tint: '#3f6b48', wear: 0.3, seed: 'dk-ship-g' })
  const red = standardMat({ kind: 'plaster', tint: '#b3261e', wear: 0.2, seed: 'dk-ship-r' })
  const dark = standardMat({ kind: 'metal', tint: '#2c2f30', wear: 0.3, seed: 'dk-ship-d' })
  const x0 = W + 2.2, beam = 13, len = 112, z0 = -78
  const cx = x0 + beam / 2, cz = z0 - len / 2
  const cross = (pos, ry, size) => (
    <group position={pos} rotation={[0, ry, 0]}>
      <mesh material={red}><boxGeometry args={[size, size * 0.3, 0.08]} /></mesh>
      <mesh material={red}><boxGeometry args={[size * 0.3, size, 0.08]} /></mesh>
    </group>
  )
  return (
    <group position={[cx, WY, cz]}>
      <mesh position={[0, 3.0, 0]} material={white}><boxGeometry args={[beam, 7, len]} /></mesh>
      <mesh position={[0, 3.0, -len / 2 - 6]} rotation={[0, Math.PI / 4, 0]} material={white}><boxGeometry args={[beam / 1.414, 7, beam / 1.414]} /></mesh>
      {/* the green band, all the way round her: both sides, across the stern
          (the end you see from the walkway) and round the bow */}
      {[-1, 1].map((s2) => <mesh key={s2} position={[s2 * (beam / 2 + 0.03), 2.4, 0]} material={green}><boxGeometry args={[0.06, 0.9, len]} /></mesh>)}
      <mesh position={[0, 2.4, len / 2 + 0.03]} material={green}><boxGeometry args={[beam + 0.12, 0.9, 0.06]} /></mesh>
      <mesh position={[0, 2.4, -len / 2 - 6]} rotation={[0, Math.PI / 4, 0]} material={green}><boxGeometry args={[beam / 1.414 + 0.06, 0.9, beam / 1.414 + 0.06]} /></mesh>
      {cross([-beam / 2 - 0.08, 4.4, -26], -Math.PI / 2, 5.5)}
      {cross([-beam / 2 - 0.08, 4.4, 24], -Math.PI / 2, 5.5)}
      <mesh position={[0, 7.1, 0]} material={white}><boxGeometry args={[beam - 1, 1.2, len * 0.98]} /></mesh>
      <mesh position={[0, 9.2, 4]} material={white}><boxGeometry args={[beam - 3, 3, len * 0.5]} /></mesh>
      <mesh position={[0, 11.6, -6]} material={white}><boxGeometry args={[beam - 5, 2.2, 16]} /></mesh>
      {[-24, -12, 0, 12, 24].map((z) => <mesh key={z} position={[-beam / 2 + 1.2, 11.0, z]} material={white}><boxGeometry args={[1.4, 0.9, 7]} /></mesh>)}
      <mesh position={[0, 15.2, 6]} material={white}><cylinderGeometry args={[2.0, 2.3, 7, 14]} /></mesh>
      {cross([-2.2, 15.6, 6], -Math.PI / 2, 2.4)}
      {cross([0, 15.6, 3.8], Math.PI, 2.4)}
      {cross([0, 15.6, 8.2], 0, 2.4)}
      <mesh position={[0, 18.9, 6]} material={dark}><cylinderGeometry args={[2.05, 2.05, 0.6, 14]} /></mesh>
      {[-40, 38].map((z) => <mesh key={z} position={[0, 15, z]} material={dark}><cylinderGeometry args={[0.18, 0.24, 18, 6]} /></mesh>)}
    </group>
  )
}

// ------------------------------------------------------------------ life
function Gull() {
  const g = useRef(), l = useRef(), r = useRef()
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#eceeea', emissive: '#c9ccc8', emissiveIntensity: 0.35, roughness: 0.8, side: THREE.DoubleSide }), [])
  const tip = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a3c3d', roughness: 0.8, side: THREE.DoubleSide }), [])
  useEffect(() => () => { mat.dispose(); tip.dispose() }, [mat, tip])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const a = t * 0.13
    const rad = 16 + Math.sin(t * 0.07) * 5
    if (g.current) {
      g.current.position.set(-12 + Math.cos(a) * rad, 13 + Math.sin(t * 0.21) * 2.5, -22 + Math.sin(a) * rad * 0.8)
      // fly along the circle: face the direction of travel, bank into the turn
      g.current.rotation.set(0, -a + Math.PI, 0.3 + Math.sin(t * 0.3) * 0.15)
    }
    // flap in bursts, glide between
    const flap = Math.max(0, Math.sin(t * 0.45)) > 0.35 ? Math.sin(t * 8) * 0.5 : 0.12
    if (l.current) l.current.rotation.z = flap
    if (r.current) r.current.rotation.z = -flap
  })
  return (
    <group ref={g}>
      <mesh material={mat} scale={[0.08, 0.07, 0.2]}><sphereGeometry args={[1, 10, 8]} /></mesh>
      {[[l, 1], [r, -1]].map(([ref, s]) => (
        <group key={s} ref={ref}>
          <mesh material={mat} position={[s * 0.38, 0.02, -0.02]} rotation={[-Math.PI / 2, 0, s * 0.12]}><planeGeometry args={[0.7, 0.16]} /></mesh>
          <mesh material={tip} position={[s * 0.78, 0.04, -0.04]} rotation={[-Math.PI / 2, 0, s * 0.3]}><planeGeometry args={[0.14, 0.1]} /></mesh>
        </group>
      ))}
    </group>
  )
}

// Now and then a leaflet comes down out of the sky.
function FallingLeaflets() {
  const refs = useRef([])
  const st = useRef(Array.from({ length: 4 }, (_, i) => ({ live: false, next: 4 + i * 7, t: 0 })))
  const tex = useOwned(() => makePaintedTexture(128, 96, paintLeafletPaper), [])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.45, side: THREE.DoubleSide, roughness: 0.9 }), [tex])
  useFrame(({ clock }, dt) => {
    const now = clock.elapsedTime
    st.current.forEach((s, i) => {
      const m = refs.current[i]
      if (!m) return
      if (!s.live) {
        m.visible = false
        if (now > s.next) {
          s.live = true; s.t = 0
          s.x = -4 + Math.random() * 9; s.z = -3 - Math.random() * 18; s.y = 13 + Math.random() * 5
          s.ph = Math.random() * 6
        }
        return
      }
      s.t += dt
      const onDeck = Math.abs(s.x) < W - 0.1
      const floor = onDeck ? 0.012 : WY
      if (s.y > floor) {
        s.y = Math.max(floor, s.y - dt * 0.75)
        s.x += Math.sin(s.t * 1.7 + s.ph) * dt * 0.9
        m.rotation.set(Math.sin(s.t * 2.3 + s.ph) * 1.1, s.t * 0.8 + s.ph, Math.cos(s.t * 1.9) * 0.9)
      } else {
        m.rotation.set(-Math.PI / 2, s.ph, 0)
        if (s.t > 60) { s.live = false; s.next = now + 10 + Math.random() * 14 }
      }
      if (s.y <= WY + 0.001 && !onDeck) { s.live = false; s.next = now + 10 + Math.random() * 14 }
      m.visible = true
      m.position.set(s.x, s.y, s.z)
    })
  })
  return (
    <group>
      {st.current.map((_, i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el }} material={mat} visible={false}>
          <planeGeometry args={[0.21, 0.15]} />
        </mesh>
      ))}
    </group>
  )
}

// The easter egg: a leaflet lying on the boards near spawn. Touch it and it
// lifts into view; touch again, or walk on, and it goes back down.
// Its face: the map of the pocket and WE SURROUND YOU (content.js).
function Leaflet() {
  const ref = useRef()
  const { camera } = useThree()
  const [up, setUp] = useState(false)
  const tex = useOwned(() => makePaintedTexture(512, 384, (c) => paintLeafletFace(c, LEAFLET_WORDS)), [])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.12, side: THREE.DoubleSide, roughness: 0.9 }), [tex])
  const rest = useMemo(() => ({ p: new THREE.Vector3(...LEAFLET.pos), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, LEAFLET.ry)) }), [])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), f: new THREE.Vector3(), liftAt: new THREE.Vector3() }), [])
  useEffect(() => { if (up) tmp.liftAt.copy(camera.position) }, [up]) // eslint-disable-line react-hooks/exhaustive-deps
  useFrame((_, dt) => {
    const m = ref.current
    if (!m) return
    if (up && camera.position.distanceTo(tmp.liftAt) > 1.6) setUp(false)
    if (up) {
      camera.getWorldDirection(tmp.f)
      tmp.p.copy(camera.position).addScaledVector(tmp.f, 0.5).add({ x: 0, y: -0.04, z: 0 })
      tmp.q.copy(camera.quaternion)
    } else { tmp.p.copy(rest.p); tmp.q.copy(rest.q) }
    const k = 1 - Math.exp(-dt * 7)
    m.position.lerp(tmp.p, k)
    m.quaternion.slerp(tmp.q, k)
  })
  return (
    <group>
      <Touchable reach={2.2} foley="paper" anchor={LEAFLET.pos} onUse={() => setUp((v) => !v)}>
        <mesh ref={ref} position={LEAFLET.pos} quaternion={rest.q} material={mat}>
          <planeGeometry args={[0.3, 0.21]} />
        </mesh>
      </Touchable>
    </group>
  )
}

// The little boat Bolton sees: only out there while you look through his
// binoculars, coming out of the haze.
function ThresholdBoat({ activeAt }) {
  const ref = useRef()
  useFrame(() => {
    const m = ref.current
    if (!m) return
    const t0 = activeAt.current
    if (!t0) { m.visible = false; return }
    const k = Math.min(1, (performance.now() - t0) / 1150)
    const e = 1 - Math.pow(1 - k, 2)
    const { from, to } = THRESHOLD_BOAT
    m.visible = true
    m.position.set(from[0] + (to[0] - from[0]) * e, WY + 0.1 + Math.sin(performance.now() * 0.002) * 0.15, from[1] + (to[1] - from[1]) * e)
    m.rotation.set(0, Math.atan2(-(to[0] - from[0]), -(to[1] - from[1])), 0)
  })
  return <group ref={ref} visible={false}><LittleBoat scale={1.15} /></group>
}

// ------------------------------------------------------------------ the scene
const Dyn = ({ children }) => <group userData={{ dynamic: true }}>{children}</group>

export default function Mole({ hazeRef, onBinoculars, binocAt, spitRef }) {
  // fold the static set (rails, ship, kit, the men by the stretcher) into one
  // mesh per material once it has mounted (kit/mergeStatic.js)
  const root = useRef()
  useEffect(() => {
    let undo = null
    const t = setTimeout(() => { if (root.current) undo = mergeStatic(root.current) }, 1500)
    return () => { clearTimeout(t); if (undo) undo() }
  }, [])
  return (
    <group ref={root}>
      <Dyn><SkyDome hazeRef={hazeRef} zenithShift="#c3ccd0" /></Dyn>
      <SeaSurface center={[0, WY, -60]} amp={0.55} flow={[0.15, 0.35]} deep="#4a6b72" sky="#d2dad9"
        shore={[SHORE.cx, SHORE.cz, SHORE.R]} piles={[W - 0.15, 3.0, MOLE.rootZ]} />
      <Walkway />
      <Queue />
      <Blockers />
      <Dyn><Bolton /></Dyn>
      <Dyn><Binoculars onUse={onBinoculars} /></Dyn>
      <Dyn><Leaflet /></Dyn>
      <Beach />
      <Town hazeRef={hazeRef} />
      <HospitalShip />
      <Dyn><Gull /></Dyn>
      <Dyn><FallingLeaflets /></Dyn>
      <Dyn><SpitfirePass from={[-1500, 330, -980]} to={[1500, 300, -620]} speed={140} count={2} minGap={40} maxGap={75} haze={0.5} hazeRef={hazeRef} firstAt={9} triggerRef={spitRef} scene="arrival" /></Dyn>
      <Dyn><ThresholdBoat activeAt={binocAt} /></Dyn>
    </group>
  )
}
