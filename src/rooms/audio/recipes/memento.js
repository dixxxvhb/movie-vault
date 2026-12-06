// MEMENTO's sound (docs/films/memento.md, "The sound"). Pure synthesis, no
// recorded film audio.
//
// The engine has no positional audio, so each place is a bus, crossfaded when
// the walker moves (as recipes/dunkirk.js does):
//   lot     dry wind, cicadas in the heat, a far freeway hush, the Jaguar's
//           engine ticking as it cools (slowing over a minute, then starting
//           again), the sheet flapping in the high window, a fly passing, a
//           car going by on the road (when the lot's car crosses)
//   room    the wall unit's hum and rattle, traffic hush through the window,
//           a low drone, and now and then a swell played backwards (it rises
//           to a sudden stop). The table end sits closer to the window, the
//           vanity end closer to the bathroom's dead air.
//           Now and then the phone rings, twice, and stops.
//   event    the Polaroid motor whirr, a pad that resolves from a cold chord
//            to a warm one as the colour comes up, then falls away as it
//            drains; the one ring at the end
//
// The room talks to this file only through window events:
//   memento:zone       {zone, scene}   the walker moved (Memento.jsx)
//   memento:car        {dur}           a car began to cross the road (Lot.jsx)
//   memento:whirr                      a print coming out (the card, the camera, the event)
//   memento:threshold  {to}            the Polaroid closing in or the door
//   memento:line       {on}            the handset lifted or put back (the line)
//   memento:ring       {count}         ring the phone (the event's one ring)
//   memento:event      {phase}         'start' (the pad comes in cold, resolves warm), 'drain'
// and it tells the room when the phone rings (memento:ringing), so the
// handset can rattle in its cradle.
import { noiseWash, drone, pluck, swellReverse, noiseBuffer, safeStopAll, safeDisconnectAll } from './kit.js'

const XF = 1.0 / 3            // setTargetAtTime constant: ~95% there in 1 s
const TRAFFIC = { table: 1.0, room: 0.55, vanity: 0.35 }
const HUM = { table: 0.8, room: 1.0, vanity: 0.6 }

// Cicadas: band-passed noise, chattering fast, swelling and falling away in
// long waves, two insects out of step.
function cicadas(ctx, out, { gain = 0.012, centre = 5200, rate = 46, period = 11 } = {}) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, 4, 'white'); src.loop = true
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = centre; bp.Q.value = 6
  const amp = ctx.createGain(); amp.gain.value = 0
  const chat = ctx.createOscillator(); chat.type = 'square'; chat.frequency.value = rate
  const chatG = ctx.createGain(); chatG.gain.value = 0.5
  const swell = ctx.createGain(); swell.gain.value = gain * 0.5
  const lfo = ctx.createOscillator(); lfo.frequency.value = 1 / period
  const lfoG = ctx.createGain(); lfoG.gain.value = gain * 0.5
  chat.connect(chatG); chatG.connect(amp.gain)
  lfo.connect(lfoG); lfoG.connect(swell.gain)
  src.connect(bp); bp.connect(amp); amp.connect(swell); swell.connect(out)
  src.start(); chat.start(); lfo.start()
  return { stop() { safeStopAll([src, chat, lfo]); safeDisconnectAll([src, bp, amp, chat, chatG, swell, lfo, lfoG]) } }
}

// A far hush (the freeway, the traffic outside): pink noise, low-passed.
function hush(ctx, out, { gain = 0.02, cutoff = 520 } = {}) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, 6, 'brown'); src.loop = true
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff
  const g = ctx.createGain(); g.gain.value = gain
  src.connect(lp); lp.connect(g); g.connect(out); src.start()
  return { stop() { safeStopAll([src]); safeDisconnectAll([src, lp, g]) } }
}

// The wall unit: a mains hum and its harmonic, a fan's noise, and a rattle
// chopped at the compressor's beat.
function wallUnit(ctx, out, { gain = 0.03 } = {}) {
  const level = ctx.createGain(); level.gain.value = 1; level.connect(out)
  const hum = drone(ctx, level, { freqs: [60, 120], detuneCents: 2, gain: gain * 0.5, cutoff: 260 })
  const fan = noiseWash(ctx, level, { color: 'brown', gain: gain * 0.7, cutoff: 1300, lfoRate: 0.21 })
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, 2, 'white'); src.loop = true
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 3
  const gate = ctx.createGain(); gate.gain.value = 0
  const chop = ctx.createOscillator(); chop.type = 'square'; chop.frequency.value = 9.1
  const depth = ctx.createGain(); depth.gain.value = gain * 0.12
  chop.connect(depth); depth.connect(gate.gain)
  src.connect(bp); bp.connect(gate); gate.connect(level)
  src.start(); chop.start()
  return {
    level: level.gain,
    stop() { hum.stop(); fan.stop(); safeStopAll([src, chop]); safeDisconnectAll([src, bp, gate, chop, depth, level]) },
  }
}

