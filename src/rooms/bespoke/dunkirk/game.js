// DUNKIRK: Three Clocks, the game, as pure logic (no three, no React), so the
// table (Game.jsx) and the check script (scripts/check_dunkirk.mjs) share it.
//
// A deck of the nine moments, shuffled. One at a time: put it on its clock.
// A wrong answer shows where it belongs. After nine, the round is done and
// the clock hands on the bulkhead meet. Start again: a fresh shuffle.
//
//   const g = createGame(GAME.moments)   g.state: 'idle' | 'playing' | 'done'
//   g.start()            deal a shuffled deck, first card up
//   g.answer('sea')      -> { correct, answer, card } (the card it judged)
//   g.next()             turn the next card (or finish)
//   g.current()          the card showing, or null

export function shuffle(list, rand = Math.random) {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function createGame(moments, rand = Math.random) {
  const g = {
    state: 'idle', deck: [], index: 0, right: 0, wrong: 0, last: null, rounds: 0,
    start() {
      g.deck = shuffle(moments, rand)
      g.index = 0; g.right = 0; g.wrong = 0; g.last = null
      g.state = 'playing'
      g.rounds++
      return g.current()
    },
    current() { return g.state === 'playing' ? g.deck[g.index] || null : null },
    answer(clock) {
      const card = g.current()
      if (!card || g.last) return null
      const correct = card.clock === clock
      if (correct) g.right++; else g.wrong++
      g.last = { card, pick: clock, correct, answer: card.clock }
      return g.last
    },
    next() {
      if (g.state !== 'playing') return null
      g.last = null
      g.index++
      if (g.index >= g.deck.length) { g.state = 'done'; return null }
      return g.current()
    },
  }
  return g
}
