import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import Touchable from '../../Touchable.jsx'
import { Scrap } from '../../kit/notes.jsx'
import { useOwned, makePaintedTexture, loadImage } from '../../kit/paint.js'
import { standardMat } from '../../materials.js'
import { playOneShot } from '../../audio/engine.js'
import Liftable from './lift.jsx'
import { paintLogTitle, paintCastCard, paintWatchDial } from './dunkirkTextures.js'
import { LOG, WORDS } from './content.js'

// DUNKIRK: the chart table, the room's centrepiece (hero frame 3). Dawson's
// log ("THE PEOPLE": open it and the pages are cast cards, Aboard and Seen
// from the boat, a face, the character, the actor, the fate; his words on
// Alex's page), his pocket watch (open it: the tick), the binoculars (look
// through: the Mole far off), a tin mug of tea, and his words under the watch.
//
// Everything here is in the chart table's own sloped frame: local +x runs up
// the slope toward the wall, z along the table, y off its surface.

const BASE = import.meta.env.BASE_URL || '/'
const CARDS = LOG.lists.flatMap((l) => l.people.map((p) => ({ person: p, list: l.name, words: p.words ? WORDS[p.words] : null })))
const PAGE_W = 0.24, PAGE_H = 0.3

// a page lying flat, readable by someone standing on the table's low side
function Page({ tex, z }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.16, roughness: 0.9 }), [tex])
  useEffect(() => () => mat.dispose(), [mat])
  return (
    <group position={[0, 0.0205, z]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat}><planeGeometry args={[PAGE_W, PAGE_H]} /></mesh>
    </group>
  )
}

function Book() {
  const leather = standardMat({ kind: 'fabric', tint: '#5a3420', wear: 0.5, seed: 'dk-log', roughness: 0.55 })
  const block = standardMat({ kind: 'paper', tint: '#e6dcc2', wear: 0.2, seed: 'dk-logblock' })
  // twelve pages: the title, then the eleven cards; painted once each
  const pages = useOwned(() => [
    makePaintedTexture(512, 640, (c) => paintLogTitle(c, LOG.title)),
    ...CARDS.map((card) => makePaintedTexture(512, 640, async (c) => {
      const photo = await loadImage(BASE + 'cast/' + card.person.cast + '.jpg')
      await paintCastCard(c, { ...card, photo })
    })),
  ], [])
  const [spread, setSpread] = useState(-1)        // -1 closed, 0..5 open at that spread
  const spreads = Math.ceil(pages.length / 2)
  useEffect(() => {
    window.__dunkirkLog = (n) => setSpread(Math.max(-1, Math.min(spreads - 1, n)))
    return () => { delete window.__dunkirkLog }
  }, [spreads])
  const turn = () => setSpread((s) => (s + 1 >= spreads ? -1 : s + 1))
  const hinge = useRef()
  const a = useRef(Math.PI)
  useFrame((_, dt) => {
    a.current = THREE.MathUtils.damp(a.current, spread < 0 ? Math.PI : 0, 6, dt)
    if (hinge.current) hinge.current.rotation.x = -a.current
  })
  const sp = Math.max(0, spread)
  const left = pages[sp * 2], right = pages[sp * 2 + 1] || pages[0]
  return (
    <Touchable reach={2.0} foley="paper" anchor={[0, 0, 0]} onUse={turn}>
      {/* the back cover and the left-hand page block */}
      <mesh position={[0, 0.004, -PAGE_W / 2 - 0.005]} material={leather}><boxGeometry args={[PAGE_H + 0.02, 0.008, PAGE_W + 0.01]} /></mesh>
      <mesh position={[0, 0.014, -PAGE_W / 2 - 0.005]} material={block}><boxGeometry args={[PAGE_H - 0.006, 0.012, PAGE_W - 0.006]} /></mesh>
      {spread >= 0 && <Page tex={left} z={-PAGE_W / 2 - 0.005} />}
      {/* the right half turns on the spine: the front cover ends up on top when it closes */}
      <group ref={hinge} position={[0, 0.02, 0]}>
        <group position={[0, -0.02, 0]}>
          <mesh position={[0, 0.014, PAGE_W / 2 + 0.005]} material={block}><boxGeometry args={[PAGE_H - 0.006, 0.012, PAGE_W - 0.006]} /></mesh>
          <mesh position={[0, 0.004, PAGE_W / 2 + 0.005]} material={leather}><boxGeometry args={[PAGE_H + 0.02, 0.008, PAGE_W + 0.01]} /></mesh>
          <Page tex={right} z={PAGE_W / 2 + 0.005} />
        </group>
      </group>
      <mesh position={[0, 0.012, 0]} rotation={[0, 0, Math.PI / 2]} material={leather}><cylinderGeometry args={[0.012, 0.012, PAGE_H + 0.02, 8]} /></mesh>
    </Touchable>
  )
}

