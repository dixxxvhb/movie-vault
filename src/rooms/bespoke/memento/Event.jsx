import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useOwned, makePaintedTexture, fontsReady } from '../../kit/paint.js'
import { get as getSetting } from '../../../settings.js'
import Liftable from './lift.jsx'
import { paintPolaroidPicture } from './mementoTextures.js'
import { MARKER } from './roomTextures.js'
import { WORDS } from './content.js'
import { setColour } from './colour.js'
import { TABLE } from './zones.js'

// MEMENTO: THE EVENT, the Polaroid develops (docs/films/memento.md). The blank
// print on the table, where the two strands meet. Touch it: about 45 s,
// flash-safe, resetting on its own.
//
//   0      it lifts toward you and shakes gently, the way he shakes them; the
//          motor whirrs and a low pad starts under the room tone
//   1.5    over 6 s the picture comes up (dim and warm: boards, sun from a
//          window, a dark shape on the floor, nothing graphic) and the room
//          develops with it on colour.js's curve: a cold cast, then the warm,
//          then full colour
//   7.5    colour holds; his words are written on the bottom border
//   32.5   the colour drains back over 10 s, the picture fades blank
//   42.5   the print settles on the table; the phone rings once
//   45     ready again
//
// content.roomEvents off: it lifts and does nothing else. Reduced motion: no
// shake; the colour still comes and goes, slowly. No flashes anywhere: every
// change is a ramp of seconds.
//
// window.__mementoEvent({ at }) starts it as if `at` seconds had passed (the
// shots); window.__mementoEventState() reports the phase.

const T = { lift: 0, develop: 1.5, developFor: 6, write: 7.5, writeFor: 3, drain: 32.5, drainFor: 10, settle: 42.5, ring: 43.2, end: 45 }
const PW = 0.088 * 1.3, PH = 0.107 * 1.3
const PIC = PW * (79 / 88)

const smooth = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }
const eventsOn = () => getSetting('content.roomEvents') !== false
const still = () => getSetting('motion.sway') === false || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// His words on the border, as one painted strip (revealed left to right).
async function paintWords(c, text) {
  await fontsReady([`400 60px ${MARKER}`])
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)
  let s = 90
  for (; s > 20; s -= 2) { ctx.font = `400 ${s}px ${MARKER}`; if (ctx.measureText(text).width < c.width * 0.94) break }
  ctx.fillStyle = '#141312'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, c.width * 0.03, c.height * 0.55)
}

