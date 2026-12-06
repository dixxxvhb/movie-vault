import React, { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { get as getSetting } from '../../../settings.js'
import { houseLevel } from '../../houseLights.js'
import { spitfireGeometry, setFlotillaReveal } from './Sea.jsx'
import { BOAT } from './zones.js'

// DUNKIRK: THE EVENT, the glide (docs/films/dunkirk.md). Take the wheel.
// About 40 seconds, flash-safe (every change of light takes seconds), and it
// resets on its own:
//   0-16 s   the tick quickens, a rising tone climbs and never arrives, the
//            haze thins; from 6 s the flotilla comes out of it all round,
//            ensigns up; a cheer far off from the Mole
//   16 s     the tone cuts out and the engine stops: wind only
//   16-21 s  the light warms toward sunset
//   18-28 s  Farrier's Spitfire comes low over the stern, propeller stopped,
//            gliding silent, banking away toward the beach
//   20-33 s  slow chords under (Nimrod's harmony, synthesised)
//   30-40 s  the light eases back to the grey day, the haze and the flotilla's
//            ghosts return, the engine and the slow tick come back
// Honours content.roomEvents (off: the wheel does nothing). Under reduced
// motion the Spitfire flies a straight, level line.
//
// GLIDE.haze (fog multiplier) and GLIDE.warm (0..1) are read by Dunkirk.jsx's
// frame loop; the recipe hears 'dunkirk:glide' and schedules its own sound.

export const GLIDE = { t: -1, haze: 1, warm: 0, running: false }
export const GLIDE_LEN = 40

const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
const smooth = (x) => x * x * (3 - 2 * x)

export function glideLevels(t) {
  if (t < 0 || t > GLIDE_LEN) return { haze: 1, warm: 0, reveal: 0 }
  const thin = smooth(ramp(t, 0, 10)) * (1 - smooth(ramp(t, 30, 40)))
  const warm = smooth(ramp(t, 16, 21)) * (1 - smooth(ramp(t, 30, 40)))
  const reveal = smooth(ramp(t, 6, 16)) * (1 - smooth(ramp(t, 31, 40)))
  return { haze: 1 - 0.5 * thin, warm, reveal }
}

let startedAt = 0
export function startGlide(at = 0) {
  if (getSetting('content.roomEvents') === false) return false
  if (GLIDE.running && at === 0) return false
  startedAt = performance.now() - at * 1000
  GLIDE.running = true
  window.dispatchEvent(new CustomEvent('dunkirk:glide', { detail: { phase: 'start', at } }))
  return true
}

// Ticks the event (mounted once, in Dunkirk.jsx).
export function GlideRunner() {
  useEffect(() => {
    window.__dunkirkGlide = (opts) => startGlide(opts?.at ?? 0)
    return () => { delete window.__dunkirkGlide; GLIDE.running = false; GLIDE.t = -1; setFlotillaReveal(0) }
  }, [])
  // the flotilla shows with the glide, and with the house lights up (the
  // sheet's record: "lift the haze so the whole flotilla is visible")
  useFrame(() => {
    const house = houseLevel()
    if (!GLIDE.running) { setFlotillaReveal(house); return }
    const t = (performance.now() - startedAt) / 1000
    GLIDE.t = t
    const L = glideLevels(t)
    GLIDE.haze = L.haze; GLIDE.warm = L.warm
    setFlotillaReveal(Math.max(L.reveal, house))
    if (t > GLIDE_LEN) {
      GLIDE.running = false; GLIDE.t = -1; GLIDE.haze = 1; GLIDE.warm = 0
      setFlotillaReveal(house)
      window.dispatchEvent(new CustomEvent('dunkirk:glide', { detail: { phase: 'end' } }))
    }
  })
  return null
}

// Farrier's Spitfire with its propeller stopped: the silhouette plus three
// still blades at the nose. Lit (it comes close), dark camouflage greens.
function gliderGeometry() {
  const parts = [spitfireGeometry().clone()]
  for (let k = 0; k < 3; k++) {
    const b = new THREE.BoxGeometry(0.14, 1.5, 0.05).translate(0, 0.78, 0)
    b.rotateZ(0.4 + (k * Math.PI * 2) / 3)
    b.translate(0, 0, 4.72)
    parts.push(b.index ? b.toNonIndexed() : b)
  }
  const strip = parts.map((g) => {
    g = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    if (!g.attributes.normal) g.computeVertexNormals()
    return g
  })
  return mergeGeometries(strip)
}

// The path, in boat-local metres: in from ahead and high, low over the stern
// at t = 21, away aft and to starboard toward the beach, banking.
const PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-40, 70, -320),
  new THREE.Vector3(-12, 38, -90),
  new THREE.Vector3(0, 20, 6),
  new THREE.Vector3(30, 15, 140),
  new THREE.Vector3(140, 12, 380),
])
const T0 = 18, T1 = 28

export function GlideSpitfire() {
  const ref = useRef()
  const geo = useMemo(() => gliderGeometry(), [])
  useEffect(() => () => geo.dispose(), [geo])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3d4436', roughness: 0.65, metalness: 0.1, side: THREE.DoubleSide }), [])
  useEffect(() => () => mat.dispose(), [mat])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), a: new THREE.Vector3(), q: new THREE.Quaternion(), r: new THREE.Quaternion(), z: new THREE.Vector3(0, 0, 1) }), [])
  useFrame(() => {
    const m = ref.current
    if (!m) return
    const t = GLIDE.t
    if (!GLIDE.running || t < T0 || t > T1) { m.visible = false; return }
    const still = getSetting('motion.sway') === false || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const u = (t - T0) / (T1 - T0)
    PATH.getPointAt(u, tmp.p)
    PATH.getPointAt(Math.min(1, u + 0.01), tmp.a)
    m.visible = true
    m.position.set(BOAT.x + tmp.p.x, tmp.p.y, BOAT.z + tmp.p.z)
    tmp.q.setFromUnitVectors(tmp.z, tmp.a.sub(tmp.p).normalize())
    // bank away into the turn once it is past the stern
    const bank = still ? 0 : -0.9 * smooth(ramp(u, 0.35, 0.8))
    tmp.r.setFromAxisAngle(tmp.z, bank)
    m.quaternion.copy(tmp.q).multiply(tmp.r)
  })
  return <mesh ref={ref} geometry={geo} material={mat} visible={false} frustumCulled={false} />
}
