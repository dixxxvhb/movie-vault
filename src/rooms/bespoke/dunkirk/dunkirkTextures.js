import * as THREE from 'three'
import { fontsReady, wrap } from '../../kit/paint.js'

// DUNKIRK: every painted surface. Each painter draws once into a canvas the
// caller owns (kit/paint.js usePainted / useOwned), never on a timer.

const rng = (seed) => {
  let s = (seed * 9301 + 49297) % 233280 || 1
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280)
}

// A soft smoke puff: lumpy, white on transparent (the shader colours it).
export function paintPuff(c) {
  const ctx = c.getContext('2d')
  const W = c.width
  ctx.clearRect(0, 0, W, W)
  const r = rng(17)
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = r() * W * 0.22
    const x = W / 2 + Math.cos(a) * d, y = W / 2 + Math.sin(a) * d
    const rad = W * (0.12 + r() * 0.16)
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, 'rgba(255,255,255,0.22)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill()
  }
  // keep the edge soft whatever the lumps did
  ctx.globalCompositeOperation = 'destination-in'
  const e = ctx.createRadialGradient(W / 2, W / 2, W * 0.18, W / 2, W / 2, W * 0.5)
  e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = e; ctx.fillRect(0, 0, W, W)
  ctx.globalCompositeOperation = 'source-over'
}

// The Mole's boards: weathered grey planks laid across the walkway.
export function paintMolePlanks(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rng(5)
  ctx.fillStyle = '#6f6a5f'; ctx.fillRect(0, 0, W, H)
  const n = 16
  for (let i = 0; i < n; i++) {
    const y = (i / n) * H
    const v = 96 + Math.floor(r() * 30)
    ctx.fillStyle = `rgb(${v},${v - 4},${v - 12})`
    ctx.fillRect(0, y + 2, W, H / n - 4)
    for (let k = 0; k < 40; k++) {
      ctx.fillStyle = `rgba(30,26,20,${0.05 + r() * 0.08})`
      ctx.fillRect(r() * W, y + 3 + r() * (H / n - 8), 30 + r() * 140, 1 + r() * 1.5)
    }
    // butt joints and nail heads
    const jx = r() * W
    ctx.fillStyle = 'rgba(20,18,14,0.6)'; ctx.fillRect(jx, y, 2, H / n)
    ctx.fillStyle = 'rgba(40,36,30,0.7)'
    for (const nx of [jx - 10, jx + 10, (jx + W / 2) % W]) {
      ctx.fillRect(nx, y + 8, 3, 3); ctx.fillRect(nx, y + H / n - 12, 3, 3)
    }
  }
  ctx.fillStyle = 'rgba(14,12,10,0.85)'
  for (let i = 0; i <= n; i++) ctx.fillRect(0, (i / n) * H - 1, W, 3)
}

// Teak deck: narrow planks along the boat, black caulking, paler grain.
export function paintTeak(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rng(11)
  const n = 12                       // planks across the texture
  for (let i = 0; i < n; i++) {
    const x = (i / n) * W
    const v = r()
    ctx.fillStyle = `rgb(${150 + v * 26},${112 + v * 20},${72 + v * 14})`
    ctx.fillRect(x, 0, W / n, H)
    for (let k = 0; k < 70; k++) {
      ctx.fillStyle = `rgba(${r() < 0.5 ? '90,60,30' : '200,170,120'},${0.08 + r() * 0.1})`
      ctx.fillRect(x + 2 + r() * (W / n - 4), r() * H, 1 + r() * 1.5, 40 + r() * 160)
    }
    // scarf joints
    const j = r() * H
    ctx.fillStyle = 'rgba(25,18,10,0.8)'; ctx.fillRect(x, j, W / n, 3)
  }
  ctx.fillStyle = '#17110b'
  for (let i = 0; i <= n; i++) ctx.fillRect((i / n) * W - 2, 0, 4, H)
}