// The Jaguar's engine cooling: ticks, quick at first, slowing over a minute,
// then a rest, then it starts again.
function engineTicks(ctx, out, isStopped) {
  let t = 0, timer = 0
  const step = () => {
    if (isStopped()) return
    const k = Math.min(1, t / 60)
    pluck(ctx, out, { freq: 3100 + Math.random() * 900, gain: 0.02 * (1 - k * 0.6), decay: 0.03 })
    const gap = 250 + k * k * 4200 + Math.random() * 300
    t += gap / 1000
    if (t > 70) { t = 0; timer = setTimeout(step, 9000 + Math.random() * 6000); return }
    timer = setTimeout(step, gap)
  }
  timer = setTimeout(step, 1200)
  return { stop() { clearTimeout(timer) } }
}

// The sheet in the high window: a soft cloth flap, a few in a row.
function flap(ctx, out, gain = 0.02) {
  const n = 1 + Math.floor(Math.random() * 3)
  for (let i = 0; i < n; i++) {
    const t = ctx.currentTime + i * (0.16 + Math.random() * 0.12)
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, 0.3, 'white')
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700 + Math.random() * 500; bp.Q.value = 0.8
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(gain, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22)
    src.connect(bp); bp.connect(g); g.connect(out); src.start(t); src.stop(t + 0.3)
    setTimeout(() => safeDisconnectAll([src, bp, g]), 1200)
  }
}

// A fly going past: a buzzing tone that wavers, swells and passes.
function fly(ctx, out, gain = 0.012) {
  const t = ctx.currentTime, dur = 1.6 + Math.random() * 1.4
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 190 + Math.random() * 40
  const vib = ctx.createOscillator(); vib.frequency.value = 7 + Math.random() * 5
  const vibG = ctx.createGain(); vibG.gain.value = 14
  vib.connect(vibG); vibG.connect(o.frequency)
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1.2
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(bp); bp.connect(g); g.connect(out)
  o.start(t); vib.start(t); o.stop(t + dur + 0.05); vib.stop(t + dur + 0.05)
  setTimeout(() => safeDisconnectAll([o, vib, vibG, bp, g]), (dur + 0.4) * 1000)
}

// A car going by on the road: a swell of road noise that opens up as it
// passes and closes as it goes.
function carBy(ctx, out, dur = 9, gain = 0.03) {
  const t = ctx.currentTime
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, dur + 0.5, 'brown')
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'
  lp.frequency.setValueAtTime(260, t); lp.frequency.linearRampToValueAtTime(1500, t + dur * 0.5); lp.frequency.linearRampToValueAtTime(240, t + dur)
  const o = ctx.createOscillator(); o.type = 'triangle'
  o.frequency.setValueAtTime(92, t); o.frequency.setValueAtTime(92, t + dur * 0.45); o.frequency.linearRampToValueAtTime(76, t + dur * 0.6)
  const og = ctx.createGain(); og.gain.value = 0.25
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(lp); o.connect(og); og.connect(lp); lp.connect(g); g.connect(out)
  src.start(t); o.start(t); src.stop(t + dur + 0.1); o.stop(t + dur + 0.1)
  setTimeout(() => safeDisconnectAll([src, lp, o, og, g]), (dur + 0.6) * 1000)
}

// The Polaroid camera pushing a print out: a small motor and its gears,
// rising and stopping with a click.
function whirr(ctx, out, gain = 0.05) {
  const t = ctx.currentTime, dur = 0.95
  const o = ctx.createOscillator(); o.type = 'sawtooth'
  o.frequency.setValueAtTime(130, t); o.frequency.linearRampToValueAtTime(175, t + 0.15); o.frequency.setValueAtTime(175, t + dur * 0.8); o.frequency.linearRampToValueAtTime(120, t + dur)
  const teeth = ctx.createOscillator(); teeth.type = 'square'; teeth.frequency.value = 62
  const tg = ctx.createGain(); tg.gain.value = 0.5
  const am = ctx.createGain(); am.gain.value = 0.5
  teeth.connect(tg); tg.connect(am.gain)
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 1.1
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, dur + 0.1, 'white')
  const ng = ctx.createGain(); ng.gain.value = 0.25
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.06); g.gain.setValueAtTime(gain, t + dur * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(am); src.connect(ng); ng.connect(am); am.connect(bp); bp.connect(g); g.connect(out)
  o.start(t); teeth.start(t); src.start(t); o.stop(t + dur + 0.05); teeth.stop(t + dur + 0.05); src.stop(t + dur + 0.05)
  // the click as the print clears the rollers
  pluck(ctx, out, { freq: 2600, gain: gain * 0.8, decay: 0.04 })
  setTimeout(() => pluck(ctx, out, { freq: 1900, gain: gain * 0.9, decay: 0.05 }), dur * 1000)
  setTimeout(() => safeDisconnectAll([o, teeth, tg, am, bp, src, ng, g]), (dur + 0.5) * 1000)
}

