import React, { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useOwned, makePaintedTexture } from '../../kit/paint.js'
import { get as getSetting } from '../../../settings.js'
import { paintPuff, paintFarShore } from './dunkirkTextures.js'
import { BOAT, WATERLINE, hullHalfBreadth } from './zones.js'

// DUNKIRK: the water and the air around both scenes.
//
//   SeaSurface   one cheap shader on a polar grid (dense near you, coarse at
//                the horizon): a gentle swell, ripples, a fresnel sky. Options
//                switch on the Mole's surf and pile wash, or the boat's hull
//                mask, wake, bow wave and the minesweeper's oil slick.
//   SkyDome      the low white sky, coloured from the live fog colour so the
//                house lights move it with everything else.
//   Smoke        a leaning column of soft puffs that rise forever, an orange
//                glow at its foot, hazed by hand (scene fog would erase it).
//   Spitfires    a silhouette, and a pass that crosses on a timer. No flash.
//   RoomWorld    everything around the Moonstone: sea, sky, the flotilla, the
//                far shore, the passes. It rolls a fraction of a degree around
//                the boat (the boat and the camera never move); still under
//                reduced motion.
//
// `haze` refs: every component that hazes by hand reads `hazeRef.current`
// ({ color: THREE.Color }) each frame, kept in step with the fog by Dunkirk.jsx.

// A material that takes the scene fog at a fraction of its density (k), so
// something a kilometre out is hazed, not erased, and still follows the house
// lights with everything else.
export function fogScaled(mat, k) {
  const uK = { value: k }
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uFogK = uK
    sh.fragmentShader = 'uniform float uFogK;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `
      #ifdef USE_FOG
        float fogFactor = 1.0 - exp( - fogDensity * fogDensity * uFogK * uFogK * vFogDepth * vFogDepth );
        gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
      #endif`)
  }
  mat.customProgramCacheKey = () => 'dk-fogk-' + k
  return mat
}

// ------------------------------------------------------------------ the sea
const SWELL = /* glsl */`
uniform float uAmp;
vec3 swellH(vec2 p, float t) {
  vec3 r = vec3(0.0);
  vec2 k; float a; float s;
  k = vec2(0.052, 0.071); a = 0.20; s = dot(k, p) + 0.82 * t; r.x += a * sin(s); r.yz += a * cos(s) * k;
  k = vec2(-0.043, 0.096); a = 0.14; s = dot(k, p) + 1.05 * t; r.x += a * sin(s); r.yz += a * cos(s) * k;
  k = vec2(0.13, -0.05); a = 0.05; s = dot(k, p) + 1.61 * t; r.x += a * sin(s); r.yz += a * cos(s) * k;
  k = vec2(0.09, 0.21); a = 0.03; s = dot(k, p) + 2.3 * t; r.x += a * sin(s); r.yz += a * cos(s) * k;
  return r * uAmp;
}
`

const SEA_VERT = /* glsl */`
uniform float uTime;
varying vec3 vWorld;
#include <common>
#include <fog_pars_vertex>
${SWELL}
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  wp.y += swellH(wp.xz, uTime).x;
  vWorld = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`

