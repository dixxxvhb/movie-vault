// MEMENTO: the room's painted canvases. Every one is painted once, at a
// sensible size, and never repainted on a timer (standard, pilot lesson 8).
// No strings here: anything with letters takes its words from content.js.

const rnd = (seed) => {
  let s = seed >>> 0 || 1
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

// ------------------------------------------------------------------ the lot
// The corrugated wall's colour: pale galvanised metal, chalky where the zinc
// has oxidised, rust bleeding from the seams and the fasteners, dirt splashed
// up along the bottom, a darker band under the eave. 16 m by 4.7 m at 128 px
// a metre; the ribs themselves are geometry (Lot.jsx).
export function paintCorrugated(c, seed = 11) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  const pxm = W / 16
  ctx.fillStyle = '#d3d9da'
  ctx.fillRect(0, 0, W, H)
  // large blotches: chalky oxidation and a few duller patches
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = r() * H, rad = 40 + r() * 200
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    const light = r() < 0.7
    g.addColorStop(0, light ? 'rgba(240,243,240,0.4)' : 'rgba(160,168,170,0.16)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  // a faint blue-grey cast toward the top, where the sky lands on it
  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, 'rgba(176,192,204,0.18)')
  sky.addColorStop(0.5, 'rgba(0,0,0,0)')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)
  // grime in every rib valley (the ribs are 0.1 m apart)
  const rib = pxm * 0.1
  for (let x = 0; x < W; x += rib) {
    ctx.fillStyle = `rgba(70,72,70,${0.035 + r() * 0.03})`
    ctx.fillRect(x + rib * 0.42, 0, rib * 0.16, H)
  }
  // water streaks, light and dark, running down the ribs
  for (let i = 0; i < 260; i++) {
    const x = Math.round((r() * W) / rib) * rib + rib * 0.5
    const y0 = r() * H * 0.7, len = 30 + r() * H * 0.6
    const g = ctx.createLinearGradient(0, y0, 0, y0 + len)
    const dark = r() < 0.6
    g.addColorStop(0, dark ? 'rgba(90,92,88,0.0)' : 'rgba(240,242,238,0.0)')
    g.addColorStop(0.2, dark ? `rgba(90,92,88,${0.08 + r() * 0.1})` : `rgba(240,242,238,${0.1 + r() * 0.12})`)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 2, y0, 2 + r() * 4, len)
  }
  // panel seams every 0.76 m, fasteners on three rows, rust bleeding down
  const seam = pxm * 0.76
  const rows = [0.06, 0.48, 0.86].map((f) => f * H)
  const rust = (x, y, len, a) => {
    const g = ctx.createLinearGradient(0, y, 0, y + len)
    g.addColorStop(0, `rgba(122,62,28,${a})`)
    g.addColorStop(0.35, `rgba(150,86,44,${a * 0.6})`)
    g.addColorStop(1, 'rgba(150,90,50,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 1.5, y, 3 + r() * 5, len)
  }
  for (let x = seam * 0.5; x < W; x += seam) {
    ctx.fillStyle = 'rgba(80,82,80,0.22)'
    ctx.fillRect(x - 1, 0, 2.5, H)
    ctx.fillStyle = 'rgba(245,247,244,0.25)'
    ctx.fillRect(x + 1.5, 0, 1.5, H)
    for (const y of rows) {
      for (const dx of [-rib * 0.5, rib * 2.5]) {
        ctx.fillStyle = 'rgba(70,60,50,0.7)'
        ctx.beginPath(); ctx.arc(x + dx, y, 2.6, 0, Math.PI * 2); ctx.fill()
        if (r() < 0.7) rust(x + dx, y, 20 + r() * 160, 0.25 + r() * 0.35)
      }
    }
    if (r() < 0.55) rust(x, r() * H * 0.3, 80 + r() * 300, 0.18 + r() * 0.25)
  }
  // the horizontal lap where the upper sheets overlap the lower ones
  const lap = H * 0.47
  ctx.fillStyle = 'rgba(60,62,60,0.3)'
  ctx.fillRect(0, lap, W, 3)
  ctx.fillStyle = 'rgba(250,250,246,0.3)'
  ctx.fillRect(0, lap - 3, W, 2)
  for (let x = 0; x < W; x += 8 + r() * 60) if (r() < 0.25) rust(x, lap + 2, 10 + r() * 90, 0.2 + r() * 0.3)
  // a darker band under the eave, gutter drips
  const eave = ctx.createLinearGradient(0, 0, 0, H * 0.12)
  eave.addColorStop(0, 'rgba(70,66,60,0.42)')
  eave.addColorStop(1, 'rgba(70,66,60,0)')
  ctx.fillStyle = eave
  ctx.fillRect(0, 0, W, H * 0.12)
  // dirt splashed up the bottom
  const dirt = ctx.createLinearGradient(0, H, 0, H * 0.8)
  dirt.addColorStop(0, 'rgba(112,96,74,0.75)')
  dirt.addColorStop(0.45, 'rgba(130,112,88,0.32)')
  dirt.addColorStop(1, 'rgba(130,112,88,0)')
  ctx.fillStyle = dirt
  ctx.fillRect(0, H * 0.8, W, H * 0.2)
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = `rgba(${100 + r() * 40},${86 + r() * 30},${66 + r() * 20},${0.15 + r() * 0.35})`
    const y = H - Math.pow(r(), 2.2) * H * 0.22
    ctx.fillRect(r() * W, y, 1 + r() * 3, 1 + r() * 3)
  }
}

