import React, { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import Touchable from '../../Touchable.jsx'

// DUNKIRK: picking a thing up. Touch it and it comes up in front of you,
// turned to face you; touch it again, or walk away, and it goes back where it
// was. `face` turns the object's own front toward the camera (a flat paper
// lying on a shelf faces up; held, it faces you). `onTouch` fires on every
// touch (the clocks light the other shelves, the sound plays).
//
// The group's parent can be anywhere (the boat sits 2 km out); the held pose
// is worked out in world space and brought back into the parent's frame.

const _p = new THREE.Vector3(), _f = new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion()

export default function Liftable({
  pos, rot = [0, 0, 0], face = [0, 0, 0], dist = 0.42, drop = 0.03, reach = 2.0, foley = 'paper',
  scale = 1, heldScale = 1, onTouch, children, anchor = [0, 0, 0],
}) {
  const g = useRef()
  const { camera } = useThree()
  const [up, setUp] = useState(false)
  const liftAt = useRef(new THREE.Vector3())
  const rest = useMemo(() => ({
    p: new THREE.Vector3(...pos),
    q: new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
  }), [pos[0], pos[1], pos[2], rot[0], rot[1], rot[2]]) // eslint-disable-line react-hooks/exhaustive-deps
  const faceQ = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(...face)), [face[0], face[1], face[2]]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = () => {
    setUp((v) => {
      if (!v) liftAt.current.copy(camera.position)
      return !v
    })
    onTouch && onTouch()
  }
  useFrame((_, dt) => {
    const o = g.current
    if (!o || !o.parent) return
    if (up && camera.position.distanceTo(liftAt.current) > 1.6) setUp(false)
    let tp = rest.p, tq = rest.q, ts = scale
    if (up) {
      camera.getWorldDirection(_f)
      _p.copy(camera.position).addScaledVector(_f, dist).addScaledVector(camera.up, -drop)
      o.parent.worldToLocal(_p)
      o.parent.getWorldQuaternion(_pq).invert()
      _q.copy(_pq).multiply(camera.quaternion).multiply(faceQ)
      tp = _p; tq = _q; ts = heldScale
    }
    const k = 1 - Math.exp(-dt * 8)
    o.position.lerp(tp, k)
    o.quaternion.slerp(tq, k)
    o.scale.setScalar(o.scale.x + (ts - o.scale.x) * k)
  })
  return (
    <group ref={g} position={pos} quaternion={rest.q} scale={scale} userData={{ dynamic: true }}>
      <Touchable reach={reach} foley={foley} anchor={anchor} onUse={toggle}>
        {children}
      </Touchable>
    </group>
  )
}