// The phone's bell: an electronic warble, two tones trilled fast, for about
// a second; `count` rings with a pause between.
function ring(ctx, out, count = 2, gain = 0.05) {
  for (let k = 0; k < count; k++) {
    const t = ctx.currentTime + k * 2.2, dur = 1.2
    const a = ctx.createOscillator(); a.type = 'triangle'; a.frequency.value = 940
    const b = ctx.createOscillator(); b.type = 'triangle'; b.frequency.value = 1180
    const trill = ctx.createOscillator(); trill.type = 'square'; trill.frequency.value = 18
    const ga = ctx.createGain(); ga.gain.value = 0.5
    const gb = ctx.createGain(); gb.gain.value = 0.5
    const inv = ctx.createGain(); inv.gain.value = -0.5
    trill.connect(ga.gain); trill.connect(inv); inv.connect(gb.gain)
    const env = ctx.createGain(); env.gain.setValueAtTime(0.0001, t)
    env.gain.linearRampToValueAtTime(gain, t + 0.03); env.gain.setValueAtTime(gain, t + dur - 0.05); env.gain.linearRampToValueAtTime(0.0001, t + dur)
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1050; bp.Q.value = 0.9
    a.connect(ga); b.connect(gb); ga.connect(bp); gb.connect(bp); bp.connect(env); env.connect(out)
    for (const o of [a, b, trill]) { o.start(t); o.stop(t + dur + 0.05) }
    setTimeout(() => safeDisconnectAll([a, b, trill, ga, gb, inv, env, bp]), (k * 2.2 + dur + 0.4) * 1000)
  }
}

// The line: the hum of an open line in the handset, low and steady.
function line(ctx, out) {
  const g = ctx.createGain(); g.gain.value = 0; g.connect(out)
  const a = ctx.createOscillator(); a.frequency.value = 350
  const b = ctx.createOscillator(); b.frequency.value = 440
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900
  const hiss = ctx.createBufferSource(); hiss.buffer = noiseBuffer(ctx, 2, 'white'); hiss.loop = true
  const hg = ctx.createGain(); hg.gain.value = 0.15
  a.connect(lp); b.connect(lp); hiss.connect(hg); hg.connect(lp); lp.connect(g)
  a.start(); b.start(); hiss.start()
  g.gain.setTargetAtTime(0.014, ctx.currentTime, 0.08)
  return { stop() { g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => { safeStopAll([a, b, hiss]); safeDisconnectAll([a, b, lp, hiss, hg, g]) }, 400) } }
}

// The event's pad: a cold chord (a bare, high-ish cluster) crossfading into a
// warm one (a low major chord) over the develop, held, then falling away.
const COLD = [196.0, 246.94, 293.66, 369.99]       // a cold G with a raised fourth
const WARM = [130.81, 164.81, 196.0, 261.63]       // C major, low and open
function pad(ctx, out) {
  const bus = ctx.createGain(); bus.gain.value = 0; bus.connect(out)
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(bus)
  const mk = (freqs) => {
    const g = ctx.createGain(); g.gain.value = 0; g.connect(lp)
    const oscs = freqs.flatMap((f) => [-5, 5].map((d) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(g); o.start(); return o }))
    return { g, oscs }
  }
  const cold = mk(COLD), warm = mk(WARM)
  const t = ctx.currentTime
  bus.gain.setTargetAtTime(0.022, t, 0.8)
  cold.g.gain.setValueAtTime(0.5, t); cold.g.gain.setValueAtTime(0.5, t + 1.5); cold.g.gain.linearRampToValueAtTime(0, t + 7.5)
  warm.g.gain.setValueAtTime(0, t + 1.5); warm.g.gain.linearRampToValueAtTime(0.5, t + 7.5)
  return {
    drain() { const n = ctx.currentTime; bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n); bus.gain.linearRampToValueAtTime(0, n + 10) },
    stop() { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.2); setTimeout(() => { safeStopAll([...cold.oscs, ...warm.oscs]); safeDisconnectAll([...cold.oscs, ...warm.oscs, cold.g, warm.g, lp, bus]) }, 1500) },
  }
}

