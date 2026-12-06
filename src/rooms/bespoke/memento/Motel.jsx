import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import Touchable from '../../Touchable.jsx'
import { Figure } from '../../figure.jsx'
import { standardMat } from '../../materials.js'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { mergeStatic } from '../../kit/mergeStatic.js'
import { houseLevel } from '../../houseLights.js'
import { paintCarpet, paintPopcorn, paintSheer, paintGlow } from './mementoTextures.js'
import { paintQuiltDiamond, paintWallPaint, paintLaminate, paintBibleCover } from './roomTextures.js'
import { colourNow, keyColourAt, warmthAt } from './colour.js'
import { NearStand, FarStand, DresserTop, TableTop, SammyFile } from './Strands.jsx'
import People from './People.jsx'
import Game from './Game.jsx'
import DevelopEvent from './Event.jsx'
import { RateCard, MirrorLine } from './Record.jsx'
import {
  ROOM, RW, RD, RH, WALL_T, DOOR, BATH_DOOR, VANITY, BED, STAND_NEAR, STAND_FAR, DRESSER, WINDOW, AC, TABLE,
  CHAIRS, LEONARD,
} from './zones.js'

// MEMENTO: THE ROOM. Leonard's room at the Discount Inn (docs/films/memento.md,
// references public/stills/memento/room, bw, table, phone, cord), an honest
// composite of the film's two motel rooms: the colour room's panelled
// headboard, blue quilted spread and swing-arm lamps, the black-and-white
// room's window, round table and wall unit.
//
// One room, 4 m by 6.5 m, 2.4 m to a popcorn ceiling. Door at +z, window at
// -z; the bed wall on the left, the dresser wall on the right; the vanity and
// the bathroom door by the entry.
//
// The eight slots (Phase 2) live in their own files: the strands' objects
// (Strands.jsx), the people on the spread (People.jsx), the game on the
// vanity (Game.jsx), the event at the table (Event.jsx), the record and the
// mirror line (Record.jsx); his words sit where the sheet puts them.
//
// Light (three layers, seven real lights in all with the shared three): the
// window is the key (the shared directional light, Memento.jsx, coming in
// through the opening only) with a soft spill inside the sheers; the
// practicals are the two pairs of swing-arm lamps and the vanity's bar (a
// point light each; the cones and the nightstand lamp's shade glow). Every
// material keeps its true colour: the black-and-white is the grade.

const Dyn = ({ children }) => <group userData={{ dynamic: true }}>{children}</group>

// A face of the room (a plane facing in), its UVs in metres so every wall
// carries the same finish at the same scale. tile 0: the texture covers it once.
function Face({ w, h, pos, rot = [0, 0, 0], mat, tile = 2.4, cast = true }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h)
    const uv = g.attributes.uv
    if (tile) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * h / tile)
    return g
  }, [w, h, tile])
  useEffect(() => () => geo.dispose(), [geo])
  return <mesh geometry={geo} position={pos} rotation={rot} material={mat} castShadow={cast} receiveShadow />
}

export function Box({ p, s, mat, r = [0, 0, 0], cast = true, ...rest }) {
  return <mesh position={p} rotation={r} material={mat} castShadow={cast} receiveShadow {...rest}><boxGeometry args={s} /></mesh>
}

function useGeo(make, deps) {
  const g = useMemo(make, deps) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => g.dispose(), [g])
  return g
}

// ------------------------------------------------------------------ materials
function useRoomMats() {
  const carpetTex = useOwned(() => makePaintedTexture(1024, 1664, paintCarpet), [])
  const popTex = useOwned(() => { const t = makePaintedTexture(512, 512, paintPopcorn); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 8); return t }, [])
  const quiltTex = useOwned(() => { const t = makePaintedTexture(512, 512, paintQuiltDiamond); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.4, 2.4); return t }, [])
  const sheerTex = useOwned(() => { const t = makePaintedTexture(512, 512, paintSheer); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t }, [])
  const wallTex = useOwned(() => { const t = makePaintedTexture(1024, 1024, paintWallPaint); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t }, [])
  const lamTex = useOwned(() => makePaintedTexture(512, 512, paintLaminate), [])
  const bibleTex = useOwned(() => makePaintedTexture(256, 352, paintBibleCover), [])
  // the glass's sheen: a soft diagonal streak, brighter toward the light bar
  const sheenTex = useOwned(() => makePaintedTexture(256, 256, (c) => {
    const ctx = c.getContext('2d')
    const g = ctx.createLinearGradient(0, 0, 256, 256)
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.25, 'rgba(255,255,255,0.15)')
    g.addColorStop(0.45, 'rgba(255,255,255,0.55)'); g.addColorStop(0.55, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(255,255,255,0.05)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256)
  }), [])
  const own = useOwned(() => {
    const m = {
      carpet: new THREE.MeshStandardMaterial({ map: carpetTex, bumpMap: carpetTex, bumpScale: 0.6, roughness: 1 }),
      ceiling: new THREE.MeshStandardMaterial({ map: popTex, bumpMap: popTex, bumpScale: 0.8, roughness: 1 }),
      wall: new THREE.MeshStandardMaterial({ map: wallTex, bumpMap: wallTex, bumpScale: 0.25, roughness: 0.92 }),
      quilt: new THREE.MeshStandardMaterial({ map: quiltTex, bumpMap: quiltTex, bumpScale: 2.2, roughness: 0.46, metalness: 0.05 }),
      piping: new THREE.MeshStandardMaterial({ color: '#41597d', roughness: 0.5 }),
      sheer: new THREE.MeshStandardMaterial({ map: sheerTex, emissiveMap: sheerTex, emissive: '#ffffff', emissiveIntensity: 0.92, roughness: 1, side: THREE.DoubleSide }),
      blaze: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
      cone: new THREE.MeshStandardMaterial({ color: '#e3a044', emissive: '#e08424', emissiveIntensity: 0.12, roughness: 0.55 }),
      coneIn: new THREE.MeshStandardMaterial({ color: '#fff2d0', emissive: '#ffcd80', emissiveIntensity: 1.05, side: THREE.BackSide }),
      rim: new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffd690', emissiveIntensity: 0.8 }),
      bulb: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff0c8', emissiveIntensity: 1.6 }),
      shade: new THREE.MeshStandardMaterial({ color: '#efe2c4', emissive: '#ffcf86', emissiveIntensity: 0.55, roughness: 0.9, side: THREE.DoubleSide }),
      brass: new THREE.MeshStandardMaterial({ color: '#b8995c', roughness: 0.35, metalness: 0.85 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#c9cccc', roughness: 0.2, metalness: 0.9 }),
      phone: new THREE.MeshStandardMaterial({ color: '#d8c8a4', roughness: 0.45 }),
      phoneKey: new THREE.MeshStandardMaterial({ color: '#f2ecdc', roughness: 0.4 }),
      paper: new THREE.MeshStandardMaterial({ color: '#f1eee4', roughness: 0.9 }),
      dark: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.6 }),
      screen: new THREE.MeshStandardMaterial({ color: '#202628', roughness: 0.12, metalness: 0.4, emissive: '#0c1112', emissiveIntensity: 0.4 }),
      tvBody: new THREE.MeshStandardMaterial({ color: '#2b2a2a', roughness: 0.5 }),
      acBody: new THREE.MeshStandardMaterial({ color: '#cfc5b0', roughness: 0.55 }),
      acGrille: new THREE.MeshStandardMaterial({ color: '#8f8775', roughness: 0.7 }),
      porcelain: new THREE.MeshStandardMaterial({ color: '#efeee8', roughness: 0.2 }),
      porcelainIn: new THREE.MeshStandardMaterial({ color: '#e9e7e0', roughness: 0.18, side: THREE.DoubleSide }),
      // the tap and drain: bright polished metal that still reads without an environment to reflect
      tap: new THREE.MeshStandardMaterial({ color: '#d6d9da', roughness: 0.16, metalness: 0.45 }),
      counter: new THREE.MeshStandardMaterial({ color: '#d9d1bf', roughness: 0.4 }),
      pillow: new THREE.MeshStandardMaterial({ color: '#eeeae0', roughness: 0.9 }),
      sheen: new THREE.MeshBasicMaterial({ map: sheenTex, color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending }),
      laminate: new THREE.MeshStandardMaterial({ map: lamTex, roughness: 0.35 }),
      edgeBand: new THREE.MeshStandardMaterial({ color: '#3a2e22', roughness: 0.5 }),
      bible: new THREE.MeshStandardMaterial({ map: bibleTex, roughness: 0.7 }),
    }
    return Object.assign(Object.values(m), { m })
  }, [carpetTex, popTex, quiltTex, sheerTex, wallTex, lamTex, bibleTex, sheenTex]).m
  return {
    ...own,
    base: standardMat({ kind: 'wood', tint: '#3f342c', wear: 0.4, seed: 'mem-base' }),
    head: standardMat({ kind: 'wood', tint: '#5a3a24', wear: 0.35, seed: 'mem-headboard' }),
    stand: standardMat({ kind: 'wood', tint: '#946946', wear: 0.4, seed: 'mem-stand' }),
    dresser: standardMat({ kind: 'wood', tint: '#76583a', wear: 0.35, seed: 'mem-dresser' }),
    door: standardMat({ kind: 'wood', tint: '#76644f', wear: 0.3, seed: 'mem-door' }),
    trim: standardMat({ kind: 'wood', tint: '#e2ddd0', wear: 0.25, seed: 'mem-casing', roughness: 0.8 }),
    drape: standardMat({ kind: 'fabric', tint: '#a88a60', wear: 0.25, seed: 'mem-drape', roughness: 0.95 }),
    cornice: standardMat({ kind: 'fabric', tint: '#9a7d56', wear: 0.3, seed: 'mem-cornice' }),
    frame: standardMat({ kind: 'metal', tint: '#b3b4ae', wear: 0.3, seed: 'mem-winframe-r' }),
    pedestal: standardMat({ kind: 'wood', tint: '#2f2a25', wear: 0.4, seed: 'mem-pedestal', roughness: 0.9 }),
    uphol: standardMat({ kind: 'fabric', tint: '#5d4838', wear: 0.4, seed: 'mem-chair' }),
    chairWood: standardMat({ kind: 'wood', tint: '#4a3526', wear: 0.4, seed: 'mem-chairwood' }),
    bedBase: standardMat({ kind: 'fabric', tint: '#3d342c', wear: 0.4, seed: 'mem-bedbase' }),
  }
}

