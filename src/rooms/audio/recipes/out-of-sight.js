// Out of Sight's own room recipe: the hotel bar: a low room murmur, glass set
// down on wood now and then, and a lazy two-note bass bed, warm and unhurried.
import { drone, noiseWash, chime } from './kit.js'

export function start(ctx, master) {
  const room = noiseWash(ctx, master, { color: 'brown', lfoRate: 0.09, gain: 0.022, cutoff: 750 })
  const bed = drone(ctx, master, { freqs: [73.4, 110], detuneCents: 5, gain: 0.014, cutoff: 280 })
  let stopped = false
  const timers = []
  function later(fn, ms) { timers.push(setTimeout(() => { if (!stopped) fn() }, ms)) }

  function glass() {
    chime(ctx, master, { freqs: [2200, 3300], gain: 0.008, decay: 0.15 })
    later(glass, 7000 + Math.random() * 13000)
  }
  later(glass, 3500)

  return function stop() {
    stopped = true
    timers.forEach(clearTimeout)
    room.stop()
    bed.stop()
  }
}