// The lot's gravel: small stones, grey and tan, each with a sliver of
// shadow under it, packed dirt between, a few bigger pebbles. Tiles (the
// stones wrap at the edges), about 1.6 m a tile.
export function paintGravel(c, seed = 61) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.fillStyle = '#a79f91'
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 900; i++) {
    const x = r() * W, y = r() * H, rad = 10 + r() * 50
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, r() < 0.5 ? 'rgba(150,138,118,0.25)' : 'rgba(196,190,178,0.25)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  const stone = (x, y, rx, ry, a, v, tint) => {
    for (const [dx, dy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) {
      ctx.fillStyle = 'rgba(40,34,26,0.35)'
      ctx.beginPath(); ctx.ellipse(x + dx + rx * 0.25, y + dy + ry * 0.4, rx, ry, a, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = `rgb(${v + tint},${v + tint * 0.4},${v - tint * 0.3})`
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, rx, ry, a, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = 'rgba(255,255,250,0.18)'
      ctx.beginPath(); ctx.ellipse(x + dx - rx * 0.25, y + dy - ry * 0.3, rx * 0.45, ry * 0.35, a, 0, Math.PI * 2); ctx.fill()
    }
  }
  for (let i = 0; i < 5200; i++) {
    const rx = 1.5 + Math.pow(r(), 2.2) * 7, ry = rx * (0.6 + r() * 0.4)
    stone(r() * W, r() * H, rx, ry, r() * 3, 120 + r() * 90, (r() - 0.4) * 22)
  }
  for (let i = 0; i < 60; i++) stone(r() * W, r() * H, 9 + r() * 9, 6 + r() * 6, r() * 3, 130 + r() * 70, (r() - 0.3) * 20)
}

// The warehouse inside the doorway: rough boards in the dark.
export function paintBoards(c, seed = 5) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.fillStyle = '#2a2420'
  ctx.fillRect(0, 0, W, H)
  const n = 9
  for (let i = 0; i < n; i++) {
    const x = (i / n) * W
    const v = 34 + r() * 26
    ctx.fillStyle = `rgb(${v + 8},${v + 2},${v - 4})`
    ctx.fillRect(x + 2, 0, W / n - 4, H)
    for (let k = 0; k < 40; k++) {
      ctx.fillStyle = `rgba(0,0,0,${0.08 + r() * 0.12})`
      ctx.fillRect(x + 4 + r() * (W / n - 8), r() * H, 1, 20 + r() * 120)
    }
  }
}