// ------------------------------------------------------------------ the shell
function Shell({ M }) {
  const D = DOOR, W = WINDOW
  const dl = D.x - D.w / 2, dr = D.x + D.w / 2
  return (
    <group>
      <Face w={RW * 2} h={RD * 2} pos={[0, 0, 0]} rot={[-Math.PI / 2, 0, 0]} mat={M.carpet} tile={0} cast={false} />
      <Face w={RW * 2} h={RD * 2} pos={[0, RH, 0]} rot={[Math.PI / 2, 0, 0]} mat={M.ceiling} tile={0} />
      <Face w={RD * 2} h={RH} pos={[-RW, RH / 2, 0]} rot={[0, Math.PI / 2, 0]} mat={M.wall} />
      <Face w={RD * 2} h={RH} pos={[RW, RH / 2, 0]} rot={[0, -Math.PI / 2, 0]} mat={M.wall} />
      <Face w={dl + RW} h={RH} pos={[(-RW + dl) / 2, RH / 2, RD]} rot={[0, Math.PI, 0]} mat={M.wall} />
      <Face w={RW - dr} h={RH} pos={[(dr + RW) / 2, RH / 2, RD]} rot={[0, Math.PI, 0]} mat={M.wall} />
      <Face w={D.w} h={RH - D.h} pos={[D.x, (RH + D.h) / 2, RD]} rot={[0, Math.PI, 0]} mat={M.wall} />
      <Face w={RW * 2} h={W.y0} pos={[0, W.y0 / 2, -RD]} mat={M.wall} />
      <Face w={RW * 2} h={RH - W.y1} pos={[0, (RH + W.y1) / 2, -RD]} mat={M.wall} />
      <Face w={W.x0 + RW} h={W.y1 - W.y0} pos={[(-RW + W.x0) / 2, (W.y0 + W.y1) / 2, -RD]} mat={M.wall} />
      <Face w={RW - W.x1} h={W.y1 - W.y0} pos={[(W.x1 + RW) / 2, (W.y0 + W.y1) / 2, -RD]} mat={M.wall} />
      <Box p={[D.x, D.h + 0.01, RD + WALL_T / 2]} s={[D.w, 0.02, WALL_T]} mat={M.trim} />
      <Box p={[(W.x0 + W.x1) / 2, W.y0 - 0.01, -RD - WALL_T / 2]} s={[W.x1 - W.x0, 0.02, WALL_T]} mat={M.wall} />
      <Box p={[(W.x0 + W.x1) / 2, W.y1 + 0.01, -RD - WALL_T / 2]} s={[W.x1 - W.x0, 0.02, WALL_T]} mat={M.wall} />
      <Box p={[-RW + 0.008, 0.05, 0]} s={[0.016, 0.1, RD * 2]} mat={M.base} />
      <Box p={[RW - 0.008, 0.05, 0]} s={[0.016, 0.1, RD * 2]} mat={M.base} />
      <Box p={[0, 0.05, -RD + 0.008]} s={[RW * 2, 0.1, 0.016]} mat={M.base} />
      <Box p={[(-RW + dl - 0.08) / 2, 0.05, RD - 0.008]} s={[dl - 0.08 + RW, 0.1, 0.016]} mat={M.base} />
      <Box p={[(dr + 0.08 + RW) / 2, 0.05, RD - 0.008]} s={[RW - dr - 0.08, 0.1, 0.016]} mat={M.base} />
      {/* the outside of the shell (clear of the ceiling, so it never fights
          it), so the key only comes in by the window */}
      <Box p={[0, RH + 0.1, 0]} s={[RW * 2 + 0.4, 0.12, RD * 2 + 0.4]} mat={M.base} />
    </group>
  )
}