// One side of the hull: white topsides, a dark boot-top at the waterline,
// a varnished sheer strake, and her name at the bow. `bowAt` is the u (0..1)
// of the stem on this side, so the name reads forward to aft from outside.
export async function paintHullSide(c, { name, bowAt }) {
  await fontsReady(["700 80px 'Josefin Sans'"])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  // v runs from the keel (bottom, 0) to the gunwale (top, 1)
  const g = ctx.createLinearGradient(0, H, 0, 0)
  g.addColorStop(0, '#20302f'); g.addColorStop(0.34, '#2a3a38')
  g.addColorStop(0.35, '#7d2a1e'); g.addColorStop(0.4, '#7d2a1e')     // boot-top, oxide red
  g.addColorStop(0.405, '#e9e7df'); g.addColorStop(0.86, '#f3f1ea')
  g.addColorStop(0.865, '#5a2c16'); g.addColorStop(1, '#6b3519')       // varnished sheer strake
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  // a little weather on the white
  const r = rng(bowAt > 0.5 ? 3 : 4)
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(90,96,92,${r() * 0.06})`
    ctx.fillRect(r() * W, H * (0.15 + r() * 0.42), 2 + r() * 40, 1 + r() * 4)
  }
  // grain on the varnish
  for (let i = 0; i < 300; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '40,18,8' : '140,80,40'},${0.12 + r() * 0.12})`
    ctx.fillRect(r() * W, H * (r() * 0.13), 20 + r() * 120, 1)
  }
  // the name, dark, tracked, just aft of the stem
  ctx.fillStyle = '#16181a'
  ctx.font = `700 ${H * 0.13}px 'Josefin Sans', sans-serif`
  ctx.textBaseline = 'middle'
  const spaced = name.split('').join(String.fromCharCode(8202))
  const tw = ctx.measureText(spaced).width
  const x = bowAt > 0.5 ? W * bowAt - W * 0.05 - tw : W * bowAt + W * 0.05
  ctx.fillText(spaced, x, H * 0.24)
}

// The transom: white, varnished capping, the name across it.
export async function paintTransom(c, name) {
  await fontsReady(["700 80px 'Josefin Sans'"])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.fillStyle = '#f1efe8'; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#6b3519'; ctx.fillRect(0, 0, W, H * 0.16)
  ctx.fillStyle = '#7d2a1e'; ctx.fillRect(0, H * 0.93, W, H * 0.07)
  ctx.fillStyle = '#16181a'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.font = `700 ${H * 0.16}px 'Josefin Sans', sans-serif`
  ctx.fillText(name.split('').join(' '), W / 2, H * 0.55)
}