export default function DevelopEvent() {
  const [run, setRun] = useState(null)          // { start: ms, full: bool } or null
  const [up, setUp] = useState(false)
  const shaker = useRef()
  const picMat = useOwned(() => {
    const tex = makePaintedTexture(256, 256, paintPolaroidPicture)
    return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.15, transparent: true, opacity: 0, roughness: 0.4 })
  }, [])
  const wordsTex = useOwned(() => makePaintedTexture(1024, 120, (c) => paintWords(c, WORDS.event)), [])
  const wordsMat = useOwned(() => new THREE.MeshBasicMaterial({ map: wordsTex, transparent: true, opacity: 0, depthWrite: false }), [wordsTex])
  const card = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f3f0e8', roughness: 0.8 }), [])
  const blank = useMemo(() => new THREE.MeshStandardMaterial({ color: '#a9aca6', roughness: 0.5 }), [])
  useEffect(() => () => { card.dispose(); blank.dispose() }, [card, blank])
  const wordsMesh = useRef(), picMesh = useRef()
  const fired = useRef({})

  const start = (at = 0) => {
    const full = eventsOn()
    fired.current = {}
    setUp(true)
    if (!full) { setRun(null); return }
    const startMs = performance.now() - at * 1000
    setRun({ start: startMs, full })
    // the colour, on colour.js's develop curve, from wherever `at` lands
    if (at < T.develop) { setColour(0, 0); fired.current.develop = false }
    else if (at < T.drain) { const k = Math.min(1, (at - T.develop) / T.developFor); setColour(k, 0); setColour(1, Math.max(0.01, (1 - k) * T.developFor)); fired.current.develop = true }
    else if (at < T.drain + T.drainFor) { const k = 1 - (at - T.drain) / T.drainFor; setColour(k, 0); setColour(0, Math.max(0.01, k * T.drainFor)); fired.current.develop = true; fired.current.drain = true }
    else { setColour(0, 0); fired.current.develop = true; fired.current.drain = true }
    if (at < 0.5) {
      window.dispatchEvent(new CustomEvent('memento:whirr'))
      window.dispatchEvent(new CustomEvent('memento:event', { detail: { phase: 'start' } }))
    }
  }
  const touch = (next) => {
    if (run) return                           // it runs its course
    if (!eventsOn()) { setUp(next); return }
    if (next) start(0)
  }
  useEffect(() => {
    window.__mementoEvent = (o = {}) => start(o.at || 0)
    window.__mementoEventState = () => {
      if (!run) return { phase: 'rest', up }
      const t = (performance.now() - run.start) / 1000
      return { t: Math.round(t * 10) / 10, phase: t < T.develop ? 'lift' : t < T.write ? 'develop' : t < T.drain ? 'hold' : t < T.settle ? 'drain' : 'settle' }
    }
    return () => { delete window.__mementoEvent; delete window.__mementoEventState }
  })
  useEffect(() => () => { setColour(0, 0) }, [])

  useFrame(() => {
    let pic = 0, words = 0, write = 0
    if (run) {
      const t = (performance.now() - run.start) / 1000
      const f = fired.current
      if (t >= T.develop && !f.develop) { f.develop = true; setColour(1, T.developFor) }
      if (t >= T.drain && !f.drain) { f.drain = true; setColour(0, T.drainFor); window.dispatchEvent(new CustomEvent('memento:event', { detail: { phase: 'drain' } })) }
      if (t >= T.settle && !f.settle) { f.settle = true; setUp(false) }
      if (t >= T.ring && !f.ring) {
        f.ring = true
        window.dispatchEvent(new CustomEvent('memento:ring', { detail: { count: 1 } }))
        window.dispatchEvent(new CustomEvent('memento:ringing'))
      }
      if (t >= T.end) { setRun(null); return }
      pic = t < T.develop ? 0 : t < T.drain ? smooth((t - T.develop) / T.developFor) : 1 - smooth((t - T.drain) / T.drainFor)
      write = smooth((t - T.write) / T.writeFor)
      words = t < T.drain ? (t >= T.write ? 1 : 0) : 1 - smooth((t - T.drain) / (T.drainFor * 0.6))
      // the shake, his way, gentle and slow; none under reduced motion
      if (shaker.current) {
        const sh = !still() && t < T.write ? Math.sin(t * 7.5) * 0.06 * (1 - smooth((t - 4) / 3.5)) : 0
        shaker.current.rotation.z = sh
      }
    } else if (shaker.current) shaker.current.rotation.z = 0
    // (Touchable swaps materials for clones on hover: drive the ones on the meshes now)
    if (picMesh.current) picMesh.current.material.opacity = pic
    if (wordsMesh.current) wordsMesh.current.material.opacity = words
    if (wordsMesh.current) {
      const k = Math.max(0.0001, write)
      wordsMesh.current.scale.x = k
      wordsMesh.current.position.x = -PW * 0.46 + (PW * 0.92 * k) / 2
      wordsTex.repeat.x = k
    }
  })

  return (
    <Liftable pos={[TABLE.x - 0.02, TABLE.top + 0.003, TABLE.z + 0.02]} rot={[-Math.PI / 2, 0, -Math.PI / 2 - 0.2]} heldScale={1.6} dist={0.45}
      foley="paper" up={up} onTouch={touch}>
      <group ref={shaker}>
        <mesh material={card}><boxGeometry args={[PW, PH, 0.0016]} /></mesh>
        <mesh position={[0, PH / 2 - (PW - PIC) / 2 - PIC / 2 - PH * 0.02, 0.0009]} material={blank}><planeGeometry args={[PIC, PIC]} /></mesh>
        <mesh ref={picMesh} position={[0, PH / 2 - (PW - PIC) / 2 - PIC / 2 - PH * 0.02, 0.0011]} material={picMat}><planeGeometry args={[PIC, PIC]} /></mesh>
        <mesh ref={wordsMesh} position={[0, -PH / 2 + PH * 0.1, 0.0012]} material={wordsMat}><planeGeometry args={[PW * 0.92, PW * 0.92 * 120 / 1024]} /></mesh>
      </group>
    </Liftable>
  )
}
