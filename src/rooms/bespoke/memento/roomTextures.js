import { fontsReady, wrap } from '../../kit/paint.js'

// MEMENTO: the Room's painted canvases (Phase 2 and the Phase 1 fixes).
// Painted once each, never on a timer. Every word drawn here is handed in
// from content.js by the caller; the painters own no strings.

export const MARKER = "'Permanent Marker', 'Marker Felt', cursive"
export const TYPE = "'Courier Prime', 'Courier New', monospace"
const rnd = (seed) => {
  let s = seed >>> 0 || 1
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

// ------------------------------------------------------------ surfaces
// The quilted polyester spread: a sheeny blue, diamond quilting stitched in
// a darker thread, each diamond puffed a little. Colour and bump in one.
export function paintQuiltDiamond(c, seed = 7) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.fillStyle = '#5674a2'
  ctx.fillRect(0, 0, W, H)
  const n = 4, d = W / n
  // the puff: each diamond lighter in the middle, darker into the stitches
  for (let i = -1; i <= n; i++) {
    for (let j = -1; j <= n * 2; j++) {
      const cx = i * d + (j % 2 ? d / 2 : 0), cy = j * d / 2
      const g = ctx.createRadialGradient(cx - d * 0.08, cy - d * 0.1, 2, cx, cy, d * 0.62)
      g.addColorStop(0, 'rgba(176,198,230,0.55)')
      g.addColorStop(0.55, 'rgba(110,140,186,0.22)')
      g.addColorStop(1, 'rgba(28,40,66,0.35)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(cx, cy - d / 2); ctx.lineTo(cx + d / 2, cy); ctx.lineTo(cx, cy + d / 2); ctx.lineTo(cx - d / 2, cy)
      ctx.closePath(); ctx.fill()
    }
  }
  // the stitching: two sets of diagonals, a fine dashed thread sunk in a groove
  for (const dir of [1, -1]) {
    for (let k = -n * 2; k <= n * 2; k++) {
      const x0 = k * d
      ctx.strokeStyle = 'rgba(22,32,54,0.55)'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + dir * H, H); ctx.stroke()
      ctx.strokeStyle = 'rgba(200,214,236,0.35)'; ctx.lineWidth = 1
      ctx.setLineDash([5, 4])
      ctx.beginPath(); ctx.moveTo(x0 + 1.5, 0); ctx.lineTo(x0 + 1.5 + dir * H, H); ctx.stroke()
      ctx.setLineDash([])
    }
  }
  // the weave and the synthetic sheen
  for (let i = 0; i < 14000; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.04})`
    ctx.fillRect(r() * W, r() * H, 1, 1)
  }
}

// The walls: a flat motel paint, barely textured (a roller's stipple, a
// little dust at the top), no blotches.
export function paintWallPaint(c, seed = 13) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.fillStyle = '#8796a5'
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 26000; i++) {
    const v = r()
    ctx.fillStyle = v < 0.5 ? `rgba(255,255,255,${r() * 0.035})` : `rgba(0,0,0,${r() * 0.035})`
    ctx.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2)
  }
  // roller laps, very faint
  for (let x = 0; x < W; x += 60 + r() * 40) {
    ctx.fillStyle = `rgba(0,0,0,${0.008 + r() * 0.01})`
    ctx.fillRect(x, 0, 30 + r() * 40, H)
  }
}

// The table top: a smooth beige laminate with a faint printed grain.
export function paintLaminate(c, seed = 17) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.fillStyle = '#b8ac95'
  ctx.fillRect(0, 0, W, H)
  for (let y = 0; y < H; y += 2) {
    const v = Math.sin(y * 0.05 + Math.sin(y * 0.013) * 3) * 0.5 + 0.5
    ctx.fillStyle = `rgba(110,90,62,${0.02 + v * 0.035})`
    ctx.fillRect(0, y, W, 1 + r())
  }
  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = `rgba(255,255,255,${r() * 0.03})`
    ctx.fillRect(r() * W, r() * H, 1, 1)
  }
}

// ------------------------------------------------------------ paper
const paper = (ctx, W, H, tint = '#f2efe6', r = rnd(3)) => {
  ctx.fillStyle = tint
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < W * H / 60; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.03})`
    ctx.fillRect(r() * W, r() * H, 1, 1)
  }
}
// marker text, wrapped and centred in a box, shrunk until it fits
function markerBlock(ctx, text, x, y, w, h, { size = 64, min = 18, ink = '#151413', align = 'center', lead = 1.12 } = {}) {
  let s = size, lines
  for (; s >= min; s -= 2) {
    ctx.font = `400 ${s}px ${MARKER}`
    lines = wrap(ctx, text, w)
    if (lines.length * s * lead <= h) break
  }
  ctx.fillStyle = ink
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  const total = lines.length * s * lead
  lines.forEach((l, i) => ctx.fillText(l, align === 'center' ? x + w / 2 : x, y + (h - total) / 2 + s * lead * (i + 0.5)))
  ctx.textAlign = 'left'
}

