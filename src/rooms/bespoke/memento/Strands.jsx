import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import Touchable from '../../Touchable.jsx'
import { useOwned, makePaintedTexture, loadImage } from '../../kit/paint.js'
import Liftable from './lift.jsx'
import {
  paintLicence, paintNoteBack, paintNotepad, paintSlip, paintFolder, paintForm, paintCoaster, paintScribble, paintBurned,
} from './roomTextures.js'
import { SAMMY_TAB, LICENCE_NAME, LICENCE_FACE, WORDS, PHONE_LINES } from './content.js'
import { VANITY, RW, STAND_NEAR, STAND_FAR, DRESSER, TABLE, CHAIRS } from './zones.js'

// MEMENTO: THE PLOT, the two strands, and the objects on them. Room-local
// coordinates (Motel.jsx's group sits at ROOM).
//
//   LEFT, the bed wall, black-and-white, forwards from the door:
//     Sammy's claim file on the vanity . the phone on the near nightstand .
//     the insulin kit on the far nightstand . the blank Polaroid at the table
//     (Event.jsx)
//   RIGHT, the dresser wall, colour, backwards from the door:
//     the gun . the licence . Dodd's hotel key . Natalie's coaster and note .
//     fact 6 and the tattoo machine . at the table Jimmy's suit, the burned
//     photographs in the ashtray, the car key
//
// Touch lifts a thing and plays its foley. No captions along the strands; the
// phone's lines are the one caption (the sheet's three, Wikiquote).

const BASE = import.meta.env.BASE_URL || '/'
const Dyn = ({ children }) => <group userData={{ dynamic: true }}>{children}</group>
const mat = (o) => new THREE.MeshStandardMaterial(o)
function useMats(make) { return useOwned(() => { const m = make(); return Object.assign(Object.values(m), { m }) }, []).m }

// a painted card: front (and optional back), emissive enough to read in the dim
function useCard(w, h, paint, deps = []) {
  const tex = useOwned(() => makePaintedTexture(w, h, paint), deps)
  return useOwned(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.12, roughness: 0.85, transparent: true, alphaTest: 0.05 }), [tex])
}

// ------------------------------------------------------------------ the phone
// The caption the phone speaks in: his three lines, one after another, while
// the handset is up. Plain DOM over the canvas.
function lineCaption(lines, each = 3800) {
  const el = document.createElement('div')
  el.setAttribute('role', 'status')
  el.setAttribute('aria-live', 'polite')
  el.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);max-width:min(84vw,620px);zoom:var(--ts,1);' +
    'padding:8px 14px;border-radius:2px;background:rgba(10,8,6,.78);color:#efe6d2;font:15px/1.45 system-ui,-apple-system,sans-serif;' +
    'text-align:center;pointer-events:none;z-index:21;opacity:0;transition:opacity 300ms ease'
  document.body.appendChild(el)
  const timers = []
  lines.forEach((l, i) => {
    timers.push(setTimeout(() => { el.textContent = l; el.style.opacity = '1' }, 500 + i * each))
    timers.push(setTimeout(() => { el.style.opacity = '0' }, 500 + i * each + each - 450))
  })
  return { done: 500 + lines.length * each, remove() { timers.forEach(clearTimeout); el.remove() } }
}

