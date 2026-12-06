import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { registerColliders, setBounds, registerFloor, clearOwner } from '../../colliders.js'
import { setGradeOverride, clearGradeOverride } from '../../gradeBus.js'
import { cutTo } from '../../kit/threshold.jsx'
import ArrivalCard, { arrivalWanted } from '../../kit/ArrivalCard.jsx'
import { useRoomAudio } from '../../audio/engine.js'
import { start as mementoAudio } from '../../audio/recipes/memento.js'
import Lot, { useLotEnv } from './Lot.jsx'
import Motel from './Motel.jsx'
import { ARRIVAL_CARD } from './content.js'
import { polaroidClose, decorateArrivalCard } from './polaroid.js'
import { setColour, tickColour, resetColour, gradeAt, keyColourAt } from './colour.js'
import {
  EXTENT, ROOM, RD, floorAt, zoneAt, sceneAt, blockingRects, SPOTS, ARRIVAL_PUSH, ROOM_ENTRY, LOT_RETURN,
  DOOR_TRIGGER, ROOM_DOOR_TRIGGER,
} from './zones.js'

// MEMENTO, built to the Two-Scene Standard (docs/VAULT-TWO-SCENE-STANDARD.md,
// film sheet docs/films/memento.md).
//
//   THE ARRIVAL    the lot outside the abandoned warehouse, in full colour,
//                  hard afternoon sun (Lot.jsx): the end of the story
//   THE THRESHOLD  the doorway: a white Polaroid border closes over the view,
//                  the picture drains to an undeveloped grey, a cut through
//                  black, and you are inside the door of the motel room
//   THE ROOM       Leonard's room at the Discount Inn (Motel.jsx): the start
//                  of the story, black-and-white at rest
//
// The black-and-white is the grade, not paint: in the Room this publishes a
// grade override (saturation -1, contrast up) and every material keeps its
// true colour. colour.js holds the Room's 0..1 colour, which the event
// (Phase 2) drives; window.__mementoColour(v) sets it for a check.
//
// The two scenes share no footprint (zones.js); whichever one the camera is in
// is drawn, the other hidden. The way back is the motel room's door, which
// cuts to the lot facing the road. ?spot=<name> lands the walker at a named
// place, and window.__mementoSpot(name) re-aims a running preview.
//
// Lights (the standard's seven): FilmWorld's ambient, a hemisphere and one
// directional (the sun on the lot, the window's key in the Room, re-aimed
// when the scene changes), and in the Room the two lamp pairs and the
// nightstand lamp: four on the lot, six in the Room. Everything else glows.

const LotScene = memo(Lot)
const MotelScene = memo(Motel)

const LOT_HEMI = { sky: '#f2efe6', ground: '#9c8c72', intensity: 0.78 }
const ROOM_HEMI = { sky: '#aab4bd', ground: '#4a4038', intensity: 0.7 }

// The arrival card, with the Polaroid behind its words (the kit's decorate slot).
function MementoArrival({ onDone }) {
  useEffect(() => {
    // the whirr of the print coming out, under the black
    const t = setTimeout(() => window.dispatchEvent(new CustomEvent('memento:whirr')), 140)
    return () => clearTimeout(t)
  }, [])
  return (
    <ArrivalCard kicker={ARRIVAL_CARD.kicker} title={ARRIVAL_CARD.title} color={ARRIVAL_CARD.ink} decorate={decorateArrivalCard}
      kickerFont="400 clamp(10px,1.3vh,15px)/1 'Courier Prime','Courier New',monospace"
      titleFont="400 clamp(30px,5.4vh,64px)/1 'Permanent Marker','Marker Felt',cursive"
      cue={null} hold={4400} flashKey="memento-arrival" onDone={onDone} />
  )
}

