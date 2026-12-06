// DUNKIRK's sound (docs/films/dunkirk.md, "The sound"). Pure synthesis, no
// recorded film audio.
//
// The engine has no positional audio, so each place is a bus, crossfaded when
// the walker moves (as recipes/basterds.js does):
//   mole       wind, surf on the beach, water at the piles, gulls, a far crowd,
//              distant guns (low, spaced), a very low rising pad
//   outside    aboard the Moonstone, out on deck: sea wash along the hull, the
//              wind of her way, the engine below
//   inside     the engine and the hull creaking, close
//   the tick   a pocket watch, in both scenes, never stopping
// Aboard, everything outside runs through one lowpass: open on deck, closer in
// the wheelhouse, muffled in the saloon.
//
// The room talks to this file only through window events:
//   dunkirk:zone      {zone, scene}   the walker moved (Dunkirk.jsx)
//   dunkirk:spitfire  {scene, dur}    a pass began (Sea.jsx SpitfirePass)
//   dunkirk:glide     {phase, at}     the event (Glide.jsx): the tick quickens, a
//                                     Shepard tone climbs and is cut, a cheer far
//                                     off, the engine stops, wind only, Nimrod's
//                                     chords under, then the engine and tick return
import { noiseWash, drone, pluck, chime, noiseBuffer, safeStopAll, safeDisconnectAll } from './kit.js'

const XF = 1.0 / 3            // setTargetAtTime constant: ~95% there in 1 s
const CUTOFF = { foredeck: 9000, cockpit: 9000, wheelhouse: 2600, saloon: 520 }
const INSIDE = { foredeck: 0.25, cockpit: 0.3, wheelhouse: 0.75, saloon: 1 }

// Surf: brown noise whose level rolls in and out on a slow wave.
function surf(ctx, out, { gain = 0.05, period = 7.5, cutoff = 1100 } = {}) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, 6, 'brown'); src.loop = true
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff
  const g = ctx.createGain(); g.gain.value = gain * 0.4
  const lfo = ctx.createOscillator(); lfo.frequency.value = 1 / period
  const lg = ctx.createGain(); lg.gain.value = gain * 0.6
  const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 1 / (period * 0.37)
  const lg2 = ctx.createGain(); lg2.gain.value = cutoff * 0.4
  lfo.connect(lg); lg.connect(g.gain); lfo2.connect(lg2); lg2.connect(lp.frequency)
  src.connect(lp); lp.connect(g); g.connect(out)
  src.start(); lfo.start(); lfo2.start()
  return { stop() { safeStopAll([src, lfo, lfo2]); safeDisconnectAll([src, lp, g, lfo, lg, lfo2, lg2]) } }
}

// A far crowd: band-passed pink noise, barely there.
function crowd(ctx, out, { gain = 0.02, centre = 420 } = {}) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, 6, 'pink'); src.loop = true
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = centre; bp.Q.value = 0.8
  const g = ctx.createGain(); g.gain.value = gain
  src.connect(bp); bp.connect(g); g.connect(out); src.start()
  return { stop() { safeStopAll([src]); safeDisconnectAll([src, bp, g]) } }
}

// The engine: a low putter, a noisy thump chopped at the firing rate.
function engine(ctx, out, { gain = 0.05, rate = 8.5, pitch = 46 } = {}) {
  const level = ctx.createGain(); level.gain.value = 1; level.connect(out)
  out = level
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = pitch
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220
  const gate = ctx.createGain(); gate.gain.value = gain * 0.35
  const chop = ctx.createOscillator(); chop.type = 'square'; chop.frequency.value = rate
  const depth = ctx.createGain(); depth.gain.value = gain * 0.3
  chop.connect(depth); depth.connect(gate.gain)
  o.connect(lp); lp.connect(gate); gate.connect(out)
  o.start(); chop.start()
  return { level: level.gain, stop() { safeStopAll([o, chop]); safeDisconnectAll([o, lp, gate, chop, depth, level]) } }
}