const SEA_FRAG = /* glsl */`
uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uSky;
uniform vec3 uFoam;
uniform vec3 uSunDir;
uniform vec2 uFlow;
uniform vec4 uHull;     // boat origin x, z, on, waterline speed
uniform vec4 uSlick;    // x, z, radius, on
uniform vec4 uShore;    // centre x, z, radius, on
uniform vec4 uPiles;    // half width, spacing, on, root z
varying vec3 vWorld;
#include <common>
#include <fog_pars_fragment>
${SWELL}
float hullHalf(float z) {
  if (z <= -8.0) return 0.04;
  if (z < -1.5) { float t = (z + 8.0) / 6.5; return 0.04 + 2.16 * (1.0 - pow(1.0 - t, 2.1)); }
  if (z <= 4.0) return 2.2;
  float t = min(1.0, (z - 4.0) / 4.0);
  return 2.2 - 0.38 * t * t;
}
// an arithmetic hash (no sin): cheap, and steady at the large world
// coordinates out here, where a sin() hash gets slow and blocky
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
// the same noise's slope (d/dx, d/dy), from the one lookup
vec2 vnoiseSlope(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
  float k = a - b - c + d;
  return du * vec2(b - a + k * u.y, c - a + k * u.x);
}
void main() {
  vec2 p = vWorld.xz;
  vec2 lp = p - uHull.xy;
  if (uHull.z > 0.5 && lp.y > -8.05 && lp.y < 8.05 && abs(lp.x) < hullHalf(lp.y) - 0.06) discard;

  vec3 sw = swellH(p, uTime);
  vec2 q = p - uFlow * uTime;
  float dist = length(cameraPosition.xz - p);
  float rf = 1.0 / (1.0 + dist * 0.025);
  float calm = 1.0;
  float slick = 0.0;
  if (uSlick.w > 0.5) {
    vec2 sp = (p - uSlick.xy) / uSlick.z;
    float edge = length(sp) + 0.22 * (vnoise(p * 0.06) - 0.5) + 0.12 * (vnoise(p * 0.21 + 3.0) - 0.5);
    slick = 1.0 - smoothstep(0.78, 1.0, edge);
    calm = 1.0 - slick * 0.85;
  }
  vec2 g = sw.yz;
  vec2 d1 = vec2(0.92, 0.38), d2 = vec2(-0.52, 0.85), d3 = vec2(0.2, -0.98), d4 = vec2(-0.8, -0.6);
  g += rf * calm * (
      0.10 * cos(dot(q, d1) * 1.1 + uTime * 1.9) * d1
    + 0.08 * cos(dot(q, d2) * 1.6 + uTime * 2.4) * d2
    + 0.06 * cos(dot(q, d3) * 2.7 + uTime * 3.1) * d3
    + 0.05 * cos(dot(q, d4) * 4.1 + uTime * 3.7) * d4);
  // break the regular ripples up with a little noise
  vec2 nq = q * 0.7 + vec2(uTime * 0.13, -uTime * 0.09);
  g += rf * calm * 0.45 * 0.35 * vnoiseSlope(nq);
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 V = normalize(cameraPosition - vWorld);
  float fres = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 col = mix(uDeep, uSky, clamp(fres * 1.15, 0.0, 1.0));
  col += uDeep * 0.3 * max(dot(N, normalize(vec3(0.25, 1.0, 0.3))), 0.0);
  vec3 H = normalize(uSunDir + V);
  col += vec3(1.0, 0.98, 0.94) * pow(max(dot(N, H), 0.0), 60.0) * 0.06;

  float foam = 0.0;
  // the surf on the beach: crests rolling in, the wash at the edge
  if (uShore.w > 0.5) {
    float d = length(p - uShore.xy) - uShore.z;
    if (d > -3.0 && d < 60.0) {
      float n = vnoise(p * 0.08);
      float band = sin(d * 0.42 + uTime * 1.25 + n * 3.0);
      foam += smoothstep(0.82, 1.0, band) * smoothstep(55.0, 6.0, d) * (0.5 + 0.5 * n);
      foam += smoothstep(7.0, 0.0, d) * (0.55 + 0.45 * sin(uTime * 0.7 + n * 6.0));
    }
  }
  // water working round the Mole's piles
  if (uPiles.z > 0.5 && p.y < uPiles.w) {
    float ax = abs(abs(p.x) - uPiles.x);
    float az = abs(mod(p.y, uPiles.y) - 0.5 * uPiles.y);
    float dd = length(vec2(ax, az));
    foam += (1.0 - smoothstep(0.25, 0.9, dd)) * (0.55 + 0.45 * sin(uTime * 2.1 + p.y * 1.3));
    foam += (1.0 - smoothstep(0.0, 0.6, ax)) * 0.25 * vnoise(vec2(p.y * 0.8 - uTime * 0.5, uTime * 0.3));
  }
  // the boat: a bow wave, a skin of foam along her sides, and the wake
  if (uHull.z > 0.5) {
    float side = abs(lp.x) - hullHalf(clamp(lp.y, -8.0, 8.0));
    float n = vnoise(vec2(lp.x * 1.3, lp.y * 0.9 - uTime * uHull.w * 0.9));
    if (lp.y > -8.6 && lp.y < 8.0 && side < 1.2) {
      float bow = smoothstep(-2.0, -7.8, lp.y);
      foam += (1.0 - smoothstep(0.0, 0.35 + bow * 0.9, side)) * (0.35 + 0.65 * n) * (0.5 + bow);
    }
    if (lp.y > 7.4) {
      float s = lp.y - 7.4;
      float arm = 1.7 + s * 0.354;
      float fade = exp(-s / 70.0);
      foam += (1.0 - smoothstep(0.0, 0.9 + s * 0.02, abs(abs(lp.x) - arm))) * fade * (0.4 + 0.6 * n);
      float trail = 1.0 - smoothstep(1.2 + s * 0.035, 2.2 + s * 0.06, abs(lp.x));
      float churn = vnoise(vec2(lp.x * 0.9, s * 0.35 - uTime * 2.2)) * vnoise(vec2(lp.x * 2.1, s * 0.8 - uTime * 3.0));
      foam += trail * exp(-s / 45.0) * (0.25 + 1.2 * churn);
    }
  }
  if (slick > 0.0) {
    // fuel oil: flat, black-brown, a dull sheen of sky, a faint rainbow only
    // in the thin film at its edge
    vec3 oil = vec3(0.03, 0.022, 0.016) + uSky * 0.07 * fres;
    float rim = slick * (1.0 - slick) * 4.0;
    float a = vnoise(p * 0.12) * 6.283;
    oil += 0.022 * rim * vec3(sin(a), sin(a + 2.1), sin(a + 4.2));
    col = mix(col, oil, slick * 0.92);
    foam *= 1.0 - slick;
  }
  col = mix(col, uFoam, clamp(foam, 0.0, 1.0) * (1.0 - smoothstep(150.0, 700.0, dist)));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`

