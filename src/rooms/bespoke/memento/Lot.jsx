import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import Touchable from '../../Touchable.jsx'
import { Figure } from '../../figure.jsx'
import { standardMat, makeSurface } from '../../materials.js'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { mergeStatic } from '../../kit/mergeStatic.js'
import { get as getSetting } from '../../../settings.js'
import { Chevrolet, Jaguar } from './Cars.jsx'
import { paintCorrugated, paintBoards, paintPolaroidPicture, paintGlow, paintTuft, paintGravel, paintSheer } from './mementoTextures.js'
import { WALL, DOORWAY, CHEVY, JAG, TEDDY, PLANT, POLAROID, SHEET_WINDOW, POLE, LOW_WALL, ROAD } from './zones.js'

// MEMENTO: THE ARRIVAL. The lot outside the abandoned warehouse, hard
// afternoon sun on the outskirts of Los Angeles (docs/films/memento.md,
// references public/stills/memento/arrival, doorway, polaroid).
//
// Hero frame from spawn: the long pale corrugated wall across the frame,
// streaked and rusting at the seams, one dark doorway a little left of
// centre under a plain lintel. Teddy's Chevrolet nose to the wall on the
// left, Teddy at its rear quarter facing you; the black Jaguar on the right
// with its trunk up and a box inside; gravel, weeds, one scraggly plant at
// the wall; above the roof edge a power pole and its line, dry hills far
// off, a white-hot sky. Nothing explains any of it.
//
// What moves: a faint heat shimmer over the gravel, the weeds and the plant
// stirring, a dust devil now and then, a sheet breathing in a broken high
// window, Teddy breathing and his head turning to follow you, a fly, a car
// crossing far off on the road behind you.

const reduced = () => getSetting('motion.sway') === false || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const Dyn = ({ children }) => <group userData={{ dynamic: true }}>{children}</group>

// ------------------------------------------------------------------ light and sky
// The lot's reflection map: the sky, the dry ground and the pale wall in front
// (so the black Jaguar holds the wall in its paint). Built once.
const ENV_VERT = 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }'
const ENV_FRAG = `varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir);
  vec3 zen = vec3(0.80,0.86,0.92), hor = vec3(1.0,0.98,0.94), gnd = vec3(0.62,0.56,0.47);
  vec3 c = d.y > 0.0 ? mix(hor, zen, pow(d.y, 0.6)) : mix(hor * 0.85, gnd, pow(-d.y, 0.5));
  // the wall: a pale band across the -z half, eye height to a little above
  float wall = smoothstep(-0.05, 0.05, -d.z) * smoothstep(-0.25, -0.02, d.y) * (1.0 - smoothstep(0.25, 0.32, d.y));
  c = mix(c, vec3(0.80,0.83,0.84), wall * 0.85);
  gl_FragColor = vec4(c, 1.0);
}`
export function useLotEnv() {
  const gl = useThree((s) => s.gl)
  const tex = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl)
    const sc = new THREE.Scene()
    const geo = new THREE.SphereGeometry(10, 48, 24)
    const mat = new THREE.ShaderMaterial({ vertexShader: ENV_VERT, fragmentShader: ENV_FRAG, side: THREE.BackSide })
    sc.add(new THREE.Mesh(geo, mat))
    const rt = pm.fromScene(sc, 0.015)
    geo.dispose(); mat.dispose(); pm.dispose()
    return rt
  }, [gl])
  useEffect(() => () => tex.dispose(), [tex])
  return tex.texture
}

const SKY_VERT = 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }'
const SKY_FRAG = `varying vec3 vDir;
uniform vec3 uHorizon; uniform vec3 uZenith; uniform vec3 uSun;
void main(){
  vec3 d = normalize(vDir);
  float h = max(0.0, d.y);
  vec3 c = mix(uHorizon, uZenith, pow(h, 0.55));
  // the white-hot glare round the sun, wide and soft
  float s = max(0.0, dot(d, normalize(uSun)));
  c += vec3(1.0, 0.97, 0.9) * (pow(s, 6.0) * 0.18 + pow(s, 60.0) * 0.5);
  // the haze sits on the horizon
  c = mix(c, uHorizon * 1.02, (1.0 - smoothstep(0.0, 0.12, h)) * 0.6);
  gl_FragColor = vec4(c, 1.0);
}`
function Sky({ sun }) {
  const ref = useRef()
  const mat = useOwned(() => new THREE.ShaderMaterial({
    vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uHorizon: { value: new THREE.Color('#fffbf1') }, uZenith: { value: new THREE.Color('#e7e6de') }, uSun: { value: new THREE.Vector3(...sun) } },
  }), [])
  const geo = useMemo(() => new THREE.SphereGeometry(1900, 40, 20), [])
  useEffect(() => () => geo.dispose(), [geo])
  useFrame(({ camera }) => { if (ref.current) ref.current.position.copy(camera.position) })
  return <mesh ref={ref} geometry={geo} material={mat} frustumCulled={false} renderOrder={-10} />
}

