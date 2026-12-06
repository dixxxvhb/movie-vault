// Wind River's own room recipe: Cory's kitchen at night: the wind leaning on
// the window, a space heater ticking as it cools, and a low thin tone under
// both, like cold air in a pipe. Quiet; nothing arrives.
import { drone, noiseWash, chime } from './kit.js'

export function start(ctx, master) {
  const wind = noiseWash(ctx, master, { color: 'white', lfoRate: 0.07, gain: 0.02, cutoff: 600 })
  const bed = drone(ctx, master, { freqs: [49, 73.4], detuneCents: 8, gain: 0.016, cutoff: 260 })
  let stopped = false
  const timers = []
  function later(fn, ms) { timers.push(setTimeout(() => { if (!stopped) fn() }, ms)) }

  function tick() {
    chime(ctx, master, { freqs: [1800, 2700], gain: 0.006, decay: 0.1 })
    later(tick, 5000 + Math.random() * 9000)
  }
  later(tick, 3000)

  return function stop() {
    stopped = true
    timers.forEach(clearTimeout)
    wind.stop()
    bed.stop()
  }
}
