import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import Touchable from '../../Touchable.jsx'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { playOneShot } from '../../audio/engine.js'
import { get as getSetting } from '../../../settings.js'
import { paintGamePolaroid } from './roomTextures.js'
import { GAME } from './content.js'
import { createGame } from './game.js'
import { VANITY } from './zones.js'

// MEMENTO: THE GAME, Story Order, on the vanity counter under the mirror.
// Five Polaroids dealt face up from the pool of thirteen moments, shuffled;
// each moment written on its border in his hand. Tap them in the order they
// happen in the story. A wrong tap shakes the one you touched and lifts the
// one that was due. When all five are done they slide into a row in story
// order. Touch the stack to deal again. (Logic: game.js.)
//
// window.__mementoGame: { deal(), tap(slot), state() } for the checks.

const Y = VANITY.top + 0.024
const SLOTS = [[-1.82, 1.35], [-1.82, 1.48], [-1.82, 1.61], [-1.63, 1.41], [-1.63, 1.56]]
const ROW = (k) => [-1.71, 1.31 + k * 0.105]
const PW = 0.088 * 1.1, PH = 0.107 * 1.1

function Card({ card, state, onTap }) {
  const tex = useOwned(() => makePaintedTexture(256, 312, (c) => paintGamePolaroid(c, card.text, 61 + card.order)), [card.text])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.14, roughness: 0.6 }), [tex])
  const g = useRef()
  const shakeAt = useRef(-10)
  useEffect(() => { if (state.shake) shakeAt.current = performance.now() / 1000 }, [state.shake])
  const still = getSetting('motion.sway') === false || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  useFrame((_, dt) => {
    const o = g.current
    if (!o) return
    const [x, z] = state.row != null ? ROW(state.row) : SLOTS[card.slot]
    const lift = state.lift ? 0.035 : 0
    const k = 1 - Math.exp(-dt * 6)
    o.position.x += (x - o.position.x) * k
    o.position.z += (z - o.position.z) * k
    o.position.y += (Y + lift - o.position.y) * k
    const t = performance.now() / 1000 - shakeAt.current
    o.rotation.y = !still && t < 0.5 ? Math.sin(t * 40) * 0.12 * (1 - t / 0.5) : 0
  })
  const [x, z] = SLOTS[card.slot]
  return (
    <group ref={g} position={[x, Y, z]}>
      <Touchable reach={1.8} foley="paper" anchor={[0, 0, 0]} onUse={onTap}>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={mat}><planeGeometry args={[PW, PH]} /></mesh>
        <mesh position={[0, -0.0012, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}><boxGeometry args={[PW, PH, 0.0015]} /><meshStandardMaterial color="#e8e4d8" /></mesh>
      </Touchable>
    </group>
  )
}

export default function Game() {
  const game = useMemo(() => createGame(GAME.pool), [])
  const [view, setView] = useState(() => ({ round: 0, cards: game.deal(), done: [], shake: null, lift: null, finished: false }))
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const deal = () => {
    clearTimeout(timer.current)
    const cards = game.deal()
    setView((v) => ({ round: v.round + 1, cards, done: [], shake: null, lift: null, finished: false }))
  }
  const tap = (slot) => {
    const res = game.tap(slot)
    if (!res) return null
    if (res.correct) {
      playOneShot('chime', { gain: 0.04 })
      setView((v) => ({ ...v, done: game.done.slice(), shake: null, lift: null, finished: game.state === 'done' }))
    } else {
      playOneShot('thunk', { gain: 0.05 })
      setView((v) => ({ ...v, shake: { slot, n: Date.now() }, lift: res.want }))
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setView((v) => ({ ...v, lift: null })), 1600)
    }
    return res
  }
  useEffect(() => {
    window.__mementoGame = {
      deal, tap,
      state: () => ({ state: game.state, done: game.done.slice(), wrong: game.wrong, next: game.next(), answer: game.answer(), cards: game.cards.map((c) => ({ slot: c.slot, order: c.order })) }),
    }
    return () => { delete window.__mementoGame }
  })
  const order = view.finished ? game.answer() : null
  return (
    <group>
      {view.cards.map((card) => (
        <Card key={view.round + ':' + card.slot} card={card} onTap={() => tap(card.slot)}
          state={{
            row: order ? order.indexOf(card.slot) : null,
            lift: view.lift === card.slot || (!view.finished && view.done.includes(card.slot)),
            shake: view.shake && view.shake.slot === card.slot ? view.shake.n : null,
          }} />
      ))}
      {/* the stack: touch it to deal again */}
      <group position={[-1.52, VANITY.top + 0.02, 1.72]} rotation={[0, 0.2, 0]}>
        <Touchable reach={1.8} foley="paper" anchor={[0, 0, 0]} onUse={deal}>
          <mesh position={[0, 0.008, 0]}><boxGeometry args={[PH, 0.016, PW]} /><meshStandardMaterial color="#ece8dc" roughness={0.8} /></mesh>
        </Touchable>
      </group>
    </group>
  )
}