// Dry hills all the way round, highest behind the warehouse: three ridgelines
// that overlap, the far one paler and bluer in the haze, the near one brown
// with a speckle of scrub. Hazed by hand (the scene fog would erase them);
// they shimmer a little in the heat.
const RIDGES = [
  { R: 1900, base: 610, amp: 90, freq: [3, 7, 17], seed: 1.1, low: '#cdd3d6', high: '#d7dbdc', haze: 0.0, scrub: 0 },
  { R: 1500, base: 470, amp: 80, freq: [4, 9, 23], seed: 2.7, low: '#bdb2a0', high: '#c8bea9', haze: 0.0, scrub: 0.03 },
  { R: 1150, base: 360, amp: 60, freq: [5, 13, 31], seed: 4.3, low: '#a08d70', high: '#ad9b7c', haze: 0.0, scrub: 0.1 },
]
function ridgeGeo({ R, base, amp, freq, seed, low, high, scrub }) {
  const N = 720, ROWS = 6
  const pos = [], col = [], idx = []
  const lo = new THREE.Color(low), hi = new THREE.Color(high), c = new THREE.Color(), dk = new THREE.Color('#4f4636')
  let s = Math.floor(seed * 1000)
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2
    const x = Math.sin(a), z = -Math.cos(a)
    const back = Math.max(0, Math.cos(a))
    let h = base * (0.35 + 0.65 * Math.pow(back, 1.2))
    h += Math.sin(a * freq[0] + seed) * amp * (0.35 + back * 0.65) + Math.sin(a * freq[1] + seed * 2) * amp * 0.35 + Math.sin(a * freq[2] + seed * 3) * amp * 0.12
    h = Math.max(25, h)
    for (let k = 0; k <= ROWS; k++) {
      const v = k / ROWS
      pos.push(x * R, -8 + (h + 8) * v, z * R)
      c.copy(lo).lerp(hi, v)
      if (scrub && r() < 0.55) c.lerp(dk, scrub * (0.5 + r()))
      col.push(c.r, c.g, c.b)
    }
    if (i < N) for (let k = 0; k < ROWS; k++) {
      const p0 = i * (ROWS + 1) + k, p1 = p0 + ROWS + 1
      idx.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  return g
}
function Hills() {
  const uTime = useRef({ value: 0 })
  const geos = useMemo(() => RIDGES.map(ridgeGeo), [])
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos])
  const mat = useOwned(() => {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime.current
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n  float top = step(60.0, position.y);\n  transformed.y += top * sin(uTime * 3.1 + position.x * 0.02) * 1.2 * sin(uTime * 0.7 + position.z * 0.01);')
    }
    m.customProgramCacheKey = () => 'mem-hills'
    return m
  }, [])
  useFrame(({ clock }) => { uTime.current.value = reduced() ? 0 : clock.elapsedTime })
  return (
    <group>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={mat} renderOrder={-9 + i} frustumCulled={false} />)}
    </group>
  )
}

// ------------------------------------------------------------------ the ground
function Ground() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(160, 160, 80, 80)
    g.rotateX(-Math.PI / 2)
    g.translate(0, 0, 40)
    const p = g.attributes.position
    const col = new Float32Array(p.count * 3)
    const base = new THREE.Color('#ffffff'), dark = new THREE.Color('#dcd6cb'), pale = new THREE.Color('#fbfaf6')
    const c = new THREE.Color()
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i)
      const n = Math.sin(x * 0.21 + Math.sin(z * 0.17) * 2) * 0.5 + Math.sin(z * 0.33 - x * 0.11) * 0.3 + Math.sin(x * 0.9 + z * 0.7) * 0.2
      c.copy(base).lerp(n > 0 ? dark : pale, Math.min(1, Math.abs(n)) * 0.55)
      // tyre-packed dirt in the lane between the cars, darker by the wall
      const lane = Math.exp(-Math.pow((x + 0.9) / 1.6, 2)) * (z > 0 && z < 14 ? 1 : 0)
      c.lerp(new THREE.Color('#d9cbb2'), lane * 0.5)
      if (z < 1.2 && z > -0.5) c.multiplyScalar(0.86)
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  const gravel = useOwned(() => {
    const t = makePaintedTexture(1024, 1024, paintGravel)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(100, 100)
    return t
  }, [])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ map: gravel, bumpMap: gravel, bumpScale: 1.2, vertexColors: true, roughness: 0.95 }), [gravel])
  // the concrete apron along the wall foot
  const apron = standardMat({ kind: 'concrete', tint: '#cdc6b8', wear: 0.6, seed: 'mem-apron', repeat: [14, 1] })
  return (
    <group>
      <mesh geometry={geo} material={mat} receiveShadow />
      <mesh position={[0, 0.012, 0.55]} rotation={[-Math.PI / 2, 0, 0]} material={apron} receiveShadow>
        <planeGeometry args={[60, 1.1]} />
      </mesh>
    </group>
  )
}

// A dark soft shadow under each car, where the sun cannot reach the gravel.
function ContactShadow({ x, z, w, d }) {
  const tex = useOwned(() => makePaintedTexture(128, 128, paintGlow), [])
  const mat = useOwned(() => new THREE.MeshBasicMaterial({ map: tex, color: '#000000', transparent: true, opacity: 0.72, depthWrite: false }), [tex])
  return <mesh position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]} material={mat} renderOrder={1}><planeGeometry args={[w * 0.82, d * 0.9]} /></mesh>
}

