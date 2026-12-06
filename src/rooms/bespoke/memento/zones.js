// MEMENTO: the two scenes, as data.
//
// Film sheet: docs/films/memento.md. Built to docs/VAULT-TWO-SCENE-STANDARD.md.
//
// The engine's collision world is 2D (x/z) with one floor height per point
// (colliders.js), so the two scenes share no footprint. They live far apart in
// one world:
//
//   THE ARRIVAL   the lot outside the abandoned warehouse, at the origin. The
//                 corrugated wall's face is the plane z = 0, running along x;
//                 the lot opens toward +z and the road. You spawn ~11.5 m out
//                 and walk between Teddy's Chevrolet (left) and the Jaguar
//                 (right) to the doorway.
//   THE ROOM      Leonard's room at the Discount Inn, 1 km out at ROOM. One
//                 room, 4 m by 6.5 m, 2.4 m to the ceiling: the door at +z,
//                 the window at -z, the bed wall on the left (-x), the dresser
//                 wall on the right (+x). Authored in room-local coordinates
//                 (R() moves them out to ROOM).
//
// Everything else derives from FOOTPRINTS:
//   floorAt(x, z)     the walker's floor (flat everywhere here)
//   zoneAt(x, z)      lot | room | table | vanity (audio buses, the scene switch)
//   blockingRects()   the complement of the walkable union plus the furniture,
//                     rasterised per scene so the empty kilometre costs nothing

export const EYE = 1.62

// ---------------------------------------------------------------- the Arrival
export const WALL = { z: 0, x0: -34, x1: 34, eave: 4.55, ridge: 6.3, depth: 16 }
export const DOORWAY = { x: -1.15, w: 1.22, h: 2.32, depth: 1.4 }
// The cars, nose to the wall: z0 is the nose, the rear is z0 + len.
export const CHEVY = { x: -4.05, z0: 0.55, len: 5.35, w: 1.96 }
export const JAG = { x: 2.1, z0: 0.62, len: 5.08, w: 1.84 }
// Teddy at the Chevrolet's rear quarter, facing you.
export const TEDDY = { pos: [-2.6, 0, 5.62], ry: 0.12 }
export const PLANT = { x: 0.42, z: 0.42 }
export const POLAROID = { pos: [-0.12, 0.012, 9.95], ry: 0.55 }
export const SHEET_WINDOW = { x: 6.3, y: 3.25, w: 1.35, h: 0.82 }
export const POLE = { x: 9.2, z: -5.5, h: 11.5 }
export const LOW_WALL = { z: 22.4, h: 1.15, gap: [-6.5, -2.0] }
export const ROAD = { z: 31, w: 9 }

// ---------------------------------------------------------------- the Room
export const ROOM = { x: 0, z: -1000 }
export const RW = 2.0          // half width (x)
export const RD = 3.25         // half depth (z)
export const RH = 2.4          // ceiling
export const WALL_T = 0.12
export const DOOR = { x: 0.85, w: 0.9, h: 2.05 }                      // in the +z wall
export const BATH_DOOR = { z: 2.82, w: 0.76, h: 2.05 }               // in the left wall, shut
export const VANITY = { z0: 1.26, z1: 2.36, depth: 0.56, top: 0.84 }
export const BED = { x0: -2.0, x1: 0.02, z0: -1.22, z1: 0.42, top: 0.62 }
export const STAND_NEAR = { x0: -2.0, x1: -1.5, z0: 0.47, z1: 0.99, top: 0.6 }
export const STAND_FAR = { x0: -2.0, x1: -1.5, z0: -1.79, z1: -1.27, top: 0.6 }
export const DRESSER = { x0: 1.46, x1: 2.0, z0: -0.72, z1: 1.36, top: 0.78 }
export const WINDOW = { x0: -1.55, x1: 1.15, y0: 0.72, y1: 2.16 }
export const AC = { z: -2.5, y: 1.98 }
export const TABLE = { x: 0.45, z: -2.6, r: 0.4, top: 0.74 }
export const CHAIRS = [
  { x: -1.3, z: -2.86, ry: Math.PI / 2 - 0.2 },      // in the window corner, facing the table
  { x: 1.32, z: -2.48, ry: -Math.PI / 2 + 0.2 },     // dresser side: Jimmy's suit over its back
]
// Leonard on the edge of the bed at its foot, mid-way along, feet on the
// carpet, facing the dresser, hunched over his knee writing; the Polaroids lie
// on the spread behind and beside him. From the door he is in profile; from
// `bed` he sits mid-frame by the Polaroids, the headboard beyond.
export const LEONARD = { x: 0.1, z: -0.4, ry: Math.PI / 2 }