// The glide's chords: Nimrod's opening harmony as analysed (E-flat major,
// I, IV6, I6, V7, I), voiced here and played as a slow string pad: two
// detuned saws per note through a soft lowpass. Synthesised, no recording.
const NIMROD = [
  [77.78, 116.54, 196.0, 311.13, 466.16],     // I    E-flat
  [130.81, 207.65, 311.13, 415.3, 523.25],    // IV6  A-flat over C
  [98.0, 155.56, 233.08, 311.13, 392.0],      // I6   E-flat over G
  [116.54, 174.61, 207.65, 293.66, 349.23],   // V7   B-flat seven
  [77.78, 116.54, 196.0, 311.13, 392.0],      // I    E-flat
]
function chords(ctx, out, t0, { gain = 0.028, each = 2.6 } = {}) {
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.3
  lp.connect(out)
  const nodes = [lp]
  NIMROD.forEach((chord, i) => {
    const s = t0 + i * each, e = s + each + 1.2
    chord.forEach((f, j) => {
      for (const det of [-6, 5]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det
        const g = ctx.createGain(); g.gain.value = 0
        const amp = gain / (1 + j * 0.25)
        g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(amp, s + 0.9)
        g.gain.setValueAtTime(amp, s + each - 0.2); g.gain.linearRampToValueAtTime(0, e)
        o.connect(g); g.connect(lp); o.start(Math.max(ctx.currentTime, s)); o.stop(e + 0.05)
        nodes.push(o, g)
      }
    })
  })
  const end = t0 + NIMROD.length * each + 1.5
  setTimeout(() => safeDisconnectAll(nodes), Math.max(0, (end - ctx.currentTime) * 1000 + 300))
}

// A far cheer off the Mole: a swell of band-passed noise.
function cheer(ctx, out, t0, gain = 0.05) {
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, 9, 'white')
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 950; bp.Q.value = 0.7
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0)
  g.gain.linearRampToValueAtTime(gain, t0 + 2); g.gain.setValueAtTime(gain, t0 + 4); g.gain.linearRampToValueAtTime(0.0001, t0 + 8.5)
  src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(out)
  src.start(Math.max(ctx.currentTime, t0)); src.stop(t0 + 9)
  setTimeout(() => safeDisconnectAll([src, bp, lp, g]), Math.max(0, (t0 + 9.5 - ctx.currentTime) * 1000))
}

// A timber creak: a resonant band of noise bending in pitch.
function creak(ctx, out, gain = 0.03) {
  const t = ctx.currentTime
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, 1.2, 'white')
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 18
  const f0 = 240 + Math.random() * 260
  bp.frequency.setValueAtTime(f0, t); bp.frequency.linearRampToValueAtTime(f0 * (0.7 + Math.random() * 0.6), t + 0.9)
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.25); g.gain.linearRampToValueAtTime(0.0001, t + 1.0)
  src.connect(bp); bp.connect(g); g.connect(out); src.start(t); src.stop(t + 1.1)
  setTimeout(() => safeDisconnectAll([src, bp, g]), 1600)
}

// Water slapping a pile: a short low burst.
function slap(ctx, out, gain = 0.05) {
  const t = ctx.currentTime
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, 0.5, 'brown')
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420 + Math.random() * 300
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
  src.connect(lp); lp.connect(g); g.connect(out); src.start(t); src.stop(t + 0.45)
  setTimeout(() => safeDisconnectAll([src, lp, g]), 900)
}

// A gull: two or three falling cries.
function gull(ctx, out, gain = 0.018) {
  const n = 2 + Math.floor(Math.random() * 2)
  for (let i = 0; i < n; i++) {
    const t = ctx.currentTime + i * (0.32 + Math.random() * 0.1)
    const o = ctx.createOscillator(); o.type = 'triangle'
    const f = 1500 + Math.random() * 300
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.62, t + 0.24)
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 2
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(gain, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26)
    o.connect(bp); bp.connect(g); g.connect(out); o.start(t); o.stop(t + 0.3)
    setTimeout(() => safeDisconnectAll([o, bp, g]), 1500)
  }
}