// Rings from r0 to rMax, spaced geometrically: ~25 cm cells where you stand,
// tens of metres at the horizon.
function polarGeometry(rMax = 2400, rings = 96, segs = 160, r0 = 0.5) {
  const pos = [0, 0, 0]
  for (let i = 0; i < rings; i++) {
    const r = r0 * Math.pow(rMax / r0, i / (rings - 1))
    for (let j = 0; j < segs; j++) {
      const a = (j / segs) * Math.PI * 2
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r)
    }
  }
  const idx = []
  for (let j = 0; j < segs; j++) idx.push(0, 1 + ((j + 1) % segs), 1 + j)
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < segs; j++) {
      const a = 1 + i * segs + j, b = 1 + i * segs + ((j + 1) % segs)
      const c = a + segs, d = b + segs
      idx.push(a, b, c, b, d, c)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), rMax)
  return g
}

export function SeaSurface({
  center = [0, 0, 0], amp = 1, flow = [0, 0], deep = '#3f5f68', sky = '#c9d4d4', foam = '#eef1ee',
  hull = null, slick = null, shore = null, piles = null, sunDir = [-0.35, 0.8, -0.5],
}) {
  const geo = useMemo(() => polarGeometry(), [])
  useEffect(() => () => geo.dispose(), [geo])
  const mat = useOwned(() => new THREE.ShaderMaterial({
    vertexShader: SEA_VERT,
    fragmentShader: SEA_FRAG,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uTime: { value: 0 }, uAmp: { value: amp },
      uDeep: { value: new THREE.Color(deep) }, uSky: { value: new THREE.Color(sky) }, uFoam: { value: new THREE.Color(foam) },
      uSunDir: { value: new THREE.Vector3(...sunDir).normalize() },
      uFlow: { value: new THREE.Vector2(...flow) },
      uHull: { value: new THREE.Vector4(hull ? hull[0] : 0, hull ? hull[1] : 0, hull ? 1 : 0, hull ? hull[2] ?? 2.5 : 0) },
      uSlick: { value: new THREE.Vector4(slick ? slick[0] : 0, slick ? slick[1] : 0, slick ? slick[2] : 1, slick ? 1 : 0) },
      uShore: { value: new THREE.Vector4(shore ? shore[0] : 0, shore ? shore[1] : 0, shore ? shore[2] : 1, shore ? 1 : 0) },
      uPiles: { value: new THREE.Vector4(piles ? piles[0] : 0, piles ? piles[1] : 1, piles ? 1 : 0, piles ? piles[2] : 0) },
    }]),
  }), [])
  useFrame(({ clock }) => { mat.uniforms.uTime.value = clock.elapsedTime })
  // drawn after the solid world: the shader discards inside the hull, which
  // stops the GPU culling hidden pixels for it, so the boat and the Mole go
  // first and the depth test throws away the sea behind them unshaded
  return <mesh geometry={geo} material={mat} position={center} frustumCulled={false} renderOrder={1} />
}

