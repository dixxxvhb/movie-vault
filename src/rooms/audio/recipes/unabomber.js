// Unabomber's own room recipe: the cabin: wind in the pines outside, a stove
// ticking as it settles, and now and then a single typewriter strike, dry and
// close, with a long silence after it.
import { drone, noiseWash, chime } from './kit.js'

export function start(ctx, master) {
  const pines = noiseWash(ctx, master, { color: 'brown', lfoRate: 0.05, gain: 0.024, cutoff: 800 })
  const bed = drone(ctx, master, { freqs: [58.3, 87.3], detuneCents: 6, gain: 0.014, cutoff: 240 })
  let stopped = false
  const timers = []
  function later(fn, ms) { timers.push(setTimeout(() => { if (!stopped) fn() }, ms)) }

  function strike() {
    chime(ctx, master, { freqs: [3000, 4400], gain: 0.007, decay: 0.08 })
    later(strike, 7000 + Math.random() * 16000)
  }
  later(strike, 5000)

  return function stop() {
    stopped = true
    timers.forEach(clearTimeout)
    pines.stop()
    bed.stop()
  }
}