// The picture in a Polaroid: a dim warm image, the warehouse boards, sun
// from a window, a dark shape on the floor. Nothing graphic, nothing legible.
export function paintPolaroidPicture(c, seed = 3) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#4a3b2c')
  bg.addColorStop(0.6, '#3a2d22')
  bg.addColorStop(1, '#2a2119')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  // boards
  for (let i = 0; i < 7; i++) {
    const x = (i / 7) * W
    ctx.fillStyle = `rgba(${90 + r() * 30},${70 + r() * 20},${50 + r() * 10},0.35)`
    ctx.fillRect(x + 3, 0, W / 7 - 6, H * 0.62)
    ctx.fillStyle = 'rgba(0,0,0,0.3)'
    ctx.fillRect(x, 0, 3, H * 0.62)
  }
  // the floor
  ctx.fillStyle = 'rgba(70,56,42,0.8)'
  ctx.fillRect(0, H * 0.62, W, H * 0.38)
  // sun from a high window, falling across the floor
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const sun = ctx.createLinearGradient(W * 0.9, 0, W * 0.35, H)
  sun.addColorStop(0, 'rgba(190,150,96,0.5)')
  sun.addColorStop(1, 'rgba(190,150,96,0)')
  ctx.fillStyle = sun
  ctx.beginPath()
  ctx.moveTo(W * 0.72, 0); ctx.lineTo(W * 0.98, 0); ctx.lineTo(W * 0.72, H); ctx.lineTo(W * 0.3, H)
  ctx.closePath(); ctx.fill()
  ctx.restore()
  // a dark shape on the floor
  ctx.fillStyle = 'rgba(18,14,12,0.82)'
  ctx.beginPath()
  ctx.ellipse(W * 0.5, H * 0.8, W * 0.26, H * 0.06, -0.08, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(W * 0.3, H * 0.77, W * 0.07, H * 0.05, 0.2, 0, Math.PI * 2)
  ctx.fill()
  // the chemistry: soft cold shadows, warm centre, a darker rim
  const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.75)
  vg.addColorStop(0, 'rgba(0,0,0,0)')
  vg.addColorStop(1, 'rgba(10,22,24,0.55)')
  ctx.fillStyle = vg
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = `rgba(255,240,220,${r() * 0.05})`
    ctx.fillRect(r() * W, r() * H, 1, 1)
  }
}

// A small lettered badge (car livery): chrome caps on transparent.
export async function paintBadge(c, text, font) {
  try { await document.fonts.load(font) } catch { /* fall back */ }
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.font = font
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const g = ctx.createLinearGradient(0, 0, 0, c.height)
  g.addColorStop(0, '#f4f6f6')
  g.addColorStop(0.5, '#9ea4a6')
  g.addColorStop(1, '#e6e9e9')
  ctx.fillStyle = g
  ctx.fillText(text, c.width / 2, c.height / 2 + 2)
}

// A soft round glow (light pools, lamp halos).
export function paintGlow(c) {
  const ctx = c.getContext('2d')
  const W = c.width
  const g = ctx.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.45)')
  g.addColorStop(0.7, 'rgba(255,255,255,0.1)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, W)
}

// A weed blade's alpha (a tapering stalk with a few side blades).
export function paintTuft(c, seed = 9) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.clearRect(0, 0, W, H)
  for (let i = 0; i < 26; i++) {
    const x0 = W * (0.3 + r() * 0.4), lean = (r() - 0.5) * W * 0.7, h = H * (0.45 + r() * 0.55)
    const v = 120 + r() * 60
    ctx.strokeStyle = `rgb(${v * 0.82},${v * 0.78},${v * 0.48})`
    ctx.lineWidth = 1.5 + r() * 2.5
    ctx.beginPath()
    ctx.moveTo(x0, H)
    ctx.quadraticCurveTo(x0 + lean * 0.3, H - h * 0.6, x0 + lean, H - h)
    ctx.stroke()
  }
}