// A distant gun: a low thud that rolls off.
function thud(ctx, out, gain = 0.09) {
  const t = ctx.currentTime
  const o = ctx.createOscillator(); o.type = 'sine'
  o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.9)
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6)
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, 1.8, 'brown')
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 160
  const ng = ctx.createGain(); ng.gain.setValueAtTime(0.0001, t)
  ng.gain.exponentialRampToValueAtTime(gain * 0.7, t + 0.05); ng.gain.exponentialRampToValueAtTime(0.0001, t + 1.8)
  o.connect(g); g.connect(out); src.connect(lp); lp.connect(ng); ng.connect(out)
  o.start(t); o.stop(t + 1.7); src.start(t); src.stop(t + 1.9)
  setTimeout(() => safeDisconnectAll([o, g, src, lp, ng]), 2500)
}

// A Spitfire going over: a filtered engine drone that swells to its closest
// point and falls away, its pitch dropping through it (the doppler).
function spitfire(ctx, out, { dur = 10, gain = 0.05, peakAt = 0.5 } = {}) {
  const t = ctx.currentTime
  const o1 = ctx.createOscillator(); o1.type = 'sawtooth'
  const o2 = ctx.createOscillator(); o2.type = 'sawtooth'
  const f = 96
  o1.frequency.setValueAtTime(f * 1.07, t); o1.frequency.setValueAtTime(f * 1.07, t + dur * peakAt * 0.8)
  o1.frequency.linearRampToValueAtTime(f * 0.93, t + dur * Math.min(0.98, peakAt * 1.25))
  o2.frequency.setValueAtTime(f * 2.02 * 1.07, t); o2.frequency.setValueAtTime(f * 2.02 * 1.07, t + dur * peakAt * 0.8)
  o2.frequency.linearRampToValueAtTime(f * 2.02 * 0.93, t + dur * Math.min(0.98, peakAt * 1.25))
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(380, t)
  lp.frequency.linearRampToValueAtTime(1300, t + dur * peakAt); lp.frequency.linearRampToValueAtTime(320, t + dur)
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + dur * peakAt); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out)
  o1.start(t); o2.start(t); o1.stop(t + dur + 0.1); o2.stop(t + dur + 0.1)
  setTimeout(() => safeDisconnectAll([o1, o2, lp, g]), (dur + 0.6) * 1000)
}

// The rising pad: stacked sines an octave apart, each fading in at the bottom
// as the top one fades out, so the climb never arrives. Very low.
function risingPad(ctx, out, { gain = 0.008, base = 82.4, period = 30 } = {}) {
  const bus = ctx.createGain(); bus.gain.value = gain; bus.connect(out)
  const OCT = 3
  const voices = Array.from({ length: OCT }, () => {
    const o = ctx.createOscillator(); o.type = 'sine'
    const g = ctx.createGain(); g.gain.value = 0
    o.connect(g); g.connect(bus); o.start()
    return { o, g }
  })
  const t0 = ctx.currentTime
  const id = setInterval(() => {
    const phase = ((ctx.currentTime - t0) / period) % 1
    voices.forEach((v, i) => {
      const p = (phase + i / OCT) % 1
      v.o.frequency.setTargetAtTime(base * Math.pow(2, p * OCT), ctx.currentTime, 0.05)
      v.g.gain.setTargetAtTime(Math.sin(Math.PI * p), ctx.currentTime, 0.05)
    })
  }, 60)
  return { stop() { clearInterval(id); voices.forEach((v) => { safeStopAll([v.o]); safeDisconnectAll([v.o, v.g]) }); safeDisconnectAll([bus]) } }
}