// The life ring's face: white, four red-brown bands, the name round the top.
export async function paintLifeRing(c, name) {
  await fontsReady(["700 40px 'Josefin Sans'"])
  const ctx = c.getContext('2d')
  const W = c.width, R = W / 2
  ctx.clearRect(0, 0, W, W)
  ctx.fillStyle = '#f2efe6'
  ctx.beginPath(); ctx.arc(R, R, R, 0, Math.PI * 2); ctx.arc(R, R, R * 0.56, 0, Math.PI * 2, true); ctx.fill()
  ctx.fillStyle = '#a3402c'
  for (const a of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
    ctx.beginPath(); ctx.arc(R, R, R, a - 0.17, a + 0.17); ctx.arc(R, R, R * 0.56, a + 0.17, a - 0.17, true); ctx.closePath(); ctx.fill()
  }
  // the name, along the top arc
  ctx.fillStyle = '#16181a'
  ctx.font = `700 ${W * 0.085}px 'Josefin Sans', sans-serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const span = Math.PI * 0.42, rr = R * 0.78
  const letters = name.split('')
  letters.forEach((ch, i) => {
    const a = -Math.PI / 2 - span / 2 + (span * (i + 0.5)) / letters.length
    ctx.save(); ctx.translate(R + Math.cos(a) * rr, R + Math.sin(a) * rr); ctx.rotate(a + Math.PI / 2)
    ctx.fillText(ch, 0, 0); ctx.restore()
  })
}

// The red ensign: a red field with the Union flag in the upper hoist canton.
export function paintEnsign(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.fillStyle = '#b3241f'; ctx.fillRect(0, 0, W, H)
  const cw = W / 2, ch = H / 2
  ctx.save()
  ctx.beginPath(); ctx.rect(0, 0, cw, ch); ctx.clip()
  ctx.fillStyle = '#1f2f6b'; ctx.fillRect(0, 0, cw, ch)
  // saltires: white broad, red narrow (counterchanged approximately)
  ctx.lineCap = 'butt'
  ctx.strokeStyle = '#f4f2ee'; ctx.lineWidth = ch * 0.2
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cw, ch); ctx.moveTo(cw, 0); ctx.lineTo(0, ch); ctx.stroke()
  ctx.strokeStyle = '#c3272b'; ctx.lineWidth = ch * 0.066
  ctx.beginPath()
  ctx.moveTo(0, ch * 0.033); ctx.lineTo(cw / 2, ch / 2 + ch * 0.033)
  ctx.moveTo(cw, ch - ch * 0.033); ctx.lineTo(cw / 2, ch / 2 - ch * 0.033)
  ctx.moveTo(cw - cw * 0.03, 0); ctx.lineTo(cw / 2 - cw * 0.03, ch / 2)
  ctx.moveTo(cw * 0.03, ch); ctx.lineTo(cw / 2 + cw * 0.03, ch / 2)
  ctx.stroke()
  // the cross of St George, fimbriated white
  ctx.fillStyle = '#f4f2ee'
  ctx.fillRect(cw / 2 - ch * 0.17, 0, ch * 0.34, ch); ctx.fillRect(0, ch / 2 - ch * 0.17, cw, ch * 0.34)
  ctx.fillStyle = '#c3272b'
  ctx.fillRect(cw / 2 - ch * 0.1, 0, ch * 0.2, ch); ctx.fillRect(0, ch / 2 - ch * 0.1, cw, ch * 0.2)
  ctx.restore()
  // cloth: a faint weave and weather
  const r = rng(9)
  for (let i = 0; i < 400; i++) { ctx.fillStyle = `rgba(0,0,0,${r() * 0.05})`; ctx.fillRect(r() * W, r() * H, 1, 6 + r() * 20) }
}

// A chart on the chart table: no words, just the shape of one. Shallows
// shaded, contour lines, sounding dots, a compass rose, the plotting.
export function paintChart(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.fillStyle = '#e9e1c8'; ctx.fillRect(0, 0, W, H)
  const r = rng(23)
  // a coast along the bottom right, shallows along it
  const coast = (off) => {
    ctx.beginPath(); ctx.moveTo(W * 0.38, H)
    for (let x = W * 0.38; x <= W; x += 12) {
      const y = H * 0.74 - (x - W * 0.38) * 0.18 + Math.sin(x * 0.03) * 9 + Math.sin(x * 0.011) * 18 - off
      ctx.lineTo(x, y)
    }
    ctx.lineTo(W, H); ctx.closePath()
  }
  ctx.fillStyle = '#cfe0db'; coast(46); ctx.fill()
  ctx.fillStyle = '#e2d3a4'; coast(0); ctx.fill()
  ctx.strokeStyle = 'rgba(70,90,110,0.55)'; ctx.lineWidth = 1.5
  for (const off of [70, 110, 160]) { coast(off); ctx.stroke() }
  ctx.strokeStyle = '#4a4134'; ctx.lineWidth = 2; coast(0); ctx.stroke()
  // a coast across the top, the other side of the water
  ctx.fillStyle = '#e2d3a4'
  ctx.beginPath(); ctx.moveTo(0, 0)
  for (let x = 0; x <= W * 0.7; x += 12) ctx.lineTo(x, H * 0.12 + Math.sin(x * 0.02) * 8 + x * 0.05)
  ctx.lineTo(W * 0.7, 0); ctx.closePath(); ctx.fill(); ctx.stroke()
  // soundings
  ctx.fillStyle = 'rgba(60,70,90,0.55)'
  for (let i = 0; i < 520; i++) ctx.fillRect(r() * W, H * 0.16 + r() * H * 0.55, 2, 2)
  // compass rose
  const cx = W * 0.22, cy = H * 0.52, R = H * 0.15
  ctx.strokeStyle = 'rgba(120,40,40,0.7)'; ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.8, 0, Math.PI * 2); ctx.stroke()
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * Math.PI * 2, l = k % 8 === 0 ? 0.0 : k % 4 === 0 ? 0.55 : 0.7
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * l, cy + Math.sin(a) * R * l); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke()
  }
  ctx.fillStyle = 'rgba(120,40,40,0.75)'
  ctx.beginPath(); ctx.moveTo(cx, cy - R * 0.95); ctx.lineTo(cx + R * 0.09, cy); ctx.lineTo(cx, cy + R * 0.95); ctx.lineTo(cx - R * 0.09, cy); ctx.closePath(); ctx.fill()
  // a pencilled course line with a few fixes
  ctx.strokeStyle = 'rgba(40,40,40,0.75)'; ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(W * 0.3, H * 0.2); ctx.lineTo(W * 0.78, H * 0.6); ctx.stroke()
  for (const t of [0.25, 0.5, 0.72]) {
    const x = W * (0.3 + 0.48 * t), y = H * (0.2 + 0.4 * t)
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke()
  }
  // margins and the neat line
  ctx.strokeStyle = '#3a342a'; ctx.lineWidth = 3; ctx.strokeRect(14, 14, W - 28, H - 28)
  ctx.lineWidth = 1; ctx.strokeRect(22, 22, W - 44, H - 44)
}

// The far shore seen from the Mole: dunes, a town of low blocks and hangars,
// all washed by the haze. Transparent above the skyline.
export function paintTownBand(c, seed = 1) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.clearRect(0, 0, W, H)
  const r = rng(seed)
  const base = H * 0.86
  // buildings
  let x = 0
  while (x < W) {
    const w = 18 + r() * 70
    const tall = r() < 0.06
    const h = H * (0.08 + r() * 0.3) * (tall ? 1.45 : 1)
    const v = 120 + Math.floor(r() * 40)
    ctx.fillStyle = `rgb(${v},${v + 6},${v + 10})`
    if (r() < 0.18) {      // a hangar's curved roof
      ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - h * 0.6)
      ctx.quadraticCurveTo(x + w / 2, base - h * 1.05, x + w, base - h * 0.6); ctx.lineTo(x + w, base); ctx.fill()
    } else ctx.fillRect(x, base - h, w, h)
    // a few dark windows
    ctx.fillStyle = 'rgba(60,66,70,0.45)'
    for (let k = 0; k < 4; k++) ctx.fillRect(x + r() * w * 0.8, base - h * (0.2 + r() * 0.6), 3, 4)
    x += w + r() * 10
  }
  // the dunes in front, pale sand
  ctx.fillStyle = '#c9c3b2'
  ctx.beginPath(); ctx.moveTo(0, H)
  for (let xx = 0; xx <= W; xx += 16) ctx.lineTo(xx, base + Math.sin(xx * 0.013 + seed) * 6 + Math.sin(xx * 0.05) * 2)
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill()
}

// The far shore seen from the Moonstone: one continuous low silhouette of
// town and dunes, roofline rising and falling, no gaps; the Mole a dark line.
export function paintFarShore(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.clearRect(0, 0, W, H)
  const r = rng(31)
  const base = H * 0.8
  const x0 = W * 0.05, x1 = W * 0.95
  ctx.fillStyle = '#9ea4a3'
  ctx.beginPath(); ctx.moveTo(x0, base)
  let x = x0, h = H * 0.08
  while (x < x1) {
    const fade = Math.min(1, (x - x0) / (W * 0.12), (x1 - x) / (W * 0.12))
    h += (r() - 0.5) * H * 0.08
    h = Math.max(H * 0.06, Math.min(H * 0.34, h))
    const top = base - h * fade - (r() < 0.05 ? H * 0.12 * fade : 0)
    ctx.lineTo(x, top)
    x += 4 + r() * 16
    ctx.lineTo(x, top)
  }
  ctx.lineTo(x1, base); ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#b5b8b3'
  for (let k = 0; k < 120; k++) ctx.fillRect(x0 + r() * (x1 - x0), base - r() * H * 0.2, 2, 3)
  ctx.fillStyle = '#c4bfae'
  ctx.fillRect(0, base, W, H * 0.12)
  // the Mole: a dark line running out toward the boat side
  ctx.fillStyle = '#5a5f60'
  ctx.fillRect(W * 0.46, base + H * 0.04, W * 0.16, H * 0.035)
  ctx.fillStyle = 'rgba(60,64,66,0.8)'
  for (let k = 0; k < 40; k++) ctx.fillRect(W * 0.46 + r() * W * 0.16, base + H * 0.02, 1.5, H * 0.03)
}

// A leaflet's blank paper, for the far scatter on the Mole (the readable face
// is paintLeafletFace, below).
export function paintLeafletPaper(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.fillStyle = '#e8e0cb'; ctx.fillRect(0, 0, W, H)
  const r = rng(41)
  for (let i = 0; i < 300; i++) { ctx.fillStyle = `rgba(110,90,60,${r() * 0.06})`; ctx.fillRect(r() * W, r() * H, 2 + r() * 8, 2 + r() * 8) }
  ctx.strokeStyle = 'rgba(40,36,30,0.55)'; ctx.lineWidth = 3
  ctx.strokeRect(W * 0.07, H * 0.07, W * 0.86, H * 0.86)
  // a fold across the middle
  ctx.fillStyle = 'rgba(80,70,50,0.12)'; ctx.fillRect(0, H / 2 - 1, W, 2)
}

export const SRGB = THREE.SRGBColorSpace

// The coachroof top: painted canvas over planks. Cream, the seams of the
// cloths, scuffs where feet go, salt dried in rings. 1 px = 4 mm.
export function paintCanvasTop(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rng(53)
  ctx.fillStyle = '#d2c8ad'; ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '120,105,80' : '240,232,212'},${r() * 0.07})`
    ctx.fillRect(r() * W, r() * H, 2 + r() * 10, 1 + r() * 4)
  }
  // the cloths' seams, every 150 px (60 cm), double-stitched
  for (let y = 20; y < H; y += 150) {
    ctx.fillStyle = 'rgba(90,78,58,0.35)'; ctx.fillRect(0, y, W, 3)
    ctx.fillStyle = 'rgba(255,250,235,0.35)'; ctx.fillRect(0, y + 3, W, 2)
    ctx.fillStyle = 'rgba(90,78,58,0.25)'
    for (let x = 0; x < W; x += 9) { ctx.fillRect(x, y - 5, 4, 1); ctx.fillRect(x + 4, y + 8, 4, 1) }
  }
  // scuffs: grey drags where feet and gear have gone
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = r() * H, len = 30 + r() * 120, a = r() * Math.PI
    ctx.strokeStyle = `rgba(80,74,64,${0.06 + r() * 0.1})`; ctx.lineWidth = 3 + r() * 9
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke()
  }
  // salt: pale dried rings
  for (let i = 0; i < 14; i++) {
    const x = r() * W, y = r() * H, rad = 20 + r() * 70
    ctx.strokeStyle = `rgba(250,248,240,${0.18 + r() * 0.2})`; ctx.lineWidth = 2 + r() * 3
    ctx.beginPath(); ctx.ellipse(x, y, rad, rad * (0.5 + r() * 0.5), r() * 3, 0, Math.PI * 2); ctx.stroke()
    ctx.fillStyle = `rgba(250,248,240,${0.05 + r() * 0.06})`; ctx.fill()
  }
}

