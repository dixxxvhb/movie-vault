import { makePaintedTexture } from '../../kit/paint.js'
import { paintPolaroidPicture } from './mementoTextures.js'

// MEMENTO: the two Polaroids that are plain DOM over the canvas (a portal
// would land behind WebGL). Both are driven by timers and frames together,
// so they also finish in a pane that is not painting.
//
//   polaroidClose()      THE THRESHOLD. A white Polaroid border closes in over
//                        the view (the view becomes the picture, the thick
//                        margin at the bottom), then the picture drains of
//                        colour and fades to the milky grey of an undeveloped
//                        print, about 0.8 s.
//   decorateArrivalCard  THE ARRIVAL CARD. Handed to the kit's ArrivalCard as
//                        its `decorate` prop: the kit draws the kicker and the
//                        title and gives us its element; this puts a Polaroid
//                        in behind them (z-index -1 inside the card's own
//                        stacking context) so they sit on its bottom border,
//                        and fades its picture out to white, counting painted
//                        frames.

// A Polaroid's proportions (mm): an 88 by 107 card, a 79 mm square picture,
// 4.5 mm at the sides, 6 at the top, the rest at the bottom.
const CARD_W = 88, CARD_H = 107, PIC = 79, SIDE = 4.5, TOP = 6
const PAPER = '#f2efe7'
const MILK = 'rgb(172,175,169)'

export function polaroidClose({ closeMs = 380, drainAt = 260, drainMs = 800 } = {}) {
  const W = window.innerWidth, H = window.innerHeight
  const Hc = Math.min(H * 0.84, (W * 0.84 * CARD_H) / CARD_W)
  const k = Hc / CARD_H
  const Wc = CARD_W * k, side = SIDE * k, top = TOP * k, pic = PIC * k, bottom = Hc - top - pic
  // the picture sits centred on the screen, where the view was
  const left = W / 2 - Wc / 2, cardTop = H / 2 - top - pic / 2
  const s0 = Math.max(W / pic, H / pic) * 1.08
  const ox = side + pic / 2, oy = top + pic / 2

  const el = document.createElement('div')
  el.setAttribute('aria-hidden', 'true')
  el.style.cssText = 'position:fixed;inset:0;z-index:1850;pointer-events:none;overflow:hidden'
  const card = document.createElement('div')
  card.style.cssText = `position:absolute;left:${left}px;top:${cardTop}px;width:${Wc}px;height:${Hc}px;box-sizing:border-box;` +
    `border-style:solid;border-color:${PAPER};border-width:${top}px ${side}px ${bottom}px ${side}px;` +
    `box-shadow:0 0 0 200vmax #0b0b0a, 0 10px 40px rgba(0,0,0,0.55);transform-origin:${ox}px ${oy}px;` +
    `transform:scale(${s0});transition:transform ${closeMs}ms cubic-bezier(.22,.7,.25,1)`
  const hole = document.createElement('div')
  hole.style.cssText = 'position:absolute;inset:0;backdrop-filter:grayscale(0) contrast(1);-webkit-backdrop-filter:grayscale(0);' +
    `background-color:rgba(172,175,169,0);transition:backdrop-filter ${Math.round(drainMs * 0.55)}ms linear, background-color ${drainMs}ms ease-in`
  card.appendChild(hole)
  el.appendChild(card)
  document.body.appendChild(el)

  const timers = []
  const close = () => { card.style.transform = 'scale(1)' }
  const drain = () => {
    hole.style.backdropFilter = 'grayscale(1) contrast(0.85) brightness(1.05)'
    hole.style.webkitBackdropFilter = 'grayscale(1) contrast(0.85) brightness(1.05)'
    hole.style.backgroundColor = MILK
  }
  const raf = requestAnimationFrame(() => requestAnimationFrame(close))
  timers.push(setTimeout(close, 60))
  timers.push(setTimeout(drain, drainAt))
  return {
    remove() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); el.remove() },
  }
}

// The arrival card's Polaroid: ArrivalCard's `decorate(el, parts)`. Returns a
// cleanup.
//   fadeAt, fadeMs   ms of painted, shown time before the picture starts to
//                    go white, and how long it takes
export function decorateArrivalCard(host, parts, { fadeAt = 700, fadeMs = 2600 } = {}) {
  if (!host || !parts) return () => {}
  const textCard = parts.card
  const kick = parts.kicker, title = parts.title

  const pol = document.createElement('div')
  pol.setAttribute('aria-hidden', 'true')
  pol.style.cssText = `position:absolute;z-index:-1;background:${PAPER};opacity:0;transition:opacity 600ms ease-in;` +
    'box-shadow:0 18px 50px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(0,0,0,0.05);transform-origin:50% 60%'
  const picBox = document.createElement('div')
  picBox.style.cssText = 'position:absolute;overflow:hidden;background:#2a211a'
  const tex = makePaintedTexture(512, 512, paintPolaroidPicture)
  const canvas = tex.image
  canvas.style.cssText = 'width:100%;height:100%;display:block'
  const white = document.createElement('div')
  white.style.cssText = 'position:absolute;inset:0;background:#f4f2ec;opacity:0'
  picBox.appendChild(canvas)
  picBox.appendChild(white)
  pol.appendChild(picBox)
  host.insertBefore(pol, host.firstChild)

  // lay the Polaroid out so the kicker and the title sit on its bottom
  // border, then slide the kit's words (and the print with them) down so
  // the whole print, not just its border, sits in the middle of the screen
  let shift = 0
  const layout = () => {
    if (!kick || !title) return
    const a = kick.getBoundingClientRect(), b = title.getBoundingClientRect()
    if (!b.height) return
    const aTop = a.top - shift, bBottom = b.bottom - shift
    const pad = Math.max(8, b.height * 0.2)
    const border = (bBottom + pad) - (aTop - pad)
    const k = border / (CARD_H - TOP - PIC)
    const Wc = CARD_W * k, Hc = CARD_H * k
    const top0 = (bBottom + pad) - Hc
    shift = Math.max(0, window.innerHeight / 2 - (top0 + Hc / 2))
    textCard.style.transform = `translateY(${shift}px)`
    const cx = (a.left + a.right + b.left + b.right) / 4
    pol.style.left = cx - Wc / 2 + 'px'
    pol.style.top = top0 + shift + 'px'
    pol.style.width = Wc + 'px'
    pol.style.height = Hc + 'px'
    picBox.style.left = SIDE * k + 'px'
    picBox.style.top = TOP * k + 'px'
    picBox.style.width = PIC * k + 'px'
    picBox.style.height = PIC * k + 'px'
  }
  layout()

  // shown once the kit's card is; from then, count only painted frames
  let raf = 0, last = 0, shown = 0, on = false, done = false
  const tick = (now) => {
    if (done || !host.isConnected) { tex.dispose(); return }
    if (!on) {
      layout()
      if (textCard && textCard.style.opacity === '1') { on = true; last = now; pol.style.opacity = '1' }
    } else {
      shown += Math.min(50, now - last)
      last = now
      const f = Math.max(0, Math.min(1, (shown - fadeAt) / fadeMs))
      white.style.opacity = String(f * f * (3 - 2 * f))
      // it floats, barely
      pol.style.transform = `translateY(${Math.sin(shown / 900) * 3}px) rotate(${-1.4 + Math.sin(shown / 1400) * 0.4}deg)`
    }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  window.addEventListener('resize', layout)
  return () => {
    done = true
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', layout)
    pol.remove()
    tex.dispose()
  }
}
