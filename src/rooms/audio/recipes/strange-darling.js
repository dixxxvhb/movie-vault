// Strange Darling's own room recipe: the motel room: an ice machine's hum
// down the hall, the buzz of the red sign through the glass, and a low tone
// held a little too long, that waits.
import { drone, noiseWash, chime } from './kit.js'

export function start(ctx, master) {
  const hall = noiseWash(ctx, master, { color: 'brown', lfoRate: 0.07, gain: 0.02, cutoff: 700 })
  const sign = drone(ctx, master, { freqs: [120, 240], detuneCents: 4, gain: 0.006, cutoff: 900 })
  const bed = drone(ctx, master, { freqs: [55, 58.3], detuneCents: 10, gain: 0.018, cutoff: 260 })
  let stopped = false
  const timers = []
  function later(fn, ms) { timers.push(setTimeout(() => { if (!stopped) fn() }, ms)) }

  function creak() {
    chime(ctx, master, { freqs: [900, 1350], gain: 0.005, decay: 0.5 })
    later(creak, 10000 + Math.random() * 16000)
  }
  later(creak, 6000)

  return function stop() {
    stopped = true
    timers.forEach(clearTimeout)
    hall.stop()
    sign.stop()
    bed.stop()
  }
}