// Local -> world
export const R = (x, z) => [ROOM.x + x, ROOM.z + z]
const rectR = (x0, x1, z0, z1) => ({ minX: ROOM.x + x0, maxX: ROOM.x + x1, minZ: ROOM.z + z0, maxZ: ROOM.z + z1 })

// ---------------------------------------------------------------- footprints
const flat = (y) => () => y

export const FOOTPRINTS = [
  // the Arrival: the lot, and the doorway's recess you can step into
  { id: 'doorway', zone: 'lot', scene: 'arrival',
    rect: { minX: DOORWAY.x - DOORWAY.w / 2 + 0.03, maxX: DOORWAY.x + DOORWAY.w / 2 - 0.03, minZ: -0.95, maxZ: 0.3 }, floor: flat(0) },
  { id: 'lot', zone: 'lot', scene: 'arrival', rect: { minX: -10.5, maxX: 9.5, minZ: 0.25, maxZ: LOW_WALL.z - 0.2 }, floor: flat(0) },
  // the Room: the floor, and the door's frame you can press into
  { id: 'door', zone: 'room', scene: 'room', rect: rectR(DOOR.x - DOOR.w / 2 + 0.04, DOOR.x + DOOR.w / 2 - 0.04, RD - 0.05, RD + 0.16), floor: flat(0) },
  { id: 'room', zone: 'room', scene: 'room', rect: rectR(-RW + 0.03, RW - 0.03, -RD + 0.03, RD - 0.03), floor: flat(0) },
]