// contract: (ctx, master) -> stop()
export function start(ctx, master) {
  const mk = (to = master) => { const g = ctx.createGain(); g.gain.value = 0; g.connect(to); return g }
  const lot = mk()
  const room = mk()
  const traffic = mk(room)
  const beds = []
  let stopped = false
  const timers = []

  // the lot
  beds.push(noiseWash(ctx, lot, { color: 'brown', gain: 0.03, cutoff: 820, lfoRate: 0.05 }))     // dry wind
  beds.push(cicadas(ctx, lot, { gain: 0.011, centre: 5200, rate: 46, period: 11 }))
  beds.push(cicadas(ctx, lot, { gain: 0.007, centre: 6100, rate: 52, period: 17 }))
  beds.push(hush(ctx, lot, { gain: 0.018, cutoff: 480 }))                                         // the freeway, far
  beds.push(engineTicks(ctx, lot, () => stopped))                                                 // the Jaguar cooling
  // the room
  const unit = wallUnit(ctx, room, { gain: 0.03 })
  beds.push(unit)
  beds.push(hush(ctx, traffic, { gain: 0.016, cutoff: 420 }))                                     // traffic through the glass
  beds.push(drone(ctx, room, { freqs: [41.2, 61.8], detuneCents: 5, gain: 0.02, cutoff: 240 }))  // the low drone

  let zone = window.__mementoZone || 'lot'
  let scene = window.__mementoScene || (zone === 'lot' ? 'arrival' : 'room')
  const apply = (instant) => {
    const tc = instant ? 0.05 : XF
    const now = ctx.currentTime
    const inRoom = scene === 'room'
    lot.gain.setTargetAtTime(inRoom ? 0 : 1, now, tc)
    room.gain.setTargetAtTime(inRoom ? 1 : 0, now, tc)
    traffic.gain.setTargetAtTime(TRAFFIC[zone] ?? 0.55, now, tc)
    unit.level.setTargetAtTime(HUM[zone] ?? 1, now, tc)
  }
  apply(true)

  const every = (lo, hi, fn) => {
    const go = () => { if (stopped) return; fn(); timers.push(setTimeout(go, lo + Math.random() * (hi - lo))) }
    timers.push(setTimeout(go, lo * 0.3 + Math.random() * lo))
  }
  // the lot's accents
  every(4000, 11000, () => flap(ctx, lot, 0.012 + Math.random() * 0.01))
  every(14000, 30000, () => fly(ctx, lot))
  // the room's: a swell played backwards, rare; the phone, now and then,
  // twice, then it stops
  every(26000, 58000, () => swellReverse(ctx, room, { freq: 90 + Math.random() * 40, dur: 2.4 + Math.random(), gain: 0.05 }))
  every(70000, 140000, () => {
    if (scene !== 'room' || lineOn) return
    ring(ctx, room, 2, 0.045)
    window.dispatchEvent(new CustomEvent('memento:ringing'))
    timers.push(setTimeout(() => window.dispatchEvent(new CustomEvent('memento:ringing')), 2200))
  })

  const onZone = (e) => {
    const z = e.detail?.zone, s = e.detail?.scene
    if (!z) return
    zone = z
    const jumped = s && s !== scene
    if (s) scene = s
    apply(jumped)
  }
  const onCar = (e) => carBy(ctx, lot, Math.min(14, e.detail?.dur || 9), 0.028)
  const onWhirr = () => whirr(ctx, master, 0.05)
  let lineOn = null
  const onLine = (e) => {
    if (e.detail?.on) { if (!lineOn) lineOn = line(ctx, master) }
    else if (lineOn) { lineOn.stop(); lineOn = null }
  }
  const onRing = (e) => ring(ctx, master, e.detail?.count || 1, 0.05)
  let eventPad = null
  const onEvent = (e) => {
    const ph = e.detail?.phase
    if (ph === 'start') { if (eventPad) eventPad.stop(); eventPad = pad(ctx, master) }
    if (ph === 'drain' && eventPad) { const p = eventPad; p.drain(); timers.push(setTimeout(() => { p.stop(); if (eventPad === p) eventPad = null }, 10500)) }
  }
  window.addEventListener('memento:zone', onZone)
  window.addEventListener('memento:car', onCar)
  window.addEventListener('memento:whirr', onWhirr)
  window.addEventListener('memento:line', onLine)
  window.addEventListener('memento:ring', onRing)
  window.addEventListener('memento:event', onEvent)

  return function stop() {
    stopped = true
    timers.forEach(clearTimeout)
    window.removeEventListener('memento:zone', onZone)
    window.removeEventListener('memento:car', onCar)
    window.removeEventListener('memento:whirr', onWhirr)
    window.removeEventListener('memento:line', onLine)
    window.removeEventListener('memento:ring', onRing)
    window.removeEventListener('memento:event', onEvent)
    if (lineOn) lineOn.stop()
    if (eventPad) eventPad.stop()
    beds.forEach((b) => b.stop())
    setTimeout(() => safeDisconnectAll([lot, room, traffic]), 1200)
  }
}
