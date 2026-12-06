// Memento walkability check: flood-fill both scenes on a 0.05 m grid from the
// lot's spawn and from the motel room's landing spot, honouring the walker
// radius (0.28 m) and every blocking rect, and fail on (a) any named spot that
// cannot be reached, (b) the doorway or the motel door's walk-in that cannot
// be reached on foot, (c) any floor step bigger than a stair tread, (d) the two
// scenes touching (they share no floor). Then the text rules: (e) the Room's
// text surfaces number twelve or fewer, (f) every string the room draws comes
// from content.js, (g) no em or en dashes anywhere in the room's folder,
// (h) his words verbatim against the film sheet, (i) the people are the
// sheet's thirteen, fate lines only where the sheet gives them, (j) the game
// deals five from the thirteen, its answer order is the pool's order, a
// wrong tap is judged wrong, a right game finishes, and it deals again.
//   node scripts/check_memento.mjs
import { readFileSync, readdirSync } from 'node:fs'
import * as C from '../src/rooms/bespoke/memento/content.js'
import { createGame } from '../src/rooms/bespoke/memento/game.js'
import {
  footprintAt, floorAt, SPOTS, EXTENTS, FURNITURE, ROOM_ENTRY, LOT_RETURN, ARRIVAL_PUSH, DOOR_TRIGGER, ROOM_DOOR_TRIGGER, sceneAt,
} from '../src/rooms/bespoke/memento/zones.js'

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

