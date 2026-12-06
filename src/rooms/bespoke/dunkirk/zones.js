// DUNKIRK: the two scenes, as data.
//
// Film sheet: docs/films/dunkirk.md. Built to docs/VAULT-TWO-SCENE-STANDARD.md.
//
// The engine's collision world is 2D (x/z) with one floor height per point
// (colliders.js), so two walkable spaces can never share a footprint. The two
// scenes live far apart in one world and share nothing:
//
//   THE ARRIVAL   the East Mole, near the origin. Planks at y = 0, the walkway
//                 runs out to sea toward -z. You walk ~16 m down the lane
//                 between the queue and the right rail to Bolton.
//   THE ROOM      the Moonstone, mid-Channel, around BOAT (2 km further out).
//                 Bow toward -z, Dunkirk astern (+z). Main deck at y = 0, the
//                 wheelhouse raised 0.3, the saloon down to -0.6 under the
//                 coachroof (nothing walkable over it), the cockpit aft.
//
// Everything else is derived from FOOTPRINTS:
//   floorAt(x, z)     the walker's floor (first footprint containing the point)
//   zoneAt(x, z)      which space you are in (audio buses, scene switch)
//   blockingRects()   the complement of the walkable union, rasterised per
//                     scene so the empty 2 km between them costs nothing
//
// Units are metres. Boat-local coordinates (x across, z along, bow -z) are
// turned into world coordinates by `B()` below; every boat file authors in
// local space inside a group at BOAT.

export const EYE = 1.65

// ---------------------------------------------------------------- constants
// The Arrival
export const MOLE = {
  halfW: 2.0,          // the walkway is 4 m between the rails
  rootZ: 15,           // where it leaves the shore
  endZ: -420,          // where the haze has it
  waterY: -3.6,        // the sea, well below the boards
  railY: 1.05,
  files: [-1.55, -0.95], // the two files of the queue, down the left side
}
export const BOLTON = { pos: [1.42, 0, -8.6], ry: 1.23 }
export const BINOCULARS = { pos: [1.96, MOLE.railY + 0.045, -7.75] }
export const LEAFLET = { pos: [0.95, 0.012, 5.9], ry: 0.5 }

// The Room
export const BOAT = { x: 0, z: -2000 }
export const WATERLINE = -0.88          // boat-local y of the sea at rest
export const WHEELHOUSE_Y = 0.3
export const SALOON_Y = -0.9
export const COACHROOF_TOP = 1.1
export const HOOD_TOP = 1.5
export const WHEELHOUSE = { x0: -1.12, x1: 1.12, z0: -2.92, z1: 0.42, roof: 2.42 }
export const SALOON = { x0: -1.25, x1: 1.25, z0: 1.0, z1: 4.9 }
export const COMPANION = { x0: -1.0, x1: -0.25, zTop: -0.6, zFoot: 1.0 }
export const COCKPIT = { x0: -1.75, x1: 1.75, z0: 5.0, z1: 7.6 }
export const SIDE = { inner: 1.4, outer: 2.08, z0: -3.3, z1: 5.6 }
export const MAST = { x: 0, z: -3.45, h: 8.6 }
export const HATCH = { x: 0, z: -4.95, w: 0.9, d: 0.9, h: 0.42 }
export const LADDER = { x: -1.98, z: 6.95 }
export const SOLDIER = { x: 0.62, z: 5.38 }
export const BENCH = { port: 6.0, stbd: 6.6, end: 7.45 }   // cockpit benches, along z
export const DAWSON = { x: 0.45, z: -1.95 }
export const PETER = { x: 1.76, z: -2.5 }
export const ENSIGN = { x: 1.76, z: 7.78 }
export const CHART = { x0: 0.7, x1: 1.12, z0: -0.6, z1: 0.38, top: 0.95 }
export const DOOR = { z0: -1.6, z1: -0.75, x0: 0.75 }      // the wheelhouse door, starboard side

// Boat hull planform and sheer (boat-local). Half-breadth at the deck edge.
export function hullHalfBreadth(z) {
  if (z <= -8) return 0.04
  if (z < -1.5) {
    const t = (z + 8) / 6.5            // 0 at the stem, 1 at full beam
    return 0.04 + (2.2 - 0.04) * (1 - Math.pow(1 - t, 2.1))
  }
  if (z <= 4) return 2.2
  const t = Math.min(1, (z - 4) / 4)
  return 2.2 - (2.2 - 1.82) * t * t
}
// Deck height: flat from the wheelhouse aft, rising to the bow.
export function sheerAt(z) {
  if (z >= -3.2) return 0
  const t = Math.min(1, (-3.2 - z) / 4.8)
  return 0.32 * Math.pow(t, 1.6)
}

