import React, { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Scrap } from '../../kit/notes.jsx'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { standardMat } from '../../materials.js'
import Liftable from './lift.jsx'
import { paintLeafletFace, paintShelfBoard, paintNewspaper, paintClipping, paintFuelGauge } from './dunkirkTextures.js'
import { CLOCKS, LEAFLET_WORDS, SPEECH, WORDS } from './content.js'
import { SALOON_Y, COACHROOF_TOP } from './zones.js'

// DUNKIRK: THE PLOT, the three clocks (docs/films/dunkirk.md, "The eight
// slots"). The saloon's three shelves are the three timelines, each object in
// film order from forward to aft: the port shelf THE MOLE (one week), the
// starboard shelf THE SEA (one day), the rail overhead THE AIR (one hour).
// They meet on the aft bulkhead at the newspaper. Things two lines share sit
// where those lines cross (a brass tie joins the lines there).
//
// Touch anything: you pick it up, its sound plays, and a light comes up at its
// place on the other two clocks. No cards along the shelves: the one board of
// clock names at their heads is the only writing.
//
// Boat-local coordinates (Moonstone.jsx frame).

const Y = SALOON_Y
const SHELF = Y + 1.02            // the side shelves' top
const RAIL = Y + 1.83             // the overhead rail's underside, just under the beams
const HANG = Y + 1.73             // where things hang from it (just over your head)
const CEIL = COACHROOF_TOP - 0.08
const LINE = { mole: { x: -1.12, y: SHELF }, sea: { x: 1.12, y: SHELF }, air: { x: 0, y: HANG } }

// a light at a place on a clock: one per line, moved to where it is wanted
const lights = { mole: { z: 0, t: -99 }, sea: { z: 0, t: -99 }, air: { z: 0, t: -99 } }
function lightOthers(clock, z, also) {
  const now = performance.now() / 1000
  for (const id of ['mole', 'sea', 'air']) if (id !== clock && id !== also) { lights[id].z = z; lights[id].t = now }
}

function Marker({ id }) {
  const ref = useRef()
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff0d0', emissive: '#ffcf8a', emissiveIntensity: 0, transparent: true, opacity: 0 }), [])
  useEffect(() => () => mat.dispose(), [mat])
  useFrame(() => {
    const L = lights[id], m = ref.current
    if (!m) return
    const age = performance.now() / 1000 - L.t
    // slow in, a hold, slow out: no flash (about 0.6 s up, 3 s held, 1.5 s down)
    const a = age < 0 ? 0 : age < 0.6 ? age / 0.6 : age < 3.6 ? 1 : Math.max(0, 1 - (age - 3.6) / 1.5)
    m.visible = a > 0.001
    m.position.z = L.z
    mat.emissiveIntensity = 2.2 * a
    mat.opacity = a
  })
  const { x, y } = LINE[id]
  return (
    <mesh ref={ref} position={[x + (id === 'mole' ? 0.08 : id === 'sea' ? -0.08 : 0), id === 'air' ? RAIL - 0.005 : y + 0.005, 0]} material={mat} visible={false} userData={{ dynamic: true }}>
      {id === 'air' ? <boxGeometry args={[0.16, 0.012, 0.12]} /> : <boxGeometry args={[0.07, 0.012, 0.16]} />}
    </mesh>
  )
}

function Rod({ a, b, r = 0.006, mat }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A)
    return { pos: A.clone().add(B).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length() }
  }, [a.join(), b.join()]) // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh position={pos} quaternion={quat} material={mat}><cylinderGeometry args={[r, r, len, 6]} /></mesh>
}

function usePaper(w, h, paint) {
  const tex = useOwned(() => makePaintedTexture(w, h, paint), [])
  return useOwned(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.12, roughness: 0.9, side: THREE.DoubleSide }), [tex])
}