// ------------------------------------------------------------------ the sky
const SKY_VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = vec4(p.xy, p.w * 0.99999, p.w);
}
`
const SKY_FRAG = /* glsl */`
uniform vec3 uHorizon;
uniform vec3 uZenith;
uniform float uTime;
varying vec3 vDir;
#include <common>
// an arithmetic hash (no sin): cheap, and steady at the large world
// coordinates out here, where a sin() hash gets slow and blocky
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  vec3 col = mix(uHorizon, uZenith, smoothstep(0.0, 0.55, h));
  // a low overcast: soft banks of slightly darker cloud above the haze line
  vec2 cp = d.xz / max(0.08, d.y + 0.12) * 1.6 + vec2(uTime * 0.004, 0.0);
  float n = vnoise(cp) * 0.6 + vnoise(cp * 2.3) * 0.3 + vnoise(cp * 5.1) * 0.1;
  float band = smoothstep(0.03, 0.18, h) * (1.0 - smoothstep(0.5, 0.9, h));
  col *= 1.0 - band * smoothstep(0.45, 0.8, n) * 0.09;
  col = mix(col, uHorizon, 1.0 - smoothstep(0.0, 0.06, h));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function SkyDome({ hazeRef, zenithShift = '#b9c6cc' }) {
  const ref = useRef()
  const mat = useOwned(() => new THREE.ShaderMaterial({
    vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uHorizon: { value: new THREE.Color() }, uZenith: { value: new THREE.Color() }, uTime: { value: 0 } },
  }), [])
  const geo = useMemo(() => new THREE.SphereGeometry(1800, 40, 20), [])
  useEffect(() => () => geo.dispose(), [geo])
  const zen = useMemo(() => new THREE.Color(zenithShift), [zenithShift])
  useFrame(({ camera, clock }) => {
    const m = ref.current
    if (!m) return
    // the dome rides on the camera; its parent may roll, which tilts the horizon
    m.parent.worldToLocal(m.position.copy(camera.position))
    const h = hazeRef.current.color
    mat.uniforms.uHorizon.value.copy(h)
    mat.uniforms.uZenith.value.copy(h).lerp(zen, 0.55).multiplyScalar(0.94)
    mat.uniforms.uTime.value = clock.elapsedTime
  })
  return <mesh ref={ref} geometry={geo} material={mat} frustumCulled={false} renderOrder={-10} />
}

