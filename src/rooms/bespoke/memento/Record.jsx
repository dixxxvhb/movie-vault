import React, { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { houseLevel } from '../../houseLights.js'
import { paintRateCard, paintMirrorLine } from './roomTextures.js'
import { RECORD, RECORD_LABEL, MIRROR_LINE } from './content.js'
import { DOOR, RD, RW, VANITY } from './zones.js'

// MEMENTO: THE RECORD and THE MIRROR.
//
//   RateCard    the HouseNote on the back of the motel door, where a motel
//               pins its rate card: what was real and what was made (only the
//               sheet's facts). In the kit's HouseNote style, taller; it is
//               there only with the house lights up and fades with them. The
//               room stays black-and-white (the grade keeps its saturation
//               under the house lights: houseKeepSat).
//   MirrorLine  written across the vanity mirror in marker: his line from
//               the closing monologue.

export function RateCard() {
  const tex = useOwned(() => makePaintedTexture(768, 1120, (c) => paintRateCard(c, RECORD_LABEL, RECORD)), [])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.35, transparent: true, opacity: 0, depthWrite: false }), [tex])
  const mesh = useRef()
  useFrame(() => {
    const t = houseLevel()
    mat.opacity = t
    if (mesh.current) mesh.current.visible = t > 0.01
  })
  // hung below the peephole (door-local y 1.62), standing proud of the door's
  // raised panel so nothing on the door covers it
  const w = 0.36, h = w * 1120 / 768
  const top = 1.575
  return (
    <mesh ref={mesh} position={[DOOR.x, top - h / 2, RD + 0.032]} rotation={[0, Math.PI, 0]} material={mat} visible={false}>
      <planeGeometry args={[w, h]} />
    </mesh>
  )
}

export function MirrorLine() {
  const tex = useOwned(() => makePaintedTexture(1024, 300, (c) => paintMirrorLine(c, MIRROR_LINE)), [])
  const mat = useOwned(() => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), [tex])
  const zc = (VANITY.z0 + VANITY.z1) / 2
  return (
    <mesh position={[-RW + 0.019, 1.68, zc]} rotation={[0, Math.PI / 2, -0.04]} material={mat} renderOrder={3}>
      <planeGeometry args={[0.94, 0.94 * 300 / 1024]} />
    </mesh>
  )
}