export function Phone({ M, pos }) {
  const [up, setUp] = useState(false)
  const hand = useRef(), body = useRef()
  const cap = useRef(null), timer = useRef(0)
  const ringAt = useRef(-10)
  const cord = useMemo(() => {
    const pts = []
    const a = new THREE.Vector3(0.06, 0.03, -0.02), b = new THREE.Vector3(0.11, 0.0, -0.12)
    for (let i = 0; i <= 220; i++) {
      const t = i / 220
      const base = a.clone().lerp(b, t)
      base.y -= Math.sin(t * Math.PI) * 0.05
      const ang = t * Math.PI * 2 * 26
      base.x += Math.cos(ang) * 0.007
      base.y += Math.sin(ang) * 0.007
      pts.push(base)
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.0018, 4, false)
  }, [])
  useEffect(() => () => cord.dispose(), [cord])
  const hangUp = () => {
    setUp(false)
    clearTimeout(timer.current)
    if (cap.current) { cap.current.remove(); cap.current = null }
    window.dispatchEvent(new CustomEvent('memento:line', { detail: { on: false } }))
  }
  const lift = () => {
    if (up) { hangUp(); return }
    setUp(true)
    window.dispatchEvent(new CustomEvent('memento:line', { detail: { on: true } }))
    cap.current = lineCaption(PHONE_LINES)
    timer.current = setTimeout(hangUp, cap.current.done + 600)
  }
  const liftRef = useRef(lift)
  liftRef.current = lift
  useEffect(() => {
    const onRing = () => { ringAt.current = performance.now() / 1000 }
    window.addEventListener('memento:ringing', onRing)
    window.__mementoPhone = () => liftRef.current()
    // on unmount only: put the handset down, take the caption away
    return () => {
      window.removeEventListener('memento:ringing', onRing)
      delete window.__mementoPhone
      clearTimeout(timer.current)
      if (cap.current) { cap.current.remove(); window.dispatchEvent(new CustomEvent('memento:line', { detail: { on: false } })) }
    }
  }, [])
  useFrame((_, dt) => {
    const h = hand.current
    if (h) {
      const k = 1 - Math.exp(-dt * 7)
      h.position.y += ((up ? 0.2 : 0.085) - h.position.y) * k
      h.position.z += ((up ? 0.05 : -0.06) - h.position.z) * k
      h.rotation.x += ((up ? -1.1 : 0) - h.rotation.x) * k
    }
    // the bell shakes the handset in its cradle while it rings
    const ringing = performance.now() / 1000 - ringAt.current < 1.1
    if (body.current) body.current.rotation.z = ringing && !up ? Math.sin(performance.now() * 0.09) * 0.012 : 0
  })
  return (
    <group position={pos} rotation={[0, Math.PI / 2 + 0.25, 0]}>
      <Touchable reach={2.0} foley="thunk" anchor={[0, 0.05, 0]} onUse={lift}>
        <group ref={body}>
          <mesh position={[0, 0.03, 0]} material={M.phone} castShadow><boxGeometry args={[0.2, 0.06, 0.22]} /></mesh>
          <mesh position={[0, 0.065, 0.045]} rotation={[-0.25, 0, 0]} material={M.phone}><boxGeometry args={[0.17, 0.01, 0.1]} /></mesh>
          {Array.from({ length: 12 }, (_, i) => (
            <mesh key={i} position={[(i % 3 - 1) * 0.034, 0.072 - Math.floor(i / 3) * 0.006, 0.075 - Math.floor(i / 3) * 0.022]} rotation={[-0.25, 0, 0]} material={M.phoneKey}><boxGeometry args={[0.024, 0.008, 0.016]} /></mesh>
          ))}
          {[-0.085, 0.085].map((x) => <mesh key={x} position={[x, 0.07, -0.06]} material={M.phone}><boxGeometry args={[0.04, 0.02, 0.05]} /></mesh>)}
        </group>
        <group ref={hand} position={[0, 0.085, -0.06]}>
          <mesh material={M.phone} castShadow><boxGeometry args={[0.2, 0.03, 0.05]} /></mesh>
          {[-0.085, 0.085].map((x) => <mesh key={x} position={[x, -0.012, 0]} material={M.phone}><boxGeometry args={[0.045, 0.035, 0.06]} /></mesh>)}
        </group>
        <mesh geometry={cord} material={M.phone} />
      </Touchable>
    </group>
  )
}