// ------------------------------------------------------------------ smoke
const SMOKE_VERT = /* glsl */`
attribute float aT;
attribute float aSeed;
uniform float uTime;
uniform float uHeight;
uniform float uSize0;
uniform float uSize1;
uniform vec3 uLean;
uniform float uRate;
varying vec2 vUv;
varying float vT;
varying float vSeed;
void main() {
  float t = fract(aT + uTime * uRate);
  vec3 c = vec3(0.0);
  c.y = t * uHeight;
  c.xz = uLean.xz * pow(t, 1.5) * uHeight;
  c.x += sin(t * 7.0 + aSeed * 6.283) * uHeight * 0.025 * t;
  c.z += cos(t * 5.0 + aSeed * 4.0) * uHeight * 0.02 * t;
  // the column widens as it climbs: each puff wanders off the line a little
  c.x += (fract(aSeed * 13.7) - 0.5) * uHeight * 0.16 * t;
  c.y += (fract(aSeed * 5.3) - 0.5) * uHeight * 0.05 * t;
  c.z += (fract(aSeed * 9.1) - 0.5) * uHeight * 0.12 * t;
  float s = mix(uSize0, uSize1, pow(t, 0.6)) * (0.6 + 0.8 * fract(aSeed * 7.13));
  vec4 mv = modelViewMatrix * vec4(c, 1.0);
  float rot = aSeed * 6.283 + uTime * 0.03 * (fract(aSeed * 3.1) - 0.5);
  vec2 off = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * position.xy * s;
  mv.xy += off;
  gl_Position = projectionMatrix * mv;
  vUv = uv; vT = t; vSeed = aSeed;
}
`
const SMOKE_FRAG = /* glsl */`
uniform sampler2D uMap;
uniform vec3 uColor;
uniform vec3 uTop;
uniform vec3 uGlow;
uniform vec3 uHaze;
uniform float uHazeAmt;
uniform float uOpacity;
varying vec2 vUv;
varying float vT;
varying float vSeed;
#include <common>
void main() {
  float a = texture2D(uMap, vUv).a;
  a *= smoothstep(0.0, 0.04, vT) * (1.0 - smoothstep(0.7, 1.0, vT));
  vec3 col = mix(uColor, uTop, smoothstep(0.1, 0.9, vT));
  col = mix(uGlow, col, smoothstep(0.0, 0.07, vT));
  col = mix(col, uHaze, uHazeAmt * (0.55 + 0.45 * vT));
  gl_FragColor = vec4(col, a * uOpacity * (0.85 + 0.3 * fract(vSeed * 5.7)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function Smoke({
  base = [0, 0, 0], height = 380, lean = [0.5, 0, -0.15], puffs = 34, size0 = 30, size1 = 150,
  color = '#262626', top = '#5a5a58', glow = '#c86a36', haze = 0.42, opacity = 1.0, rate = 0.0035, hazeRef,
}) {
  const puffTex = useOwned(() => {
    const t = makePaintedTexture(128, 128, paintPuff)
    t.colorSpace = THREE.NoColorSpace
    return t
  }, [])
  const geo = useMemo(() => {
    const plane = new THREE.PlaneGeometry(1, 1)
    const g = new THREE.InstancedBufferGeometry()
    g.index = plane.index
    g.setAttribute('position', plane.attributes.position)
    g.setAttribute('uv', plane.attributes.uv)
    const aT = new Float32Array(puffs), aSeed = new Float32Array(puffs)
    for (let i = 0; i < puffs; i++) { aT[i] = i / puffs; aSeed[i] = (Math.sin(i * 91.7 + base[0] * 0.37) * 43758.5453) % 1; if (aSeed[i] < 0) aSeed[i] += 1 }
    g.setAttribute('aT', new THREE.InstancedBufferAttribute(aT, 1))
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(aSeed, 1))
    g.instanceCount = puffs
    return g
  }, [puffs, base[0]]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => geo.dispose(), [geo])
  const mat = useOwned(() => new THREE.ShaderMaterial({
    vertexShader: SMOKE_VERT, fragmentShader: SMOKE_FRAG, transparent: true, depthWrite: false, fog: false,
    uniforms: {
      uMap: { value: puffTex }, uTime: { value: 0 }, uHeight: { value: height }, uSize0: { value: size0 }, uSize1: { value: size1 },
      uLean: { value: new THREE.Vector3(...lean) }, uRate: { value: rate },
      uColor: { value: new THREE.Color(color) }, uTop: { value: new THREE.Color(top) }, uGlow: { value: new THREE.Color(glow) },
      uHaze: { value: new THREE.Color('#dde3e2') }, uHazeAmt: { value: haze }, uOpacity: { value: opacity },
    },
  }), [puffTex])
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
    if (hazeRef?.current) mat.uniforms.uHaze.value.copy(hazeRef.current.color)
  })
  return <mesh geometry={geo} material={mat} position={base} frustumCulled={false} renderOrder={-1} />
}

// ------------------------------------------------------------------ Spitfires
// A Spitfire silhouette, nose toward +z, ~9 m long, ~11 m span. Built once.
let SPIT = null
export function spitfireGeometry() {
  if (SPIT) return SPIT
  const parts = []
  const strip = (g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g }
  const prof = [[0, -4.6], [0.35, -4.3], [0.55, -3.4], [0.62, -1.8], [0.58, 0.4], [0.42, 2.6], [0.22, 4.2], [0.05, 4.6]]
    .map(([r, y]) => new THREE.Vector2(r, y))
  const fus = new THREE.LatheGeometry(prof, 10)
  fus.rotateX(Math.PI / 2)           // lathe axis y -> z (nose at -z), then flip
  fus.rotateY(Math.PI)
  parts.push(strip(fus))
  const ellipse = (a, b, n = 24) => {
    const s = new THREE.Shape()
    for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI * 2; const p = [Math.cos(t) * a, Math.sin(t) * b]; i ? s.lineTo(...p) : s.moveTo(...p) }
    return s
  }
  const wing = new THREE.ShapeGeometry(ellipse(5.6, 1.15))
  wing.rotateX(-Math.PI / 2); wing.translate(0, -0.25, 1.0)
  parts.push(strip(wing))
  const tail = new THREE.ShapeGeometry(ellipse(1.7, 0.45))
  tail.rotateX(-Math.PI / 2); tail.translate(0, 0.1, -3.9)
  parts.push(strip(tail))
  const fin = new THREE.ShapeGeometry(ellipse(0.75, 0.85))
  fin.rotateY(Math.PI / 2); fin.translate(0, 0.7, -4.0)
  parts.push(strip(fin))
  SPIT = mergeGeometries(parts)
  return SPIT
}

// A pass: `count` planes in loose formation along a straight path, every
// [minGap, maxGap] seconds. Silhouettes, hazed toward the live fog colour.
// window.__dunkirkSpitfires() (set by the owner) can start one at once.
export function SpitfirePass({ from, to, speed = 120, count = 2, minGap = 45, maxGap = 90, haze = 0.45, color = '#2c302f', hazeRef, triggerRef, firstAt, scene }) {
  const group = useRef()
  const geo = spitfireGeometry()
  const mat = useOwned(() => new THREE.MeshBasicMaterial({ color, fog: false, side: THREE.DoubleSide }), [color])
  const state = useRef({ t: -1, next: firstAt ?? minGap * (0.3 + Math.random() * 0.4) })
  const base = useMemo(() => new THREE.Color(color), [color])
  const A = useMemo(() => new THREE.Vector3(...from), [from[0], from[1], from[2]]) // eslint-disable-line react-hooks/exhaustive-deps
  const Bv = useMemo(() => new THREE.Vector3(...to), [to[0], to[1], to[2]]) // eslint-disable-line react-hooks/exhaustive-deps
  const len = A.distanceTo(Bv)
  const heading = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), Bv.clone().sub(A).normalize()), [A, Bv])
  // the sound is the recipe's: it hears the pass begin and how long it lasts
  const announce = () => {
    // only a pass in the scene you are in makes a sound
    for (let o = group.current?.parent; o; o = o.parent) if (!o.visible) return
    window.dispatchEvent(new CustomEvent('dunkirk:spitfire', { detail: { scene, dur: len / speed } }))
  }
  useEffect(() => {
    if (!triggerRef) return undefined
    triggerRef.current = () => { state.current.t = 0; announce() }
    return () => { triggerRef.current = null }
  }, [triggerRef]) // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ clock }, dt) => {
    const s = state.current, g = group.current
    if (!g) return
    if (hazeRef?.current) mat.color.copy(base).lerp(hazeRef.current.color, haze)
    if (s.t < 0) {
      g.visible = false
      if (clock.elapsedTime > s.next) { s.t = 0; announce() }
      return
    }
    s.t += dt
    const k = (s.t * speed) / len
    if (k > 1) { s.t = -1; s.next = clock.elapsedTime + minGap + Math.random() * (maxGap - minGap); g.visible = false; return }
    g.visible = true
    g.position.lerpVectors(A, Bv, k)
    g.quaternion.copy(heading)
  })
  return (
    <group ref={group} visible={false}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} geometry={geo} material={mat} position={[i * 16 * (i % 2 ? 1 : -1) * 0.7, i * 3, -i * 14]} />
      ))}
    </group>
  )
}

// ------------------------------------------------------------------ the flotilla
// The little ships: dozens of small boats, 60 to 400 m out, ghosted in the
// haze. `reveal` (0..1) thins the fog on them alone and runs their ensigns
// up; the glide and the house lights drive it (Glide.jsx).
export const FLOTILLA = { reveal: { value: 0 } }
export function setFlotillaReveal(v) { FLOTILLA.reveal.value = Math.max(0, Math.min(1, v)) }

function littleBoatGeometry() {
  const parts = []
  const add = (g, col, flag = 0) => {
    g = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    const c = new THREE.Color(col), n = g.attributes.position.count, arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    g.setAttribute('aFlag', new THREE.BufferAttribute(new Float32Array(n).fill(flag), 1))
    parts.push(g)
  }
  // a hull: a box with its bow pinched to a point
  const hull = new THREE.BoxGeometry(2.4, 1.1, 8, 1, 1, 4)
  const p = hull.attributes.position
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), y = p.getY(i)
    const fwd = Math.max(0, (-z - 1) / 3)             // 0 aft, 1 at the bow (-z)
    p.setX(i, p.getX(i) * (1 - fwd * 0.92) * (y < 0 ? 0.8 : 1))
    p.setY(i, y + fwd * 0.25 * (y > 0 ? 1 : 0))
  }
  hull.computeVertexNormals()
  hull.translate(0, 0.35, 0)
  add(hull, '#e9e6dc')
  add(new THREE.BoxGeometry(1.7, 1.1, 2.6).translate(0, 1.4, 0.6), '#6a3b22')
  add(new THREE.BoxGeometry(1.8, 0.08, 2.8).translate(0, 1.98, 0.6), '#efede6')
  add(new THREE.CylinderGeometry(0.05, 0.07, 5.5, 5).translate(0, 3.6, -1.2), '#4a3a2a')
  // the ensign on its staff at the stern; it is only up when the flotilla is
  add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 4).translate(0, 1.7, 3.7), '#4a3a2a')
  add(new THREE.PlaneGeometry(0.75, 0.42).rotateY(Math.PI / 2).translate(0, 2.25, 4.1), '#b3241f', 1)
  add(new THREE.PlaneGeometry(0.75, 0.42).rotateY(-Math.PI / 2).translate(0, 2.25, 4.1), '#b3241f', 1)
  const g = mergeGeometries(parts)
  parts.forEach((x) => x.dispose())
  return g
}

// One little boat on its own (the Threshold's, out in the haze).
export function LittleBoat({ scale = 1 }) {
  const geo = useMemo(() => littleBoatGeometry(), [])
  useEffect(() => () => geo.dispose(), [geo])
  const mat = useOwned(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), [])
  return <mesh geometry={geo} material={mat} scale={scale} />
}

function flotillaMaterial() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })
  const uTime = { value: 0 }
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime
    shader.uniforms.uReveal = FLOTILLA.reveal
    shader.vertexShader = 'uniform float uTime;\nuniform float uReveal;\nattribute float aFlag;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      // ensigns up: each boat's flag grows from its staff head with the reveal
      if (aFlag > 0.5) transformed = vec3(0.0, 2.45, 3.72) + (transformed - vec3(0.0, 2.45, 3.72)) * max(uReveal, 0.0001);
      #ifdef USE_INSTANCING
        float ph = float(gl_InstanceID) * 2.37;
        float roll = sin(uTime * 0.8 + ph) * 0.05;
        transformed.xy = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * transformed.xy;
        transformed.y += sin(uTime * 0.6 + ph * 1.3) * 0.25;
      #endif`)
    shader.fragmentShader = 'uniform float uReveal;\n' + shader.fragmentShader.replace('#include <fog_fragment>', `
      #ifdef USE_FOG
        float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
        fogFactor *= 1.0 - uReveal * 0.82;
        gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
      #endif`)
  }
  mat.userData.uTime = uTime
  mat.customProgramCacheKey = () => 'dunkirk-flotilla'
  return mat
}