// Dawson's pocket watch: closed, a brass case; open, the dial, and the tick.
function Watch({ brass }) {
  const dial = useOwned(() => makePaintedTexture(256, 256, paintWatchDial), [])
  const [open, setOpen] = useState(false)
  const lid = useRef(), sec = useRef()
  const lidA = useRef(0)
  useFrame((_, dt) => {
    lidA.current = THREE.MathUtils.damp(lidA.current, open ? 1.9 : 0, 7, dt)
    if (lid.current) lid.current.rotation.z = lidA.current
    // the second hand steps with the tick
    if (sec.current) sec.current.rotation.y = -Math.floor(performance.now() / 250) * (Math.PI * 2 / 240)
  })
  useEffect(() => {
    if (!open) return undefined
    // the tick, for a few seconds: a pocket watch (synthesised foley, no recording)
    let n = 0
    const id = setInterval(() => { playOneShot('tick', { freq: n % 2 ? 2300 : 2700, gain: 0.05 }); if (++n > 24) clearInterval(id) }, 250)
    return () => clearInterval(id)
  }, [open])
  return (
    <Touchable reach={2.0} foley="coin" anchor={[0, 0, 0]} onUse={() => setOpen((v) => !v)}>
      <mesh position={[0, 0.006, 0]} material={brass}><cylinderGeometry args={[0.027, 0.027, 0.012, 24]} /></mesh>
      <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.024, 24]} /><meshStandardMaterial map={dial} roughness={0.3} /></mesh>
      <group position={[0, 0.0135, 0]}>
        <mesh position={[0.007, 0, 0]} rotation={[0, 0.6, 0]}><boxGeometry args={[0.014, 0.001, 0.0016]} /><meshStandardMaterial color="#111" /></mesh>
        <mesh position={[0, 0, -0.009]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.0016, 0.001, 0.019]} /><meshStandardMaterial color="#111" /></mesh>
        <group ref={sec}><mesh position={[0, 0.0005, -0.009]}><boxGeometry args={[0.0008, 0.001, 0.018]} /><meshStandardMaterial color="#8a1d14" /></mesh></group>
      </group>
      {/* the lid, hinged at the case's far edge */}
      <group position={[0.027, 0.012, 0]}>
        <group ref={lid}>
          <mesh position={[-0.027, 0.002, 0]} material={brass}><cylinderGeometry args={[0.027, 0.027, 0.004, 24]} /></mesh>
        </group>
      </group>
      <mesh position={[-0.031, 0.006, 0]} rotation={[0, 0, Math.PI / 2]} material={brass}><torusGeometry args={[0.006, 0.0018, 6, 12]} /></mesh>
      {/* the chain, lying loose */}
      {Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[0.004 + Math.sin(i * 0.9) * 0.006, 0.002, 0.035 + i * 0.008]} rotation={[Math.PI / 2, 0, i]} material={brass}><torusGeometry args={[0.003, 0.0009, 4, 8]} /></mesh>)}
    </Touchable>
  )
}

export default function Centrepiece({ frame, brass, onBinoculars }) {
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.5, metalness: 0.2 }), [])
  const enamel = standardMat({ kind: 'plaster', tint: '#d8dcd6', wear: 0.5, seed: 'dk-mug', roughness: 0.4 })
  useEffect(() => () => black.dispose(), [black])
  return (
    <group position={frame.pos} rotation={frame.rot} userData={{ dynamic: true }}>
      <group position={[-0.02, 0.003, -0.12]}><Book /></group>
      {/* his words, under the watch */}
      <group position={[0.0, 0.0035, 0.335]} rotation={[0, -Math.PI / 2, 0]}>
        <group rotation={[-Math.PI / 2, 0, 0]}><Scrap text={WORDS.chart} pos={[0, 0, 0]} w={0.3} size={52} /></group>
      </group>
      <group position={[0.07, 0.004, 0.42]}><Watch brass={brass} /></group>
      {/* the binoculars: look through them at the Mole, far off */}
      <group position={[0.13, 0.022, -0.42]} rotation={[0, 0.5, 0]}>
        <Touchable reach={2.0} foley="thunk" anchor={[0, 0, 0]} onUse={onBinoculars}>
          {[-0.04, 0.04].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={black}><cylinderGeometry args={[0.03, 0.026, 0.13, 12]} /></mesh>)}
          <mesh position={[0, 0.01, 0.01]} material={black}><boxGeometry args={[0.06, 0.016, 0.04]} /></mesh>
        </Touchable>
      </group>
      {/* a tin mug of tea */}
      <Liftable pos={[-0.13, 0.0, -0.43]} face={[0.5, 0, 0]} foley="glass">
        <mesh position={[0, 0.045, 0]} material={enamel}><cylinderGeometry args={[0.036, 0.033, 0.09, 16]} /></mesh>
        <mesh position={[0, 0.083, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.032, 16]} /><meshStandardMaterial color="#6a4a2c" roughness={0.2} /></mesh>
        <mesh position={[0.04, 0.05, 0]} rotation={[0, 0, Math.PI / 2]} material={enamel}><torusGeometry args={[0.022, 0.005, 6, 12, Math.PI]} /></mesh>
      </Liftable>
    </group>
  )
}