// ------------------------------------------------------------------ left wall
// The near nightstand: the phone, the notepad (his words), the drawer is the
// nightstand's own (Motel.jsx).
export function NearStand({ M }) {
  const S = STAND_NEAR
  const cz = (S.z0 + S.z1) / 2
  const pad = useCard(512, 768, (c) => paintNotepad(c, WORDS.notepad))
  const pen = useMemo(() => mat({ color: '#18181a', roughness: 0.4 }), [])
  useEffect(() => () => pen.dispose(), [pen])
  return (
    <group>
      <Phone M={M} pos={[-1.72, S.top, cz + 0.1]} />
      <Liftable pos={[-1.6, S.top + 0.006, cz - 0.17]} rot={[-Math.PI / 2, 0, Math.PI / 2 + 0.3]} face={[0, 0, 0]} heldScale={2.4} dist={0.5} foley="paper">
        <mesh material={pad}><planeGeometry args={[0.1, 0.15]} /></mesh>
        <mesh position={[0, 0, -0.003]}><boxGeometry args={[0.1, 0.15, 0.005]} /><meshStandardMaterial color="#e8e4d8" /></mesh>
      </Liftable>
      <mesh position={[-1.55, S.top + 0.012, cz - 0.08]} rotation={[0, 0.5, Math.PI / 2]} material={pen}><cylinderGeometry args={[0.004, 0.004, 0.13, 6]} /></mesh>
    </group>
  )
}

