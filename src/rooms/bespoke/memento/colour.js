import * as THREE from 'three'

// MEMENTO: the Room's colour, 0 (black-and-white, the Room at rest) to 1
// (full colour). Phase 2's event drives it; window.__mementoColour(v) sets it
// for a check. The Room's frame loop (Motel.jsx) reads it every frame and
// publishes the grade override (gradeBus) on change, and tints its own key,
// sheers and lamps with the same curve.
//
// The develop curve, the way a Polaroid comes up (film sheet, the event):
//   0.00 .. 0.30   a faint cold cyan cast creeps into the black-and-white
//   0.30 .. 0.70   the warm comes in
//   0.70 .. 1.00   full colour: the blue spread, the amber cones, the tan
//                  drapes, the window gone from silver to hot yellow-white
// Saturation does the work through the grade; the light colours give the
// cast its direction (a cold key first, then a warm one).

const state = { v: 0, target: 0, rate: 0 }

// set the target; `seconds` is how long the move takes (0 = now)
export function setColour(v, seconds = 0) {
  const t = Math.max(0, Math.min(1, Number(v) || 0))
  state.target = t
  if (!seconds) { state.v = t; state.rate = 0 } else state.rate = Math.abs(t - state.v) / seconds
}
export function colourNow() { return state.v }
export function resetColour() { state.v = 0; state.target = 0; state.rate = 0 }

// advance toward the target (called once a frame by the Room)
export function tickColour(dt) {
  if (state.v === state.target) return state.v
  if (!state.rate) { state.v = state.target; return state.v }
  const step = state.rate * dt
  state.v = state.v < state.target ? Math.min(state.target, state.v + step) : Math.max(state.target, state.v - step)
  return state.v
}

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lerp = (a, b, t) => a + (b - a) * t

// The grade at colour v. `base` is the room's own config grade (its full
// colour state).
export function gradeAt(v, base = {}) {
  const fullSat = base.sat ?? 0.06
  // saturation: barely open for the cold cast, then most of the way with the
  // warm, then all of it
  const sat = v < 0.3 ? lerp(-1, -0.8, smooth(0, 0.3, v))
    : v < 0.7 ? lerp(-0.8, -0.22, smooth(0.3, 0.7, v))
      : lerp(-0.22, fullSat, smooth(0.7, 1, v))
  return {
    sat,
    hue: 0,
    // the silver, high-contrast black-and-white at rest
    contrast: lerp(0.24, base.contrast ?? 0.05, smooth(0.15, 0.95, v)),
    grain: lerp(0.075, base.grain ?? 0.05, v),
    vignette: lerp(0.6, base.vignette ?? 0.5, v),
    bloomIntensity: lerp(0.3, base.bloomIntensity ?? 0.24, v),
    bg: '#0d0e0f',
    // the house lights keep the Room's saturation where the Room sets it
    // (houseLights.js): black-and-white stays black-and-white
    houseKeepSat: true,
  }
}

// The light colours at colour v: the window's key and sheers, the hemisphere,
// and how hard the lamp cones burn amber.
const SILVER = new THREE.Color('#e8ecef')
const COLD = new THREE.Color('#b6e2f0')
const WARM = new THREE.Color('#ffd7a0')
const HOT = new THREE.Color('#fff0c8')
export function keyColourAt(v, out) {
  if (v < 0.3) return out.copy(SILVER).lerp(COLD, smooth(0, 0.3, v))
  if (v < 0.7) return out.copy(COLD).lerp(WARM, smooth(0.3, 0.7, v))
  return out.copy(WARM).lerp(HOT, smooth(0.7, 1, v))
}
export function warmthAt(v) { return smooth(0.35, 0.85, v) }