// contract: (ctx, master) -> stop()
export function start(ctx, master) {
  const mk = (to = master) => { const g = ctx.createGain(); g.gain.value = 0; g.connect(to); return g }
  const mole = mk()
  // aboard: one lowpass over everything outside, an inside bus beside it
  const muffle = ctx.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 9000; muffle.Q.value = 0.4
  muffle.connect(master)
  const outside = mk(muffle)
  const inside = mk()
  const beds = []

  // the Mole
  beds.push(noiseWash(ctx, mole, { color: 'brown', gain: 0.035, cutoff: 650, lfoRate: 0.07 }))   // wind
  beds.push(surf(ctx, mole, { gain: 0.05, period: 7.5, cutoff: 1000 }))                          // surf on the beach
  beds.push(crowd(ctx, mole, { gain: 0.016, centre: 380 }))                                     // a far crowd
  beds.push(risingPad(ctx, mole, { gain: 0.007 }))                                              // the very low climb
  // aboard, out on deck
  const wash = ctx.createGain(); wash.gain.value = 1; wash.connect(outside)
  beds.push(surf(ctx, wash, { gain: 0.045, period: 5.2, cutoff: 1600 }))                        // sea along the hull
  beds.push(noiseWash(ctx, outside, { color: 'brown', gain: 0.022, cutoff: 900, lfoRate: 0.11 })) // the wind of her way
  const engOut = engine(ctx, outside, { gain: 0.03 })
  beds.push(engOut)
  // aboard, close
  const engIn = engine(ctx, inside, { gain: 0.05, pitch: 44 })
  beds.push(engIn)
  beds.push(drone(ctx, inside, { freqs: [55], detuneCents: 4, gain: 0.012, cutoff: 160 }))

  let zone = window.__dunkirkZone || 'mole'
  let scene = window.__dunkirkScene || (zone === 'mole' ? 'arrival' : 'room')
  const apply = (instant) => {
    const tc = instant ? 0.05 : XF
    const now = ctx.currentTime
    const room = scene === 'room'
    mole.gain.setTargetAtTime(room ? 0 : 1, now, tc)
    outside.gain.setTargetAtTime(room ? 1 : 0, now, tc)
    inside.gain.setTargetAtTime(room ? (INSIDE[zone] ?? 0.3) : 0, now, tc)
    muffle.frequency.setTargetAtTime(room ? (CUTOFF[zone] ?? 9000) : 9000, now, tc)
  }
  apply(true)

  let stopped = false
  const timers = []
  const every = (lo, hi, fn) => {
    const go = () => { if (stopped) return; fn(); timers.push(setTimeout(go, lo + Math.random() * (hi - lo))) }
    timers.push(setTimeout(go, lo * 0.3 + Math.random() * lo))
  }
  // the tick: a pocket watch, a tick and a tock, everywhere, always; in the
  // glide it quickens, falls silent while she drifts, then comes back slow
  let tock = false
  let glideAt = -1                      // ctx time the glide began, or -1
  const glideT = () => (glideAt < 0 ? -1 : ctx.currentTime - glideAt)
  const tickLoop = () => {
    if (stopped) return
    const t = glideT()
    let next = 500
    if (t >= 0 && t < 16) next = 500 - (360 * t) / 16
    const quiet = t >= 16 && t < 30
    if (!quiet) { tock = !tock; pluck(ctx, master, { freq: tock ? 2250 : 2650, gain: t >= 0 && t < 16 ? 0.03 : 0.022, decay: 0.045 }) }
    timers.push(setTimeout(tickLoop, next))
  }
  timers.push(setTimeout(tickLoop, 400))
  // the Mole's accents
  every(900, 2600, () => slap(ctx, mole, 0.03 + Math.random() * 0.03))
  every(9000, 22000, () => gull(ctx, mole))
  every(16000, 36000, () => thud(ctx, mole, 0.06 + Math.random() * 0.04))
  // aboard: the hull talks, a bell taps now and then with the roll
  every(3000, 8000, () => creak(ctx, inside, 0.025 + Math.random() * 0.02))
  every(5000, 11000, () => creak(ctx, outside, 0.012))
  every(30000, 60000, () => chime(ctx, outside, { freqs: [1180, 2360, 3540], gain: 0.012, decay: 2.2 }))

  const onZone = (e) => {
    const z = e.detail?.zone, s = e.detail?.scene
    if (!z) return
    zone = z
    const jumped = s && s !== scene
    if (s) scene = s
    apply(jumped)
  }
  const onSpit = (e) => {
    const d = e.detail || {}
    if (d.scene === 'room') spitfire(ctx, outside, { dur: Math.min(20, d.dur || 12), gain: 0.06, peakAt: 0.45 })
    else spitfire(ctx, mole, { dur: Math.min(24, d.dur || 18), gain: 0.018, peakAt: 0.5 })
  }
  // THE GLIDE (Glide.jsx timeline). Everything is scheduled on the audio clock
  // from the moment it began; `at` lets a check start it part way through.
  let glideNodes = []
  const onGlide = (e) => {
    const d = e.detail || {}
    if (d.phase !== 'start') return
    const at = d.at || 0
    glideAt = ctx.currentTime - at
    const T = (s) => Math.max(ctx.currentTime, glideAt + s)
    // the rising tone: a Shepard tone, louder and quicker, cut dead at 16 s
    const toneBus = ctx.createGain(); toneBus.gain.value = 0; toneBus.connect(master)
    const tone = risingPad(ctx, toneBus, { gain: 1, base: 110, period: 9 })
    toneBus.gain.setValueAtTime(0, T(0)); toneBus.gain.linearRampToValueAtTime(0.03, T(14))
    toneBus.gain.setValueAtTime(0.03, T(15.95)); toneBus.gain.linearRampToValueAtTime(0, T(16))
    glideNodes.push(tone, toneBus)
    timers.push(setTimeout(() => { tone.stop(); safeDisconnectAll([toneBus]) }, Math.max(0, (glideAt + 17 - ctx.currentTime) * 1000)))
    if (at < 12) cheer(ctx, outside, T(11), 0.05)
    // the engine stops at 16 s, the sea goes quiet but the wind, then all of it back
    for (const p of [engOut.level, engIn.level, wash.gain]) {
      p.cancelScheduledValues(ctx.currentTime)
      p.setValueAtTime(p.value, ctx.currentTime)
      p.setValueAtTime(1, T(16)); p.linearRampToValueAtTime(p === wash.gain ? 0.3 : 0, T(17.5))
      p.setValueAtTime(p === wash.gain ? 0.3 : 0, T(30)); p.linearRampToValueAtTime(1, T(34))
    }
    if (at < 33) chords(ctx, master, T(20), { gain: 0.028, each: 2.6 })
    timers.push(setTimeout(() => { glideAt = -1 }, Math.max(0, (glideAt + 40 - ctx.currentTime) * 1000)))
  }
  window.addEventListener('dunkirk:zone', onZone)
  window.addEventListener('dunkirk:spitfire', onSpit)
  window.addEventListener('dunkirk:glide', onGlide)

  return function stop() {
    stopped = true
    timers.forEach(clearTimeout)
    window.removeEventListener('dunkirk:zone', onZone)
    window.removeEventListener('dunkirk:spitfire', onSpit)
    window.removeEventListener('dunkirk:glide', onGlide)
    glideNodes.forEach((n) => { try { n.stop ? n.stop() : n.disconnect() } catch { /* gone */ } })
    beds.forEach((b) => b.stop())
    setTimeout(() => safeDisconnectAll([mole, outside, inside, muffle, wash]), 1200)
  }
}