// The far nightstand: the insulin kit (a vial and a syringe on a folded
// cloth), the slip tucked under it (his words), the Polaroid camera.
export function FarStand() {
  const S = STAND_FAR
  const cz = (S.z0 + S.z1) / 2
  const m = useMats(() => ({
    glass: mat({ color: '#d6e2e4', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.6 }),
    liquid: mat({ color: '#e8f0ee', roughness: 0.1, transparent: true, opacity: 0.5 }),
    cap: mat({ color: '#b4b8ba', roughness: 0.3, metalness: 0.8 }),
    orange: mat({ color: '#d8862a', roughness: 0.4 }),
    plunger: mat({ color: '#f2f2ee', roughness: 0.4 }),
    cloth: mat({ color: '#e6e2d6', roughness: 1 }),
    camBody: mat({ color: '#1c1c1e', roughness: 0.5 }),
    camTrim: mat({ color: '#c8c6c0', roughness: 0.35, metalness: 0.6 }),
    lens: mat({ color: '#0c1014', roughness: 0.05, metalness: 0.6 }),
    print: mat({ color: '#f2efe6', roughness: 0.8 }),
    blank: mat({ color: '#a9aca6', roughness: 0.6 }),
  }))
  const slip = useCard(512, 220, (c) => paintSlip(c, WORDS.insulin))
  // the camera: touch it and the motor runs and a blank print slides out
  const [shot, setShot] = useState(0)
  const print = useRef(), out = useRef(0)
  const fire = () => {
    setShot(performance.now())
    window.dispatchEvent(new CustomEvent('memento:whirr'))
  }
  useEffect(() => { window.__mementoCamera = fire; return () => { delete window.__mementoCamera } })
  useFrame((_, dt) => {
    const since = (performance.now() - shot) / 1000
    const want = shot && since < 7 ? Math.min(1, since / 1.0) : 0
    out.current += (want - out.current) * (1 - Math.exp(-dt * (want ? 3 : 6)))
    if (print.current) { print.current.position.z = 0.03 + out.current * 0.085; print.current.visible = out.current > 0.01 }
  })
  return (
    <group>
      {/* the slip, half under the kit */}
      <Liftable pos={[-1.7, S.top + 0.004, cz - 0.12]} rot={[-Math.PI / 2, 0, -Math.PI / 2 - 0.12]} heldScale={2.2} dist={0.5} foley="paper">
        <mesh material={slip}><planeGeometry args={[0.17, 0.073]} /></mesh>
      </Liftable>
      {/* the insulin kit */}
      <Liftable pos={[-1.79, S.top + 0.004, cz - 0.1]} rot={[0, 0.3, 0]} face={[0.6, 0, 0]} heldScale={1.4} foley="glass">
        <mesh position={[0, 0.004, 0]} material={m.cloth}><boxGeometry args={[0.12, 0.008, 0.1]} /></mesh>
        <group position={[-0.03, 0.008, 0]}>
          <mesh position={[0, 0.022, 0]} material={m.glass}><cylinderGeometry args={[0.012, 0.012, 0.044, 14]} /></mesh>
          <mesh position={[0, 0.016, 0]} material={m.liquid}><cylinderGeometry args={[0.0105, 0.0105, 0.03, 14]} /></mesh>
          <mesh position={[0, 0.048, 0]} material={m.cap}><cylinderGeometry args={[0.0125, 0.0125, 0.01, 14]} /></mesh>
        </group>
        <group position={[0.025, 0.014, 0.01]} rotation={[0, 0.5, Math.PI / 2]}>
          <mesh material={m.glass}><cylinderGeometry args={[0.005, 0.005, 0.07, 10]} /></mesh>
          <mesh position={[0, 0.045, 0]} material={m.plunger}><cylinderGeometry args={[0.002, 0.002, 0.03, 6]} /></mesh>
          <mesh position={[0, 0.061, 0]} material={m.plunger}><cylinderGeometry args={[0.008, 0.008, 0.003, 10]} /></mesh>
          <mesh position={[0, -0.04, 0]} material={m.orange}><cylinderGeometry args={[0.004, 0.004, 0.012, 8]} /></mesh>
          <mesh position={[0, -0.055, 0]} material={m.cap}><cylinderGeometry args={[0.0006, 0.0006, 0.02, 4]} /></mesh>
        </group>
      </Liftable>
      {/* the Polaroid camera: a folding body, the lens, the slot the print
          comes out of (no flash) */}
      <group position={[-1.72, S.top, cz + 0.14]} rotation={[0, Math.PI / 2 - 0.35, 0]}>
        <Touchable reach={2.0} foley="switch" anchor={[0, 0.06, 0]} onUse={fire}>
          <mesh position={[0, 0.045, 0]} material={m.camBody} castShadow><boxGeometry args={[0.15, 0.09, 0.11]} /></mesh>
          <mesh position={[0, 0.1, -0.02]} rotation={[0.5, 0, 0]} material={m.camBody}><boxGeometry args={[0.14, 0.05, 0.08]} /></mesh>
          <mesh position={[0, 0.062, 0.056]} material={m.camTrim}><boxGeometry args={[0.14, 0.04, 0.004]} /></mesh>
          <mesh position={[-0.03, 0.06, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={m.camTrim}><cylinderGeometry args={[0.024, 0.024, 0.012, 20]} /></mesh>
          <mesh position={[-0.03, 0.06, 0.067]} rotation={[Math.PI / 2, 0, 0]} material={m.lens}><cylinderGeometry args={[0.016, 0.016, 0.004, 20]} /></mesh>
          <mesh position={[0, 0.022, 0.056]} material={m.lens}><boxGeometry args={[0.1, 0.006, 0.004]} /></mesh>
          <group ref={print} position={[0, 0.022, 0.03]} visible={false}>
            <mesh material={m.print}><boxGeometry args={[0.088, 0.002, 0.107]} /></mesh>
            <mesh position={[0, 0.0012, -0.008]} rotation={[-Math.PI / 2, 0, 0]} material={m.blank}><planeGeometry args={[0.079, 0.079]} /></mesh>
          </group>
        </Touchable>
      </group>
    </group>
  )
}

// Sammy Jankis' claim file, on the vanity counter by the door end: a manila
// folder with its tab; open it and there is a typed form too small to read.
export function SammyFile() {
  const top = useCard(512, 640, (c) => paintFolder(c, SAMMY_TAB))
  const form = useCard(512, 640, paintForm)
  const back = useMemo(() => mat({ color: '#d2b475', roughness: 0.85 }), [])
  useEffect(() => () => back.dispose(), [back])
  const [open, setOpen] = useState(false)
  const lid = useRef(), a = useRef(0)
  useFrame((_, dt) => {
    a.current = THREE.MathUtils.damp(a.current, open ? 2.7 : 0, 6, dt)
    if (lid.current) lid.current.rotation.z = a.current
  })
  useEffect(() => { window.__mementoFile = (v) => setOpen(v == null ? (o) => !o : !!v); return () => { delete window.__mementoFile } })
  const W = 0.24, H = 0.3
  return (
    <group position={[-RW + 0.3, VANITY.top + 0.022, 2.2]} rotation={[0, -Math.PI / 2 + 0.25, 0]}>
      <Touchable reach={2.0} foley="paper" anchor={[0, 0, 0]} onUse={() => setOpen((v) => !v)}>
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={back}><planeGeometry args={[W, H]} /></mesh>
        <mesh position={[0, 0.004, 0.004]} rotation={[-Math.PI / 2, 0, 0]} material={form}><planeGeometry args={[W - 0.03, H - 0.04]} /></mesh>
        {/* the cover, hinged along its left edge */}
        <group position={[-W / 2, 0.008, 0]}>
          <group ref={lid}>
            <mesh position={[W / 2, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={top}><planeGeometry args={[W, H * 1.04]} /></mesh>
          </group>
        </group>
      </Touchable>
    </group>
  )
}

// ------------------------------------------------------------------ right wall
// The licence: a photocopy, Teddy's face and the name; held, it turns over
// to show the back, where his words are.
function Licence({ pos, rot }) {
  const [photo, setPhoto] = useState(null)
  useEffect(() => { loadImage(BASE + 'cast/' + LICENCE_FACE + '.jpg').then(setPhoto) }, [])
  const front = useCard(640, 420, (c) => paintLicence(c, LICENCE_NAME, photo), [photo])
  const back = useCard(640, 420, (c) => paintNoteBack(c, WORDS.licence))
  const held = useRef(0), turn = useRef(), a = useRef(0)
  useFrame((_, dt) => {
    a.current = THREE.MathUtils.damp(a.current, held.current > 2.4 ? Math.PI : 0, 3, dt)
    if (turn.current) turn.current.rotation.y = a.current
  })
  return (
    <Liftable pos={pos} rot={rot} heldScale={2.3} dist={0.5} foley="paper" heldRef={held}>
      <group ref={turn}>
        <mesh material={front}><planeGeometry args={[0.15, 0.1]} /></mesh>
        <mesh rotation={[0, Math.PI, 0]} position={[0, 0, -0.0008]} material={back}><planeGeometry args={[0.15, 0.1]} /></mesh>
      </group>
    </Liftable>
  )
}

// fact 6: the still, framed, standing on the dresser between the lamp and the TV
function Fact6({ pos, ry }) {
  // loaded by hand (a suspending loader would blank the whole room while it came)
  const m = useMats(() => ({
    frame: mat({ color: '#2a2420', roughness: 0.5 }),
    print: mat({ color: '#2a2622', emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.6 }),
  }))
  const [aspect, setAspect] = useState(0.56)
  const printMesh = useRef()
  useEffect(() => {
    let tex = null, dead = false
    new THREE.TextureLoader().load(BASE + 'stills/memento/fact.jpg', (t) => {
      if (dead) { t.dispose(); return }
      tex = t
      t.colorSpace = THREE.SRGBColorSpace
      // the material and, if a hover has already swapped in a clone, the clone
      for (const pm of new Set([m.print, printMesh.current && printMesh.current.material].filter(Boolean))) {
        pm.map = t; pm.emissiveMap = t; pm.color.set('#ffffff'); pm.emissiveIntensity = 0.1; pm.needsUpdate = true
      }
      setAspect(t.image.height / t.image.width)
    })
    return () => { dead = true; if (tex) tex.dispose() }
  }, [m])
  const w = 0.3, h = w * aspect
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <Liftable pos={[0, 0, 0]} rot={[-0.18, 0, 0]} heldScale={1.4} dist={0.6} foley="glass">
        <mesh position={[0, h / 2 + 0.03, -0.006]} material={m.frame} castShadow><boxGeometry args={[w + 0.04, h + 0.04, 0.012]} /></mesh>
        <mesh ref={printMesh} position={[0, h / 2 + 0.03, 0.001]} material={m.print}><planeGeometry args={[w, h]} /></mesh>
        <mesh position={[0, 0.05, -0.05]} rotation={[0.5, 0, 0]} material={m.frame}><boxGeometry args={[0.03, 0.12, 0.008]} /></mesh>
      </Liftable>
    </group>
  )
}

export function DresserTop() {
  const D = DRESSER
  const y = D.top + 0.002
  const m = useMats(() => ({
    gun: mat({ color: '#18191b', roughness: 0.35, metalness: 0.7 }),
    grip: mat({ color: '#2a2320', roughness: 0.8 }),
    fob: mat({ color: '#2f6b8f', roughness: 0.3 }),
    key: mat({ color: '#c9c2a6', roughness: 0.3, metalness: 0.85 }),
    ring: mat({ color: '#b8b8b8', roughness: 0.3, metalness: 0.9 }),
    machine: mat({ color: '#3a3a3c', roughness: 0.3, metalness: 0.8 }),
    coil: mat({ color: '#9c6a2c', roughness: 0.4, metalness: 0.5 }),
  }))
  const coaster = useCard(256, 256, paintCoaster)
  const note = useCard(256, 180, paintScribble)
  return (
    <group>
      {/* the gun, near the door: a prop, nothing more */}
      <Liftable pos={[1.7, y + 0.016, 1.24]} rot={[0, 0.6, Math.PI / 2]} face={[0, Math.PI / 2, 0]} foley="thunk" heldScale={1.0}>
        <mesh position={[0, 0, 0.03]} material={m.gun} castShadow><boxGeometry args={[0.03, 0.028, 0.17]} /></mesh>
        <mesh position={[0, -0.055, -0.035]} rotation={[0.25, 0, 0]} material={m.grip} castShadow><boxGeometry args={[0.028, 0.1, 0.04]} /></mesh>
        <mesh position={[0, -0.03, 0.0]} material={m.gun}><torusGeometry args={[0.018, 0.004, 6, 12, Math.PI]} /></mesh>
      </Liftable>
      {/* the licence */}
      <Licence pos={[1.69, y + 0.001, 1.0]} rot={[-Math.PI / 2, 0, -Math.PI / 2 + 0.2]} />
      {/* Dodd's hotel key on its plastic fob (no number on it) */}
      <Liftable pos={[1.6, y + 0.006, 0.86]} rot={[0, 0.9, 0]} face={[Math.PI / 2, 0, 0]} foley="coin" heldScale={1.4}>
        <mesh material={m.fob} castShadow><cylinderGeometry args={[0.03, 0.03, 0.008, 4]} /></mesh>
        <mesh position={[0.045, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.ring}><torusGeometry args={[0.012, 0.002, 6, 14]} /></mesh>
        <mesh position={[0.085, 0, 0]} material={m.key}><boxGeometry args={[0.06, 0.003, 0.014]} /></mesh>
      </Liftable>
      {/* Natalie's coaster and the folded note on it, in the dresser lamp's light */}
      <Liftable pos={[1.62, y + 0.002, 0.38]} rot={[0, 0.4, 0]} face={[Math.PI / 2, 0, 0]} foley="paper" heldScale={1.8}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={coaster}><circleGeometry args={[0.05, 32]} /></mesh>
        <group position={[0.01, 0.003, 0.005]} rotation={[-Math.PI / 2, 0, 0.5]}>
          <mesh material={note}><planeGeometry args={[0.07, 0.05]} /></mesh>
          <mesh position={[0, 0.026, 0.004]} rotation={[0.5, 0, 0]} material={note}><planeGeometry args={[0.07, 0.012]} /></mesh>
        </group>
      </Liftable>
      {/* fact 6, framed, and the tattoo machine beside it, this side of the TV */}
      <Fact6 pos={[1.86, y, 0.14]} ry={-Math.PI / 2 + 0.25} />
      <Liftable pos={[1.6, y + 0.012, 0.05]} rot={[0, 0.7, Math.PI / 2]} foley="thunk" heldScale={1.4}>
        <mesh material={m.machine} castShadow><boxGeometry args={[0.02, 0.012, 0.09]} /></mesh>
        {[-0.012, 0.012].map((x) => <mesh key={x} position={[x, 0.025, 0.01]} material={m.coil}><cylinderGeometry args={[0.009, 0.009, 0.035, 10]} /></mesh>)}
        <mesh position={[0, 0, -0.07]} rotation={[Math.PI / 2, 0, 0]} material={m.machine}><cylinderGeometry args={[0.008, 0.006, 0.06, 10]} /></mesh>
      </Liftable>
    </group>
  )
}

// Jimmy's jacket, hung by its shoulders on a chair back. Chair-local, with the
// origin at the middle of the top rail: the cloth over the rail, the back
// panel hanging straight down behind the chair and falling into soft folds
// toward the hem; on the seat side the two open fronts down the face of the
// backrest, a V between the lapels; two sleeves from the shoulder corners down
// the sides. Returned as { body, fronts, sleeves, dispose }.
function jacketGeometry() {
  const r = 0.056, cy = -0.032
  // the path down the length, in (y, z): the flap, the arc over the rail, the back
  const path = [[cy - 0.012, r]]
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; path.push([cy + Math.sin(a) * r, Math.cos(a) * r]) }
  for (let i = 1; i <= 26; i++) { const t = i / 26; path.push([cy - t * 0.66, -r - t * 0.02]) }
  const len = [0]
  for (let i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]))
  const total = len[len.length - 1], backStart = len[15]
  const nu = 28
  const pos = [], idx = []
  for (let j = 0; j < path.length; j++) {
    const [y, z] = path[j]
    // how far down the back this row is (0 at the rail, 1 at the hem)
    const t = Math.max(0, (len[j] - backStart) / (total - backStart))
    const half = 0.25 + t * 0.018
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, x = (u - 0.5) * 2 * half
      // folds: deeper toward the hem, and the outer edges curling forward a little
      const fold = Math.sin(u * Math.PI * 5 + 0.7) * 0.6 + Math.sin(u * Math.PI * 2.2 + 2.1) * 0.4
      const curl = Math.pow(Math.abs(u - 0.5) * 2, 3)
      const dz = t > 0 ? (fold * 0.011 * t + curl * 0.03 * Math.min(1, t * 3)) : 0
      // the hem dips a touch at the middle
      const dy = t > 0.98 ? -Math.sin(u * Math.PI) * 0.012 : 0
      pos.push(x, y + dy, z - dz)
    }
  }
  const row = nu + 1
  for (let j = 0; j < path.length - 1; j++) for (let i = 0; i < nu; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1
    idx.push(a, c, b, b, c, d)
  }
  const body = new THREE.BufferGeometry()
  body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  body.setIndex(idx)
  body.computeVertexNormals()
  // the open fronts: from the front of the rail down the backrest's face (which
  // leans out toward the seat as it goes down), the lapels' V narrowing to the
  // button point
  const fronts = [-1, 1].map((s) => {
    const L = 0.4, rows = 16, cols = 8, fp = [], fi = []
    for (let j = 0; j <= rows; j++) {
      const t = j / rows
      const xin = 0.1 - 0.072 * Math.min(1, t / 0.55), xout = 0.255 + t * 0.008
      for (let i = 0; i <= cols; i++) {
        const u = i / cols
        const ripple = Math.sin(u * Math.PI * 2 + s) * 0.004 * t
        fp.push(s * (xin + u * (xout - xin)), cy - t * L, r + 0.004 + 0.12 * t * L + ripple)
      }
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1
      fi.push(a, c, b, b, c, d)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3))
    g.setIndex(fi)
    g.computeVertexNormals()
    return g
  })
  const sleeves = [-1, 1].map((s) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.235, cy + 0.01, -0.045),
      new THREE.Vector3(s * 0.275, cy - 0.07, -0.07),
      new THREE.Vector3(s * 0.292, cy - 0.3, -0.082),
      new THREE.Vector3(s * 0.294, cy - 0.5, -0.078),
      new THREE.Vector3(s * 0.292, -0.64, -0.072),
    ])
    return new THREE.TubeGeometry(curve, 24, 0.037, 10, false)
  })
  return { body, fronts, sleeves, dispose() { body.dispose(); fronts.forEach((g) => g.dispose()); sleeves.forEach((g) => g.dispose()) } }
}