function Flotilla({ count = 72 }) {
  const ref = useRef()
  const geo = useMemo(() => littleBoatGeometry(), [])
  useEffect(() => () => geo.dispose(), [geo])
  const mat = useOwned(() => flotillaMaterial(), [])
  useEffect(() => {
    const m = ref.current
    if (!m) return
    let s = 77
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    const o = new THREE.Object3D()
    const tints = ['#ffffff', '#f2ead8', '#d7dcdc', '#c9b49a', '#e9e3d3', '#b9c4c9']
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      // most ahead and abeam, some astern; nearer ones fewer
      const ahead = r() < 0.72
      const a = ahead ? (-Math.PI / 2 + (r() - 0.5) * Math.PI * 1.25) : (Math.PI / 2 + (r() - 0.5) * Math.PI * 0.9)
      const d = 60 + Math.pow(r(), 0.75) * 340
      o.position.set(Math.cos(a) * d, 0, Math.sin(a) * d)
      o.rotation.set(0, Math.PI + (r() - 0.5) * 0.7, 0)   // bows toward Dunkirk (+z), roughly
      const k = 0.7 + r() * 0.8
      o.scale.set(k, k, k)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      m.setColorAt(i, c.set(tints[i % tints.length]))
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [count])
  useFrame(({ clock }) => { mat.userData.uTime.value = clock.elapsedTime })
  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />
}

// The far shore astern: one band of beach and town under the two columns.
function FarShore({ hazeRef }) {
  const tex = useOwned(() => makePaintedTexture(2048, 128, paintFarShore), [])
  const mat = useOwned(() => fogScaled(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), 0.085), [tex])
  return (
    <group position={[0, 0, 1300]}>
      <mesh material={mat} position={[180, 14, 0]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1500, 46]} />
      </mesh>
    </group>
  )
}

