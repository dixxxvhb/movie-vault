// Arlington Road's own room recipe: the living room at dusk: a quiet
// suburban street through the glass, a far lawnmower or car passing, the
// refrigerator down the hall, and a low unease under it that does not move.
import { drone, noiseWash, chime } from './kit.js'

export function start(ctx, master) {
  const street = noiseWash(ctx, master, { color: 'brown', lfoRate: 0.05, gain: 0.018, cutoff: 600 })
  const bed = drone(ctx, master, { freqs: [61.7, 92.5], detuneCents: 7, gain: 0.016, cutoff: 270 })
  let stopped = false
  const timers = []
  function later(fn, ms) { timers.push(setTimeout(() => { if (!stopped) fn() }, ms)) }

  function pass() {
    chime(ctx, master, { freqs: [400, 600], gain: 0.004, decay: 1.4 })
    later(pass, 12000 + Math.random() * 20000)
  }
  later(pass, 7000)

  return function stop() {
    stopped = true
    timers.forEach(clearTimeout)
    street.stop()
    bed.stop()
  }
}