// The room's door: casing, a painted slab, the chain, the peephole, the
// lever and the deadbolt. Touch it (or press into it) to go back out. The
// rate card hangs on its back (Record.jsx).
function RoomDoor({ M, onLeave }) {
  const D = DOOR
  const z = RD + 0.045
  return (
    <group>
      <Box p={[D.x - D.w / 2 - 0.035, D.h / 2, RD - 0.01]} s={[0.07, D.h + 0.04, 0.02]} mat={M.trim} />
      <Box p={[D.x + D.w / 2 + 0.035, D.h / 2, RD - 0.01]} s={[0.07, D.h + 0.04, 0.02]} mat={M.trim} />
      <Box p={[D.x, D.h + 0.04, RD - 0.01]} s={[D.w + 0.14, 0.07, 0.02]} mat={M.trim} />
      <Touchable reach={2.0} foley="creak" anchor={[D.x, 1.1, z]} onUse={onLeave}>
        <group position={[D.x, 0, z]}>
          <Box p={[0, D.h / 2, 0.02]} s={[D.w - 0.01, D.h - 0.01, 0.045]} mat={M.door} />
          <Box p={[0, D.h * 0.72, -0.004]} s={[D.w - 0.22, D.h * 0.36, 0.006]} mat={M.door} />
          <Box p={[0, D.h * 0.26, -0.004]} s={[D.w - 0.22, D.h * 0.38, 0.006]} mat={M.door} />
          <Box p={[D.w / 2 - 0.08, 0.98, -0.018]} s={[0.05, 0.12, 0.012]} mat={M.chrome} />
          <Box p={[D.w / 2 - 0.15, 0.99, -0.04]} s={[0.12, 0.018, 0.022]} mat={M.chrome} cast={false} />
          <mesh position={[D.w / 2 - 0.08, 1.16, -0.02]} rotation={[Math.PI / 2, 0, 0]} material={M.chrome}><cylinderGeometry args={[0.03, 0.03, 0.02, 14]} /></mesh>
          <mesh position={[0, 1.62, -0.016]} rotation={[Math.PI / 2, 0, 0]} material={M.chrome}><cylinderGeometry args={[0.012, 0.014, 0.014, 12]} /></mesh>
          <Box p={[D.w / 2 - 0.02, 1.38, -0.02]} s={[0.025, 0.09, 0.012]} mat={M.chrome} cast={false} />
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[D.w / 2 - 0.035 - i * 0.022, 1.36 - Math.sin((i / 8) * Math.PI) * 0.05, -0.03]} rotation={[0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2]} material={M.chrome}>
              <torusGeometry args={[0.008, 0.0022, 4, 8]} />
            </mesh>
          ))}
        </group>
      </Touchable>
    </group>
  )
}

function BathDoor({ M }) {
  const B = BATH_DOOR
  return (
    <group position={[-RW, 0, B.z]}>
      <Box p={[0.01, B.h / 2, B.w / 2 + 0.035]} s={[0.02, B.h + 0.04, 0.07]} mat={M.trim} />
      <Box p={[0.01, B.h / 2, -B.w / 2 - 0.035]} s={[0.02, B.h + 0.04, 0.07]} mat={M.trim} />
      <Box p={[0.01, B.h + 0.04, 0]} s={[0.02, 0.07, B.w + 0.14]} mat={M.trim} />
      <Box p={[0.022, B.h / 2, 0]} s={[0.035, B.h - 0.02, B.w - 0.02]} mat={M.door} />
      <mesh position={[0.06, 0.97, -B.w / 2 + 0.08]} material={M.chrome}><sphereGeometry args={[0.028, 12, 8]} /></mesh>
    </group>
  )
}

// The vanity by the bathroom door: a counter with an oval basin let into it
// and a gooseneck tap, the big mirror (a real reflection, dark silver), the
// light bar over it. The cabinet is open-topped so the bowl hangs inside it.
export const SINK_Z = 1.95
const SINK = { rx: 0.115, rz: 0.14, depth: 0.12 }
function Vanity({ M }) {
  const V = VANITY
  const len = V.z1 - V.z0, zc = (V.z0 + V.z1) / 2
  const sx = -RW + V.depth * 0.48
  // shapes are drawn in (x, -z) and laid flat, so a shape point (u, v) lands at x = u, z = -v
  const oval = (rx, rz) => { const p = new THREE.Path(); p.absellipse(sx, -SINK_Z, rx, rz, 0, Math.PI * 2, true, 0); return p }
  const counter = useGeo(() => {
    const s = new THREE.Shape()
    const x0 = -RW, x1 = -RW + V.depth + 0.02, z0 = V.z0 - 0.01, z1 = V.z1 + 0.01
    s.moveTo(x0, -z1); s.lineTo(x1, -z1); s.lineTo(x1, -z0); s.lineTo(x0, -z0); s.closePath()
    s.holes.push(oval(SINK.rx, SINK.rz))
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 40 })
    g.rotateX(-Math.PI / 2)
    g.translate(0, V.top - 0.02, 0)
    return g
  }, [])
  const lip = useGeo(() => {
    const s = new THREE.Shape()
    s.absellipse(sx, -SINK_Z, SINK.rx + 0.02, SINK.rz + 0.02, 0, Math.PI * 2, false, 0)
    s.holes.push(oval(SINK.rx + 0.004, SINK.rz + 0.004))
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 40 })
    g.rotateX(-Math.PI / 2)
    g.translate(0, V.top + 0.024, 0)
    return g
  }, [])
  // the bowl: the lower half of an ellipsoid, seen from inside
  const bowl = useGeo(() => new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), [])
  const tapX = -RW + 0.075, tapTop = V.top + 0.02 + 0.13, reachR = 0.055
  const mirror = useMemo(() => {
    const r = new Reflector(new THREE.PlaneGeometry(len - 0.08, 1.02), { textureWidth: 512, textureHeight: 512, color: 0x6e7476, clipBias: 0.003 })
    r.position.set(-RW + 0.012, 1.5, zc)
    r.rotation.y = Math.PI / 2
    return r
  }, [len, zc])
  useEffect(() => () => { mirror.geometry.dispose(); mirror.getRenderTarget().dispose(); mirror.material.dispose() }, [mirror])
  return (
    <group>
      {/* the cabinet: front and ends (its back is the wall), open under the counter */}
      <Box p={[-RW + V.depth - 0.01, V.top / 2 - 0.02, zc]} s={[0.02, V.top - 0.04, len]} mat={M.dresser} />
      {[V.z0 + 0.01, V.z1 - 0.01].map((z) => <Box key={z} p={[-RW + V.depth / 2, V.top / 2 - 0.02, z]} s={[V.depth, V.top - 0.04, 0.02]} mat={M.dresser} />)}
      <mesh geometry={counter} material={M.counter} castShadow receiveShadow />
      {/* the basin: a porcelain lip round the hole and the bowl below it, the drain at the bottom */}
      <mesh geometry={lip} material={M.porcelain} receiveShadow />
      <mesh geometry={bowl} position={[sx, V.top + 0.02, SINK_Z]} scale={[SINK.rx, SINK.depth, SINK.rz]} material={M.porcelainIn} receiveShadow />
      <mesh position={[sx, V.top + 0.02 - SINK.depth + 0.003, SINK_Z]} rotation={[-Math.PI / 2, 0, 0]} material={M.tap}><circleGeometry args={[0.017, 16]} /></mesh>
      {/* the tap: a round foot, a post, the gooseneck curving out over the bowl, two handles */}
      <mesh position={[tapX, V.top + 0.026, SINK_Z]} material={M.tap} castShadow><cylinderGeometry args={[0.03, 0.033, 0.012, 20]} /></mesh>
      <mesh position={[tapX, V.top + 0.02 + 0.065, SINK_Z]} material={M.tap} castShadow><cylinderGeometry args={[0.011, 0.012, 0.13, 14]} /></mesh>
      <mesh position={[tapX + reachR, tapTop, SINK_Z]} material={M.tap} castShadow><torusGeometry args={[reachR, 0.0105, 10, 28, Math.PI]} /></mesh>
      <mesh position={[tapX + reachR * 2, tapTop - 0.01, SINK_Z]} material={M.tap}><cylinderGeometry args={[0.0125, 0.0115, 0.022, 14]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[tapX, V.top + 0.02, SINK_Z + s * 0.08]}>
          <mesh position={[0, 0.006, 0]} material={M.tap}><cylinderGeometry args={[0.018, 0.02, 0.012, 16]} /></mesh>
          <mesh position={[0, 0.026, 0]} material={M.tap} castShadow><cylinderGeometry args={[0.009, 0.011, 0.03, 12]} /></mesh>
          <mesh position={[0.012, 0.042, 0]} rotation={[0, 0, -0.35]} material={M.tap}><boxGeometry args={[0.045, 0.008, 0.012]} /></mesh>
        </group>
      ))}
      <Box p={[-RW + 0.01, V.top + 0.07, zc]} s={[0.02, 0.1, len]} mat={M.counter} />
      <Box p={[-RW + 0.004, 1.5, zc]} s={[0.008, 1.08, len - 0.02]} mat={M.chrome} cast={false} />
      <primitive object={mirror} />
      <mesh position={[-RW + 0.016, 1.5, zc]} rotation={[0, Math.PI / 2, 0]} material={M.sheen}><planeGeometry args={[len - 0.08, 1.02]} /></mesh>
      <Box p={[-RW + 0.04, 2.08, zc]} s={[0.06, 0.07, len - 0.1]} mat={M.chrome} cast={false} />
      {[-0.36, -0.12, 0.12, 0.36].map((dz) => (
        <mesh key={dz} position={[-RW + 0.085, 2.06, zc + dz * (len - 0.1)]} material={M.bulb}><sphereGeometry args={[0.032, 12, 8]} /></mesh>
      ))}
    </group>
  )
}