// ------------------------------------------------------------------ the table
// Where the strands meet: Jimmy's suit over the dresser-side chair, the two
// burned photographs in the ashtray, the car key, the envelope. The blank
// Polaroid is the event's (Event.jsx).
export function TableTop() {
  const T = TABLE
  const y = T.top + 0.001
  const m = useMats(() => ({
    suit: mat({ color: '#4d586c', roughness: 0.85, side: THREE.DoubleSide }),
    lining: mat({ color: '#7d6650', roughness: 0.6, side: THREE.DoubleSide }),
    glass: mat({ color: '#c9d2d4', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.55 }),
    ash: mat({ color: '#4a4744', roughness: 1 }),
    key: mat({ color: '#c8c8c4', roughness: 0.25, metalness: 0.9 }),
    head: mat({ color: '#1b1b1d', roughness: 0.5 }),
    envelope: mat({ color: '#c49a5a', roughness: 0.85 }),
  }))
  const burnA = useCard(256, 300, (c) => paintBurned(c, 53))
  const burnB = useCard(256, 300, (c) => paintBurned(c, 71))
  const chair = CHAIRS[1]
  const jacket = useOwned(() => jacketGeometry(), [])
  const [sway, setSway] = useState(0)
  const suit = useRef()
  useFrame(() => {
    const t = (performance.now() - sway) / 1000
    if (suit.current) suit.current.rotation.x = sway && t < 2 ? Math.sin(t * 6) * 0.05 * (1 - t / 2) : 0
  })
  return (
    <group>
      {/* the envelope, half under the ashtray */}
      <mesh position={[T.x + 0.12, y + 0.001, T.z - 0.06]} rotation={[-Math.PI / 2, 0, 0.35]} material={m.envelope} receiveShadow><planeGeometry args={[0.24, 0.16]} /></mesh>
      {/* the ashtray and the two burned photographs */}
      <Liftable pos={[T.x + 0.17, y, T.z - 0.14]} face={[0.9, 0, 0]} foley="glass" heldScale={1.2}>
        <mesh position={[0, 0.01, 0]} material={m.glass}><cylinderGeometry args={[0.065, 0.055, 0.02, 24]} /></mesh>
        <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.ash}><circleGeometry args={[0.05, 20]} /></mesh>
        <mesh position={[-0.01, 0.022, 0.006]} rotation={[-Math.PI / 2 + 0.25, 0, 0.4]} material={burnA}><planeGeometry args={[0.06, 0.07]} /></mesh>
        <mesh position={[0.014, 0.025, -0.008]} rotation={[-Math.PI / 2 - 0.2, 0.15, -0.6]} material={burnB}><planeGeometry args={[0.055, 0.065]} /></mesh>
      </Liftable>
      {/* the car key */}
      <Liftable pos={[T.x - 0.2, y + 0.004, T.z + 0.16]} rot={[0, 1.2, 0]} face={[Math.PI / 2, 0, 0]} foley="coin" heldScale={1.6}>
        <mesh material={m.head} castShadow><boxGeometry args={[0.03, 0.008, 0.035]} /></mesh>
        <mesh position={[0, 0, 0.045]} material={m.key}><boxGeometry args={[0.012, 0.003, 0.06]} /></mesh>
      </Liftable>
      {/* Jimmy's suit, over the back of the dresser-side chair: the shoulders
          over the top rail, the body hanging down the back, the sleeves at the
          sides. The group's origin is the top rail, so a touch swings it there. */}
      <group position={[chair.x, 0, chair.z]} rotation={[0, chair.ry, 0]}>
        <Touchable reach={2.0} foley="swish" anchor={[0, 0.8, -0.3]} onUse={() => setSway(performance.now())}>
          <group ref={suit} position={[0, 1.03, -0.254]}>
            <mesh geometry={jacket.body} material={m.suit} castShadow receiveShadow />
            {jacket.fronts.map((g, i) => <mesh key={'f' + i} geometry={g} material={m.suit} castShadow receiveShadow />)}
            {jacket.sleeves.map((g, i) => <mesh key={i} geometry={g} material={m.suit} castShadow receiveShadow />)}
            {[-1, 1].map((sx) => (
              <mesh key={sx} position={[sx * 0.292, -0.64, -0.072]} rotation={[-Math.PI / 2, 0, 0]} material={m.lining}><circleGeometry args={[0.036, 14]} /></mesh>
            ))}
            {/* the lining, seen in the V between the lapels */}
            <mesh position={[0, -0.13, 0.062]} rotation={[-0.12, 0, 0]} material={m.lining}><planeGeometry args={[0.2, 0.2]} /></mesh>
          </group>
        </Touchable>
      </group>
    </group>
  )
}