export default function Clocks({ brass }) {
  const m = useMemo(() => ({
    leather: standardMat({ kind: 'fabric', tint: '#3b2a1c', wear: 0.5, seed: 'dk-boot', roughness: 0.6 }),
    flyhelm: standardMat({ kind: 'fabric', tint: '#5a3d24', wear: 0.4, seed: 'dk-flyhelm', roughness: 0.7 }),
    white: standardMat({ kind: 'fabric', tint: '#e9e5da', wear: 0.3, seed: 'dk-band' }),
    red: standardMat({ kind: 'plaster', tint: '#b3261e', wear: 0.2, seed: 'dk-red' }),
    bread: standardMat({ kind: 'plaster', tint: '#c9a46a', wear: 0.5, seed: 'dk-bread' }),
    jam: standardMat({ kind: 'plaster', tint: '#7a1c22', wear: 0.2, seed: 'dk-jam', roughness: 0.4 }),
    enamel: standardMat({ kind: 'plaster', tint: '#cfd3cf', wear: 0.5, seed: 'dk-enamel', roughness: 0.45 }),
    rust: standardMat({ kind: 'metal', tint: '#4a3226', wear: 0.8, seed: 'dk-rust', roughness: 0.8 }),
    oil: standardMat({ kind: 'fabric', tint: '#141210', wear: 0.2, seed: 'dk-oil', roughness: 0.18 }),
    rope: standardMat({ kind: 'fabric', tint: '#b7a581', wear: 0.4, seed: 'dk-rope' }),
    wool: standardMat({ kind: 'fabric', tint: '#6b6253', wear: 0.4, seed: 'dk-wool' }),
    tread: standardMat({ kind: 'wood', tint: '#a8763f', wear: 0.5, seed: 'dk-tread' }),
    gun: standardMat({ kind: 'metal', tint: '#2a2a28', wear: 0.4, seed: 'dk-gun', roughness: 0.5 }),
    prop: standardMat({ kind: 'metal', tint: '#1c1c1a', wear: 0.3, seed: 'dk-prop', roughness: 0.45 }),
    yellow: standardMat({ kind: 'plaster', tint: '#c9a43a', wear: 0.3, seed: 'dk-tip' }),
  }), [])
  const glow = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffe1a8', emissiveIntensity: 2.4 }), [])
  useEffect(() => () => glow.dispose(), [glow])
  const leafletMat = usePaper(512, 384, (c) => paintLeafletFace(c, LEAFLET_WORDS))
  const paperMat = usePaper(1024, 740, (c) => paintNewspaper(c, SPEECH))
  const clipMat = usePaper(256, 320, paintClipping)
  const boardTex = useOwned(() => makePaintedTexture(1536, 256, (c) => paintShelfBoard(c, CLOCKS)), [])
  const gaugeTex = useOwned(() => makePaintedTexture(512, 512, paintFuelGauge), [])

  const P = LINE.mole.x, S = LINE.sea.x, A = LINE.air.x
  const at = (clock, z, also) => () => lightOthers(clock, z, also)
  return (
    <group>
      {/* the one board of names, on the forward bulkhead at the shelves' heads */}
      <mesh position={[0.5, Y + 1.47, 1.006]}>
        <planeGeometry args={[1.3, 1.3 * 256 / 1536]} />
        <meshStandardMaterial map={boardTex} emissiveMap={boardTex} emissive="#ffffff" emissiveIntensity={0.2} roughness={0.5} />
      </mesh>

      {/* ------------- THE MOLE, port, one week */}
      <Liftable pos={[P, SHELF + 0.004, 1.72]} rot={[-Math.PI / 2, 0, 0.25]} onTouch={at('mole', 1.72)} foley="paper">
        <mesh material={leafletMat}><planeGeometry args={[0.2, 0.15]} /></mesh>
      </Liftable>
      <Liftable pos={[P, SHELF, 2.2]} rot={[0, 0.4, 0]} face={[0.3, -0.4, 0]} onTouch={at('mole', 2.2)} foley="thunk">
        {[-0.05, 0.05].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 0.025, 0.03]} material={m.leather}><boxGeometry args={[0.075, 0.05, 0.22]} /></mesh>
            <mesh position={[0, 0.1, -0.04]} material={m.leather}><cylinderGeometry args={[0.04, 0.045, 0.16, 10]} /></mesh>
          </group>
        ))}
      </Liftable>
      <Liftable pos={[P, SHELF + 0.03, 2.65]} rot={[0, 0.3, 0]} face={[0, 0, 0]} onTouch={at('mole', 2.65)} foley="swish">
        <mesh material={m.white}><cylinderGeometry args={[0.05, 0.05, 0.07, 18, 1, true]} /></mesh>
        <mesh position={[0, 0, 0.051]} material={m.red}><boxGeometry args={[0.04, 0.012, 0.004]} /></mesh>
        <mesh position={[0, 0, 0.051]} material={m.red}><boxGeometry args={[0.012, 0.04, 0.004]} /></mesh>
      </Liftable>
      <Liftable pos={[P, SHELF, 3.1]} rot={[0, -0.2, 0]} face={[0.5, 0, 0]} onTouch={at('mole', 3.1)} foley="glass">
        <mesh position={[0, 0.012, -0.04]} material={m.bread}><boxGeometry args={[0.1, 0.022, 0.09]} /></mesh>
        <mesh position={[0, 0.025, -0.04]} material={m.jam}><boxGeometry args={[0.085, 0.006, 0.075]} /></mesh>
        <mesh position={[0.01, 0.045, 0.06]} material={m.enamel}><cylinderGeometry args={[0.035, 0.032, 0.09, 16]} /></mesh>
        <mesh position={[0.05, 0.05, 0.06]} rotation={[0, 0, Math.PI / 2]} material={m.enamel}><torusGeometry args={[0.022, 0.005, 6, 12, Math.PI]} /></mesh>
      </Liftable>
      <Liftable pos={[P - 0.06, SHELF + 0.08, 3.5]} rot={[0, Math.PI / 2, -0.2]} face={[0, 0, 0]} onTouch={at('mole', 3.5)} foley="thunk">
        <mesh material={m.rust}><boxGeometry args={[0.22, 0.16, 0.012]} /></mesh>
        {[[-0.06, 0.03], [0.02, 0.05], [0.07, -0.02], [-0.03, -0.04], [0.04, 0.0], [-0.08, -0.01]].map(([x, y]) => (
          <mesh key={x + ':' + y} position={[x, y, 0.0065]} material={glow}><circleGeometry args={[0.007, 8]} /></mesh>
        ))}
      </Liftable>
      <Liftable pos={[P, SHELF, 3.88]} rot={[0, 0.2, 0]} face={[0.4, 0, 0]} onTouch={at('mole', 3.88, 'sea')} foley="swish">
        {[-0.07, 0, 0.07].map((x) => <mesh key={x} position={[x, 0.025, 0]} material={m.oil}><boxGeometry args={[0.065, 0.05, 0.2]} /></mesh>)}
        <mesh position={[0, 0.052, 0]} material={m.oil}><boxGeometry args={[0.22, 0.006, 0.02]} /></mesh>
      </Liftable>

      {/* ------------- THE SEA, starboard, one day */}
      <Liftable pos={[S, SHELF, 1.72]} onTouch={at('sea', 1.72)} foley="creak" face={[0.6, 0, 0]}>
        {[0, 1, 2].map((k) => <mesh key={k} position={[0, 0.015 + k * 0.022, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.rope}><torusGeometry args={[0.075 - k * 0.012, 0.012, 6, 20]} /></mesh>)}
      </Liftable>
      <Liftable pos={[S, SHELF, 2.2]} rot={[0, 0.1, 0]} face={[0.5, 0, 0]} onTouch={at('sea', 2.2)} foley="swish">
        <mesh position={[0, 0.03, 0]} material={m.wool}><boxGeometry args={[0.18, 0.06, 0.26]} /></mesh>
        <mesh position={[0, 0.062, -0.02]} material={m.wool}><boxGeometry args={[0.17, 0.008, 0.2]} /></mesh>
      </Liftable>
      {/* his words, on the folded blanket */}
      <group position={[S - 0.02, SHELF + 0.075, 2.2]} rotation={[0, -Math.PI / 2, 0]} userData={{ dynamic: true }}>
        <group rotation={[-1.0, 0, 0]}><Scrap text={WORDS.blanket} pos={[0, 0, 0]} w={0.28} size={64} /></group>
      </group>
      <Liftable pos={[S, SHELF, 2.65]} rot={[0, 0.05, 0]} face={[0.4, 0, 0]} onTouch={at('sea', 2.65)} foley="creak">
        <mesh position={[0, 0.015, 0]} material={m.tread}><boxGeometry args={[0.18, 0.03, 0.3]} /></mesh>
      </Liftable>
      {/* the flying helmet: Collins (the sea) and Farrier's hour (the air) cross here */}
      <Liftable pos={[S - 0.02, SHELF, 3.15]} rot={[0, -Math.PI / 2, 0]} face={[0.3, 0, 0]} onTouch={at('sea', 3.15, 'air')} foley="thunk">
        <mesh position={[0, 0.06, 0]} scale={[1, 1.05, 1.15]} material={m.flyhelm}><sphereGeometry args={[0.075, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        {[-0.03, 0.03].map((x) => <mesh key={x} position={[x, 0.1, 0.07]} rotation={[0.3, 0, 0]} material={brass}><torusGeometry args={[0.018, 0.005, 6, 14]} /></mesh>)}
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.07, 0.03, 0.01]} material={m.flyhelm}><boxGeometry args={[0.012, 0.06, 0.05]} /></mesh>)}
      </Liftable>
      <Rod a={[A, RAIL, 3.15]} b={[S - 0.02, SHELF + 0.14, 3.15]} r={0.005} mat={brass} />
      {/* the life ring: Tommy and Alex (the mole) out of the oil, onto the boat (the sea) */}
      <Liftable pos={[1.2, Y + 1.32, 3.88]} rot={[0, -Math.PI / 2, 0]} face={[0, 0, 0]} onTouch={at('sea', 3.88, 'mole')} foley="thunk">
        <mesh scale={[1, 1, 0.6]}><torusGeometry args={[0.13, 0.04, 10, 28]} /><meshStandardMaterial color="#ece8de" roughness={0.7} /></mesh>
        {[0.25, 0.75, 1.25, 1.75].map((a) => (
          <mesh key={a} position={[Math.cos(a * Math.PI) * 0.13, Math.sin(a * Math.PI) * 0.13, 0]} rotation={[0, 0, a * Math.PI]} material={m.red}>
            <boxGeometry args={[0.03, 0.09, 0.055]} />
          </mesh>
        ))}
      </Liftable>
      <Rod a={[S, SHELF + 0.06, 3.88]} b={[S, CEIL - 0.05, 3.88]} mat={brass} />
      <Rod a={[S, CEIL - 0.05, 3.88]} b={[P, CEIL - 0.05, 3.88]} mat={brass} />
      <Rod a={[P, CEIL - 0.05, 3.88]} b={[P, SHELF + 0.06, 3.88]} mat={brass} />
      <Liftable pos={[S, SHELF + 0.003, 4.4]} rot={[-Math.PI / 2, 0, -0.3]} onTouch={at('sea', 4.4)} foley="paper">
        <mesh material={clipMat}><planeGeometry args={[0.1, 0.125]} /></mesh>
      </Liftable>

      {/* ------------- THE AIR, the rail overhead, one hour: things hung from it */}
      {[2.2, 3.6, 4.0, 4.42].map((z) => <Rod key={z} a={[A, RAIL, z]} b={[A, HANG + 0.08, z]} r={0.003} mat={brass} />)}
      <Liftable pos={[A, HANG, 2.2]} rot={[0, Math.PI, 0]} face={[0, 0, 0]} onTouch={at('air', 2.2)} foley="tick">
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.gun}><cylinderGeometry args={[0.075, 0.075, 0.03, 24]} /></mesh>
        <mesh position={[0, 0, 0.0155]}><circleGeometry args={[0.068, 24]} /><meshStandardMaterial map={gaugeTex} emissiveMap={gaugeTex} emissive="#ffffff" emissiveIntensity={0.25} /></mesh>
        <mesh position={[0, 0, 0.016]} material={brass}><torusGeometry args={[0.07, 0.006, 6, 24]} /></mesh>
      </Liftable>
      <Liftable pos={[A, HANG + 0.03, 3.6]} rot={[0.2, 0, 0]} face={[Math.PI / 2, 0, 0]} onTouch={at('air', 3.6)} foley="coin">
        <mesh material={brass}><cylinderGeometry args={[0.013, 0.015, 0.09, 12]} /></mesh>
        <mesh position={[0, -0.047, 0]} material={brass}><cylinderGeometry args={[0.018, 0.018, 0.006, 12]} /></mesh>
      </Liftable>
      <Liftable pos={[A, HANG + 0.03, 4.0]} rot={[0, 0.4, 0]} face={[0, 0, 0]} onTouch={at('air', 4.0)} foley="chime">
        <mesh position={[0, 0.03, 0]} scale={[1, 1, 0.22]} material={m.prop}><cylinderGeometry args={[0.03, 0.042, 0.11, 10]} /></mesh>
        <mesh position={[0, -0.045, 0]} scale={[1, 1, 0.22]} material={m.yellow}><cylinderGeometry args={[0.042, 0.038, 0.04, 10]} /></mesh>
      </Liftable>
      <Liftable pos={[A, HANG, 4.42]} rot={[0, Math.PI / 2, 0]} face={[0, Math.PI / 2, 0]} onTouch={at('air', 4.42)} foley="switch">
        <mesh position={[0, 0.03, 0.04]} rotation={[Math.PI / 2, 0, 0]} material={m.gun}><cylinderGeometry args={[0.022, 0.022, 0.15, 12]} /></mesh>
        <mesh position={[0, -0.03, -0.01]} rotation={[0.3, 0, 0]} material={m.gun}><boxGeometry args={[0.03, 0.1, 0.035]} /></mesh>
        <mesh position={[0, 0.0, -0.035]} material={brass}><boxGeometry args={[0.032, 0.035, 0.03]} /></mesh>
      </Liftable>

      {/* ------------- where they meet: the newspaper, his words above it */}
      <Liftable pos={[0, SHELF + 0.105, 4.74]} rot={[1.2, Math.PI, 0]} face={[0, 0, 0]} dist={0.5} heldScale={1.6} onTouch={at('meet', 4.74)} foley="paper">
        <mesh material={paperMat}><planeGeometry args={[0.3, 0.3 * 740 / 1024]} /></mesh>
      </Liftable>
      <group position={[0.21, SHELF + 0.13, 4.62]} rotation={[0, Math.PI - 0.3, 0.12]} userData={{ dynamic: true }}>
        <group rotation={[-1.1, 0, 0]}><Scrap text={WORDS.newspaper} pos={[0, 0, 0]} w={0.24} size={64} /></group>
      </group>
      <group userData={{ dynamic: true }}>
        <Scrap text={WORDS.meet} pos={[0, Y + 1.43, 4.885]} ry={Math.PI} w={0.92} size={54} />
      </group>

      <Marker id="mole" /><Marker id="sea" /><Marker id="air" />
    </group>
  )
}