const hit = (pos, slack = 4) => {
  const r = reachable[sceneAt(pos[2])]
  if (!r) return false
  const i = Math.round((pos[0] - r.E.minX) / STEP - 0.5), j = Math.round((pos[2] - r.E.minZ) / STEP - 0.5)
  for (let di = -slack; di <= slack; di++) for (let dj = -slack; dj <= slack; dj++) {
    const a = i + di, b = j + dj
    if (a >= 0 && b >= 0 && a < r.nx && r.seen[r.idx(a, b)]) return true
  }
  return false
}
for (const [name, s] of [...Object.entries(SPOTS), ['arrival-push', ARRIVAL_PUSH], ['lot-return', LOT_RETURN]]) {
  const h = hit(s.pos)
  console.log(h ? '  ok  ' : '  FAIL', name.padEnd(13), sceneAt(s.pos[2]).padEnd(8), s.pos.map((v) => v.toFixed(2)).join(', '))
  if (!h) ok = false
}
// the walk-ins: some reachable cell must lie inside each trigger
const triggerReached = (t) => {
  const r = reachable[sceneAt((t.minZ + t.maxZ) / 2)]
  if (!r) return false
  for (let x = t.minX; x <= t.maxX; x += STEP) for (let z = t.minZ; z <= t.maxZ; z += STEP) {
    const i = Math.round((x - r.E.minX) / STEP - 0.5), j = Math.round((z - r.E.minZ) / STEP - 0.5)
    if (i >= 0 && j >= 0 && i < r.nx && r.seen[r.idx(i, j)]) return true
  }
  return false
}
for (const [name, t] of [['doorway walk-in', DOOR_TRIGGER], ['motel door walk-in', ROOM_DOOR_TRIGGER]]) {
  const h = triggerReached(t)
  console.log(h ? '  ok  ' : '  FAIL', name)
  if (!h) ok = false
}
// and no spot or landing is already standing in one (or a ?spot= flight
// would loop straight back through the Threshold)
for (const [name, s] of [...Object.entries(SPOTS), ['lot-return', LOT_RETURN]]) {
  const [x, , z] = s.pos
  if (inR(DOOR_TRIGGER, x, z) || inR(ROOM_DOOR_TRIGGER, x, z)) { console.log('  FAIL', name, 'stands in a walk-in'); ok = false }
}
// the scenes share no footprint
if (EXTENTS.arrival.minZ < EXTENTS.room.maxZ + 100) { console.log('  FAIL scenes overlap'); ok = false }
else console.log('  ok   the scenes share no floor')
// (e) the text budget
const nText = C.TEXT_SURFACES.length
console.log(nText <= 12 ? '  ok  ' : '  FAIL', `text surfaces planned in the Room: ${nText} (12 or fewer)`)
if (nText > 12) ok = false
// (f) strings only from content.js: no literal with letters drawn by a painter
// or handed to a text prop anywhere else in the room's folder
const DIR = new URL('../src/rooms/bespoke/memento/', import.meta.url)
const offenders = []
const dashes = []
for (const f of readdirSync(DIR)) {
  if (!/\.(jsx?|mjs)$/.test(f)) continue
  const src = readFileSync(new URL(f, DIR), 'utf8')
  if (/[–—]/.test(src)) dashes.push(f)
  if (f === 'content.js') continue
  const pats = [/fillText\(\s*(['"`])([^'"`]*[A-Za-z][^'"`]*)\1/g, /\b(?:text|title|kicker)=\s*["'{]\s*['"]?([^}"']*[A-Za-z][^}"']*)["']\s*}?/g, /textContent\s*=\s*(['"`])([^'"`]*[A-Za-z][^'"`]*)\1/g]
  for (const re of pats) for (const m of src.matchAll(re)) {
    const lit = m[2] ?? m[1]
    if (lit && !/^(BADGES|ARRIVAL_CARD|WORDS|GAME|RECORD|TEXT_SURFACES)\b/.test(lit)) offenders.push(f + ': ' + lit.slice(0, 50))
  }
}
console.log(offenders.length ? '  FAIL' : '  ok  ', 'strings drawn in the room come from content.js', offenders.length ? offenders : '')
if (offenders.length) ok = false
// (g) no em or en dashes in any string (or anywhere in the folder)
const dashedContent = JSON.stringify(C).match(/[–—]/g)
console.log(dashedContent || dashes.length ? '  FAIL' : '  ok  ', 'no em or en dashes in content.js or the room folder', dashes.join(' '))
if (dashedContent || dashes.length) ok = false
// (h) his words, verbatim, against the film sheet
const sheet = readFileSync(new URL('../docs/films/memento.md', import.meta.url), 'utf8').replace(/\s+/g, ' ')
const notVerbatim = Object.entries(C.WORDS).filter(([, w]) => !sheet.includes(w))
console.log(notVerbatim.length ? '  FAIL' : '  ok  ', `his words verbatim from the sheet (${Object.keys(C.WORDS).length})`, notVerbatim.map(([k]) => k).join(' '))
if (notVerbatim.length) ok = false
for (const [name, line] of [['mirror line', C.MIRROR_LINE], ...C.PHONE_LINES.map((l, i) => ['phone line ' + (i + 1), l])]) {
  const hit = sheet.includes(line)
  console.log(hit ? '  ok  ' : '  FAIL', name, 'verbatim from the sheet')
  if (!hit) ok = false
}
// (i) the people
const NO_FATE = ['Burt', 'Doctor', 'Blonde', 'Tattooist', 'Waiter']
const peopleOk = C.PEOPLE.length === 13 && NO_FATE.every((n) => C.PEOPLE.find((p) => p.name === n)?.fate === '') &&
  C.PEOPLE.find((p) => p.name === 'Catherine Shelby') && C.PEOPLE.every((p) => p.cast && p.actor)
console.log(peopleOk ? '  ok  ' : '  FAIL', `the people: ${C.PEOPLE.length}, no fate line for ${NO_FATE.join(', ')}`)
if (!peopleOk) ok = false
// (j) the game
let seed = 7
const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
const g = createGame(C.GAME.pool, { rand })
let gameOk = C.GAME.pool.length === 13
for (let round = 0; round < 6; round++) {
  const cards = g.deal()
  const orders = cards.map((c) => c.order)
  if (cards.length !== 5 || new Set(orders).size !== 5 || orders.some((o) => o < 0 || o > 12)) gameOk = false
  if (cards.some((c) => C.GAME.pool[c.order] !== c.text)) gameOk = false
  const ans = g.answer()
  const ansOrders = ans.map((s) => cards.find((c) => c.slot === s).order)
  if (ansOrders.some((o, i) => i && o < ansOrders[i - 1])) gameOk = false
  // a wrong tap first (the last one due), then the right order
  const wrong = g.tap(ans[ans.length - 1])
  if (!wrong || wrong.correct || wrong.want !== ans[0]) gameOk = false
  for (const s of ans) { const r = g.tap(s); if (!r || !r.correct) gameOk = false }
  if (g.state !== 'done' || g.wrong !== 1) gameOk = false
}
if (g.rounds !== 6) gameOk = false
g.deal()
if (g.state !== 'playing' || g.done.length !== 0) gameOk = false
console.log(gameOk ? '  ok  ' : '  FAIL', 'the game deals five from thirteen, answers in story order, judges, finishes, and deals again')
if (!gameOk) ok = false
console.log(ok ? 'PASS' : 'FAIL')
process.exit(ok ? 0 : 1)
