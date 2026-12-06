// MEMENTO: Story Order, the game, as pure logic (no three, no React), so the
// vanity counter (Game.jsx) and the check (scripts/check_memento.mjs) share it.
//
// Five Polaroids dealt face up from the pool of thirteen moments, shuffled on
// the counter. Tap them in the order they happen in the story. A wrong tap
// shakes, and the one that should have come next lifts. When all five are
// done they slide into a row. Deal again: five more.
//
//   const g = createGame(GAME.pool)   g.state: 'idle' | 'playing' | 'done'
//   g.deal()          five moments, laid out shuffled: [{ text, order, slot }]
//   g.tap(slot)       -> { correct, slot, want } (want: the slot that was due)
//   g.next()          the slot that is due now, or null when done
//   g.answer()        the dealt slots in story order (what a right game taps)

export function shuffle(list, rand = Math.random) {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function createGame(pool, { hand = 5, rand = Math.random } = {}) {
  const g = {
    state: 'idle', cards: [], done: [], wrong: 0, rounds: 0,
    deal() {
      // pick five moments, keep their story order, then lay them out shuffled
      const picked = shuffle(pool.map((text, order) => ({ text, order })), rand).slice(0, hand)
      const laid = shuffle(picked, rand).map((c, slot) => ({ ...c, slot }))
      g.cards = laid
      g.done = []
      g.wrong = 0
      g.state = 'playing'
      g.rounds++
      return g.cards
    },
    answer() { return g.cards.slice().sort((a, b) => a.order - b.order).map((c) => c.slot) },
    next() {
      if (g.state !== 'playing') return null
      const due = g.answer().find((s) => !g.done.includes(s))
      return due ?? null
    },
    tap(slot) {
      if (g.state !== 'playing' || g.done.includes(slot)) return null
      const want = g.next()
      if (slot !== want) { g.wrong++; return { correct: false, slot, want } }
      g.done.push(slot)
      if (g.done.length === g.cards.length) g.state = 'done'
      return { correct: true, slot, want }
    },
  }
  return g
}