export default function Memento({ config, goToStation }) {
  // Collision: the complement of each scene's walkable union, plus furniture.
  useEffect(() => {
    const owner = 'room:memento'
    registerColliders(owner, blockingRects())
    setBounds(owner, { kind: 'rect', minX: EXTENT.minX - 1, maxX: EXTENT.maxX + 1, minZ: EXTENT.minZ - 1, maxZ: EXTENT.maxZ + 1 })
    registerFloor(owner, floorAt)
    return () => clearOwner(owner)
  }, [])

  const fov = config.camera?.fov ?? 50
  // A rig flight can pass a doorway on its way somewhere else; for a moment
  // after any flight, walking into one doesn't count.
  const flewAt = useRef(0)
  const fly = useCallback((s, key) => {
    flewAt.current = performance.now()
    goToStation({ pos: s.pos, look: s.look, fov: s.fov ?? fov }, key + ':' + Date.now())
  }, [goToStation, fov])
  const flyRef = useRef(fly)
  flyRef.current = fly

  // ?spot= on arrival, and a live re-aim hook for the preview pane.
  useEffect(() => {
    const go = (name) => { const s = SPOTS[name]; if (!s) return false; fly(s, 'spot:' + name); return true }
    const spot = new URLSearchParams(window.location.search).get('spot')
    if (spot) go(spot)
    window.__mementoSpot = go
    // a check aims the camera anywhere: { pos, look, fov } in world coordinates
    window.__mementoFly = (s) => { fly(s, 'check'); return true }
    return () => { delete window.__mementoSpot; delete window.__mementoFly }
  }, [fly])

  // THE THRESHOLD. In: the doorway. Out: the motel room's door.
  const busy = useRef(false)
  const pending = useRef({ timers: [], cancelCut: null, mask: null })
  useEffect(() => () => {
    const p = pending.current
    p.timers.forEach(clearTimeout)
    if (p.cancelCut) p.cancelCut()
    if (p.mask) p.mask.remove()
  }, [])
  // The Polaroid closes (0.38 s) and drains to an undeveloped grey (0.8 s
  // from 0.26 s); the black comes up over the last of it, the rig flies to
  // the Room while it is black (the flight is 0.78 s), and the black lifts
  // on the Room at about 1.9 s. `freeze` (a check only) stops after the
  // Polaroid, so a still can catch it mid-drain.
  const goIn = useCallback((opts) => {
    if (busy.current) return
    busy.current = true
    const p = pending.current
    window.dispatchEvent(new CustomEvent('memento:threshold', { detail: { to: 'room' } }))
    p.mask = polaroidClose({ closeMs: 380, drainAt: 260, drainMs: 800 })
    if (opts && opts.freeze) return
    p.timers.push(setTimeout(() => {
      p.cancelCut = cutTo(() => {
        flyRef.current(ROOM_ENTRY, 'threshold-room')
        if (p.mask) { p.mask.remove(); p.mask = null }
        p.timers.push(setTimeout(() => { busy.current = false }, 1400))
      }, { fadeIn: 200, hold: 760, fadeOut: 620 })
    }, 900))
  }, [])
  const goOut = useCallback(() => {
    if (busy.current) return
    busy.current = true
    const p = pending.current
    window.dispatchEvent(new CustomEvent('memento:threshold', { detail: { to: 'lot' } }))
    p.cancelCut = cutTo(() => {
      flyRef.current(LOT_RETURN, 'threshold-lot')
      p.timers.push(setTimeout(() => { busy.current = false }, 1400))
    }, { fadeIn: 320, hold: 820, fadeOut: 650 })
  }, [])

  // the colour control, and the hooks a check drives
  const { scene: threeScene, camera } = useThree()
  useEffect(() => {
    window.__mementoEnter = goIn
    window.__mementoLeave = goOut
    window.__mementoColour = (v, seconds) => setColour(v, seconds)
    window.__mementoCam = () => camera.position.toArray().map((n) => Math.round(n * 100) / 100)
    // what a click at CSS px (x, y) would hit first (a check's eyes)
    window.__mementoPick = (x, y) => {
      const rc = new THREE.Raycaster()
      rc.setFromCamera(new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1), camera)
      return rc.intersectObject(threeScene, true).slice(0, 6).map((h) => {
        let o = h.object, path = []
        while (o && path.length < 6) { path.push((o.type || '') + (o.visible ? '' : '(hidden)') + (o.__r3f?.handlers?.onClick ? '*' : '')); o = o.parent }
        return Math.round(h.distance * 100) / 100 + ' ' + path.join('<')
      })
    }
    // where a world point lands on the screen, in CSS px (for a check to click it)
    window.__mementoProject = (p) => {
      const v = new THREE.Vector3(...p).project(camera)
      return [Math.round((v.x * 0.5 + 0.5) * window.innerWidth), Math.round((-v.y * 0.5 + 0.5) * window.innerHeight), v.z < 1]
    }
    // how many real lights the scene you are in is drawing (seven at most)
    window.__mementoLights = () => {
      let n = 0
      threeScene.traverseVisible((o) => { if (o.isLight) n++ })
      return n
    }
    return () => {
      delete window.__mementoEnter; delete window.__mementoLeave
      delete window.__mementoColour; delete window.__mementoLights; delete window.__mementoCam; delete window.__mementoProject; delete window.__mementoPick
    }
  }, [goIn, goOut, threeScene, camera])
  useEffect(() => () => { resetColour(); clearGradeOverride() }, [])

  // The arrival card, then a slow push toward the doorway.
  // (the kit's check matches the word 'arrival' anywhere in the query, which
  // ?spot=arrival would trip; a deep link to a spot never plays the card)
  const [arriving] = useState(() => {
    const p = new URLSearchParams(window.location.search)
    if (p.has('arrival')) return true
    if (p.has('spot') || p.has('nocold')) return false
    return arrivalWanted()
  })
  const push = () => goToStation({ pos: ARRIVAL_PUSH.pos, look: ARRIVAL_PUSH.look, fov: ARRIVAL_PUSH.fov ?? fov }, 'arrival-push')

  useRoomAudio(mementoAudio)
  const env = useLotEnv()

  // The live grade (house lights included), read by the frame loop.
  const g = config.grade || {}
  const gradeRef = useRef(g)
  gradeRef.current = g
  const fog = useMemo(() => new THREE.FogExp2(g.fogColor || '#efe8da', g.fogDensity ?? 0.003), []) // eslint-disable-line react-hooks/exhaustive-deps
  const sun = useRef(), hemi = useRef()
  const lotGroup = useRef(), roomGroup = useRef()
  const sceneRef = useRef('')
  const zoneRef = useRef('')
  const published = useRef(null)
  const tmpTarget = useMemo(() => new THREE.Vector3(), [])
  const keyCol = useMemo(() => new THREE.Color(), [])
  // The sun and everything it lights hold still, so the shadow map is drawn
  // on demand: a few frames after a scene change or a static merge.
  const shadowPulse = useRef(90)
  useEffect(() => {
    const pulse = () => { shadowPulse.current = 45 }
    window.addEventListener('memento:shadows', pulse)
    return () => window.removeEventListener('memento:shadows', pulse)
  }, [])

  useFrame(({ camera }, dt) => {
    const { x, z } = camera.position
    const scene = sceneAt(z)
    const gr = gradeRef.current
    if (scene !== sceneRef.current) {
      sceneRef.current = scene
      window.__mementoScene = scene
      if (lotGroup.current) lotGroup.current.visible = scene === 'arrival'
      if (roomGroup.current) roomGroup.current.visible = scene === 'room'
      const s = sun.current
      if (s) {
        const sh = s.shadow.camera
        if (scene === 'room') {
          // the window's key: from high outside the window, in through it
          s.position.set(ROOM.x - 0.6, 3.7, ROOM.z - RD - 4.6)
          tmpTarget.set(ROOM.x + 0.35, 0.2, ROOM.z + 0.6)
          sh.left = -4.5; sh.right = 4.5; sh.top = 4.5; sh.bottom = -4.5; sh.near = 0.5; sh.far = 16
        } else {
          // the afternoon sun, high over your left shoulder
          s.position.set(-11, 17, 17)
          tmpTarget.set(-0.8, 0, 3.6)
          sh.left = -11; sh.right = 11; sh.top = 11; sh.bottom = -11; sh.near = 2; sh.far = 60
        }
        sh.updateProjectionMatrix()
        s.target.position.copy(tmpTarget)
        s.target.updateMatrixWorld()
      }
      // the Arrival is in colour: the Room's grade goes when you leave it
      if (scene === 'arrival') { clearGradeOverride(); published.current = null }
      shadowPulse.current = 45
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
      window.__mementoZone = zone
      window.dispatchEvent(new CustomEvent('memento:zone', { detail: { zone, scene } }))
    }
    if (scene === 'room') {
      // THE ROOM'S COLOUR: black-and-white at rest, through the grade
      const v = tickColour(Math.min(dt, 0.1))
      const vq = Math.round(v * 120) / 120
      if (vq !== published.current) {
        published.current = vq
        setGradeOverride(gradeAt(vq))
      }
      keyColourAt(v, keyCol)
      fog.density = 0.0001
      if (sun.current) { sun.current.color.copy(keyCol); sun.current.intensity = 2.9 }
      if (hemi.current) {
        hemi.current.color.set(ROOM_HEMI.sky).lerp(keyCol, 0.35)
        hemi.current.groundColor.set(ROOM_HEMI.ground)
        hemi.current.intensity = ROOM_HEMI.intensity + (gr.ambient ?? 0.1) * 0.6
      }
    } else {
      fog.color.set(gr.fogColor || '#efe8da')
      fog.density = gr.fogDensity ?? 0.003
      if (sun.current) { sun.current.color.set(gr.key || '#fff1dc'); sun.current.intensity = gr.keyIntensity ?? 2.6 }
      if (hemi.current) {
        hemi.current.color.set(LOT_HEMI.sky)
        hemi.current.groundColor.set(LOT_HEMI.ground)
        hemi.current.intensity = LOT_HEMI.intensity + (gr.ambient ?? 0.1) * 0.8
      }
      // walking into the dark of the doorway is going in
      const t = DOOR_TRIGGER
      if (x > t.minX && x < t.maxX && z > t.minZ && z < t.maxZ && !busy.current && performance.now() - flewAt.current > 3000) goIn()
    }
    if (scene === 'room') {
      const t = ROOM_DOOR_TRIGGER
      if (x > t.minX && x < t.maxX && z > t.minZ && z < t.maxZ && !busy.current && performance.now() - flewAt.current > 3000) goOut()
    }
  })

  return (
    <>
      <primitive object={fog} attach="fog" />
      <hemisphereLight ref={hemi} args={[LOT_HEMI.sky, LOT_HEMI.ground, LOT_HEMI.intensity]} />
      <directionalLight ref={sun} position={[-11, 17, 17]} intensity={2.6} color="#fff1dc"
        castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.025}
        shadow-camera-left={-11} shadow-camera-right={11} shadow-camera-top={11} shadow-camera-bottom={-11}
        shadow-camera-near={2} shadow-camera-far={60} />

      {/* THE ARRIVAL */}
      <group ref={lotGroup}>
        <LotScene onDoorway={goIn} env={env} />
      </group>
      {arriving && <MementoArrival onDone={push} />}

      {/* THE ROOM */}
      <group ref={roomGroup} visible={false}>
        <MotelScene onLeave={goOut} />
      </group>
    </>
  )
}