// Local -> world
export const B = (x, z) => [BOAT.x + x, BOAT.z + z]
const rectL = (x0, x1, z0, z1) => ({ minX: BOAT.x + x0, maxX: BOAT.x + x1, minZ: BOAT.z + z0, maxZ: BOAT.z + z1 })
const lz = (z) => z - BOAT.z          // world z -> local z
const lx = (x) => x - BOAT.x

// Floor helpers
const flat = (y) => () => y
const rampZ = (z0, y0, z1, y1) => (x, z) => {
  const t = Math.min(1, Math.max(0, (z - z0) / (z1 - z0)))
  return y0 + (y1 - y0) * t
}
const rampX = (x0, y0, x1, y1) => (x) => {
  const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)))
  return y0 + (y1 - y0) * t
}

// ---------------------------------------------------------------- footprints
const FORE_STRIPS = []
for (let z1 = -3.05; z1 > -6.9; z1 -= 0.35) {
  const z0 = Math.max(-6.9, z1 - 0.35)
  const hw = hullHalfBreadth(z0) - 0.1
  if (hw < 0.45) break
  FORE_STRIPS.push({ id: 'fore' + FORE_STRIPS.length, zone: 'foredeck', scene: 'room', rect: rectL(-hw, hw, z0, z1 + 0.001), floor: (x, z) => sheerAt(lz(z)) })
}

// Each: id, zone, scene, rect, floor(x, z) in WORLD coordinates. Where they
// overlap the first match wins, so doorway strips and the stair come first.
export const FOOTPRINTS = [
  // --- the Arrival: the lane down the Mole --------------------------------
  { id: 'mole', zone: 'mole', scene: 'arrival', rect: { minX: -0.5, maxX: 1.72, minZ: -9.6, maxZ: 10.6 }, floor: flat(0) },

  // --- the Room: the Moonstone ---------------------------------------------
  // the wheelhouse door (starboard): a short ramp from the side deck up the 0.3 sill
  { id: 'door-s', zone: 'wheelhouse', scene: 'room', rect: rectL(DOOR.x0, 1.27, DOOR.z0, DOOR.z1),
    floor: (x) => rampX(BOAT.x + DOOR.x0, WHEELHOUSE_Y, BOAT.x + 1.27, 0)(x) },
  // the companionway, down from the wheelhouse into the saloon (port side)
  { id: 'companion', zone: 'saloon', scene: 'room', rect: rectL(COMPANION.x0, COMPANION.x1, COMPANION.zTop, COMPANION.zFoot + 0.05),
    floor: (x, z) => rampZ(BOAT.z + COMPANION.zTop, WHEELHOUSE_Y, BOAT.z + COMPANION.zFoot, SALOON_Y)(x, z) },
  { id: 'wheelhouse', zone: 'wheelhouse', scene: 'room', rect: rectL(WHEELHOUSE.x0, WHEELHOUSE.x1, WHEELHOUSE.z0, WHEELHOUSE.z1), floor: flat(WHEELHOUSE_Y) },
  { id: 'saloon', zone: 'saloon', scene: 'room', rect: rectL(SALOON.x0, SALOON.x1, SALOON.z0, SALOON.z1), floor: flat(SALOON_Y) },
  // the side decks, either side of the wheelhouse and the coachroof
  { id: 'side-s', zone: 'deck', scene: 'room', rect: rectL(SIDE.inner, SIDE.outer, SIDE.z0, SIDE.z1), floor: flat(0) },
  { id: 'side-p', zone: 'deck', scene: 'room', rect: rectL(-SIDE.outer, -SIDE.inner, SIDE.z0, SIDE.z1), floor: flat(0) },
  // the side decks run on alongside the wheelhouse, which is narrower than the coachroof
  { id: 'wh-side-s', zone: 'deck', scene: 'room', rect: rectL(1.25, SIDE.inner, -3.3, 0.45), floor: flat(0) },
  { id: 'wh-side-p', zone: 'deck', scene: 'room', rect: rectL(-SIDE.inner, -1.25, -3.3, 0.45), floor: flat(0) },
  // the foredeck, narrowing to the bow and rising with the sheer: strips that
  // follow the bulwark (each as wide as the hull at its forward edge)
  ...FORE_STRIPS,
  // the cockpit
  { id: 'cockpit', zone: 'cockpit', scene: 'room', rect: rectL(COCKPIT.x0, COCKPIT.x1, COCKPIT.z0, COCKPIT.z1), floor: flat(0) },
]