// Everything around the boat, in a group pivoting on her waterline amidships.
// Children are in boat-local coordinates with y relative to the waterline.
export function RoomWorld({ hazeRef, spitRef }) {
  const pivot = useRef()
  const still = useRef(false)
  useEffect(() => {
    const m = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    still.current = !!m?.matches || getSetting('motion.sway') === false
  }, [])
  useFrame(({ clock }) => {
    const g = pivot.current
    if (!g) return
    if (still.current || getSetting('motion.sway') === false) { g.rotation.set(0, 0, 0); return }
    const t = clock.elapsedTime
    // the deck rolls; we move the world, never the camera (a fraction of a degree)
    g.rotation.z = THREE.MathUtils.degToRad(0.45 * Math.sin(t * 0.52) + 0.18 * Math.sin(t * 0.91 + 1.3))
    g.rotation.x = THREE.MathUtils.degToRad(0.22 * Math.sin(t * 0.37 + 0.6))
  })
  return (
    <group position={[BOAT.x, WATERLINE, BOAT.z]}>
      <group ref={pivot}>
        <SkyDome hazeRef={hazeRef} />
        <SeaSurface center={[0, 0, 0]} amp={1} flow={[0, 2.6]} hull={[BOAT.x, BOAT.z, 2.6]}
          slick={[BOAT.x - 26, BOAT.z + 21, 13]} deep="#3d5d66" sky="#cdd6d5" />
        <Flotilla />
        <FarShore hazeRef={hazeRef} />
        <Smoke base={[120, 0, 1480]} height={420} lean={[0.45, 0, -0.35]} size0={40} size1={190} haze={0.55} hazeRef={hazeRef} />
        <Smoke base={[380, 0, 1300]} height={360} lean={[0.55, 0, -0.3]} size0={34} size1={160} haze={0.6} hazeRef={hazeRef} />
        <SpitfirePass from={[-70, 95, 700]} to={[40, 70, -900]} speed={95} count={1} minGap={55} maxGap={110} haze={0.3} hazeRef={hazeRef} triggerRef={spitRef} scene="room" />
      </group>
    </group>
  )
}

export { hullHalfBreadth }