// ------------------------------------------------------------------ the warehouse
// A strip of corrugated sheet in the plane z = 0 from x0 to x1, y0 to y1. The
// ribs are geometry (a sine in z on world x, so neighbouring strips line up),
// their normals exact, so the sun rakes them.
const PITCH = 0.1, AMP = 0.014
function corrugatedGeo(x0, x1, y0, y1) {
  const step = PITCH / 8
  const n = Math.max(2, Math.ceil((x1 - x0) / step))
  const pos = [], nor = [], uv = [], idx = []
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * (i / n)
    const ph = (x / PITCH) * Math.PI * 2
    const z = AMP * Math.sin(ph)
    const dz = AMP * (Math.PI * 2 / PITCH) * Math.cos(ph)
    const l = Math.hypot(dz, 1)
    for (const y of [y0, y1]) {
      pos.push(x, y, z)
      nor.push(-dz / l, 0, 1 / l)
      uv.push(x / 16, y / 4.7)
    }
    if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

function Warehouse({ env }) {
  const tex = useOwned(() => {
    const t = makePaintedTexture(2048, 602, paintCorrugated)
    t.wrapS = THREE.RepeatWrapping
    return t
  }, [])
  const sheet = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.3, envMap: env, envMapIntensity: 0.55 }), [tex, env])
  const D = DOORWAY
  const jL = D.x - D.w / 2, jR = D.x + D.w / 2, top = D.h
  const geos = useMemo(() => [
    corrugatedGeo(WALL.x0, jL - 0.09, 0, WALL.eave),
    corrugatedGeo(jR + 0.09, WALL.x1, 0, WALL.eave),
    corrugatedGeo(jL - 0.09, jR + 0.09, top + 0.2, WALL.eave),
  ], [jL, jR, top])
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos])
  const timber = standardMat({ kind: 'wood', tint: '#7d776c', wear: 0.75, seed: 'mem-lintel', roughness: 1 })
  const trim = standardMat({ kind: 'metal', tint: '#9aa1a2', wear: 0.6, seed: 'mem-fascia', roughness: 0.9 })
  const roofMat = standardMat({ kind: 'metal', tint: '#a8aca9', wear: 0.5, seed: 'mem-roof' })
  return (
    <group>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={sheet} castShadow receiveShadow />)}
      {/* the eave: a fascia over a gutter, the roof going back to the ridge */}
      <mesh material={trim} position={[0, WALL.eave + 0.11, 0.2]} castShadow receiveShadow><boxGeometry args={[WALL.x1 - WALL.x0 + 0.4, 0.24, 0.08]} /></mesh>
      <mesh material={trim} position={[0, WALL.eave - 0.02, 0.24]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, WALL.x1 - WALL.x0, 10, 1, true, 0, Math.PI]} /></mesh>
      <mesh material={roofMat} position={[0, (WALL.eave + WALL.ridge) / 2 + 0.2, -WALL.depth / 4 + 0.1]} rotation={[-Math.atan2(WALL.ridge - WALL.eave, WALL.depth / 2) - Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WALL.x1 - WALL.x0 + 0.4, Math.hypot(WALL.depth / 2, WALL.ridge - WALL.eave) + 0.3]} />
      </mesh>
      {/* the ends and the back, plain, so nothing shows through */}
      {[WALL.x0, WALL.x1].map((x) => <mesh key={x} material={roofMat} position={[x, WALL.eave / 2, -WALL.depth / 2]}><boxGeometry args={[0.1, WALL.eave, WALL.depth]} /></mesh>)}
      {/* the doorway: two weathered jambs and a plain lintel; beyond it the
          warehouse (Inside, below) */}
      <mesh material={timber} position={[jL - 0.045, top / 2 + 0.05, 0.03]} castShadow receiveShadow><boxGeometry args={[0.1, top + 0.1, 0.12]} /></mesh>
      <mesh material={timber} position={[jR + 0.045, top / 2 + 0.05, 0.03]} castShadow receiveShadow><boxGeometry args={[0.1, top + 0.1, 0.12]} /></mesh>
      <mesh material={timber} position={[D.x, top + 0.1, 0.04]} castShadow receiveShadow><boxGeometry args={[D.w + 0.42, 0.2, 0.15]} /></mesh>
    </group>
  )
}