// Furniture and fixtures that block walking (world coordinates).
export const FURNITURE = [
  // the Arrival
  { minX: 1.12, maxX: 1.75, minZ: -8.95, maxZ: -8.25 },                  // Bolton
  // the Room
  rectL(MAST.x - 0.16, MAST.x + 0.16, MAST.z - 0.16, MAST.z + 0.16),    // the mast
  rectL(HATCH.x - HATCH.w / 2, HATCH.x + HATCH.w / 2, HATCH.z - HATCH.d / 2, HATCH.z + HATCH.d / 2 + 0.55), // the hatch, Collins on it, his feet aft
  // the door steps' cheeks: the jambs fence the little ramp up into the wheelhouse
  rectL(DOOR.x0, 1.12, DOOR.z0 - 0.03, DOOR.z0), rectL(DOOR.x0, 1.12, DOOR.z1, DOOR.z1 + 0.03),
  rectL(DAWSON.x - 0.2, DAWSON.x + 0.2, DAWSON.z - 0.25, DAWSON.z + 0.25), // Mr. Dawson at the wheel
  rectL(WHEELHOUSE.x0, WHEELHOUSE.x1, WHEELHOUSE.z0, -2.5),             // the console and the wheel
  rectL(CHART.x0, CHART.x1, CHART.z0, CHART.z1),                        // the chart table
  rectL(COMPANION.x1, COMPANION.x1 + 0.07, COMPANION.zTop + 0.1, WHEELHOUSE.z1), // the rail along the companionway well
  rectL(-1.12, COMPANION.x0, -0.6, 0.42),                               // the locker beside the stair
  rectL(-1.25, -0.8, 1.7, 4.1),                                         // the dinette bench
  rectL(-0.8, -0.18, 2.05, 3.65),                                       // the saloon table
  rectL(0.85, 1.25, 1.3, 4.2),                                          // the starboard settee
  rectL(-1.75, -1.32, BENCH.port, BENCH.end),                           // the cockpit benches
  rectL(1.32, 1.75, BENCH.stbd, BENCH.end),
  rectL(SOLDIER.x - 0.37, SOLDIER.x + 0.37, COCKPIT.z0, SOLDIER.z + 0.32), // the shivering soldier, against the coachroof
  rectL(PETER.x - 0.34, PETER.x + 0.34, PETER.z - 0.35, PETER.z + 0.35), // Peter, on the port side deck
]

const inRect = (r, x, z) => x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ

export function footprintAt(x, z) {
  for (const f of FOOTPRINTS) if (inRect(f.rect, x, z)) return f
  return null
}

export function floorAt(x, z) {
  const f = footprintAt(x, z)
  return f ? f.floor(x, z) : 0
}

// Which space: mole | foredeck | wheelhouse | saloon | cockpit. The side
// decks read as the foredeck forward of the coachroof, the cockpit aft of it.
export function zoneAt(x, z) {
  const f = footprintAt(x, z)
  if (!f) return z < SPLIT_Z ? 'cockpit' : 'mole'
  if (f.zone === 'deck') return lz(z) < WHEELHOUSE.z1 ? 'foredeck' : 'cockpit'
  return f.zone
}

// Anything further out than this is the Room.
export const SPLIT_Z = -1000
export const sceneAt = (z) => (z < SPLIT_Z ? 'room' : 'arrival')

// Per-scene extents for the raster and the bounds.
function extentOf(list) {
  return list.reduce((e, f) => ({
    minX: Math.min(e.minX, f.rect.minX), maxX: Math.max(e.maxX, f.rect.maxX),
    minZ: Math.min(e.minZ, f.rect.minZ), maxZ: Math.max(e.maxZ, f.rect.maxZ),
  }), { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity })
}
export const EXTENTS = {
  arrival: extentOf(FOOTPRINTS.filter((f) => f.scene === 'arrival')),
  room: extentOf(FOOTPRINTS.filter((f) => f.scene === 'room')),
}
export const EXTENT = extentOf(FOOTPRINTS)