// ------------------------------------------------------------ Phase 2 surfaces
const TYPE = "'Courier New', Courier, monospace"       // the log book and the newspaper
const SANS = "'Josefin Sans', system-ui, sans-serif"    // the poster's wide tracked sans: the clocks
const HAND = 'Georgia, serif'                            // his words (the Scrap hand)

function paper(ctx, W, H, base = '#e9e0c8', seed = 61, speck = 500) {
  const r = rng(seed)
  ctx.fillStyle = base; ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < speck; i++) { ctx.fillStyle = `rgba(120,96,60,${r() * 0.06})`; ctx.fillRect(r() * W, r() * H, 2 + r() * 9, 2 + r() * 6) }
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75)
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(110,80,40,0.22)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
}
function greek(ctx, x, y, w, h, line = 9, gap = 6, r = rng(7), alpha = 0.4) {
  for (let yy = y; yy < y + h - line; yy += line + gap) {
    const ww = w * (yy + line + gap >= y + h - line ? 0.3 + r() * 0.5 : 0.82 + r() * 0.18)
    ctx.fillStyle = `rgba(40,34,26,${alpha})`; ctx.fillRect(x, yy, ww, line * 0.55)
  }
}

// The German leaflet: a map of the pocket (a stretch of coast, the ground
// held around the town shaded, arrows pressing in) and WE SURROUND YOU.
export async function paintLeafletFace(c, words) {
  await fontsReady(["700 60px 'Oswald'"])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  paper(ctx, W, H, '#e6dcc2', 41, 400)
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillStyle = '#1d1a16'
  ctx.font = `700 ${H * 0.12}px 'Oswald', sans-serif`
  ctx.fillText(words, W / 2, H * 0.13)
  // the map
  const mx = W * 0.1, my = H * 0.26, mw = W * 0.8, mh = H * 0.64
  ctx.strokeStyle = '#2a2520'; ctx.lineWidth = 3; ctx.strokeRect(mx, my, mw, mh)
  ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip()
  // sea along the top, coast running across
  ctx.fillStyle = '#c9c6b6'
  ctx.beginPath(); ctx.moveTo(mx, my)
  for (let x = mx; x <= mx + mw; x += 10) ctx.lineTo(x, my + mh * 0.3 + Math.sin(x * 0.02) * 6 - (x - mx) * 0.03)
  ctx.lineTo(mx + mw, my); ctx.closePath(); ctx.fill()
  // the pocket: a half-ring of ground held against the coast, hatched
  const cx = mx + mw * 0.5, cy = my + mh * 0.32
  ctx.fillStyle = 'rgba(60,52,40,0.25)'
  ctx.beginPath(); ctx.ellipse(cx, cy, mw * 0.28, mh * 0.42, 0, 0, Math.PI); ctx.fill()
  ctx.strokeStyle = '#1d1a16'; ctx.lineWidth = 4
  ctx.beginPath(); ctx.ellipse(cx, cy, mw * 0.28, mh * 0.42, 0, 0, Math.PI); ctx.stroke()
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(29,26,22,0.45)'
  for (let k = -12; k < 12; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 14, cy); ctx.lineTo(cx + k * 14 + 40, cy + mh * 0.4); ctx.stroke() }
  // arrows pressing in from inland
  ctx.fillStyle = '#1d1a16'
  for (const [ax, ay, ang] of [[0.12, 0.85, -0.6], [0.5, 0.97, -Math.PI / 2], [0.88, 0.85, -2.5], [0.2, 0.55, -0.15], [0.8, 0.55, -2.95]]) {
    ctx.save(); ctx.translate(mx + mw * ax, my + mh * ay); ctx.rotate(ang)
    ctx.fillRect(0, -5, 60, 10)
    ctx.beginPath(); ctx.moveTo(78, 0); ctx.lineTo(56, -16); ctx.lineTo(56, 16); ctx.closePath(); ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

// One board for the three clock names, at the heads of their shelves:
// THE MOLE (port), THE AIR (overhead), THE SEA (starboard), as you face forward.
export async function paintShelfBoard(c, clocks) {
  await fontsReady([`600 40px ${SANS}`, `300 40px ${SANS}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rng(73)
  ctx.fillStyle = '#5a2c17'; ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '30,14,6' : '150,90,50'},${0.1 + r() * 0.12})`; ctx.fillRect(r() * W, r() * H, 30 + r() * 160, 1) }
  ctx.strokeStyle = 'rgba(200,170,120,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(8, 8, W - 16, H - 16)
  const order = ['mole', 'air', 'sea']
  ctx.textAlign = 'center'; ctx.fillStyle = '#efe6d2'
  order.forEach((id, i) => {
    const k = clocks.find((x) => x.id === id)
    const x = W * (i + 0.5) / 3
    ctx.font = `600 ${H * 0.3}px ${SANS}`
    ctx.fillText(k.name.split('').join(String.fromCharCode(8202)), x, H * 0.5)
    ctx.font = `300 ${H * 0.2}px ${SANS}`
    ctx.fillStyle = 'rgba(239,230,210,0.75)'
    ctx.fillText(k.span.split('').join(String.fromCharCode(8202)), x, H * 0.82)
    ctx.fillStyle = '#efe6d2'
    if (i) { ctx.fillStyle = 'rgba(200,170,120,0.45)'; ctx.fillRect(W * i / 3 - 1, H * 0.2, 2, H * 0.6); ctx.fillStyle = '#efe6d2' }
  })
}

// The newspaper from the train, folded to the speech: columns of type too
// small to read, and the speech set in its own column, legible. No masthead,
// no headline.
export async function paintNewspaper(c, speech) {
  await fontsReady([`700 30px ${TYPE}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  paper(ctx, W, H, '#ddd6c2', 83, 700)
  const r = rng(9)
  const col = W / 4
  for (let k = 0; k < 4; k++) {
    if (k === 1 || k === 2) continue
    greek(ctx, k * col + 18, 30, col - 36, H - 60, 8, 6, r, 0.35)
  }
  // a rule between the columns
  ctx.fillStyle = 'rgba(40,34,26,0.4)'
  for (let k = 1; k < 4; k++) ctx.fillRect(k * col, 24, 2, H - 48)
  // the speech, across the middle two columns
  const x = col + 26, w = col * 2 - 52
  ctx.fillStyle = '#1e1a14'
  ctx.font = `700 ${Math.round(W * 0.026)}px ${TYPE}`
  const lh = Math.round(W * 0.034)
  let y = 70
  for (const l of wrap(ctx, speech, w)) { ctx.fillText(l, x, y); y += lh }
  greek(ctx, x, y + 20, w, H - y - 60, 8, 6, r, 0.35)
}

// The clipping: George in the local paper. A photo block and columns too small
// to read; nothing legible.
export function paintClipping(c) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  paper(ctx, W, H, '#e2d6b6', 97, 300)
  const r = rng(13)
  // a halftone photo block
  ctx.fillStyle = '#9a9384'; ctx.fillRect(W * 0.08, H * 0.08, W * 0.84, H * 0.42)
  for (let y = H * 0.08; y < H * 0.5; y += 6) for (let x = W * 0.08; x < W * 0.92; x += 6) {
    const d = Math.hypot(x - W * 0.5, y - H * 0.24) / (W * 0.4)
    ctx.fillStyle = `rgba(40,36,30,${Math.max(0, 0.75 - d) * (0.6 + r() * 0.4)})`
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill()
  }
  greek(ctx, W * 0.08, H * 0.56, W * 0.4, H * 0.38, 7, 5, r, 0.4)
  greek(ctx, W * 0.52, H * 0.56, W * 0.4, H * 0.38, 7, 5, r, 0.4)
}

// Farrier's fuel gauge: a dead dial, and his figures and marks in grease
// pencil on the glass and the bezel. Figures and marks only, no words.
export function paintFuelGauge(c) {
  const ctx = c.getContext('2d')
  const W = c.width, R = W / 2
  ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.arc(R, R, R, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = '#d8d4c8'; ctx.lineWidth = 3
  for (let k = 0; k <= 10; k++) {
    const a = Math.PI * (0.75 + k * 0.15)
    ctx.beginPath(); ctx.moveTo(R + Math.cos(a) * R * 0.78, R + Math.sin(a) * R * 0.78); ctx.lineTo(R + Math.cos(a) * R * (k % 5 ? 0.86 : 0.9), R + Math.sin(a) * R * (k % 5 ? 0.86 : 0.9)); ctx.stroke()
  }
  // the needle, stuck
  ctx.strokeStyle = '#e8e2d2'; ctx.lineWidth = 5
  ctx.beginPath(); ctx.moveTo(R, R); ctx.lineTo(R + Math.cos(Math.PI * 0.8) * R * 0.7, R + Math.sin(Math.PI * 0.8) * R * 0.7); ctx.stroke()
  ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.arc(R, R, 8, 0, Math.PI * 2); ctx.fill()
  // grease pencil: a column of falling figures, struck through as they go
  ctx.strokeStyle = 'rgba(240,226,120,0.9)'; ctx.fillStyle = 'rgba(240,226,120,0.9)'
  ctx.lineWidth = 6; ctx.lineCap = 'round'
  ctx.font = `700 ${W * 0.11}px ${HAND}`
  ctx.textAlign = 'left'
  // TODO(lead): these figures are illustrative (the sheet says figures in
  // grease pencil, not which); swap in the film's if you want them exact
  const figs = ['70', '55', '40', '25']
  figs.forEach((f, i) => {
    const x = R + R * 0.08, y = R * 0.55 + i * W * 0.12
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08 + i * 0.03); ctx.fillText(f, 0, 0); ctx.restore()
    if (i < figs.length - 1) { ctx.beginPath(); ctx.moveTo(x - 6, y - W * 0.035); ctx.lineTo(x + W * 0.16, y - W * 0.045); ctx.stroke() }
  })
  // tallies and a ring round the last one
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(R * 0.42 + k * 14, R * 1.38); ctx.lineTo(R * 0.44 + k * 14, R * 1.62); ctx.stroke() }
  ctx.beginPath(); ctx.moveTo(R * 0.38, R * 1.6); ctx.lineTo(R * 0.5 + 60, R * 1.4); ctx.stroke()
  ctx.beginPath(); ctx.ellipse(R + R * 0.22, R * 0.55 + 3 * W * 0.12 - W * 0.035, W * 0.12, W * 0.07, -0.1, 0, Math.PI * 2); ctx.stroke()
}

// The log's first page: its title, typed.
export async function paintLogTitle(c, title) {
  await fontsReady([`700 40px ${TYPE}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  paper(ctx, W, H, '#ece4cd', 23, 300)
  ctx.strokeStyle = 'rgba(80,100,140,0.25)'; ctx.lineWidth = 2
  for (let y = H * 0.18; y < H; y += H * 0.06) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
  ctx.fillStyle = 'rgba(160,40,40,0.35)'; ctx.fillRect(W * 0.12, 0, 2, H)
  ctx.fillStyle = '#1e1a14'; ctx.textAlign = 'center'
  ctx.font = `700 ${W * 0.075}px ${TYPE}`
  const [a, b] = title.split(', ')
  ctx.fillText(a, W / 2, H * 0.42)
  ctx.font = `400 ${W * 0.06}px ${TYPE}`
  ctx.fillText(b || '', W / 2, H * 0.52)
}

// A cast card: one page of the log. The list it is in, the face, the
// character, the actor, the fate; his words on Alex's page.
export async function paintCastCard(c, { person, list, photo, words }) {
  await fontsReady([`700 40px ${TYPE}`, `italic 400 40px ${HAND}`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  paper(ctx, W, H, '#ece4cd', 31 + (person.cast % 50), 300)
  ctx.strokeStyle = 'rgba(80,100,140,0.22)'; ctx.lineWidth = 2
  for (let y = H * 0.56; y < H; y += H * 0.05) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
  ctx.fillStyle = '#5a4f40'; ctx.textAlign = 'left'
  ctx.font = `700 ${W * 0.045}px ${TYPE}`
  ctx.fillText(list.toUpperCase(), W * 0.08, H * 0.06)
  // the face, pasted in, a little sepia
  const px = W * 0.08, py = H * 0.09, pw = W * 0.4, ph = H * 0.4
  ctx.fillStyle = '#cfc4ab'; ctx.fillRect(px - 6, py - 6, pw + 12, ph + 12)
  if (photo) {
    const s = Math.max(pw / photo.width, ph / photo.height)
    const sw = pw / s, sh = ph / s
    ctx.save(); ctx.filter = 'sepia(0.45) contrast(1.05)'
    ctx.drawImage(photo, (photo.width - sw) / 2, Math.max(0, (photo.height - sh) * 0.25), sw, sh, px, py, pw, ph)
    ctx.restore()
  } else { ctx.fillStyle = '#a89d86'; ctx.fillRect(px, py, pw, ph) }
  ctx.fillStyle = '#1e1a14'
  ctx.font = `700 ${W * 0.068}px ${TYPE}`
  let y = py + 40
  for (const l of wrap(ctx, person.character, W * 0.42)) { ctx.fillText(l, W * 0.53, y); y += W * 0.075 }
  ctx.font = `400 ${W * 0.05}px ${TYPE}`
  ctx.fillStyle = '#4a4034'
  for (const l of wrap(ctx, person.actor, W * 0.42)) { ctx.fillText(l, W * 0.53, y + 10); y += W * 0.058 }
  ctx.fillStyle = '#1e1a14'
  ctx.font = `400 ${W * 0.052}px ${TYPE}`
  let fy = H * 0.6
  for (const l of wrap(ctx, person.fate, W * 0.84)) { ctx.fillText(l, W * 0.08, fy); fy += H * 0.05 }
  if (words) {
    ctx.fillStyle = '#22304a'
    ctx.font = `italic 400 ${W * 0.07}px ${HAND}`
    ctx.save(); ctx.translate(W * 0.1, H * 0.9); ctx.rotate(-0.04)
    ctx.fillText(words, 0, 0); ctx.restore()
  }
}

// The game tray on the saloon table: the card showing in the middle, the three
// clocks along the near edge. state: { title, text, pick, answer, correct }.
export async function paintGameTray(c, clocks, state) {
  await fontsReady([`600 40px ${SANS}`, `700 40px ${TYPE}`, `italic 400 40px 'Bodoni Moda'`])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.fillStyle = '#3a1d10'; ctx.fillRect(0, 0, W, H)
  // the card
  const cx = W * 0.14, cy = H * 0.06, cw = W * 0.72, ch = H * 0.56
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(cx + 8, cy + 8, cw, ch)
  ctx.fillStyle = '#ece4cd'; ctx.fillRect(cx, cy, cw, ch)
  ctx.strokeStyle = '#8a7a5c'; ctx.lineWidth = 3; ctx.strokeRect(cx + 10, cy + 10, cw - 20, ch - 20)
  ctx.fillStyle = '#1e1a14'; ctx.textAlign = 'center'
  if (state.text) {
    ctx.font = `700 ${H * 0.07}px ${TYPE}`
    const lines = wrap(ctx, state.text, cw - 60)
    let y = cy + ch / 2 - (lines.length - 1) * H * 0.045
    for (const l of lines) { ctx.fillText(l, W / 2, y); y += H * 0.09 }
  } else {
    ctx.font = `italic 400 ${H * 0.1}px 'Bodoni Moda', serif`
    ctx.fillText(state.title, W / 2, cy + ch * 0.56)
  }
  // the three clocks
  clocks.forEach((k, i) => {
    const x = W * (i + 0.5) / 3, y = H * 0.84
    const isAnswer = state.answer === k.id, isPick = state.pick === k.id
    ctx.fillStyle = isAnswer ? '#6baf8a' : isPick && !state.correct ? '#a3402c' : '#5a2c17'
    ctx.fillRect(x - W * 0.15, y - H * 0.11, W * 0.3, H * 0.2)
    ctx.strokeStyle = 'rgba(220,190,140,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(x - W * 0.15, y - H * 0.11, W * 0.3, H * 0.2)
    ctx.fillStyle = '#f1e8d4'
    ctx.font = `600 ${H * 0.07}px ${SANS}`
    ctx.fillText(k.name.split('').join(String.fromCharCode(8202)), x, y + H * 0.025)
  })
}

// The watch's dial: white enamel, minute ticks, no numerals.
export function paintWatchDial(c) {
  const ctx = c.getContext('2d')
  const W = c.width, R = W / 2
  ctx.fillStyle = '#f2ede0'; ctx.beginPath(); ctx.arc(R, R, R, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = '#1a1a1a'
  for (let k = 0; k < 60; k++) {
    const a = (k / 60) * Math.PI * 2, big = k % 5 === 0
    ctx.lineWidth = big ? 6 : 2
    ctx.beginPath(); ctx.moveTo(R + Math.cos(a) * R * (big ? 0.72 : 0.82), R + Math.sin(a) * R * (big ? 0.72 : 0.82)); ctx.lineTo(R + Math.cos(a) * R * 0.9, R + Math.sin(a) * R * 0.9); ctx.stroke()
  }
  ctx.beginPath(); ctx.arc(R, R * 1.42, R * 0.18, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.stroke()
}

// The record, pinned in the wheelhouse when the house lights are up.
export async function paintRecordNote(c, facts, label) {
  await fontsReady(["600 26px 'Josefin Sans'", '400 30px Georgia'])
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  ctx.fillStyle = '#fbf6c8'; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#b3261e'; ctx.beginPath(); ctx.arc(W / 2, 26, 12, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgba(179,38,30,0.8)'; ctx.font = "600 26px 'Josefin Sans'"; ctx.textAlign = 'left'
  ctx.fillText(label, 36, 74)
  ctx.fillStyle = '#1b1612'; ctx.font = '400 30px Georgia, serif'
  let y = 124
  for (const f of facts) {
    const lines = wrap(ctx, f, W - 90)
    ctx.fillText('·', 30, y)
    for (const l of lines) { ctx.fillText(l, 52, y); y += 38 }
    y += 14
  }
}
