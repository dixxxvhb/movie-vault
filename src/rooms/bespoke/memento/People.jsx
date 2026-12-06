import React, { useEffect, useState } from 'react'
import * as THREE from 'three'
import { useOwned, makePaintedTexture, loadImage } from '../../kit/paint.js'
import Liftable from './lift.jsx'
import { paintPolaroidFace, paintCastCard } from './roomTextures.js'
import { PEOPLE } from './content.js'
import { BED } from './zones.js'

// MEMENTO: THE PEOPLE. Thirteen Polaroids on the spread around Leonard, the
// way he lays them out in `room`: a face, and the name written on the
// border in his hand. Touch one and it lifts as a cast card (the face, the
// character, the actor, who they are and the fate line, only where the sheet
// gives them). Touch again, or walk on, and it goes back down.
//
// window.__mementoPeople(i) lifts card i for a check; (-1) puts it back.

const BASE = import.meta.env.BASE_URL || '/'
const PW = 0.088 * 1.25, PH = 0.107 * 1.25

// where each lies on the spread (room-local x, z, and its turn), round the
// foot of the bed where he sits
export const SPREAD_AT = [
  [-0.3, -0.8, 0.2], [-0.5, -0.95, -0.3], [-0.72, -0.82, 0.15], [-0.47, -0.66, 0.4], [-0.22, -1.05, -0.1],
  [-0.92, -1.0, 0.5], [-0.66, -0.55, -0.25], [-0.22, 0.04, 0.3], [-0.46, 0.14, -0.2], [-0.72, -0.02, 0.1],
  [-0.92, -0.3, -0.4], [-0.98, 0.24, 0.25], [-0.52, 0.3, 0.6],
]

function Person({ p, at, i, openRef }) {
  const [photo, setPhoto] = useState(null)
  useEffect(() => { let on = true; loadImage(BASE + 'cast/' + p.cast + '.jpg').then((im) => on && setPhoto(im)); return () => { on = false } }, [p.cast])
  const face = useOwned(() => makePaintedTexture(256, 312, (c) => paintPolaroidFace(c, p.name, photo)), [photo])
  const card = useOwned(() => makePaintedTexture(512, 820, (c) => paintCastCard(c, p, photo)), [photo])
  const faceMat = useOwned(() => new THREE.MeshStandardMaterial({ map: face, emissiveMap: face, emissive: '#ffffff', emissiveIntensity: 0.1, roughness: 0.55 }), [face])
  const cardMat = useOwned(() => new THREE.MeshStandardMaterial({ map: card, emissiveMap: card, emissive: '#ffffff', emissiveIntensity: 0.22, roughness: 0.8 }), [card])
  const [up, setUp] = useState(false)
  useEffect(() => {
    openRef.current[i] = setUp
    return () => { delete openRef.current[i] }
  }, [i, openRef])
  return (
    <Liftable pos={[at[0], BED.top + 0.012 + i * 0.0004, at[1]]} rot={[-Math.PI / 2, 0, at[2] - Math.PI / 2]} heldScale={1.0} dist={0.42} foley="paper"
      up={up} onTouch={(v) => setUp(v)}>
      {up
        ? <mesh material={cardMat}><planeGeometry args={[0.2, 0.32]} /></mesh>
        : <mesh material={faceMat}><planeGeometry args={[PW, PH]} /></mesh>}
    </Liftable>
  )
}

export default function People() {
  const openRef = React.useRef({})
  useEffect(() => {
    window.__mementoPeople = (i) => {
      Object.entries(openRef.current).forEach(([k, set]) => set(Number(k) === i))
    }
    return () => { delete window.__mementoPeople }
  }, [])
  return (
    <group>
      {PEOPLE.map((p, i) => <Person key={p.name} p={p} at={SPREAD_AT[i]} i={i} openRef={openRef} />)}
    </group>
  )
}