// Rasterise the complement of the walkable union into blocking strips, one
// scene at a time. Runs along x are merged per row, then identical runs in
// consecutive rows are merged along z.
const CELL = 0.1
function rasterise(ext, extra) {
  const x0 = ext.minX - CELL * 2, x1 = ext.maxX + CELL * 2
  const z0 = ext.minZ - CELL * 2, z1 = ext.maxZ + CELL * 2
  const nx = Math.ceil((x1 - x0) / CELL), nz = Math.ceil((z1 - z0) / CELL)
  const open = (i, j) => {
    const x = x0 + (i + 0.5) * CELL, z = z0 + (j + 0.5) * CELL
    return footprintAt(x, z) !== null && !extra.some((r) => inRect(r, x, z))
  }
  let prev = new Map()
  const out = []
  for (let j = 0; j < nz; j++) {
    const row = new Map()
    let i = 0
    while (i < nx) {
      if (open(i, j)) { i++; continue }
      const s = i
      while (i < nx && !open(i, j)) i++
      const key = s + ':' + i
      const grown = prev.get(key)
      if (grown) { grown.maxZ = z0 + (j + 1) * CELL; row.set(key, grown) }
      else {
        const r = { minX: x0 + s * CELL, maxX: x0 + i * CELL, minZ: z0 + j * CELL, maxZ: z0 + (j + 1) * CELL }
        out.push(r); row.set(key, r)
      }
    }
    prev = row
  }
  return out
}
export function blockingRects(extra = FURNITURE) {
  return [...rasterise(EXTENTS.arrival, extra), ...rasterise(EXTENTS.room, extra)]
}

// ---------------------------------------------------------------- spots
// ?spot=<name> lands the walker here; the Dailies aim at these. pos is the
// camera (eye already added), look a target. Boat spots are written in
// boat-local coordinates and moved out to BOAT.
const at = (x, z, dy = 0) => [x, floorAt(x, z) + EYE + dy, z]
const atL = (x, z, dy = 0) => { const [wx, wz] = B(x, z); return at(wx, wz, dy) }
const L = (x, y, z) => { const [wx, wz] = B(x, z); return [wx, y, wz] }

export const SPOTS = {
  // the Arrival
  arrival:    { pos: at(0.45, 9.6), look: [-3.2, 0.9, -40] },
  'mole-mid': { pos: at(0.55, 0.5), look: [-1.5, 1.0, -40] },
  bolton:     { pos: at(0.5, -5.2), look: [1.75, 1.15, -8.4] },
  // the Room
  aboard:     { pos: atL(1.36, 6.05), look: L(0.55, 3.1, -9) },
  bow:        { pos: atL(1.15, -5.0), look: L(-1.44, 2.45, 4.66) },
  chart:      { pos: atL(0.18, -0.2, -0.05), look: L(0.95, 1.18, -0.12) },
  saloon:     { pos: atL(0.35, 1.45), look: L(-0.15, SALOON_Y + 0.92, 4.9) },
  wheel:      { pos: atL(0.0, -1.0), look: L(0.3, 1.6, -6) },
  ladder:     { pos: atL(-0.9, 6.6), look: L(-2.2, 0.2, 7.1) },
  // Phase 2: the slots
  shelves:    { pos: atL(0.6, 3.25), look: L(-0.08, SALOON_Y + 1.32, 4.9) },
  logbook:    { pos: atL(0.4, -0.2), look: L(0.93, 1.2, -0.2) },
  game:       { pos: atL(0.16, 2.85), look: L(-0.45, SALOON_Y + 0.75, 2.85) },
  housenote:  { pos: atL(0.18, -1.17), look: L(-1.13, 1.7, -1.17) },
  stern:      { pos: atL(0.35, 6.95), look: L(0.35, 0.25, 9) },
}

// The arrival push, the binocular view (the Threshold), where it lands you,
// and where the way back puts you down (on the Mole, facing land).
export const ARRIVAL_PUSH = { pos: at(0.5, 6.4), look: [-3.0, 0.95, -40] }
export const BINOC_VIEW = { pos: [1.72, EYE, -7.75], look: [60, -2.2, -100], fov: 15 }
export const THRESHOLD_BOAT = { from: [96, -175], to: [60, -102] }   // world x/z, out over the right rail
export const ROOM_ENTRY = SPOTS.aboard
export const MOLE_RETURN = { pos: at(0.62, -6.2), look: [-0.6, 1.3, 40] }

// Walking right up to the binoculars counts as looking through them.
export const BINOC_TRIGGER = { minX: 1.3, maxX: 1.8, minZ: -8.15, maxZ: -7.3 }

