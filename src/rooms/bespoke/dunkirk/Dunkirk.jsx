import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { registerColliders, setBounds, registerFloor, clearOwner } from '../../colliders.js'
import { cutTo } from '../../kit/threshold.jsx'
import ArrivalCard, { arrivalWanted } from '../../kit/ArrivalCard.jsx'
import { useRoomAudio } from '../../audio/engine.js'
import { start as dunkirkAudio } from '../../audio/recipes/dunkirk.js'
import Mole from './Mole.jsx'
import Moonstone from './Moonstone.jsx'
import { RoomWorld, setFlotillaReveal } from './Sea.jsx'
import { GLIDE, GlideRunner, GlideSpitfire } from './Glide.jsx'
import { ARRIVAL_CARD } from './content.js'
import {
  EXTENT, floorAt, zoneAt, sceneAt, blockingRects, SPOTS, ARRIVAL_PUSH, BINOC_VIEW, ROOM_ENTRY, MOLE_RETURN,
  BINOC_TRIGGER, BOAT,
} from './zones.js'

// DUNKIRK, built to the Two-Scene Standard (docs/VAULT-TWO-SCENE-STANDARD.md,
// film sheet docs/films/dunkirk.md).
//
//   THE ARRIVAL    the East Mole, a grey morning (Mole.jsx)
//   THE THRESHOLD  Bolton's binoculars: a binocular mask closes over the open
//                  sea and a little white boat coming out of the haze, then a
//                  cut through black, and you are aboard her
//   THE ROOM       the Moonstone mid-Channel, where the three clocks meet
//                  (Moonstone.jsx the boat, Sea.jsx the water and air round her)
//
// The two scenes share no footprint (zones.js); whichever one the camera is in
// is drawn, the other is hidden. The way back is the boarding ladder over her
// port quarter, which cuts to the Mole facing land.
//
// ?spot=<name> lands the walker at a named place (zones.js SPOTS), and
// window.__dunkirkSpot(name) re-aims a running preview without a reload.
//
// Lights (the standard's seven): FilmWorld's ambient, a hemisphere, the sun
// (it casts the boat's shadows) and the saloon lamp: four real lights. The
// chart lamp, the sconces and every other glow are emissive.

const MoleScene = memo(Mole)
const WARM_FOG = new THREE.Color('#e9c6a2')
const WARM_SUN = new THREE.Color('#ffb06e')
const BoatScene = memo(Moonstone)