// A Polaroid of a face lying on the spread: the photo, the name on the
// border in his hand. (`photo` is an Image or null.)
export async function paintPolaroidFace(c, name, photo) {
  await fontsReady([`400 60px ${MARKER}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  paper(ctx, W, H, '#f3f0e8')
  const m = W * 0.05, pw = W - m * 2
  ctx.fillStyle = '#2a2622'
  ctx.fillRect(m, m * 1.3, pw, pw)
  if (photo) {
    const s = Math.max(pw / photo.width, pw / photo.height)
    const sw = pw / s, sh = pw / s
    ctx.save()
    ctx.filter = 'sepia(0.25) contrast(1.05) saturate(0.85)'
    ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) * 0.2, sw, sh, m, m * 1.3, pw, pw)
    ctx.restore()
  }
  const g = ctx.createRadialGradient(W / 2, m * 1.3 + pw / 2, pw * 0.3, W / 2, m * 1.3 + pw / 2, pw * 0.75)
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,30,30,0.35)')
  ctx.fillStyle = g; ctx.fillRect(m, m * 1.3, pw, pw)
  markerBlock(ctx, name, m, m * 1.3 + pw + H * 0.015, pw, H - (m * 1.3 + pw) - H * 0.04, { size: Math.round(W * 0.11), min: 20 })
}

// The cast card a Polaroid lifts into: the face, the character, the actor,
// who they are and the fate line where the sheet gives them.
export async function paintCastCard(c, person, photo) {
  await fontsReady([`400 60px ${MARKER}`, `700 30px ${TYPE}`, `400 26px ${TYPE}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  paper(ctx, W, H, '#f3f0e8')
  const m = W * 0.06, pw = W - m * 2, ph = pw * 0.82
  ctx.fillStyle = '#2a2622'; ctx.fillRect(m, m, pw, ph)
  if (photo) {
    const s = Math.max(pw / photo.width, ph / photo.height)
    const sw = pw / s, sh = ph / s
    ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) * 0.15, sw, sh, m, m, pw, ph)
  }
  let y = m + ph + 18
  markerBlock(ctx, person.name, m, y, pw, 74, { size: 56, min: 26 })
  y += 82
  ctx.fillStyle = '#1a1816'
  ctx.font = `700 30px ${TYPE}`
  for (const l of wrap(ctx, person.character, pw)) { ctx.fillText(l, m, y + 24); y += 36 }
  ctx.font = `400 24px ${TYPE}`
  ctx.fillStyle = '#5a554d'
  ctx.fillText(person.actor, m, y + 22); y += 44
  ctx.fillStyle = '#1a1816'
  ctx.font = `400 24px ${TYPE}`
  for (const part of [person.who, person.fate].filter(Boolean)) {
    for (const l of wrap(ctx, part, pw)) { if (y > H - 30) break; ctx.fillText(l, m, y + 20); y += 31 }
    y += 8
  }
}