// The panelled headboard: a frame of rails and stiles round two rows of
// raised square panels, each panel moulded at its edge.
function Headboard({ M }) {
  const z0 = BED.z0 - 0.08, z1 = BED.z1 + 0.04
  const y0 = 0.52, y1 = 1.3
  const cols = 5, rows = 2
  const fr = 0.06, gap = 0.045
  const cw = (z1 - z0 - fr * 2 - gap * (cols - 1)) / cols
  const ch = (y1 - y0 - fr * 2 - gap * (rows - 1)) / rows
  const x = -RW + 0.02
  const panels = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) panels.push([z0 + fr + c * (cw + gap) + cw / 2, y0 + fr + r * (ch + gap) + ch / 2])
  return (
    <group>
      <Box p={[x, (y0 + y1) / 2, (z0 + z1) / 2]} s={[0.04, y1 - y0, z1 - z0]} mat={M.head} />
      <Box p={[x + 0.01, y1 + 0.02, (z0 + z1) / 2]} s={[0.07, 0.04, z1 - z0 + 0.04]} mat={M.head} />
      {panels.map(([zc, yc], i) => (
        <group key={i} position={[x + 0.02, yc, zc]}>
          <Box p={[0.012, 0, 0]} s={[0.024, ch, cw]} mat={M.head} />
          <Box p={[0.03, 0, 0]} s={[0.016, ch - 0.06, cw - 0.06]} mat={M.head} />
          <Box p={[0.04, 0, 0]} s={[0.01, ch - 0.12, cw - 0.12]} mat={M.head} />
        </group>
      ))}
    </group>
  )
}

// The bed: a base, and the quilted spread over the mattress: a rounded-cornered
// top with a soft roll at its edge, dropping to just above the carpet, a
// piped hem; at the head the spread folds back over two rectangular pillows.
function roundedRect(x0, x1, z0, z1, r) {
  const s = new THREE.Shape()
  // shape (u, v) = (x, -z)
  const a = [x0, -z1], b = [x1, -z0]
  s.moveTo(a[0] + r, a[1])
  s.lineTo(b[0] - r, a[1]); s.quadraticCurveTo(b[0], a[1], b[0], a[1] + r)
  s.lineTo(b[0], b[1] - r); s.quadraticCurveTo(b[0], b[1], b[0] - r, b[1])
  s.lineTo(a[0] + r, b[1]); s.quadraticCurveTo(a[0], b[1], a[0], b[1] - r)
  s.lineTo(a[0], a[1] + r); s.quadraticCurveTo(a[0], a[1], a[0] + r, a[1])
  return s
}
function Bed({ M }) {
  const B = BED
  const drop = 0.07
  const spread = useGeo(() => {
    const s = roundedRect(B.x0 + 0.04, B.x1 + 0.03, B.z0 - 0.03, B.z1 + 0.03, 0.09)
    // the extrusion's height is its depth plus a bevel at each end: the top lands on B.top
    const g = new THREE.ExtrudeGeometry(s, { depth: B.top - drop - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 5, curveSegments: 10 })
    g.rotateX(-Math.PI / 2)
    g.translate(0, drop + 0.05, 0)
    // UVs from the world, a metre a tile: the top by x/z, the sides by run/height
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      if (Math.abs(n.getY(i)) > 0.6) uv.setXY(i, x, z)
      else uv.setXY(i, Math.abs(n.getX(i)) > Math.abs(n.getZ(i)) ? z : x, y)
    }
    return g
  }, [])
  const hem = useGeo(() => {
    const s = roundedRect(B.x0 + 0.035, B.x1 + 0.04, B.z0 - 0.04, B.z1 + 0.04, 0.095)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: false, curveSegments: 10 })
    g.rotateX(-Math.PI / 2)
    g.translate(0, drop - 0.008, 0)
    return g
  }, [])
  const pillow = useGeo(() => new RoundedBoxGeometry(0.36, 0.1, 0.56, 4, 0.045), [])
  // the fold: a slab of spread lying back over the pillows, humped over them,
  // with a rolled edge on the foot side
  const fold = useGeo(() => {
    const Wd = B.z1 - B.z0 + 0.06, L = 0.62
    const g = new THREE.BoxGeometry(L, 0.035, Wd, 24, 1, 72)
    const p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i)
      // humped over the two pillows (at z = +-0.38 under it, 0.56 long): full
      // height over each whole pillow and a little past it, so no corner of a
      // pillow ever shows through, easing to flat beyond; flat at the roll
      const hump = (d) => (d < 0.295 ? 1 : d < 0.435 ? Math.pow(Math.cos(((d - 0.295) / 0.14) * Math.PI / 2), 2) : 0)
      const across = hump(Math.abs(z - 0.38)) + hump(Math.abs(z + 0.38))
      // full over the pillows, easing down to the roll at the foot-side edge
      const along = x < 0.14 ? 1 : Math.max(0, Math.cos((x - 0.14) / 0.17 * Math.PI / 2))
      p.setY(i, p.getY(i) + Math.min(1, across) * along * 0.085)
      uv.setXY(i, x + L / 2, z)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const cz = (B.z0 + B.z1) / 2
  return (
    <group>
      <Box p={[(B.x0 + B.x1) / 2 + 0.01, 0.05, cz]} s={[B.x1 - B.x0 - 0.1, 0.1, B.z1 - B.z0 - 0.1]} mat={M.bedBase} />
      <mesh geometry={spread} material={M.quilt} castShadow receiveShadow />
      <mesh geometry={hem} material={M.piping} receiveShadow />
      {[-0.4, 0.4].map((dz) => (
        <mesh key={dz} geometry={pillow} position={[B.x0 + 0.3, B.top + 0.015, cz + dz * 0.95]} material={M.pillow} castShadow receiveShadow />
      ))}
      <mesh geometry={fold} position={[B.x0 + 0.38, B.top + 0.035, cz]} material={M.quilt} castShadow receiveShadow />
      <mesh position={[B.x0 + 0.69, B.top + 0.03, cz]} rotation={[Math.PI / 2, 0, 0]} material={M.quilt} castShadow receiveShadow><cylinderGeometry args={[0.035, 0.035, B.z1 - B.z0 + 0.06, 16]} /></mesh>
    </group>
  )
}