// The binocular mask: plain DOM over the canvas (a portal would land behind
// WebGL). Two soft circles close in from beyond the edges. Timers and frames
// both drive it, so it also finishes in a pane that is not painting.
function binocularMask(ms = 520) {
  const W = window.innerWidth, H = window.innerHeight
  const id = 'dkbino' + Math.floor(Math.random() * 1e9)
  const R1 = Math.min(W * 0.26, H * 0.4), R0 = Math.hypot(W, H)
  const el = document.createElement('div')
  el.setAttribute('aria-hidden', 'true')
  el.style.cssText = 'position:fixed;inset:0;z-index:1850;pointer-events:none'
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${Math.max(6, R1 * 0.06)}"/></filter>
      <mask id="${id}m"><rect width="${W}" height="${H}" fill="white"/>
        <g filter="url(#${id}f)"><circle id="${id}a" cx="${W / 2 - R1 * 0.62}" cy="${H / 2}" r="${R0}" fill="black"/>
        <circle id="${id}b" cx="${W / 2 + R1 * 0.62}" cy="${H / 2}" r="${R0}" fill="black"/></g></mask>
    </defs>
    <rect width="${W}" height="${H}" fill="#020303" mask="url(#${id}m)"/></svg>`
  document.body.appendChild(el)
  const a = el.querySelector('#' + id + 'a'), b = el.querySelector('#' + id + 'b')
  const t0 = performance.now()
  let raf = 0, done = false
  const set = (k) => {
    const e = 1 - Math.pow(1 - k, 3)
    const r = R0 + (R1 - R0) * e
    a.setAttribute('r', r); b.setAttribute('r', r)
  }
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / ms)
    set(k)
    if (k < 1 && !done) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  const fallback = setTimeout(() => set(1), ms + 60)
  return {
    remove() { done = true; cancelAnimationFrame(raf); clearTimeout(fallback); el.remove() },
  }
}

export default function Dunkirk({ config, goToStation }) {
  // Collision: the complement of each scene's walkable union, plus furniture.
  useEffect(() => {
    const owner = 'room:dunkirk'
    registerColliders(owner, blockingRects())
    setBounds(owner, { kind: 'rect', minX: EXTENT.minX - 1, maxX: EXTENT.maxX + 1, minZ: EXTENT.minZ - 1, maxZ: EXTENT.maxZ + 1 })
    registerFloor(owner, floorAt)
    return () => clearOwner(owner)
  }, [])

  const fov = config.camera?.fov ?? 55
  // A rig flight can pass through the binoculars' spot on its way somewhere
  // else; for a moment after any flight, walking into it doesn't count.
  const flewAt = useRef(0)
  const fly = useCallback((s, key) => {
    flewAt.current = performance.now()
    goToStation({ pos: s.pos, look: s.look, fov: s.fov ?? fov }, key + ':' + Date.now())
  }, [goToStation, fov])

  // ?spot= on arrival, and a live re-aim hook for the preview pane.
  useEffect(() => {
    const go = (name) => { const s = SPOTS[name]; if (!s) return false; fly(s, 'spot:' + name); return true }
    const spot = new URLSearchParams(window.location.search).get('spot')
    if (spot) go(spot)
    window.__dunkirkSpot = go
    return () => { delete window.__dunkirkSpot }
  }, [fly])

  // THE THRESHOLD. In: the binoculars. Out: the boarding ladder.
  const busy = useRef(false)
  const binocAt = useRef(0)
  const pending = useRef({ timers: [], cancelCut: null, mask: null })
  useEffect(() => () => {
    const p = pending.current
    p.timers.forEach(clearTimeout)
    if (p.cancelCut) p.cancelCut()
    if (p.mask) p.mask.remove()
  }, [])
  const flyRef = useRef(fly)
  flyRef.current = fly
  const lookThrough = useCallback(() => {
    if (busy.current) return
    busy.current = true
    const p = pending.current
    binocAt.current = performance.now()
    window.dispatchEvent(new CustomEvent('dunkirk:threshold', { detail: { to: 'room' } }))
    p.mask = binocularMask()
    flyRef.current(BINOC_VIEW, 'binoc')
    p.timers.push(setTimeout(() => {
      p.cancelCut = cutTo(() => {
        flyRef.current(ROOM_ENTRY, 'threshold-room')
        if (p.mask) { p.mask.remove(); p.mask = null }
        binocAt.current = 0
        p.timers.push(setTimeout(() => { busy.current = false }, 1400))
      }, { fadeIn: 300, hold: 800, fadeOut: 650 })
    }, 860))
  }, [])
  // the chart table's binoculars: look through them at the Mole, far off,
  // then come back to where you stood
  const { camera } = useThree()
  const lookAtMole = useCallback(() => {
    if (busy.current) return
    busy.current = true
    const p = pending.current
    const back = { pos: camera.position.toArray(), look: camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(5)).toArray() }
    p.mask = binocularMask()
    flyRef.current({ pos: back.pos, look: [BOAT.x + 260, 6, BOAT.z + 1300], fov: 9 }, 'binoc-mole')
    p.timers.push(setTimeout(() => {
      if (p.mask) { p.mask.remove(); p.mask = null }
      flyRef.current(back, 'binoc-back')
      p.timers.push(setTimeout(() => { busy.current = false }, 900))
    }, 3600))
  }, [camera])
  const backToMole = useCallback(() => {
    if (busy.current) return
    busy.current = true
    const p = pending.current
    window.dispatchEvent(new CustomEvent('dunkirk:threshold', { detail: { to: 'mole' } }))
    p.cancelCut = cutTo(() => {
      flyRef.current(MOLE_RETURN, 'threshold-mole')
      p.timers.push(setTimeout(() => { busy.current = false }, 1400))
    }, { fadeIn: 360, hold: 860, fadeOut: 700 })
  }, [])
  useEffect(() => {
    window.__dunkirkEnter = lookThrough
    window.__dunkirkLeave = backToMole
    window.__dunkirkReveal = setFlotillaReveal
    return () => { delete window.__dunkirkEnter; delete window.__dunkirkLeave; delete window.__dunkirkReveal }
  }, [lookThrough, backToMole])

  // The arrival card, then a slow push down the walkway.
  // (the kit's check matches the word 'arrival' anywhere in the query, which
  // ?spot=arrival would trip; a deep link to a spot never plays the card)
  const [arriving] = useState(() => {
    const p = new URLSearchParams(window.location.search)
    if (p.has('arrival')) return true
    if (p.has('spot') || p.has('nocold')) return false
    return arrivalWanted()
  })
  const push = () => goToStation({ pos: ARRIVAL_PUSH.pos, look: ARRIVAL_PUSH.look, fov }, 'arrival-push')

  useRoomAudio(dunkirkAudio)

  // how many real lights are in the scene (the standard allows seven)
  const { scene: threeScene } = useThree()
  useEffect(() => {
    window.__dunkirkLights = () => { let n = 0; threeScene.traverse((o) => { if (o.isLight) n++ }); return n }
    return () => { delete window.__dunkirkLights }
  }, [threeScene])

  // The live grade (house lights included), read by the frame loop.
  const g = config.grade || {}
  const gradeRef = useRef(g)
  gradeRef.current = g
  const fog = useMemo(() => new THREE.FogExp2(g.fogColor || '#dde3e2', g.fogDensity ?? 0.007), []) // eslint-disable-line react-hooks/exhaustive-deps
  const hazeRef = useRef({ color: new THREE.Color(g.fogColor || '#dde3e2') })
  const sun = useRef(), hemi = useRef()
  const moleGroup = useRef(), roomGroup = useRef()
  const spitMole = useRef(null), spitRoom = useRef(null)
  const zoneRef = useRef('')
  const sceneRef = useRef('')
  // The boat and the sun never move relative to each other (the world rolls,
  // not the boat), so the shadow map is drawn on demand, not every frame:
  // a few frames after a scene change or the boat's static merge.
  const shadowPulse = useRef(90)
  useEffect(() => {
    const pulse = () => { shadowPulse.current = 60 }
    window.addEventListener('dunkirk:shadows', pulse)
    return () => window.removeEventListener('dunkirk:shadows', pulse)
  }, [])
  useEffect(() => {
    window.__dunkirkSpitfires = () => {
      const t = (sceneRef.current === 'room' ? spitRoom : spitMole).current
      if (t) t()
    }
    return () => { delete window.__dunkirkSpitfires }
  }, [])

  // Which scene and which space the walker is in, published for the audio,
  // the preview and the Dailies. Walking up to the binoculars counts as
  // looking through them.
  const tmpTarget = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }) => {
    const { x, z } = camera.position
    const scene = sceneAt(z)
    if (scene !== sceneRef.current) {
      sceneRef.current = scene
      window.__dunkirkScene = scene
      if (moleGroup.current) moleGroup.current.visible = scene === 'arrival'
      if (roomGroup.current) roomGroup.current.visible = scene === 'room'
      // the sun's shadow box follows whichever scene you are in
      const cx = scene === 'room' ? BOAT.x : 0, cz = scene === 'room' ? BOAT.z : 0
      if (sun.current) {
        sun.current.position.set(cx - 18, 30, cz + 6)
        tmpTarget.set(cx, 0, cz)
        sun.current.target.position.copy(tmpTarget)
        sun.current.target.updateMatrixWorld()
      }
      shadowPulse.current = 60
    }
    if (sun.current) {
      sun.current.shadow.autoUpdate = false
      if (shadowPulse.current > 0) {
        if (shadowPulse.current % 15 === 0) sun.current.shadow.needsUpdate = true
        shadowPulse.current--
      }
    }
    const zone = zoneAt(x, z)
    if (zone !== zoneRef.current) {
      zoneRef.current = zone
      window.__dunkirkZone = zone
      window.dispatchEvent(new CustomEvent('dunkirk:zone', { detail: { zone, scene } }))
    }
    // the haze, the sun and the sky follow the live grade
    const gr = gradeRef.current
    // the glide (Glide.jsx): the haze thins, the light warms toward sunset and back, slowly
    const w = scene === 'room' ? GLIDE.warm : 0
    fog.color.set(gr.fogColor || '#dde3e2').lerp(WARM_FOG, w * 0.55)
    fog.density = (gr.fogDensity ?? 0.007) * (scene === 'room' ? 1.12 * GLIDE.haze : 1)
    hazeRef.current.color.copy(fog.color)
    if (sun.current) {
      sun.current.color.set(gr.key || '#eef1ec').lerp(WARM_SUN, w)
      sun.current.intensity = (gr.keyIntensity ?? 1.5) * (1 + 0.2 * w)
    }
    if (hemi.current) {
      hemi.current.color.copy(fog.color)
      hemi.current.intensity = 0.55 + (gr.ambient ?? 0.3) * 1.2
    }
    const t = BINOC_TRIGGER
    if (scene === 'arrival' && x > t.minX && x < t.maxX && z > t.minZ && z < t.maxZ &&
      !busy.current && performance.now() - flewAt.current > 3000) lookThrough()
  })

  return (
    <>
      <primitive object={fog} attach="fog" />
      <GlideRunner />
      <hemisphereLight ref={hemi} args={['#e2e7e6', '#66747a', 0.9]} />
      <directionalLight ref={sun} position={[-14, 30, -11]} intensity={1.5} color="#eef1ec"
        castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}
        shadow-camera-left={-11} shadow-camera-right={11} shadow-camera-top={11} shadow-camera-bottom={-11}
        shadow-camera-near={2} shadow-camera-far={80} />

      {/* THE ARRIVAL */}
      <group ref={moleGroup}>
        <MoleScene hazeRef={hazeRef} onBinoculars={lookThrough} binocAt={binocAt} spitRef={spitMole} />
      </group>
      {arriving && (
        <ArrivalCard kicker={ARRIVAL_CARD.kicker} title={ARRIVAL_CARD.title} color={ARRIVAL_CARD.color}
          kickerFont="300 clamp(13px,1.35vw,18px)/1.6 'Josefin Sans',system-ui,sans-serif"
          titleFont="300 clamp(38px,6.4vw,96px)/1 'Josefin Sans',system-ui,sans-serif"
          cue={null} hold={4200} flashKey="dunkirk-arrival" onDone={push} />
      )}

      {/* THE ROOM */}
      <group ref={roomGroup} visible={false}>
        <RoomWorld hazeRef={hazeRef} spitRef={spitRoom} />
        <BoatScene onLadder={backToMole} onBinoculars={lookAtMole} />
        <GlideSpitfire />
      </group>
    </>
  )
}