// ------------------------------------------------------------------ the room
// Worn motel carpet for the whole floor (4 m by 6.5 m): a small repeating
// lattice, flattened paths where people walk, a stain or two, dust along the
// walls. Painted once at 256 px a metre.
export function paintCarpet(c, seed = 21) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  const pxm = W / 4
  ctx.fillStyle = '#5b5143'
  ctx.fillRect(0, 0, W, H)
  const P = pxm * 0.16
  for (let y = 0; y < H + P; y += P) {
    for (let x = 0; x < W + P; x += P) {
      const ox = (Math.floor(y / P) % 2) * P * 0.5
      // a teal diamond lattice
      ctx.strokeStyle = 'rgba(66,92,88,0.55)'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.moveTo(x + ox, y - P * 0.5); ctx.lineTo(x + ox + P * 0.5, y); ctx.lineTo(x + ox, y + P * 0.5); ctx.lineTo(x + ox - P * 0.5, y)
      ctx.closePath(); ctx.stroke()
      // a rust-gold dot in each
      ctx.fillStyle = 'rgba(138,104,64,0.7)'
      ctx.beginPath(); ctx.arc(x + ox, y, P * 0.09, 0, Math.PI * 2); ctx.fill()
    }
  }
  // the pile: fine noise
  for (let i = 0; i < 60000; i++) {
    const v = r()
    ctx.fillStyle = v < 0.5 ? `rgba(20,16,12,${r() * 0.16})` : `rgba(200,186,160,${r() * 0.08})`
    ctx.fillRect(r() * W, r() * H, 1.2, 1.2)
  }
  // worn paths (room-local metres: x -2..2 -> 0..W; the canvas top lands at
  // the window end once the floor plane is laid down, so z -3.25 -> 0)
  const P2 = (x, z) => [(x + 2) * pxm, (z + 3.25) * pxm]
  const path = (pts, w, a) => {
    ctx.save()
    ctx.strokeStyle = `rgba(170,158,134,${a})`
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.filter = `blur(${Math.round(w * 0.35)}px)`
    ctx.lineWidth = w
    ctx.beginPath()
    pts.forEach(([x, z], i) => { const [px, py] = P2(x, z); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py) })
    ctx.stroke()
    ctx.restore()
  }
  path([[0.85, 3.1], [0.75, 1.5], [0.6, -0.3], [0.45, -1.9]], pxm * 0.55, 0.22)
  path([[0.8, 2.6], [-0.4, 2.2], [-1.3, 1.8]], pxm * 0.4, 0.16)
  path([[0.6, 0.6], [-0.2, 0.62], [-1.3, 0.74]], pxm * 0.32, 0.12)
  // stains
  for (const [x, z, rad] of [[-0.6, -1.65, 0.18], [1.1, 0.2, 0.12], [0.2, -2.0, 0.22]]) {
    const [px, py] = P2(x, z)
    const g = ctx.createRadialGradient(px, py, 0, px, py, rad * pxm)
    g.addColorStop(0, 'rgba(40,28,16,0.32)')
    g.addColorStop(0.8, 'rgba(40,28,16,0.18)')
    g.addColorStop(1, 'rgba(40,28,16,0)')
    ctx.fillStyle = g
    ctx.fillRect(px - rad * pxm, py - rad * pxm, rad * pxm * 2, rad * pxm * 2)
  }
  // dust along the walls
  const edge = pxm * 0.18
  for (const [x, y, w, h, gx0, gy0, gx1, gy1] of [
    [0, 0, edge, H, 0, 0, edge, 0], [W - edge, 0, edge, H, W, 0, W - edge, 0],
    [0, 0, W, edge, 0, 0, 0, edge], [0, H - edge, W, edge, 0, H, 0, H - edge],
  ]) {
    const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1)
    g.addColorStop(0, 'rgba(30,24,18,0.35)')
    g.addColorStop(1, 'rgba(30,24,18,0)')
    ctx.fillStyle = g
    ctx.fillRect(x, y, w, h)
  }
}