// A pair of swing-arm wall lamps: a round wall plate, two short jointed arms,
// two cone shades opening down and outward, each glowing inside with a bright
// rim, and the soft pool they throw on the wall. The pair's point light sits
// in Motel below.
function SwingArm({ M, s }) {
  // s: -1 toward -z, +1 toward +z
  return (
    <group rotation={[0, -s * 0.5, 0]}>
      {/* the first arm out from the plate, the knuckle, the second arm */}
      <mesh position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.brass}><cylinderGeometry args={[0.007, 0.007, 0.1, 8]} /></mesh>
      <mesh position={[0.1, 0, 0]} material={M.brass}><sphereGeometry args={[0.013, 10, 8]} /></mesh>
      <group position={[0.1, 0, 0]} rotation={[0, -s * 0.6, 0]}>
        <mesh position={[0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.brass}><cylinderGeometry args={[0.006, 0.006, 0.1, 8]} /></mesh>
        {/* the shade: hung from the arm's end, tipped so it opens down and out */}
        <group position={[0.11, -0.01, 0]} rotation={[s * 0.35, 0, 0.6]}>
          <mesh position={[0, 0.012, 0]} material={M.brass}><cylinderGeometry args={[0.02, 0.02, 0.018, 12]} /></mesh>
          <mesh position={[0, -0.06, 0]} material={M.cone} castShadow><cylinderGeometry args={[0.026, 0.07, 0.13, 24, 1, true]} /></mesh>
          <mesh position={[0, -0.06, 0]} material={M.coneIn}><cylinderGeometry args={[0.024, 0.067, 0.125, 24, 1, true]} /></mesh>
          <mesh position={[0, -0.125, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.rim}><torusGeometry args={[0.07, 0.0035, 6, 28]} /></mesh>
          <mesh position={[0, -0.05, 0]} material={M.bulb}><sphereGeometry args={[0.018, 10, 8]} /></mesh>
        </group>
      </group>
    </group>
  )
}
function LampPair({ M, z, glowMat }) {
  return (
    <group position={[-RW, 1.76, z]}>
      <mesh position={[0.006, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.brass}><cylinderGeometry args={[0.05, 0.05, 0.012, 24]} /></mesh>
      <mesh position={[0.016, 0, 0]} material={M.brass}><sphereGeometry args={[0.014, 10, 8]} /></mesh>
      <group position={[0.016, 0, 0]}>
        <SwingArm M={M} s={-1} />
        <SwingArm M={M} s={1} />
      </group>
      {/* the pool on the wall round the fixture, and the throw below it */}
      <mesh position={[0.006, -0.08, 0]} rotation={[0, Math.PI / 2, 0]} material={glowMat} renderOrder={2}><planeGeometry args={[1.0, 0.9]} /></mesh>
      <mesh position={[0.007, 0.22, 0]} rotation={[0, Math.PI / 2, 0]} material={glowMat} renderOrder={2}><planeGeometry args={[0.6, 0.45]} /></mesh>
    </group>
  )
}

// A nightstand: a laminate box, a drawer, an open shelf. The near one's
// drawer opens on the Gideon Bible and nothing else.
function Nightstand({ M, S, drawer = false }) {
  const w = S.x1 - S.x0, d = S.z1 - S.z0
  const cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2
  const [open, setOpen] = useState(false)
  const dr = useRef()
  useFrame((_, dt) => {
    if (dr.current) dr.current.position.x = THREE.MathUtils.damp(dr.current.position.x, open ? 0.24 : 0, 8, dt)
  })
  useEffect(() => {
    if (!drawer) return undefined
    window.__mementoDrawer = (v) => setOpen(v == null ? (o) => !o : !!v)
    return () => { delete window.__mementoDrawer }
  }, [drawer])
  const front = S.x1
  return (
    <group>
      <Box p={[cx, S.top / 2, cz]} s={[w, S.top - 0.02, d]} mat={M.stand} />
      <Box p={[cx + 0.005, S.top - 0.01, cz]} s={[w + 0.02, 0.025, d + 0.02]} mat={M.stand} />
      <Box p={[front - 0.005, 0.2, cz]} s={[0.012, 0.22, d - 0.08]} mat={M.dark} cast={false} />
      {drawer ? (
        <Dyn>
          <group ref={dr}>
            <Touchable reach={1.8} foley="thunk" anchor={[front, S.top - 0.13, cz]} onUse={() => setOpen((v) => !v)}>
              <group position={[front, S.top - 0.13, cz]}>
                <Box p={[0.008, 0, 0]} s={[0.018, 0.13, d - 0.06]} mat={M.stand} />
                <Box p={[0.024, 0, 0]} s={[0.014, 0.018, 0.12]} mat={M.brass} cast={false} />
                <Box p={[-0.2, -0.04, 0]} s={[0.38, 0.02, d - 0.1]} mat={M.stand} cast={false} />
                <Box p={[-0.2, -0.0, (d - 0.1) / 2]} s={[0.38, 0.09, 0.012]} mat={M.stand} cast={false} />
                <Box p={[-0.2, -0.0, -(d - 0.1) / 2]} s={[0.38, 0.09, 0.012]} mat={M.stand} cast={false} />
                {/* the Gideon Bible */}
                <group position={[-0.16, -0.012, 0.02]} rotation={[0, 0.2, 0]}>
                  <Box p={[0, 0, 0]} s={[0.15, 0.035, 0.2]} mat={M.paper} cast={false} />
                  <mesh position={[0, 0.0185, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={M.bible}><planeGeometry args={[0.2, 0.152]} /></mesh>
                </group>
              </group>
            </Touchable>
          </group>
        </Dyn>
      ) : (
        <group position={[front, S.top - 0.13, cz]}>
          <Box p={[0.008, 0, 0]} s={[0.018, 0.13, d - 0.06]} mat={M.stand} />
          <Box p={[0.024, 0, 0]} s={[0.014, 0.018, 0.12]} mat={M.brass} cast={false} />
        </group>
      )}
    </group>
  )
}

// The nightstand lamp: a turned base, a pleated shade glowing.
function TableLamp({ M, pos }) {
  return (
    <group position={pos}>
      <mesh position={[0, 0.02, 0]} material={M.brass}><cylinderGeometry args={[0.07, 0.08, 0.04, 16]} /></mesh>
      <mesh position={[0, 0.2, 0]} material={M.brass}><cylinderGeometry args={[0.012, 0.012, 0.34, 8]} /></mesh>
      <mesh position={[0, 0.36, 0]} material={M.bulb}><sphereGeometry args={[0.03, 10, 8]} /></mesh>
      <mesh position={[0, 0.4, 0]} material={M.shade}><cylinderGeometry args={[0.09, 0.15, 0.2, 20, 1, true]} /></mesh>
    </group>
  )
}

// The dresser along the right wall, the CRT at its far end, and a table lamp
// toward the door end (its light is one of the room's seven, in Motel below).
const DRESSER_LAMP = { x: 1.84, z: 0.62, intensity: 1.3 }
function Dresser({ M }) {
  const D = DRESSER
  const len = D.z1 - D.z0, zc = (D.z0 + D.z1) / 2, d = D.x1 - D.x0
  const front = D.x0
  return (
    <group>
      <Box p={[D.x0 + d / 2, D.top / 2, zc]} s={[d, D.top - 0.03, len]} mat={M.dresser} />
      <Box p={[D.x0 + d / 2 - 0.01, D.top - 0.012, zc]} s={[d + 0.02, 0.028, len + 0.02]} mat={M.dresser} />
      {[0, 1].map((r) => [0, 1, 2].map((c) => {
        const z = D.z0 + (c + 0.5) * (len / 3), y = 0.2 + r * 0.3
        return (
          <group key={r + ':' + c} position={[front - 0.008, y, z]}>
            <Box p={[0, 0, 0]} s={[0.016, 0.26, len / 3 - 0.03]} mat={M.dresser} />
            <Box p={[-0.014, 0, 0]} s={[0.012, 0.02, 0.14]} mat={M.brass} cast={false} />
          </group>
        )
      }))}
      <Box p={[front + 0.04, 0.03, zc]} s={[0.02, 0.06, len - 0.02]} mat={M.dark} cast={false} />
      <group position={[D.x0 + 0.27, D.top, -0.38]} rotation={[0, -Math.PI / 2 + 0.1, 0]}>
        <Box p={[0, 0.25, -0.12]} s={[0.56, 0.44, 0.38]} mat={M.tvBody} />
        <Box p={[0, 0.25, 0.08]} s={[0.62, 0.5, 0.05]} mat={M.tvBody} />
        <mesh position={[0, 0.27, 0.105]} material={M.screen} scale={[1, 0.78, 0.08]}><sphereGeometry args={[0.27, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <Box p={[0.2, 0.06, 0.108]} s={[0.12, 0.02, 0.01]} mat={M.dark} cast={false} />
      </group>
    </group>
  )
}

// Hanging cloth in soft vertical folds: a plane in x/y at z, folds of
// irregular width in depth (finely divided, so no fold is ever a facet), a
// little sag at the hem. Faces +z.
function Folds({ x0, x1, y0, y1, z, folds = 12, depth = 0.04, mat, hemMat, seed = 1 }) {
  const geo = useGeo(() => {
    const w = x1 - x0, h = y1 - y0
    const sx = folds * 20, sy = 10
    const g = new THREE.PlaneGeometry(w, h, sx, sy)
    const p = g.attributes.position
    let s = seed
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    const ph = Array.from({ length: 4 }, () => r() * 6.28)
    for (let i = 0; i < p.count; i++) {
      const u = (p.getX(i) + w / 2) / w, v = (p.getY(i) + h / 2) / h
      const f = Math.sin(u * Math.PI * 2 * folds + Math.sin(u * 7 + ph[0]) * 1.2 + ph[1]) * 0.7 + Math.sin(u * Math.PI * 2 * folds * 0.5 + ph[2]) * 0.3
      const sag = (1 - v) * (1 - v) * 0.15
      p.setXYZ(i, x0 + u * w, y0 + v * h, z + f * depth * (0.85 + sag))
    }
    g.computeVertexNormals()
    return g
  }, [x0, x1, y0, y1, z, folds, depth, seed])
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow={false} receiveShadow />
      {hemMat && <mesh position={[(x0 + x1) / 2, y0 + 0.02, z]} material={hemMat}><boxGeometry args={[x1 - x0, 0.035, depth * 1.6]} /></mesh>}
    </group>
  )
}

// The window: an aluminium frame, the sheers blazing white in soft folds,
// the heavy tan drapes either side, a cornice box over the top.
function WindowWall({ M }) {
  const W = WINDOW
  const z = -RD
  return (
    <group>
      <mesh position={[(W.x0 + W.x1) / 2, (W.y0 + W.y1) / 2, z - WALL_T - 0.02]} material={M.blaze}><planeGeometry args={[W.x1 - W.x0, W.y1 - W.y0]} /></mesh>
      <Box p={[(W.x0 + W.x1) / 2, W.y0 + 0.02, z - 0.05]} s={[W.x1 - W.x0, 0.04, 0.1]} mat={M.frame} />
      <Box p={[(W.x0 + W.x1) / 2, W.y1 - 0.02, z - 0.06]} s={[W.x1 - W.x0, 0.04, 0.08]} mat={M.frame} cast={false} />
      {[W.x0 + 0.02, W.x1 - 0.02, (W.x0 + W.x1) / 2].map((x) => <Box key={x} p={[x, (W.y0 + W.y1) / 2, z - 0.06]} s={[0.04, W.y1 - W.y0, 0.08]} mat={M.frame} cast={false} />)}
      {/* the sheers, hung on their track from the cornice to the sill */}
      <Folds x0={W.x0 - 0.12} x1={W.x1 + 0.12} y0={W.y0 + 0.02} y1={W.y1 + 0.18} z={z + 0.1} folds={16} depth={0.022} mat={M.sheer} hemMat={M.sheer} seed={3} />
      {/* the drapes, drawn back to the sides, to the floor */}
      <Folds x0={W.x0 - 0.42} x1={W.x0 + 0.12} y0={0.03} y1={W.y1 + 0.2} z={z + 0.18} folds={4} depth={0.05} mat={M.drape} hemMat={M.drape} seed={5} />
      <Folds x0={W.x1 - 0.14} x1={W.x1 + 0.4} y0={0.03} y1={W.y1 + 0.2} z={z + 0.18} folds={4} depth={0.05} mat={M.drape} hemMat={M.drape} seed={9} />
      <Box p={[(W.x0 + W.x1) / 2, W.y1 + 0.27, z + 0.14]} s={[W.x1 - W.x0 + 1.0, 0.2, 0.26]} mat={M.cornice} />
    </group>
  )
}

function WallUnit({ M }) {
  return (
    <group position={[RW - 0.02, AC.y, AC.z]} rotation={[0, -Math.PI / 2, 0]}>
      <Box p={[0, 0, 0.14]} s={[0.66, 0.42, 0.3]} mat={M.acBody} />
      {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[-0.07, 0.15 - i * 0.045, 0.295]} r={[0.45, 0, 0]} s={[0.46, 0.03, 0.006]} mat={M.acGrille} cast={false} />)}
      <Box p={[0.25, 0, 0.292]} s={[0.1, 0.32, 0.008]} mat={M.acGrille} cast={false} />
      {[0.08, 0.0].map((y) => <mesh key={y} position={[0.25, y, 0.3]} rotation={[Math.PI / 2, 0, 0]} material={M.dark}><cylinderGeometry args={[0.018, 0.018, 0.012, 10]} /></mesh>)}
    </group>
  )
}

// The round pedestal table (smooth laminate, a dark edge band) and the two
// padded chairs; Jimmy's suit hangs on the dresser-side one (Strands.jsx).
function TableAndChairs({ M }) {
  const T = TABLE
  return (
    <group>
      <group position={[T.x, 0, T.z]}>
        <mesh position={[0, T.top - 0.012, 0]} material={M.laminate} castShadow receiveShadow><cylinderGeometry args={[T.r - 0.012, T.r - 0.012, 0.024, 48]} /></mesh>
        <mesh position={[0, T.top - 0.016, 0]} material={M.edgeBand} castShadow receiveShadow><cylinderGeometry args={[T.r, T.r, 0.032, 48, 1, true]} /></mesh>
        <mesh position={[0, T.top / 2, 0]} material={M.pedestal} castShadow receiveShadow><cylinderGeometry args={[0.04, 0.05, T.top - 0.05, 12]} /></mesh>
        <mesh position={[0, 0.03, 0]} material={M.pedestal} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.25, 0.04, 20]} /></mesh>
      </group>
      {CHAIRS.map((c, i) => (
        <group key={i} position={[c.x, 0, c.z]} rotation={[0, c.ry, 0]}>
          <Box p={[0, 0.44, 0]} s={[0.5, 0.1, 0.48]} mat={M.uphol} />
          <Box p={[0, 0.75, -0.22]} r={[-0.12, 0, 0]} s={[0.5, 0.56, 0.08]} mat={M.uphol} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Box p={[s * 0.27, 0.62, 0.0]} s={[0.05, 0.04, 0.46]} mat={M.chairWood} />
              <Box p={[s * 0.27, 0.53, 0.2]} s={[0.04, 0.17, 0.04]} mat={M.chairWood} />
              <Box p={[s * 0.22, 0.2, 0.2]} s={[0.04, 0.4, 0.04]} mat={M.chairWood} />
              <Box p={[s * 0.22, 0.2, -0.2]} s={[0.04, 0.4, 0.04]} mat={M.chairWood} />
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

// ------------------------------------------------------------------ Leonard
// The kit's person, re-posed after mount: on the edge of the bed at its foot,
// the Polaroids on the spread behind and beside him, feet on the carpet,
// hunched forward and turned a little to his right, both arms bent in to his
// knee, writing with the pen in his right hand. Tan suit, blue shirt open at
// the collar, short spiky blond hair.
const SIT = {
  hips: 0.5,
  legL: [-1.32, 0.1, 1.28],     // [pitch, splay, knee]: feet down on the carpet
  legR: [-1.3, -0.12, 1.24],
  spine: [0.62, -0.35, 0.0],    // pitch forward, twist a little to his right, upright
  neck: 0.55,
  armL: [-0.75, -0.2, -1.25],   // [pitch, splay, elbow]: bent, the hand in at his knee
  armR: [-0.7, 0.3, -1.1],      // bent, the pen at his knee, writing
}
function poseLeonard(fig) {
  const hips = fig.children[0]
  if (!hips) return null
  const groups = hips.children.filter((c) => c.isGroup)
  const [legL, legR] = groups
  const spine = groups[groups.length - 1]
  if (!legL || !legR || !spine) return null
  const setLeg = (leg, [p, s, k]) => {
    leg.rotation.set(p, 0, s)
    const knee = leg.children.find((c) => c.isGroup)
    if (knee) {
      knee.rotation.x = k
      const foot = knee.children.find((c) => c.isGroup)
      if (foot) foot.rotation.x = -(p + k) * 0.85
    }
  }
  setLeg(legL, SIT.legL)
  setLeg(legR, SIT.legR)
  spine.rotation.set(SIT.spine[0], SIT.spine[1], SIT.spine[2])
  const sg = spine.children.filter((c) => c.isGroup)
  const [armL, armR, neck] = sg
  const setArm = (arm, [p, s, e]) => {
    arm.rotation.set(p, 0, s)
    const el = arm.children.find((c) => c.isGroup)
    if (el) el.rotation.x = e
    return el
  }
  if (armL) setArm(armL, SIT.armL)
  let hand = null
  if (armR) { const el = setArm(armR, SIT.armR); hand = el && el.children.find((c) => c.isGroup) }
  if (neck) neck.rotation.x = SIT.neck
  const headGroup = neck && neck.children.find((c) => c.isGroup)
  return { spine, hand, head: headGroup }
}
function Leonard({ M }) {
  const g = useRef()
  useEffect(() => {
    const root = g.current
    const fig = root && root.children[0]
    if (!fig) return undefined
    const got = poseLeonard(fig)
    const added = []
    const blue = new THREE.MeshStandardMaterial({ color: '#7193c0', roughness: 0.8 })
    const lapel = new THREE.MeshStandardMaterial({ color: '#a8936c', roughness: 0.9 })
    const hairMat = new THREE.MeshStandardMaterial({ color: '#a98a52', roughness: 0.85 })
    const add = (parent, geo, mat, p, r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); parent.add(m); added.push(m); return m }
    if (got) {
      // the shirt in the open jacket: a V from the open collar, lapels either side
      const v = new THREE.Shape(); v.moveTo(-0.06, 0); v.lineTo(0.06, 0); v.lineTo(0, -0.22); v.closePath()
      add(got.spine, new THREE.ShapeGeometry(v), blue, [0, 0.53, 0.092], [-0.08, 0, 0])
      for (const s of [-1, 1]) {
        const l = new THREE.Shape(); l.moveTo(0, 0); l.lineTo(s * 0.045, 0.005); l.lineTo(s * 0.012, -0.24); l.closePath()
        add(got.spine, new THREE.ShapeGeometry(l), lapel, [s * 0.06, 0.53, 0.095], [-0.08, 0, 0])
        add(got.spine, new THREE.BoxGeometry(0.035, 0.03, 0.04), blue, [s * 0.04, 0.555, 0.07], [0, 0, s * 0.5])
      }
      if (got.hand) {
        const pen = add(got.hand, new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), M.dark, [0, -0.02, 0.03], [0.9, 0, 0.3])
        pen.castShadow = true
      }
      // short spiky hair: a cap, and tufts standing up all over the crown
      if (got.head) {
        const cap = add(got.head, new THREE.SphereGeometry(0.108, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat, [0, 0.016, -0.008], [-0.25, 0, 0])
        cap.scale.set(0.88, 1.0, 1.02)
        const tuft = new THREE.ConeGeometry(0.009, 0.032, 4)
        let s = 11
        const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
        for (let i = 0; i < 34; i++) {
          const th = r() * Math.PI * 2, ph = r() * 1.05
          const d = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * 0.86, Math.cos(ph), Math.sin(ph) * Math.sin(th))
          if (d.z > 0.55 && d.y < 0.75) continue          // keep the face clear
          const m = add(got.head, tuft, hairMat, [d.x * 0.092, d.y * 0.105 + 0.012, d.z * 0.095 - 0.01])
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
          m.rotateX((r() - 0.5) * 0.5)
        }
      }
    }
    root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
    // a check can re-pose him live: __mementoLeonard({ spine: [...], armL: [...], at: [x, z] })
    window.__mementoLeonard = ({ at, ...patch } = {}) => {
      Object.assign(SIT, patch); poseLeonard(fig)
      if (at) { root.position.x = at[0]; root.position.z = at[1] }
      return { ...SIT }
    }
    return () => {
      delete window.__mementoLeonard
      const geos = new Set()
      added.forEach((m) => { m.parent && m.parent.remove(m); geos.add(m.geometry) })
      geos.forEach((gg) => gg.dispose());
      [blue, lapel, hairMat].forEach((m) => m.dispose())
    }
  }, [M.dark])
  return (
    <group ref={g} position={[LEONARD.x, BED.top + 0.1 - SIT.hips, LEONARD.z]} rotation={[0, LEONARD.ry, 0]}>
      <Figure pose="sit" color="#b8a37c" dressed skin="#d6ab8e" hair="#a98a52" shirt="#7a98c0" legs="#ae9a74" shoes="#3a2a1e" breathe />
    </group>
  )
}

// ------------------------------------------------------------------ the room
export default function Motel({ onLeave }) {
  const M = useRoomMats()
  const glowTex = useOwned(() => makePaintedTexture(128, 128, paintGlow), [])
  const glowMat = useOwned(() => new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffbf72', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }), [glowTex])
  const root = useRef()
  useEffect(() => {
    let undo = null
    const t = setTimeout(() => {
      if (!root.current) return
      undo = mergeStatic(root.current)
      window.dispatchEvent(new Event('memento:shadows'))
    }, 1100)
    return () => { clearTimeout(t); if (undo) undo() }
  }, [])

  // the practicals: two lamp pairs and the lamp on the dresser (the vanity
  // has its glowing bar and no light of its own: seven lights in the room);
  // the house lights bring every lamp up; the sheers follow the colour (silver
  // at rest, cold, then warm, then hot yellow-white)
  const lampA = useRef(), lampB = useRef(), fill = useRef(), dresserLamp = useRef()
  const col = useMemo(() => new THREE.Color(), [])
  useFrame(() => {
    const h = houseLevel()
    const v = colourNow()
    const up = 1 + h * 0.9
    if (lampA.current) lampA.current.intensity = 2.0 * up
    if (lampB.current) lampB.current.intensity = 2.0 * up
    if (dresserLamp.current) dresserLamp.current.intensity = DRESSER_LAMP.intensity * up
    keyColourAt(v, col)
    if (fill.current) { fill.current.intensity = 1.6 * (1 + h * 0.4); fill.current.color.copy(col) }
    M.sheer.emissive.copy(col)
    M.blaze.color.copy(col)
    const w = 0.85 + warmthAt(v) * 0.3
    M.cone.emissiveIntensity = 0.12 * up * w
    M.coneIn.emissiveIntensity = 1.05 * up * w
  })

  const nearZ = (STAND_NEAR.z0 + STAND_NEAR.z1) / 2
  const farZ = (STAND_FAR.z0 + STAND_FAR.z1) / 2
  return (
    <group position={[ROOM.x, 0, ROOM.z]}>
      <group ref={root}>
        <Shell M={M} />
        <WindowWall M={M} />
        <WallUnit M={M} />
        <Headboard M={M} />
        <Bed M={M} />
        <Nightstand M={M} S={STAND_NEAR} drawer />
        <TableLamp M={M} pos={[-1.86, STAND_NEAR.top, nearZ - 0.14]} />
        <Nightstand M={M} S={STAND_FAR} />
        <Dresser M={M} />
        <TableLamp M={M} pos={[DRESSER_LAMP.x, DRESSER.top, DRESSER_LAMP.z]} />
        <TableAndChairs M={M} />
        <BathDoor M={M} />
        <Dyn><Vanity M={M} /></Dyn>
        <Dyn><LampPair M={M} z={nearZ + 0.02} glowMat={glowMat} /></Dyn>
        <Dyn><LampPair M={M} z={farZ - 0.02} glowMat={glowMat} /></Dyn>
        <Dyn><RoomDoor M={M} onLeave={onLeave} /></Dyn>
        <Dyn><Leonard M={M} /></Dyn>
        {/* the eight slots */}
        <Dyn>
          <NearStand M={M} />
          <FarStand M={M} />
          <DresserTop M={M} />
          <TableTop M={M} />
          <SammyFile />
          <People />
          <Game />
          <DevelopEvent />
          <RateCard />
          <MirrorLine />
        </Dyn>
      </group>
      <pointLight ref={lampA} position={[-1.66, 1.66, nearZ]} intensity={2.0} distance={4.2} decay={2} color="#ffc27a" />
      <pointLight ref={lampB} position={[-1.66, 1.66, farZ]} intensity={2.0} distance={4.2} decay={2} color="#ffc27a" />
      {/* the dresser lamp: under its shade and pulled a little into the room, so
          the colour strand along the dresser reads from the door */}
      <pointLight ref={dresserLamp} position={[DRESSER_LAMP.x - 0.1, DRESSER.top + 0.3, DRESSER_LAMP.z]} intensity={DRESSER_LAMP.intensity} distance={3.2} decay={2} color="#ffc27a" />
      {/* the window's spill into the room, soft, inside the sheers */}
      <pointLight ref={fill} position={[(WINDOW.x0 + WINDOW.x1) / 2 - 0.1, 1.95, -RD + 0.95]} intensity={1.6} distance={6.5} decay={1.2} color="#e8ecef" />
    </group>
  )
}

