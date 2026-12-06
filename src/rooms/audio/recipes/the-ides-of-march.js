// The Ides of March's own room recipe: the war room after hours: the building's
// air handling, a far phone ringing once in a dark corridor, and a low held
// brass-ish pair of notes that never resolve.
import { drone, noiseWash, chime } from './kit.js'

export function start(ctx, master) {
  const air = noiseWash(ctx, master, { color: 'brown', lfoRate: 0.06, gain: 0.02, cutoff: 650 })
  const bed = drone(ctx, master, { freqs: [65.4, 98], detuneCents: 9, gain: 0.018, cutoff: 320 })
  let stopped = false
  const timers = []
  function later(fn, ms) { timers.push(setTimeout(() => { if (!stopped) fn() }, ms)) }

  function phone() {
    chime(ctx, master, { freqs: [1320, 1760], gain: 0.006, decay: 0.7 })
    later(phone, 14000 + Math.random() * 18000)
  }
  later(phone, 8000)

  return function stop() {
    stopped = true
    timers.forEach(clearTimeout)
    air.stop()
    bed.stop()
  }
}