// Inside the doorway: the warehouse (references `warehouse`, `teddy`). A
// shallow dim room of rough boards; at the back a window covered by a sheet,
// glowing with the sun behind it, soft folds, a sagging top edge; its light
// lies across the floorboards and a few motes drift in it. From the lot it
// reads as a dark inside with one glowing sheet.
const IN = { w: 3.4, d: 3.2, h: 2.9 }
function Inside() {
  const D = DOORWAY
  const boardTex = useOwned(() => { const t = makePaintedTexture(512, 256, paintBoards); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return t }, [])
  const floorTex = useOwned(() => { const t = makePaintedTexture(512, 256, paintBoards); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 2); return t }, [])
  const sheetTex = useOwned(() => { const t = makePaintedTexture(512, 512, paintSheer); t.wrapS = THREE.RepeatWrapping; t.repeat.set(1.5, 1); return t }, [])
  const m = useOwned(() => {
    const o = {
      boards: new THREE.MeshStandardMaterial({ map: boardTex, roughness: 1, color: '#a39684' }),
      floor: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 1, color: '#8d8272' }),
      frame: new THREE.MeshStandardMaterial({ color: '#3a3128', roughness: 1 }),
      sheet: new THREE.MeshStandardMaterial({ color: '#f6ecd8', map: sheetTex, emissiveMap: sheetTex, emissive: '#ffe4b8', emissiveIntensity: 0.95, roughness: 1, side: THREE.DoubleSide }),
    }
    return Object.assign(Object.values(o), { o })
  }, [boardTex, floorTex, sheetTex]).o
  const glowTex = useOwned(() => makePaintedTexture(128, 128, paintGlow), [])
  const shaft = useOwned(() => new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffe2b0', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), [glowTex])
  // the sheet: folds across, the top edge sagging between its nails
  const sheetGeo = useMemo(() => {
    const w = 1.5, h = 1.25
    const g = new THREE.PlaneGeometry(w, h, 90, 12)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i)
      const u = (x + w / 2) / w, v = (y + h / 2) / h
      const sag = Math.sin(u * Math.PI) * 0.09 * v * v
      p.setY(i, y - sag)
      p.setZ(i, (Math.sin(u * 23 + Math.sin(u * 5) * 1.5) * 0.025 + Math.sin(u * 9) * 0.015) * (0.4 + (1 - v) * 0.8))
    }
    g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => sheetGeo.dispose(), [sheetGeo])
  // the motes, drifting slowly in the light
  const N = 70
  const motes = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const p = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) { p[i * 3] = (Math.random() - 0.5) * 1.2; p[i * 3 + 1] = 0.3 + Math.random() * 1.8; p[i * 3 + 2] = -0.4 - Math.random() * 2.4 }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    return g
  }, [])
  useEffect(() => () => motes.dispose(), [motes])
  const moteMat = useOwned(() => new THREE.PointsMaterial({ map: glowTex, color: '#fff0d0', size: 0.018, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), [glowTex])
  useFrame(({ clock }) => {
    if (reduced()) return
    const t = clock.elapsedTime
    const p = motes.attributes.position
    for (let i = 0; i < N; i++) {
      let y = p.getY(i) + Math.sin(t * 0.3 + i) * 0.0006 + 0.0004
      if (y > 2.2) y = 0.3
      p.setY(i, y)
      p.setX(i, p.getX(i) + Math.sin(t * 0.21 + i * 1.7) * 0.0005)
    }
    p.needsUpdate = true
  })
  const cx = D.x + 0.2
  return (
    <group position={[cx, 0, -0.14]}>
      {/* walls, floor and ceiling: boards in the dark */}
      <mesh material={m.boards} position={[-IN.w / 2, IN.h / 2, -IN.d / 2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[IN.d, IN.h]} /></mesh>
      <mesh material={m.boards} position={[IN.w / 2, IN.h / 2, -IN.d / 2]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[IN.d, IN.h]} /></mesh>
      <mesh material={m.floor} position={[0, 0.004, -IN.d / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[IN.w, IN.d]} /></mesh>
      <mesh material={m.frame} position={[0, IN.h, -IN.d / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[IN.w, IN.d]} /></mesh>
      <mesh material={m.boards} position={[0, IN.h / 2, -IN.d]}><planeGeometry args={[IN.w, IN.h]} /></mesh>
      {/* the window at the back, its frame, the sheet hung over it */}
      <group position={[0.35, 1.45, -IN.d + 0.04]}>
        <mesh material={m.sheet} geometry={sheetGeo} />
        {[-1, 1].map((sd) => <mesh key={sd} material={m.frame} position={[sd * 0.8, 0, 0.02]}><boxGeometry args={[0.08, 1.4, 0.06]} /></mesh>)}
        <mesh material={m.frame} position={[0, 0.68, 0.02]}><boxGeometry args={[1.68, 0.08, 0.06]} /></mesh>
        <mesh material={m.frame} position={[0, -0.68, 0.03]}><boxGeometry args={[1.68, 0.1, 0.08]} /></mesh>
      </group>
      {/* its light, lying across the floorboards toward the door */}
      <mesh material={shaft} position={[0.2, 0.012, -IN.d + 1.1]} rotation={[-Math.PI / 2, 0, 0.18]}><planeGeometry args={[1.6, 2.2]} /></mesh>
      <mesh material={shaft} position={[0.3, 1.0, -IN.d + 0.9]} rotation={[-0.9, 0.15, 0]} renderOrder={2}><planeGeometry args={[1.3, 2.0]} /></mesh>
      <points geometry={motes} material={moteMat} position={[0.3, 0, -0.2]} frustumCulled={false} />
    </group>
  )
}

// The broken high window, and the sheet hung over it breathing in and out
// through the missing pane.
function SheetWindow() {
  const S = SHEET_WINDOW
  const uTime = useRef({ value: 0 })
  const frame = standardMat({ kind: 'metal', tint: '#6f6a62', wear: 0.7, seed: 'mem-winframe' })
  const dark = useOwned(() => new THREE.MeshStandardMaterial({ color: '#191715', roughness: 1 }), [])
  const glass = useOwned(() => new THREE.MeshStandardMaterial({ color: '#8a959a', roughness: 0.15, metalness: 0.6, side: THREE.DoubleSide }), [])
  const cloth = useOwned(() => {
    const m = new THREE.MeshStandardMaterial({ color: '#e6e0d2', roughness: 0.95, side: THREE.DoubleSide })
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime.current
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  float u = uv.x, v = uv.y;
  float breath = 0.5 + 0.5 * sin(uTime * 0.9) * sin(uTime * 0.37 + 1.0);
  float belly = sin(u * 3.14159) * (1.0 - v * 0.65);
  transformed.z += belly * (0.02 + 0.13 * breath) + sin(u * 9.0 + uTime * 2.3) * 0.01 * breath;`)
    }
    return m
  }, [])
  useFrame(({ clock }) => { uTime.current.value = reduced() ? 2 : clock.elapsedTime })
  return (
    <group position={[S.x, S.y, 0.03]}>
      <mesh material={dark} position={[0, 0, 0.01]}><planeGeometry args={[S.w, S.h]} /></mesh>
      <mesh material={cloth} position={[0.1, 0.02, 0.02]}><planeGeometry args={[S.w * 0.72, S.h * 0.85, 12, 8]} /></mesh>
      {/* four lights, three of them still glazed */}
      {[[-0.5, 0.5], [0.5, 0.5], [-0.5, -0.5]].map(([a, b]) => (
        <mesh key={a + ':' + b} material={glass} position={[a * S.w / 2, b * S.h / 2, 0.025]}><planeGeometry args={[S.w / 2 - 0.05, S.h / 2 - 0.05]} /></mesh>
      ))}
      {/* the broken one: shards left in the corners */}
      <mesh material={glass} position={[S.w * 0.38, -S.h * 0.38, 0.026]} rotation={[0, 0, 0.6]}><circleGeometry args={[0.1, 3]} /></mesh>
      <mesh material={glass} position={[S.w * 0.1, -S.h * 0.08, 0.026]} rotation={[0, 0, 2.2]}><circleGeometry args={[0.07, 3]} /></mesh>
      <mesh material={frame} position={[0, 0, 0.03]}><boxGeometry args={[S.w + 0.1, 0.05, 0.05]} /></mesh>
      <mesh material={frame} position={[0, 0, 0.03]}><boxGeometry args={[0.05, S.h + 0.1, 0.05]} /></mesh>
      {[-1, 1].map((s) => <mesh key={'h' + s} material={frame} position={[0, s * (S.h / 2 + 0.03), 0.03]}><boxGeometry args={[S.w + 0.1, 0.06, 0.06]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={'v' + s} material={frame} position={[s * (S.w / 2 + 0.03), 0, 0.03]}><boxGeometry args={[0.06, S.h + 0.1, 0.06]} /></mesh>)}
    </group>
  )
}

// The power pole behind the building and its lines across the sky.
function Pole() {
  const wood = standardMat({ kind: 'wood', tint: '#5d5246', wear: 0.7, seed: 'mem-pole' })
  const line = useOwned(() => new THREE.MeshBasicMaterial({ color: '#2b2a28', fog: false }), [])
  const glassy = useOwned(() => new THREE.MeshStandardMaterial({ color: '#7d8a80', roughness: 0.4 }), [])
  const can = standardMat({ kind: 'metal', tint: '#8f9590', wear: 0.4, seed: 'mem-can' })
  const P = POLE
  const top = P.h - 0.5
  const lines = useMemo(() => {
    const mk = (a, b, sag) => {
      const pts = []
      for (let i = 0; i <= 24; i++) {
        const t = i / 24
        pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t))
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.018, 4, false)
    }
    const out = []
    for (const dx of [-0.75, 0, 0.75]) {
      out.push(mk([P.x + dx, top, P.z], [-46 + dx, top - 0.6, -13], 2.4))
      out.push(mk([P.x + dx, top, P.z], [62 + dx, top + 0.3, -2], 1.8))
    }
    return out
  }, [P.x, P.z, top])
  useEffect(() => () => lines.forEach((g) => g.dispose()), [lines])
  return (
    <group>
      <mesh material={wood} position={[P.x, P.h / 2, P.z]}><cylinderGeometry args={[0.12, 0.17, P.h, 10]} /></mesh>
      <mesh material={wood} position={[P.x, top, P.z]}><boxGeometry args={[2.0, 0.12, 0.12]} /></mesh>
      <mesh material={wood} position={[P.x, top - 1.1, P.z]}><boxGeometry args={[1.4, 0.1, 0.1]} /></mesh>
      {[-0.75, 0, 0.75].map((dx) => <mesh key={dx} material={glassy} position={[P.x + dx, top + 0.1, P.z]}><cylinderGeometry args={[0.045, 0.06, 0.14, 8]} /></mesh>)}
      <mesh material={can} position={[P.x + 0.32, top - 2.0, P.z]}><cylinderGeometry args={[0.26, 0.26, 0.85, 12]} /></mesh>
      {lines.map((g, i) => <mesh key={i} geometry={g} material={line} />)}
    </group>
  )
}

// The low white block wall at the lot's edge, the road beyond it, the houses
// and trees across the road (the view the way back gives you).
function Edge() {
  const block = standardMat({ kind: 'plaster', tint: '#e2ded4', wear: 0.5, seed: 'mem-lowwall', repeat: [8, 1] })
  const cap = standardMat({ kind: 'concrete', tint: '#d2cdc2', wear: 0.4, seed: 'mem-cap' })
  const asphalt = standardMat({ kind: 'asphalt', tint: '#6f6c66', wear: 0.5, seed: 'mem-road', repeat: [40, 2] })
  const stucco = standardMat({ kind: 'plaster', tint: '#d8c7a8', wear: 0.4, seed: 'mem-house' })
  const roof = standardMat({ kind: 'tile', tint: '#8a7a68', wear: 0.5, seed: 'mem-houseroof' })
  const leaf = useOwned(() => new THREE.MeshStandardMaterial({ color: '#59603f', roughness: 1 }), [])
  const W = LOW_WALL
  const runs = [[-34, W.gap[0]], [W.gap[1], 34]]
  return (
    <group>
      {runs.map(([a, b]) => (
        <group key={a}>
          <mesh material={block} position={[(a + b) / 2, W.h / 2, W.z]} castShadow receiveShadow><boxGeometry args={[b - a, W.h, 0.2]} /></mesh>
          <mesh material={cap} position={[(a + b) / 2, W.h + 0.03, W.z]}><boxGeometry args={[b - a, 0.06, 0.26]} /></mesh>
        </group>
      ))}
      <mesh material={asphalt} position={[0, 0.015, ROAD.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[220, ROAD.w]} /></mesh>
      {[[-22, 44, 9, 6], [-4, 47, 11, 7], [18, 45, 8, 6], [36, 48, 10, 7]].map(([x, z, w, d], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh material={stucco} position={[0, 1.5, 0]}><boxGeometry args={[w, 3, d]} /></mesh>
          <mesh material={roof} position={[0, 3.6, 0]} scale={[w / 2 + 0.6, 1.2, d / 2 + 0.6]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.414, 1, 4]} /></mesh>
        </group>
      ))}
      {[[-30, 42], [-12, 52], [8, 43], [27, 51], [44, 44], [-40, 50]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh material={leaf} position={[0, 4, 0]} scale={[2.6, 3.4, 2.6]}><icosahedronGeometry args={[1, 1]} /></mesh>
          <mesh material={leaf} position={[1.4, 3, 0.6]} scale={[1.8, 2.4, 1.8]}><icosahedronGeometry args={[1, 1]} /></mesh>
        </group>
      ))}
    </group>
  )
}

// ------------------------------------------------------------------ what moves
// Weeds: crossed blades, swaying in a shader (one draw call for all of them).
function Weeds() {
  const uTime = useRef({ value: 0 })
  const tex = useOwned(() => makePaintedTexture(128, 128, paintTuft), [])
  const mat = useOwned(() => {
    const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 1, color: '#d8cfa8' })
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime.current
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float hgt = max(0.0, position.y);
  float gust = sin(uTime * 0.6 + wp.x * 0.3) * 0.5 + 0.5;
  transformed.x += hgt * hgt * (0.12 * sin(uTime * 2.1 + wp.x * 1.7 + wp.z) + 0.1 * gust);
  transformed.z += hgt * hgt * 0.05 * sin(uTime * 1.6 + wp.z * 2.1);`)
    }
    m.customProgramCacheKey = () => 'mem-weeds'
    return m
  }, [tex])
  const geo = useMemo(() => {
    const a = new THREE.PlaneGeometry(0.5, 0.5).translate(0, 0.25, 0)
    const b = a.clone().rotateY(Math.PI / 2)
    const g = new THREE.BufferGeometry()
    const merge = (src) => src
    const pa = merge(a), pb = merge(b)
    const pos = [...pa.attributes.position.array, ...pb.attributes.position.array]
    const nor = [...pa.attributes.normal.array, ...pb.attributes.normal.array]
    const uv = [...pa.attributes.uv.array, ...pb.attributes.uv.array]
    const ia = Array.from(pa.index.array), ib = Array.from(pb.index.array).map((v) => v + 4)
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex([...ia, ...ib])
    a.dispose(); b.dispose()
    return g
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  const items = useMemo(() => {
    let s = 17
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    const out = []
    // along the wall foot, thick in the corners and at the seams
    for (let x = -16; x < 16; x += 0.25 + r() * 0.9) {
      if (x > DOORWAY.x - 0.8 && x < DOORWAY.x + 0.8) continue
      out.push([x, 0.06 + r() * 0.35, 0.5 + r() * 1.3, r() * 6])
    }
    // scattered over the lot, fewer in the lane
    for (let i = 0; i < 140; i++) {
      const x = -12 + r() * 22, z = 1 + r() * 20
      if (Math.abs(x + 0.9) < 1.2 && z < 14) continue
      if (x > CHEVY.x - 1.1 && x < CHEVY.x + 1.1 && z < CHEVY.z0 + CHEVY.len) continue
      if (x > JAG.x - 1.0 && x < JAG.x + 1.0 && z < JAG.z0 + JAG.len) continue
      out.push([x, z, 0.4 + r() * 1.0, r() * 6])
    }
    return out.map(([x, z, s1, ry]) => ({ x, z: z < 1 ? z : z, s: s1, ry }))
  }, [])
  const ref = useRef()
  useEffect(() => {
    const o = new THREE.Object3D()
    items.forEach((it, i) => {
      o.position.set(it.x, 0, it.z); o.rotation.set(0, it.ry, 0); o.scale.setScalar(it.s); o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [items])
  useFrame(({ clock }) => { uTime.current.value = reduced() ? 0 : clock.elapsedTime })
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} />
}

// The one scraggly plant against the wall: a few long stems, sparse leaves,
// stirring.
function Plant() {
  const stem = useOwned(() => new THREE.MeshStandardMaterial({ color: '#6d6a48', roughness: 1 }), [])
  const leaf = useOwned(() => new THREE.MeshStandardMaterial({ color: '#8b8a62', roughness: 1 }), [])
  const stems = useMemo(() => {
    let s = 5
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    return Array.from({ length: 13 }, (_, i) => ({
      h: 0.6 + r() * 1.0, lean: (r() - 0.5) * 0.9, ry: r() * 6.28, ph: r() * 6,
      leaves: Array.from({ length: 2 + Math.floor(r() * 4) }, () => ({ t: 0.35 + r() * 0.65, s: 0.018 + r() * 0.025, a: r() * 6 })),
      i,
    }))
  }, [])
  const refs = useRef([])
  useFrame(({ clock }) => {
    const t = reduced() ? 0 : clock.elapsedTime
    stems.forEach((st, i) => {
      const g = refs.current[i]
      if (g) g.rotation.z = st.lean + Math.sin(t * 1.4 + st.ph) * 0.04 + Math.sin(t * 0.5 + st.ph) * 0.03
    })
  })
  return (
    <group position={[PLANT.x, 0, PLANT.z]}>
      {stems.map((st, i) => (
        <group key={i} rotation={[0, st.ry, 0]}>
          <group ref={(el) => { refs.current[i] = el }} rotation={[0, 0, st.lean]}>
            <mesh material={stem} position={[0, st.h / 2, 0]}><cylinderGeometry args={[0.006, 0.012, st.h, 5]} /></mesh>
            {st.leaves.map((l, k) => (
              <mesh key={k} material={leaf} position={[Math.cos(l.a) * 0.05, st.h * l.t, Math.sin(l.a) * 0.05]} scale={[l.s, l.s * 0.5, l.s * 1.6]} rotation={[0.4, l.a, 0]}>
                <icosahedronGeometry args={[1, 0]} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  )
}

// A dust devil, now and then, crossing the lot: a loose funnel of grit.
function DustDevil() {
  const ref = useRef(), pts = useRef()
  const st = useRef({ live: false, next: 14 + Math.random() * 10, t: 0, z: 8, dir: 1 })
  const N = 420
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(N * 3), seed = new Float32Array(N)
    for (let i = 0; i < N; i++) { seed[i] = Math.random(); pos[i * 3 + 1] = Math.pow(Math.random(), 1.6) * 3.6 }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
    return g
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  const tex = useOwned(() => makePaintedTexture(64, 64, paintGlow), [])
  const mat = useOwned(() => new THREE.PointsMaterial({ map: tex, color: '#c9b597', size: 0.12, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true }), [tex])
  useFrame(({ clock }, dt) => {
    const s = st.current, now = clock.elapsedTime
    const g = ref.current
    if (!g) return
    if (!s.live) {
      g.visible = false
      if (now > s.next && !reduced()) { s.live = true; s.t = 0; s.z = 7 + Math.random() * 6; s.dir = Math.random() < 0.5 ? 1 : -1 }
      return
    }
    s.t += dt
    const dur = 16
    const k = s.t / dur
    if (k >= 1) { s.live = false; s.next = now + 35 + Math.random() * 40; g.visible = false; return }
    g.visible = true
    g.position.set(s.dir * (-15 + k * 30), 0, s.z + Math.sin(k * 5) * 1.2)
    mat.opacity = Math.sin(k * Math.PI) * 0.4
    const p = geo.attributes.position, sd = geo.attributes.seed
    for (let i = 0; i < N; i++) {
      const y = p.getY(i)
      const rad = 0.12 + y * y * 0.07 + sd.getX(i) * 0.15
      const a = sd.getX(i) * 40 + s.t * (5 - y * 0.6)
      p.setX(i, Math.cos(a) * rad)
      p.setZ(i, Math.sin(a) * rad)
    }
    p.needsUpdate = true
  })
  return <group ref={ref} visible={false}><points ref={pts} geometry={geo} material={mat} frustumCulled={false} /></group>
}

// The heat coming off the gravel: faint bands of brightness rising and
// wavering over the lot between you and the wall (a haze, not refraction).
const SHIMMER_FRAG = `uniform float uTime; varying vec2 vUv;
void main(){
  float y = vUv.y;
  float w = sin(vUv.x * 90.0 + sin(vUv.x * 13.0 + uTime * 1.3) * 3.0 + uTime * 0.8) * sin(y * 30.0 - uTime * 3.0 + vUv.x * 20.0);
  float a = smoothstep(0.0, 0.25, y) * (1.0 - smoothstep(0.35, 1.0, y)) * (0.5 + 0.5 * w) * 0.055;
  gl_FragColor = vec4(1.0, 0.98, 0.93, a);
}`
function Shimmer() {
  const uTime = useRef({ value: 0 })
  const mat = useOwned(() => new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: SHIMMER_FRAG, transparent: true, depthWrite: false, uniforms: { uTime: uTime.current },
  }), [])
  useFrame(({ clock }) => { uTime.current.value = reduced() ? 0 : clock.elapsedTime })
  return (
    <group>
      {[2.2, 4.0].map((z) => <mesh key={z} material={mat} position={[-0.5, 0.35, z]}><planeGeometry args={[24, 0.7]} /></mesh>)}
    </group>
  )
}

// A fly, looping round Teddy and the cars, now and then coming close.
function Fly() {
  const ref = useRef()
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime
    const m = ref.current
    if (!m) return
    const phase = (t % 26) / 26
    const near = phase > 0.78 ? Math.sin((phase - 0.78) / 0.22 * Math.PI) : 0
    const bx = -1.6 + Math.sin(t * 0.7) * 1.3 + Math.sin(t * 3.1) * 0.25
    const bz = 5.0 + Math.cos(t * 0.9) * 1.2 + Math.sin(t * 2.7) * 0.2
    const by = 1.4 + Math.sin(t * 1.9) * 0.35 + Math.sin(t * 7.3) * 0.05
    m.position.set(bx + (camera.position.x + 0.3 - bx) * near * 0.8, by + (camera.position.y - 0.1 - by) * near * 0.8, bz + (camera.position.z - 0.6 - bz) * near * 0.8)
  })
  return <mesh ref={ref}><sphereGeometry args={[0.009, 6, 4]} /><meshBasicMaterial color="#121212" /></mesh>
}

// A car crossing far off on the road behind you: a silhouette, and its sound
// (memento:car tells the recipe).
function RoadCar() {
  const ref = useRef()
  const st = useRef({ live: false, next: 9 + Math.random() * 8, t: 0, dir: 1 })
  const paint = useOwned(() => new THREE.MeshStandardMaterial({ color: '#2e3134', roughness: 0.4, metalness: 0.4 }), [])
  const glass = useOwned(() => new THREE.MeshStandardMaterial({ color: '#202428', roughness: 0.1, metalness: 0.7 }), [])
  useFrame(({ clock }, dt) => {
    const s = st.current, g = ref.current
    if (!g) return
    if (!s.live) {
      g.visible = false
      if (clock.elapsedTime > s.next) {
        s.live = true; s.t = 0; s.dir = Math.random() < 0.5 ? 1 : -1
        window.dispatchEvent(new CustomEvent('memento:car', { detail: { dur: 9 } }))
      }
      return
    }
    s.t += dt
    const k = s.t / 9
    if (k >= 1) { s.live = false; s.next = clock.elapsedTime + 18 + Math.random() * 26; g.visible = false; return }
    g.visible = true
    g.position.set(s.dir * (-80 + k * 160), 0, ROAD.z + (s.dir > 0 ? 1.8 : -1.8))
    g.rotation.y = s.dir > 0 ? Math.PI / 2 : -Math.PI / 2
  })
  return (
    <group ref={ref} visible={false}>
      <mesh material={paint} position={[0, 0.62, 0]}><boxGeometry args={[1.8, 0.62, 4.6]} /></mesh>
      <mesh material={glass} position={[0, 1.13, -0.2]}><boxGeometry args={[1.6, 0.44, 2.2]} /></mesh>
      {[-1.45, 1.45].map((z) => [-0.85, 0.85].map((x) => <mesh key={x + ':' + z} position={[x, 0.33, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.33, 0.33, 0.2, 12]} /><meshStandardMaterial color="#111" /></mesh>))}
    </group>
  )
}

// ------------------------------------------------------------------ Teddy
// The kit's person, dressed: white polo, dark trousers, wire glasses, a
// moustache, a watch. He breathes, and his head turns to follow you.
const headGeoMatch = (o) => o.isMesh && o.geometry?.type === 'SphereGeometry' && Math.abs((o.geometry.parameters?.radius ?? 0) - 0.105) < 1e-4
const handGeoMatch = (o) => o.isMesh && o.geometry?.type === 'SphereGeometry' && Math.abs((o.geometry.parameters?.radius ?? 0) - 0.045) < 1e-4
function Teddy() {
  const root = useRef()
  const neck = useRef(null)
  const yaw = useRef(0)
  const _v = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => {
    const g = root.current
    if (!g) return undefined
    const added = []
    const mats = [
      new THREE.MeshStandardMaterial({ color: '#c9c6bd', roughness: 0.3, metalness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: '#2a211b', roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.5, metalness: 0.4 }),
      new THREE.MeshStandardMaterial({ color: '#d9d6cc', roughness: 0.3, metalness: 0.8 }),
    ]
    const [wire, tache, strap, face] = mats
    let head = null
    const hands = []
    g.traverse((o) => { if (headGeoMatch(o)) head = o; if (handGeoMatch(o)) hands.push(o) })
    // a polo: short sleeves (bare forearms and elbows), worn untucked but
    // without the kit's jacket hem
    const skin = head && head.material
    g.traverse((o) => {
      const p = o.geometry?.parameters
      if (!o.isMesh || !p) return
      if (skin && o.geometry.type === 'CapsuleGeometry' && Math.abs(p.radius - 0.047) < 1e-4) o.material = skin
      if (skin && o.geometry.type === 'SphereGeometry' && Math.abs(p.radius - 0.05) < 1e-4) o.material = skin
      if (o.geometry.type === 'CylinderGeometry' && Math.abs((p.radiusTop ?? 0) - 0.128) < 1e-4) o.visible = false
    })
    if (head) {
      const hg = head.parent
      neck.current = hg.parent
      const add = (geo, mat, p, r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); hg.add(m); added.push(m) }
      for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.019, 0.0022, 6, 18), wire, [s * 0.032, 0.012, 0.094])
      add(new THREE.BoxGeometry(0.022, 0.003, 0.003), wire, [0, 0.016, 0.1])
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.003, 0.003, 0.1), wire, [s * 0.052, 0.014, 0.05])
      add(new THREE.BoxGeometry(0.05, 0.011, 0.012), tache, [0, -0.032, 0.098], [0.15, 0, 0])
    }
    // the watch on his left wrist (the figure's left is +x in its own frame)
    g.updateMatrixWorld(true)
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert()
    const left = hands.map((h) => ({ h, x: _v.setFromMatrixPosition(h.matrixWorld).applyMatrix4(inv).x })).sort((a, b) => b.x - a.x)[0]
    if (left) {
      const wrist = left.h.parent
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.016, 14, 1, true), strap)
      band.position.set(0, 0.045, 0)
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 14), face)
      dial.position.set(0.036, 0.045, 0); dial.rotation.set(0, 0, Math.PI / 2)
      wrist.add(band, dial); added.push(band, dial)
    }
    g.traverse((o) => { if (o.isMesh) o.castShadow = true })
    return () => {
      added.forEach((m) => { m.parent && m.parent.remove(m); m.geometry.dispose() })
      mats.forEach((m) => m.dispose())
    }
  }, [_v])
  useFrame(({ camera }, dt) => {
    const n = neck.current
    if (!n) return
    // his head finds you, within what a neck does, and lags a little
    const dx = camera.position.x - TEDDY.pos[0], dz = camera.position.z - TEDDY.pos[2]
    let want = Math.atan2(dx, dz) - TEDDY.ry
    want = Math.atan2(Math.sin(want), Math.cos(want))
    want = THREE.MathUtils.clamp(want, -1.05, 1.05)
    yaw.current = THREE.MathUtils.damp(yaw.current, want, 2.2, dt)
    n.rotation.y = yaw.current
  })
  return (
    <group ref={root} position={TEDDY.pos} rotation={[0, TEDDY.ry, 0]}>
      <Figure pose="stand" color="#efeee8" dressed skin="#c99f84" hair="#3a2c22" shirt="#f3f2ec" legs="#24262b" shoes="#121212" build={0.98} />
    </group>
  )
}

