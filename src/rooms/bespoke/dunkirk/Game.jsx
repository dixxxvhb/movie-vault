import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import Touchable from '../../Touchable.jsx'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { standardMat } from '../../materials.js'
import { playOneShot } from '../../audio/engine.js'
import { paintGameTray } from './dunkirkTextures.js'
import { CLOCKS, GAME } from './content.js'
import { createGame } from './game.js'
import { SALOON_Y } from './zones.js'

// DUNKIRK: THE GAME, Three Clocks, on the saloon table. A deck of nine
// moments, one at a time; put each on its clock by touching THE MOLE, THE SEA
// or THE AIR. A wrong answer shows where it belongs. After nine, the three
// clock hands on the aft bulkhead swing round and meet. Touch the deck to play
// again: a fresh shuffle. (Logic: game.js.)
//
// window.__dunkirkGame: { start(), answer(id), state() } for the checks.

const Y = SALOON_Y
const TABLE = { x: -0.49, z: 2.85, y: Y + 0.765 }
const TRAY = { w: 0.56, h: 0.4 }          // canvas x runs along -z, canvas down along +x (toward you)
const RIGHT_HOLD = 1300, WRONG_HOLD = 2600

// The three hands on the bulkhead: spread while the clocks run apart, meeting
// at the top when a round is done.
const SPREAD = [-2.1, 0.7, 2.6]
function Hands({ met, brass }) {
  const refs = [useRef(), useRef(), useRef()]
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1d1d1b', roughness: 0.4, metalness: 0.4 }), [])
  const face = useMemo(() => new THREE.MeshStandardMaterial({ color: '#efe9da', roughness: 0.5 }), [])
  useEffect(() => () => { dark.dispose(); face.dispose() }, [dark, face])
  useFrame((_, dt) => refs.forEach((r, i) => {
    if (!r.current) return
    const target = met ? 0 : SPREAD[i]
    r.current.rotation.z = THREE.MathUtils.damp(r.current.rotation.z, target, 1.6, dt)   // slow: a swing, not a snap
  }))
  return (
    <group position={[0, Y + 1.76, 4.885]} rotation={[0, Math.PI, 0]}>
      <mesh material={face}><circleGeometry args={[0.105, 32]} /></mesh>
      <mesh position={[0, 0, -0.004]} material={brass}><torusGeometry args={[0.108, 0.008, 8, 32]} /></mesh>
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2
        return <mesh key={k} position={[Math.sin(a) * 0.088, Math.cos(a) * 0.088, 0.002]} rotation={[0, 0, -a]} material={dark}><boxGeometry args={[0.004, k % 3 ? 0.01 : 0.018, 0.002]} /></mesh>
      })}
      {[0.085, 0.068, 0.05].map((len, i) => (
        <group key={i} ref={refs[i]} position={[0, 0, 0.004 + i * 0.002]} userData={{ dynamic: true }}>
          <mesh position={[0, len / 2, 0]} material={i === 1 ? brass : dark}><boxGeometry args={[0.005 - i * 0.001, len, 0.002]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0, 0.011]} material={brass}><cylinderGeometry args={[0.008, 0.008, 0.004, 12]} /></mesh>
    </group>
  )
}

export default function Game({ brass }) {
  const game = useMemo(() => createGame(GAME.moments), [])
  const [view, setView] = useState({ key: 0, title: GAME.title, text: '', pick: null, answer: null, correct: null, met: false })
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const show = (patch) => setView((v) => ({ ...v, ...patch, key: v.key + 1 }))
  const start = () => {
    if (game.state === 'playing') return
    const card = game.start()
    show({ text: card.text, pick: null, answer: null, correct: null, met: false })
  }
  const answer = (id) => {
    const res = game.answer(id)
    if (!res) return null
    show({ pick: id, answer: res.answer, correct: res.correct })
    playOneShot(res.correct ? 'chime' : 'thunk', { gain: 0.06 })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const next = game.next()
      if (next) show({ text: next.text, pick: null, answer: null, correct: null })
      else show({ text: '', pick: null, answer: null, correct: null, met: true })
    }, res.correct ? RIGHT_HOLD : WRONG_HOLD)
    return res
  }
  useEffect(() => {
    window.__dunkirkGame = { start, answer, state: () => ({ state: game.state, index: game.index, right: game.right, wrong: game.wrong, card: game.current()?.text || null, clock: game.current()?.clock || null }) }
    return () => { delete window.__dunkirkGame }
  })
  // the tray is repainted when the game moves, never on a timer
  const tex = useOwned(() => makePaintedTexture(1024, 732, (c) => paintGameTray(c, CLOCKS, { title: view.title, text: view.text, pick: view.pick, answer: view.answer, correct: view.correct })), [view.key])
  const trayMat = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.18, roughness: 0.7 }), [tex])
  const token = standardMat({ kind: 'wood', tint: '#a8763f', wear: 0.3, seed: 'dk-token', roughness: 0.4 })
  const deck = standardMat({ kind: 'paper', tint: '#e6dcc2', wear: 0.3, seed: 'dk-deck' })
  // tray-local: u across (0..1 -> z from +w/2 to -w/2), v down (0..1 -> x from -h/2 to +h/2)
  const at = (u, v) => [(v - 0.5) * TRAY.h, 0, -(u - 0.5) * TRAY.w]
  return (
    <group>
      <group userData={{ dynamic: true }}>
      {/* the tray stands on the table tipped toward you, its far edge raised */}
      <mesh position={[TABLE.x - 0.17, TABLE.y + 0.045, TABLE.z]} material={token}><boxGeometry args={[0.03, 0.09, TRAY.w - 0.1]} /></mesh>
      <group position={[TABLE.x + 0.02, TABLE.y + 0.085, TABLE.z]} rotation={[0, 0, -0.42]}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0.0075, 0]} rotation={[-Math.PI / 2, 0, 0]} material={trayMat}><planeGeometry args={[TRAY.w, TRAY.h]} /></mesh>
        </group>
        <mesh position={[0, 0.003, 0]} material={token}><boxGeometry args={[TRAY.h + 0.02, 0.006, TRAY.w + 0.02]} /></mesh>
        {/* the deck: touch it to deal, and to play again */}
        <group position={at(0.93, 0.18)}>
          <Touchable reach={2.0} foley="paper" anchor={[0, 0, 0]} onUse={start}>
            <mesh position={[0, 0.02, 0]} material={deck}><boxGeometry args={[0.07, 0.03, 0.05]} /></mesh>
          </Touchable>
        </group>
        {/* the three clocks: a wooden token on each name */}
        {CLOCKS.map((k, i) => (
          <group key={k.id} position={at((i + 0.5) / 3, 0.965)}>
            <Touchable reach={2.0} foley="tick" anchor={[0, 0, 0]} onUse={() => (game.state === 'playing' ? answer(k.id) : start())}>
              <mesh position={[0, 0.012, 0]} material={token}><cylinderGeometry args={[0.014, 0.016, 0.012, 16]} /></mesh>
            </Touchable>
          </group>
        ))}
      </group>
      </group>
      <Hands met={view.met} brass={brass} />
    </group>
  )
}