// ------------------------------------------------------------ the strands
// The photocopied licence: grey toner, the photo, the name, every other field
// a blank rule (nothing the sheet does not give).
export async function paintLicence(c, name, photo) {
  await fontsReady([`700 34px ${TYPE}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(29)
  paper(ctx, W, H, '#e9e7e0', r)
  // the copier's grey wash and its streaks
  ctx.fillStyle = 'rgba(90,90,86,0.18)'; ctx.fillRect(W * 0.04, H * 0.06, W * 0.92, H * 0.88)
  for (let i = 0; i < 12; i++) { ctx.fillStyle = `rgba(40,40,40,${0.04 + r() * 0.05})`; ctx.fillRect(r() * W, 0, 1 + r() * 3, H) }
  ctx.strokeStyle = 'rgba(30,30,30,0.7)'; ctx.lineWidth = 3
  ctx.strokeRect(W * 0.06, H * 0.09, W * 0.88, H * 0.82)
  // the header band, solid toner
  ctx.fillStyle = 'rgba(40,40,40,0.65)'; ctx.fillRect(W * 0.06, H * 0.09, W * 0.88, H * 0.13)
  const px = W * 0.1, py = H * 0.28, pw = W * 0.3, ph = H * 0.56
  ctx.fillStyle = '#5a5a56'; ctx.fillRect(px, py, pw, ph)
  if (photo) {
    ctx.save()
    ctx.filter = 'grayscale(1) contrast(1.6) brightness(1.05)'
    const s = Math.max(pw / photo.width, ph / photo.height)
    const sw = pw / s, sh = ph / s
    ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) * 0.15, sw, sh, px, py, pw, ph)
    ctx.restore()
  }
  ctx.fillStyle = '#161616'
  ctx.font = `700 ${Math.round(H * 0.075)}px ${TYPE}`
  const lines = wrap(ctx, name, W * 0.5)
  lines.forEach((l, i) => ctx.fillText(l, W * 0.45, H * 0.36 + i * H * 0.085))
  ctx.fillStyle = 'rgba(30,30,30,0.55)'
  for (let i = 0; i < 5; i++) ctx.fillRect(W * 0.45, H * 0.56 + i * H * 0.065, W * (0.3 + r() * 0.15), H * 0.018)
}
export async function paintNoteBack(c, words) {
  await fontsReady([`400 60px ${MARKER}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  paper(ctx, W, H, '#ecebe4', rnd(31))
  markerBlock(ctx, words, W * 0.07, H * 0.08, W * 0.86, H * 0.84, { size: Math.round(H * 0.16), min: 20 })
}
// The motel notepad by the phone: a blank header rule, his words.
export async function paintNotepad(c, words) {
  await fontsReady([`400 60px ${MARKER}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  paper(ctx, W, H, '#f4f1e6', rnd(37))
  ctx.fillStyle = 'rgba(120,110,90,0.5)'; ctx.fillRect(W * 0.08, H * 0.09, W * 0.84, 3)
  ctx.strokeStyle = 'rgba(90,120,160,0.18)'; ctx.lineWidth = 2
  for (let y = H * 0.2; y < H; y += H * 0.07) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
  markerBlock(ctx, words, W * 0.08, H * 0.14, W * 0.84, H * 0.8, { size: Math.round(W * 0.085), min: 16, align: 'left' })
}
// A torn slip of paper with his words.
export async function paintSlip(c, words) {
  await fontsReady([`400 60px ${MARKER}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#f0ede2'
  ctx.beginPath(); ctx.moveTo(6, 10); ctx.lineTo(W - 4, 4)
  for (let y = 4; y < H - 6; y += 14) ctx.lineTo(W - 4 - (y % 28 ? 6 : 0), y)
  ctx.lineTo(W - 10, H - 6); ctx.lineTo(10, H - 4); ctx.closePath(); ctx.fill()
  markerBlock(ctx, words, W * 0.05, H * 0.06, W * 0.88, H * 0.88, { size: Math.round(H * 0.15), min: 14, align: 'left' })
}
// The mirror line, in marker straight onto the glass.
export async function paintMirrorLine(c, line) {
  await fontsReady([`400 60px ${MARKER}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.clearRect(0, 0, W, H)
  markerBlock(ctx, line, W * 0.04, H * 0.04, W * 0.92, H * 0.92, { size: Math.round(H * 0.3), min: 20, ink: 'rgba(20,18,18,0.92)' })
}
// Sammy's claim file: a manila folder, its tab, and the form inside, typed
// too small to read (bars, no letters).
export async function paintFolder(c, tab) {
  await fontsReady([`700 34px ${TYPE}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#d6b97c'
  ctx.fillRect(0, H * 0.12, W, H * 0.88)
  ctx.beginPath(); ctx.moveTo(W * 0.52, H * 0.12); ctx.lineTo(W * 0.56, 0); ctx.lineTo(W * 0.94, 0); ctx.lineTo(W * 0.98, H * 0.12); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#f4f0e4'; ctx.fillRect(W * 0.58, H * 0.02, W * 0.34, H * 0.08)
  ctx.fillStyle = '#151515'; ctx.font = `700 ${Math.round(H * 0.055)}px ${TYPE}`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(tab, W * 0.75, H * 0.062)
  ctx.textAlign = 'left'
  const r = rnd(41)
  for (let i = 0; i < 500; i++) { ctx.fillStyle = `rgba(120,90,40,${r() * 0.08})`; ctx.fillRect(r() * W, H * 0.12 + r() * H * 0.88, 2, 2) }
}
export function paintForm(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(43)
  paper(ctx, W, H, '#f3f1ea', r)
  ctx.strokeStyle = 'rgba(40,40,40,0.5)'; ctx.lineWidth = 2
  ctx.strokeRect(W * 0.06, H * 0.05, W * 0.88, H * 0.9)
  for (let y = H * 0.1; y < H * 0.92; y += H * 0.028) {
    let x = W * 0.09
    while (x < W * 0.88) { const w = 8 + r() * 46; ctx.fillStyle = 'rgba(30,30,30,0.5)'; ctx.fillRect(x, y, w, 4); x += w + 6 + r() * 8 }
  }
}
// Natalie's coaster (a printed ring, no brand) and the folded note's
// scribble (not readable: strokes, no letters).
export function paintCoaster(c) {
  const ctx = c.getContext('2d')
  const W = c.width
  ctx.clearRect(0, 0, W, W)
  ctx.fillStyle = '#e8dcc4'; ctx.beginPath(); ctx.arc(W / 2, W / 2, W * 0.49, 0, Math.PI * 2); ctx.fill()
  for (const [rad, col, lw] of [[0.44, '#a0322a', 10], [0.36, '#1f3a5c', 4], [0.2, '#a0322a', 18]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(W / 2, W / 2, W * rad, 0, Math.PI * 2); ctx.stroke()
  }
  ctx.fillStyle = 'rgba(120,80,40,0.25)'; ctx.beginPath(); ctx.arc(W * 0.6, W * 0.45, W * 0.3, 0, Math.PI * 2); ctx.fill()
}
export function paintScribble(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(47)
  paper(ctx, W, H, '#f1eee4', r)
  ctx.strokeStyle = 'rgba(30,40,90,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round'
  for (let y = H * 0.25; y < H * 0.8; y += H * 0.16) {
    ctx.beginPath(); ctx.moveTo(W * 0.12, y)
    for (let x = W * 0.12; x < W * (0.6 + r() * 0.3); x += 6) ctx.lineTo(x, y + Math.sin(x * 0.4 + r()) * 5 + (r() - 0.5) * 4)
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(W / 2 - 1, 0, 2, H)
}
// A burned photograph: a dim print eaten black from the edges, curled.
export function paintBurned(c, seed = 53) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#f0ede5'; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#5b4c3e'; ctx.fillRect(W * 0.06, H * 0.06, W * 0.88, W * 0.88)
  const g = ctx.createRadialGradient(W * 0.4, H * 0.45, W * 0.05, W * 0.5, H * 0.5, W * 0.75)
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(60,30,10,0.5)'); g.addColorStop(0.7, 'rgba(10,8,6,0.95)'); g.addColorStop(1, 'rgba(0,0,0,1)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  // the char line, ragged
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(r() < 0.5 ? r() * W * 0.2 : W - r() * W * 0.2, r() * H, 10 + r() * 30, 0, Math.PI * 2); ctx.fill() }
  ctx.globalCompositeOperation = 'source-over'
}
// A Gideon Bible's cover: dark, an embossed emblem, no lettering.
export function paintBibleCover(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.fillStyle = '#2c2a33'; ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(200,170,110,0.55)'; ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(W * 0.42, H * 0.62); ctx.quadraticCurveTo(W * 0.3, H * 0.45, W * 0.45, H * 0.36)
  ctx.lineTo(W * 0.55, H * 0.36); ctx.quadraticCurveTo(W * 0.7, H * 0.45, W * 0.58, H * 0.62); ctx.closePath(); ctx.stroke()
  ctx.strokeRect(W * 0.08, H * 0.06, W * 0.84, H * 0.88)
}

// ------------------------------------------------------------ the game
// A Story Order Polaroid: a dim blank picture and the moment written on the
// border in his hand.
export async function paintGamePolaroid(c, text, seed = 61) {
  await fontsReady([`400 60px ${MARKER}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  paper(ctx, W, H, '#f3f0e8', r)
  const m = W * 0.05, pw = W - m * 2
  const g = ctx.createLinearGradient(0, m, 0, m + pw * 0.62)
  g.addColorStop(0, '#6f6a62'); g.addColorStop(1, '#3d3a35')
  ctx.fillStyle = g; ctx.fillRect(m, m * 1.2, pw, pw * 0.62)
  markerBlock(ctx, text, m * 1.2, m * 1.2 + pw * 0.62 + H * 0.02, pw - m * 0.4, H - (m * 1.2 + pw * 0.62) - H * 0.05, { size: Math.round(W * 0.1), min: 14 })
}

// ------------------------------------------------------------ the record
// The rate card on the back of the door, in the kit's HouseNote style
// (yellow card, a red pin, the label, Georgia), taller to hold the facts.
export async function paintRateCard(c, label, lines) {
  const labelFont = '600 26px "Josefin Sans"'
  await fontsReady([labelFont, '400 30px Georgia'])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const side = 48, top = 140, bottom = 60
  ctx.fillStyle = '#fbf6c8'; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#b3261e'; ctx.beginPath(); ctx.arc(W / 2, 34, 12, 0, Math.PI * 2); ctx.fill()
  ctx.textBaseline = 'top'
  ctx.fillStyle = 'rgba(179,38,30,0.8)'; ctx.font = labelFont
  ctx.fillText(label, side, 78)
  // the largest type at which every line fits inside the margins
  const room = H - top - bottom, maxW = W - side * 2
  let size = 30
  for (; size > 14; size -= 1) {
    ctx.font = `400 ${size}px Georgia, serif`
    let n = 0
    for (const l of lines) n += wrap(ctx, l, maxW).length
    if (n * size * 1.3 + (lines.length - 1) * size * 0.55 <= room) break
  }
  ctx.font = `400 ${size}px Georgia, serif`
  ctx.fillStyle = '#1b1612'
  let y = top
  for (const l of lines) {
    for (const w of wrap(ctx, l, maxW)) { ctx.fillText(w, side, y); y += size * 1.3 }
    y += size * 0.55
  }
}
