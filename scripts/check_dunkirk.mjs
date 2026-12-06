// Dunkirk walkability check: flood-fill both scenes on a 0.05 m grid from the
// Mole's spawn and from the Moonstone's arrival spot, honouring the walker
// radius (0.28 m) and every blocking rect, and fail on (a) any named spot that
// cannot be reached, (b) any floor step between neighbouring reachable cells
// bigger than a stair tread, (c) the two scenes touching (they share no floor).
// Phase 2 adds: (d) the Room's text surfaces number twelve or fewer, (e) every
// string the room draws comes from content.js, (f) his words are verbatim from
// his hot take, (g) no em or en dashes, (h) the game deals nine and resets.
//   node scripts/check_dunkirk.mjs
import { readFileSync, readdirSync } from 'node:fs'
import * as C from '../src/rooms/bespoke/dunkirk/content.js'
import { createGame } from '../src/rooms/bespoke/dunkirk/game.js'
import { footprintAt, floorAt, SPOTS, EXTENTS, FURNITURE, ROOM_ENTRY, MOLE_RETURN, BINOC_TRIGGER, sceneAt } from '../src/rooms/bespoke/dunkirk/zones.js'

const STEP = 0.05, R = 0.28, MAX_JUMP = 0.12
const inR = (r, x, z, pad = 0) => x >= r.minX - pad && x <= r.maxX + pad && z >= r.minZ - pad && z <= r.maxZ + pad
const legal = (x, z) => {
  for (const [dx, dz] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R], [R * .7, R * .7], [-R * .7, R * .7], [R * .7, -R * .7], [-R * .7, -R * .7]]) {
    if (!footprintAt(x + dx, z + dz)) return false
  }
  return !FURNITURE.some((b) => inR(b, x, z, R))
}

let ok = true
const reachable = {}
for (const [scene, seed] of [['arrival', SPOTS.arrival.pos], ['room', ROOM_ENTRY.pos]]) {
  const E = EXTENTS[scene]
  const nx = Math.ceil((E.maxX - E.minX) / STEP), nz = Math.ceil((E.maxZ - E.minZ) / STEP)
  const idx = (i, j) => j * nx + i
  const X = (i) => E.minX + (i + 0.5) * STEP, Z = (j) => E.minZ + (j + 0.5) * STEP
  const seen = new Uint8Array(nx * nz)
  const c0 = [Math.round((seed[0] - E.minX) / STEP - 0.5), Math.round((seed[2] - E.minZ) / STEP - 0.5)]
  if (!legal(X(c0[0]), Z(c0[1]))) { console.log('  FAIL seed not legal', scene); ok = false; continue }
  const q = [c0]; seen[idx(...c0)] = 1
  let jumps = [], count = 0
  while (q.length) {
    const [i, j] = q.pop(); count++
    const y = floorAt(X(i), Z(j))
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj
      if (a < 0 || b < 0 || a >= nx || b >= nz || seen[idx(a, b)]) continue
      if (!legal(X(a), Z(b))) continue
      const dy = Math.abs(floorAt(X(a), Z(b)) - y)
      if (dy > MAX_JUMP * STEP / 0.1) { jumps.push([X(a).toFixed(2), Z(b).toFixed(2), dy.toFixed(3)]); continue }
      seen[idx(a, b)] = 1; q.push([a, b])
    }
  }
  reachable[scene] = { seen, E, nx, X, Z, idx }
  console.log(`${scene}: reachable ${(count * STEP * STEP).toFixed(1)} m2`)
  if (jumps.length) { ok = false; console.log('  FLOOR JUMPS (x, z, dy):', jumps.slice(0, 10)) }
}