// ------------------------------------------------------------------ the Polaroid
// Lying face up on the gravel a step from spawn. Touch it and it comes up
// into view; touch again, or walk on, and it goes back down. (Phase 2: its
// picture fades to white in your hand.)
function GravelPolaroid({ onTouch }) {
  const ref = useRef()
  const { camera } = useThree()
  const [upAt, setUpAt] = useState(0)            // ms it was lifted, 0 when lying
  const pic = useOwned(() => makePaintedTexture(256, 256, paintPolaroidPicture), [])
  const picMat = useOwned(() => new THREE.MeshStandardMaterial({ map: pic, roughness: 0.35 }), [pic])
  const whiteMat = useOwned(() => new THREE.MeshStandardMaterial({ color: '#f4f2ec', roughness: 0.6, transparent: true, opacity: 0, depthWrite: false }), [])
  const card = useOwned(() => new THREE.MeshStandardMaterial({ color: '#f1eee6', roughness: 0.8 }), [])
  const rest = useMemo(() => ({ p: new THREE.Vector3(...POLAROID.pos), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, POLAROID.ry)) }), [])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), f: new THREE.Vector3(), at: new THREE.Vector3() }), [])
  const lift = () => { tmp.at.copy(camera.position); setUpAt(performance.now()) }
  // (Touchable swaps each mesh's material for a clone on hover, so the fade
  // drives whatever material the white mesh carries now)
  const white = useRef()
  useEffect(() => {
    window.__mementoEgg = lift
    return () => { delete window.__mementoEgg }
  })
  useFrame((_, dt) => {
    const m = ref.current
    if (!m) return
    const held = upAt ? (performance.now() - upAt) / 1000 : 0
    // held: the picture fades to white over a few seconds (no flash), then
    // it settles back down on the gravel; walking off puts it down too
    if (upAt && (held > 6.5 || camera.position.distanceTo(tmp.at) > 1.6)) setUpAt(0)
    const wm = white.current ? white.current.material : whiteMat
    const fade = upAt ? Math.min(1, Math.max(0, (held - 0.8) / 3.6)) : Math.max(0, wm.opacity - dt * 0.4)
    wm.opacity = fade * fade * (3 - 2 * fade)
    if (upAt) {
      camera.getWorldDirection(tmp.f)
      tmp.p.copy(camera.position).addScaledVector(tmp.f, 0.34).add({ x: 0, y: -0.03, z: 0 })
      tmp.q.copy(camera.quaternion)
    } else { tmp.p.copy(rest.p); tmp.q.copy(rest.q) }
    const k = 1 - Math.exp(-dt * 6)
    m.position.lerp(tmp.p, k)
    m.quaternion.slerp(tmp.q, k)
  })
  return (
    <Touchable reach={2.2} foley="paper" anchor={POLAROID.pos} onUse={() => { if (upAt) setUpAt(0); else lift(); onTouch && onTouch() }}>
      <group ref={ref} position={POLAROID.pos} quaternion={rest.q}>
        <mesh material={card} position={[0, 0, -0.0005]}><boxGeometry args={[0.088, 0.107, 0.001]} /></mesh>
        <mesh material={picMat} position={[0, 0.0095, 0.0006]}><planeGeometry args={[0.079, 0.079]} /></mesh>
        <mesh ref={white} material={whiteMat} position={[0, 0.0095, 0.0008]}><planeGeometry args={[0.079, 0.079]} /></mesh>
      </group>
    </Touchable>
  )
}