// Furniture and fixtures that block walking (world coordinates).
const pad = (r, p) => ({ minX: r.minX - p, maxX: r.maxX + p, minZ: r.minZ - p, maxZ: r.maxZ + p })
export const FURNITURE = [
  // the Arrival
  pad({ minX: CHEVY.x - CHEVY.w / 2, maxX: CHEVY.x + CHEVY.w / 2, minZ: CHEVY.z0 - 0.1, maxZ: CHEVY.z0 + CHEVY.len + 0.12 }, 0.02),
  pad({ minX: JAG.x - JAG.w / 2, maxX: JAG.x + JAG.w / 2, minZ: JAG.z0 - 0.1, maxZ: JAG.z0 + JAG.len + 0.1 }, 0.02),
  { minX: TEDDY.pos[0] - 0.24, maxX: TEDDY.pos[0] + 0.24, minZ: TEDDY.pos[2] - 0.2, maxZ: TEDDY.pos[2] + 0.2 },
  { minX: PLANT.x - 0.35, maxX: PLANT.x + 0.35, minZ: 0, maxZ: PLANT.z + 0.32 },
  // the Room
  rectR(BED.x0, BED.x1, BED.z0, BED.z1),
  rectR(STAND_NEAR.x0, STAND_NEAR.x1, STAND_NEAR.z0, STAND_NEAR.z1),
  rectR(STAND_FAR.x0, STAND_FAR.x1, STAND_FAR.z0, STAND_FAR.z1),
  rectR(-RW, -RW + VANITY.depth, VANITY.z0, VANITY.z1),
  rectR(DRESSER.x0, DRESSER.x1, DRESSER.z0, DRESSER.z1),
  rectR(TABLE.x - TABLE.r, TABLE.x + TABLE.r, TABLE.z - TABLE.r, TABLE.z + TABLE.r),
  ...CHAIRS.map((c) => rectR(c.x - 0.28, c.x + 0.28, c.z - 0.28, c.z + 0.28)),
  rectR(BED.x1, LEONARD.x + 0.52, LEONARD.z - 0.26, LEONARD.z + 0.24), // his legs and feet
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

// Anything further out than this is the Room.
export const SPLIT_Z = -500
export const sceneAt = (z) => (z < SPLIT_Z ? 'room' : 'arrival')

// Which space: lot | room | table | vanity. Room-local, the table end is past
// the dresser toward the window; the vanity end is by the door.
export function zoneAt(x, z) {
  if (sceneAt(z) === 'arrival') return 'lot'
  const lz = z - ROOM.z
  if (lz < -1.7) return 'table'
  if (lz > 1.0 && x - ROOM.x < -0.4) return 'vanity'
  return 'room'
}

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
// scene at a time (the same raster as Dunkirk's zones.js).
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
// camera (eye already added), look a target. Room spots are written in
// room-local coordinates and moved out to ROOM.
const at = (x, z, dy = 0) => [x, floorAt(x, z) + EYE + dy, z]
const atR = (x, z, dy = 0) => { const [wx, wz] = R(x, z); return at(wx, wz, dy) }
const L = (x, y, z) => { const [wx, wz] = R(x, z); return [wx, y, wz] }

export const SPOTS = {
  // the Arrival
  arrival:   { pos: at(-0.22, 11.6), look: [-0.5, 2.05, 0], fov: 50 },
  'lot-mid': { pos: at(-0.75, 7.6), look: [-1.05, 1.85, 0], fov: 52 },
  doorway:   { pos: at(-1.08, 2.7), look: [-1.15, 1.35, -1.2], fov: 55 },
  // the Room
  inside:    { pos: atR(0.88, 2.78), look: L(-0.45, 0.95, -RD), fov: 60 },
  // hero 2, `room`: back along the dresser lane and a little higher, Leonard
  // mid-frame at the foot with the Polaroids, the headboard and both lamp pairs
  bed:       { pos: atR(1.15, 2.75, 0.33), look: L(-0.35, 0.92, -0.4), fov: 52 },
  table:     { pos: atR(-0.3, -2.62, -0.68), look: L(0.62, 0.42, -2.58), fov: 50 },
  vanity:    { pos: atR(-0.62, 1.82), look: L(-2.0, 1.28, 1.82), fov: 55 },
  window:    { pos: atR(0.42, -1.55), look: L(-0.05, 1.42, -RD), fov: 58 },
  door:      { pos: atR(0.55, 1.5), look: L(1.05, 1.3, RD), fov: 58 },
  // Phase 2: the slots
  people:    { pos: atR(0.36, -1.76, -0.1), look: L(-0.6, 0.6, -0.42), fov: 56 },
  game:      { pos: atR(-0.95, 1.5, -0.1), look: L(-1.72, 0.84, 1.5), fov: 50 },
  event:     { pos: atR(-0.1, -1.85), look: L(0.45, 0.95, -2.6), fov: 54 },
  'strand-left':  { pos: atR(0.55, 2.4), look: L(-1.8, 0.75, -0.6), fov: 60 },
  'strand-right': { pos: atR(0.25, 2.6), look: L(1.75, 0.85, -0.4), fov: 60 },
  housenote: { pos: atR(0.85, 2.15), look: L(0.85, 1.32, RD), fov: 55 },
  // the whole vanity mirror, square on, with the line on it
  mirror:    { pos: atR(-0.25, 1.81), look: L(-2.0, 1.5, 1.81), fov: 50 },
  phone:     { pos: atR(-0.72, 0.92, -0.1), look: L(-1.72, 0.66, 0.8), fov: 52 },
  // the Arrival's egg, a step from spawn, looked down at
  egg:       { pos: at(-0.15, 10.85), look: [-0.12, 0.0, 9.95], fov: 55 },
}

// The arrival push, the Threshold's landing, and where the way back puts you
// down (on the lot past the cars' tails, facing out to the road).
export const ARRIVAL_PUSH = { pos: at(-0.4, 9.4), look: [-0.7, 1.95, 0], fov: 50 }
export const ROOM_ENTRY = SPOTS.inside
export const LOT_RETURN = { pos: at(-0.72, 7.2), look: [-0.2, 1.5, 40], fov: 55 }

// Walking into the dark of the doorway is going in.
export const DOOR_TRIGGER = { minX: DOORWAY.x - 0.5, maxX: DOORWAY.x + 0.5, minZ: -1.0, maxZ: -0.12 }
// Pressing into the motel room's door is going out.
export const ROOM_DOOR_TRIGGER = { ...rectR(DOOR.x - 0.36, DOOR.x + 0.36, RD - 0.3, RD + 0.3), minZ: ROOM.z + RD - 0.26 }