// A popcorn ceiling: thousands of little lumps, lit from nowhere in
// particular. Colour and bump from the same canvas.
export function paintPopcorn(c, seed = 31) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.fillStyle = '#cfc9bd'
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 16000; i++) {
    const x = r() * W, y = r() * H, rad = 0.8 + r() * 2.6
    const v = r()
    ctx.fillStyle = v < 0.45 ? `rgba(236,232,222,${0.45 + r() * 0.4})` : `rgba(150,144,132,${0.25 + r() * 0.35})`
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill()
  }
  // a water stain, because there always is one
  const g = ctx.createRadialGradient(W * 0.3, H * 0.6, 0, W * 0.3, H * 0.6, W * 0.22)
  g.addColorStop(0, 'rgba(150,120,70,0.1)')
  g.addColorStop(0.85, 'rgba(150,120,70,0.16)')
  g.addColorStop(1, 'rgba(150,120,70,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
}

// The quilted polyester spread: rows of rounded puffs, the stitching sunk
// between them, a synthetic sheen on the tops. Colour and bump in one.
export function paintQuilt(c, seed = 41) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.fillStyle = '#4f6c97'
  ctx.fillRect(0, 0, W, H)
  const cw = W / 4, ch = H / 5
  for (let row = -1; row < 6; row++) {
    const ox = (row % 2) * cw * 0.5
    for (let col = -1; col < 5; col++) {
      const cx = col * cw + ox + cw / 2, cy = row * ch + ch / 2
      const g = ctx.createRadialGradient(cx - cw * 0.08, cy - ch * 0.12, 2, cx, cy, Math.max(cw, ch) * 0.62)
      g.addColorStop(0, 'rgba(160,186,222,0.85)')
      g.addColorStop(0.45, 'rgba(104,136,182,0.6)')
      g.addColorStop(1, 'rgba(46,64,96,0.0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.ellipse(cx, cy, cw * 0.56, ch * 0.6, 0, 0, Math.PI * 2); ctx.fill()
    }
  }
  // the stitch lines: wavy, sunk
  ctx.strokeStyle = 'rgba(28,40,64,0.55)'
  ctx.lineWidth = 2
  for (let row = 0; row <= 5; row++) {
    ctx.beginPath()
    for (let x = 0; x <= W; x += 4) {
      const y = row * ch + Math.sin((x / W) * Math.PI * 8 + row * Math.PI) * ch * 0.18
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
    }
    ctx.stroke()
  }
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`
    ctx.fillRect(r() * W, r() * H, 1, 1)
  }
}

// The sheers: near white, a fine vertical weave, slow light and dark folds.
export function paintSheer(c, seed = 51) {
  const ctx = c.getContext('2d')
  const W = c.width, H = c.height
  const r = rnd(seed)
  ctx.fillStyle = '#f4f2ec'
  ctx.fillRect(0, 0, W, H)
  for (let x = 0; x < W; x++) {
    const fold = 0.5 + 0.5 * Math.sin(x / W * Math.PI * 18 + Math.sin(x * 0.03) * 1.5)
    ctx.fillStyle = `rgba(150,146,136,${0.04 + fold * 0.12})`
    ctx.fillRect(x, 0, 1, H)
  }
  for (let i = 0; i < W; i += 2) {
    ctx.fillStyle = `rgba(255,255,255,${r() * 0.1})`
    ctx.fillRect(i, 0, 1, H)
  }
  // the hem
  ctx.fillStyle = 'rgba(160,154,142,0.25)'
  ctx.fillRect(0, H - 10, W, 6)
}