// ------------------------------------------------------------------ the scene
export default function Lot({ onDoorway, env }) {
  // fold the static set into one mesh per material once it has mounted
  const root = useRef()
  useEffect(() => {
    let undo = null
    const t = setTimeout(() => { if (root.current) undo = mergeStatic(root.current) }, 1200)
    return () => { clearTimeout(t); if (undo) undo() }
  }, [])
  const D = DOORWAY
  return (
    <group ref={root}>
      <Dyn><Sky sun={[-0.5, 0.75, 0.6]} /></Dyn>
      <Dyn><Hills /></Dyn>
      <Ground />
      <Warehouse env={env} />
      <Dyn><Inside /></Dyn>
      <Dyn><SheetWindow /></Dyn>
      <Pole />
      <Edge />
      <Chevrolet pos={[CHEVY.x, 0, CHEVY.z0]} env={env} />
      <Jaguar pos={[JAG.x, 0, JAG.z0]} env={env} />
      <ContactShadow x={CHEVY.x} z={CHEVY.z0 + CHEVY.len / 2} w={CHEVY.w + 0.5} d={CHEVY.len + 0.4} />
      <ContactShadow x={JAG.x} z={JAG.z0 + JAG.len / 2} w={JAG.w + 0.5} d={JAG.len + 0.4} />
      <Dyn><Teddy /></Dyn>
      <Dyn><Weeds /></Dyn>
      <Dyn><Plant /></Dyn>
      <Dyn><Shimmer /></Dyn>
      <Dyn><DustDevil /></Dyn>
      <Dyn><Fly /></Dyn>
      <Dyn><RoadCar /></Dyn>
      <Dyn><GravelPolaroid /></Dyn>
      {/* the door frame is the touch for going in */}
      <Dyn>
        <Touchable reach={2.6} foley="creak" anchor={[D.x, 1.2, 0]} onUse={onDoorway}>
          <mesh position={[D.x, D.h / 2, -0.06]}>
            <planeGeometry args={[D.w + 0.2, D.h + 0.2]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </Touchable>
      </Dyn>
    </group>
  )
}