const hit = (pos) => {
  const r = reachable[sceneAt(pos[2])]
  if (!r) return false
  const i = Math.round((pos[0] - r.E.minX) / STEP - 0.5), j = Math.round((pos[2] - r.E.minZ) / STEP - 0.5)
  for (let di = -4; di <= 4; di++) for (let dj = -4; dj <= 4; dj++) {
    const a = i + di, b = j + dj
    if (a >= 0 && b >= 0 && a < r.nx && r.seen[r.idx(a, b)]) return true
  }
  return false
}
for (const [name, s] of [...Object.entries(SPOTS), ['mole-return', MOLE_RETURN]]) {
  const h = hit(s.pos)
  console.log(h ? '  ok  ' : '  FAIL', name.padEnd(12), sceneAt(s.pos[2]).padEnd(8), s.pos.map((v) => v.toFixed(2)).join(', '))
  if (!h) ok = false
}
// the binoculars' walk-in spot must be reachable on foot
const bt = [(BINOC_TRIGGER.minX + BINOC_TRIGGER.maxX) / 2, 0, (BINOC_TRIGGER.minZ + BINOC_TRIGGER.maxZ) / 2]
console.log(hit(bt) ? '  ok  ' : '  FAIL', 'binoc-walk-in')
if (!hit(bt)) ok = false
// the scenes share no footprint
if (EXTENTS.arrival.minZ < EXTENTS.room.maxZ + 100) { console.log('  FAIL scenes overlap'); ok = false }
// (d) the text budget
const nText = C.TEXT_SURFACES.length
console.log(nText <= 12 ? '  ok  ' : '  FAIL', `text surfaces in the Room: ${nText} (12 or fewer)`)
if (nText > 12) ok = false
// (e) strings only from content.js: no literal with letters drawn by a painter
// or handed to a Scrap/HouseNote/TentCard anywhere else in the room's folder
const DIR = new URL('../src/rooms/bespoke/dunkirk/', import.meta.url)
const offenders = []
for (const f of readdirSync(DIR)) {
  if (f === 'content.js' || !/\.(jsx?|mjs)$/.test(f)) continue
  const src = readFileSync(new URL(f, DIR), 'utf8')
  const pats = [/fillText\(\s*(['"`])([^'"`]*[A-Za-z][^'"`]*)\1/g, /\btext=\s*["'{]\s*['"]?([^}"']*[A-Za-z][^}"']*)["']\s*}?/g]
  for (const re of pats) for (const m of src.matchAll(re)) {
    const lit = m[2] ?? m[1]
    if (lit && !/^(WORDS|SPEECH|LOG|GAME|RECORD|LEAFLET_WORDS|CLOCKS|BOAT_NAME)\b/.test(lit)) offenders.push(f + ': ' + lit.slice(0, 50))
  }
}
console.log(offenders.length ? '  FAIL' : '  ok  ', 'strings drawn in the room come from content.js', offenders.length ? offenders : '')
if (offenders.length) ok = false
// (f) his words, verbatim
const vault = JSON.parse(readFileSync(new URL('../public/vault-data.json', import.meta.url), 'utf8'))
const take = vault.films.find((x) => x.slug === 'dunkirk').hot_take
const notVerbatim = Object.entries(C.WORDS).filter(([, w]) => !take.includes(w))
console.log(notVerbatim.length ? '  FAIL' : '  ok  ', `his words verbatim from the hot take (${Object.keys(C.WORDS).length})`, notVerbatim.map(([k]) => k).join(' '))
if (notVerbatim.length) ok = false
// (g) no em or en dashes in any string
const dashed = JSON.stringify(C).match(/[\u2013\u2014]/g)
console.log(dashed ? '  FAIL' : '  ok  ', 'no em or en dashes in content.js')
if (dashed) ok = false
// (h) the game: nine dealt, every moment once, judged right and wrong, done, and it resets with a fresh deal
const g = createGame(C.GAME.moments)
const seen = new Set()
let dealt = 0, card = g.start(), gameOk = C.GAME.moments.length === 9
while (card) {
  dealt++; seen.add(card.text)
  const wrong = ['mole', 'sea', 'air'].find((k) => k !== card.clock)
  const r = dealt % 2 ? g.answer(card.clock) : g.answer(wrong)
  if (!r || r.correct !== (dealt % 2 === 1) || r.answer !== card.clock) gameOk = false
  card = g.next()
}
if (dealt !== 9 || seen.size !== 9 || g.state !== 'done' || g.right !== 5 || g.wrong !== 4) gameOk = false
const again = g.start()
if (g.state !== 'playing' || g.index !== 0 || !again || g.right !== 0 || g.rounds !== 2) gameOk = false
console.log(gameOk ? '  ok  ' : '  FAIL', `the game deals nine (${dealt}), judges them, finishes, and resets`)
if (!gameOk) ok = false
console.log(ok ? 'PASS' : 'FAIL')
process.exit(ok ? 0 : 1)
