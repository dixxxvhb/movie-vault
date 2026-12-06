# Dunkirk (2017)

Built to `docs/VAULT-TWO-SCENE-STANDARD.md`. Score 10.0, #1 of 82, tied with Memento. His second
10.0 ever. The only 10 on the wall that still had a template room (the Mole, `configs.js`).
Sheet written 2026-12-06.

**The feeling:** the clock never stops ticking, and then the little boats come out of the haze.
His key for it is `awe`. Three timelines of different lengths folding into one evacuation;
what he loved most was watching them blend ("a horrific but stunning mona lisa being painted").
So the Room is the place where the three clocks meet.

References, vendored by `npm run data` from `data/stills.json` into `public/stills/dunkirk/`
(reference only; a room may also use them as images):
`arrival` the Mole packed with helmets, from above · `mole` the Mole and its ship · `bolton`
Bolton at the Mole rail, smoke behind · `beach` the queues running into the sea · `queues` the
beach lines, two men walking · `room` the Moonstone bow-on, three Spitfires over her · `boats`
the Moonstone and Spitfires, wider · `deck` Peter and George by the wheelhouse door · `hull` George
on deck, MOONSTONE on the bow · `peter` Peter at the cabin · `glide` the Spitfire gliding at
sunset, prop stopped · `leaflets` the opening street, leaflets falling.

Cast with faces: `CAST_ROOMS` now includes `dunkirk`; 30 headshots in `public/cast/`.

---

## Arrival: the Mole

- **Place:** the East Mole at Dunkirk, 1940, a grey morning. A long timber breakwater out into
  the Channel: a plank walkway with rails both sides on timber piles, the sea on both sides
  well below.
- **Reference stills:** `arrival` (packed helmets down the walkway), `mole`, `bolton`. Vista:
  `beach`, `queues`.
- **Hero frame (from spawn):** you stand at the landward head of the Mole at eye height,
  looking out to sea along it. The walkway runs ahead into haze. Two files of soldiers in
  helmets queue down the left side facing the sea, packed tight near you and thinning into
  the haze. Far down on the right, the grey hull of a hospital ship moored alongside. On the
  left, beyond the rail, the beach curves away with long dark lines of men queued from the
  dunes into the surf. On the left horizon, two black smoke columns from the burning town lean
  across a low white sky. Palette from the poster: steel blue sea, white haze, khaki and grey
  men, one faint orange glow at the base of the smoke.
- **What moves:** surf rolling in on the beach, water slapping the piles, the smoke columns
  drifting and leaning, men's idle breathing and the odd shift of weight, a gull, a leaflet
  now and then fluttering down out of the sky, a pair of Spitfires crossing high and far
  (silhouettes, no flash).
- **The arrival card:** black, then the tick starts (a pocket watch, synthesised). Kicker, the
  film's own opening card, small: *The enemy have driven the British and French armies to the
  sea.* Title: **D U N K I R K**, wide tracked caps, a light sans, pale steel blue (palette
  `acc` #9DB7C2, as on the poster). Cut to the Mole and a slow push down the walkway.
- **Easter egg (one):** a leaflet lying on the boards near spawn. Touch it and it lifts into
  view: the German leaflet, a map of the pocket and *WE SURROUND YOU*. (`leaflets` still.)
- **No info cards.** Nothing explains the Mole.
- **The walk:** about 15 m down the walkway between the queue and the right rail.
- **Threshold: Bolton's binoculars.** At the end of the walk Commander Bolton stands at the
  right rail looking out to sea (naval greatcoat, peaked cap, `bolton` still), binoculars on
  the rail beside him. Touch them (or walk into the spot): a binocular mask closes over the
  view of the open sea, the haze, a white little boat coming out of it, about 1.5 s, cut
  through black, and you are aboard her. The film's line lives here as an object, not a card:
  this is the moment he cried at first, the little boats.
  The way back is the Moonstone's boarding ladder (Room) to the Mole facing land; from the
  Mole the normal "back outside" returns to the Court.

## Room: the Moonstone

- **Place:** Mr. Dawson's motor yacht in the middle of the Channel at the hour the three
  timelines meet: the boat that picks up the shivering soldier, Collins out of his Spitfire,
  and Tommy and Alex out of the oil. An honest composite: the one place where the Mole, the
  Sea and the Air all cross.
- **Reference stills:** `room` (bow-on: white hull, varnished mahogany wheelhouse with big
  windows, the mast, Spitfires overhead), `boats`, `deck`, `hull`, `peter`.
- **Period, palette, type:** a 1930s British motor yacht. White painted hull and decks edged in
  varnished mahogany, teak deck planks, brass (wheel boss, binnacle, bell, port rims), cream
  canvas, a red ensign at the stern. Outside: steel blue sea, white haze. Type: the poster's
  wide tracked sans for the clocks; a typewriter face for the newspaper and the log book; his
  words in the room's existing Scrap hand.
- **Floor plan (one boat, bow toward -z, about 16 m by 4 m):**
  ```
   bow   FOREDECK (open)        WHEELHOUSE (raised)      SALOON (down 3 steps)   COCKPIT (open)  stern
   -8 ............ -3 ............... 0.5 ...................... 5 ................ 8
   life ring, rope,      wheel, binnacle, bell,   portholes, benches, table,  ensign, the
   Collins on the hatch  CHART TABLE (centre-     THE THREE CLOCKS, the game, shivering soldier,
   "the little boats"    piece), log book,        the blanket, the companion- boarding ladder
   facing the flotilla   Dawson at the wheel      way, the newspaper          (way back), arrive here
  ```
  The saloon sits under nothing walkable (collision is 2D, one floor per point). The wheelhouse
  roof and mast are scenery.
- **Hero frames:**
  1. **Door** (arrival, aft cockpit looking forward): the wheelhouse windows, Dawson's back at
     the wheel, the mast, the bow beyond, the flotilla and haze ahead, Spitfires sometimes.
  2. **Far end** (the bow looking aft): the wheelhouse front, the mast, the ensign over the
     stern, the wake, and Dunkirk's smoke on the horizon behind. Matches `room`.
  3. **Centrepiece** (the chart table close): Dawson's pocket watch open and ticking, the log
     book, the binoculars, a tin mug of tea, the chart of the Channel.
- **Around the boat:** the sea on every side with a gentle swell; the flotilla of little boats
  (instanced, dozens, at 60 to 400 m, ghosted in the haze until the event); far off, the Mole
  and the beach under the smoke; the sinking minesweeper's oil slick off the port quarter; the
  odd Spitfire pass. The deck rolls very gently (off under reduced motion and when
  `motion` settings say still).

### The eight slots

**The plot: the three clocks.** The saloon is the film's structure made into a room. Three
shelves run the length of the saloon, each one a timeline, each object placed in film order
from forward to aft:
- **Port shelf, THE MOLE, ONE WEEK:** the leaflet · a pair of boots (Gibson) · a red cross
  armband (the stretcher onto the hospital ship) · bread and jam with a tin mug (the destroyer,
  torpedoed at night) · a hull plate with bullet holes letting light through (the beached
  trawler) · an oil-black lifejacket (the minesweeper).
- **Starboard shelf, THE SEA, ONE DAY:** the mooring rope (Weymouth: the Navy wants the boat,
  Dawson takes her himself) · the blanket (the shivering soldier off the upturned hull) · the
  companionway step (George's fall) · a flying helmet (Collins) · the life ring (Tommy and Alex
  out of the oil) · the clipping (George in the local paper).
- **Overhead rail under the skylight, THE AIR, ONE HOUR:** the chalked fuel gauge (Farrier's
  broken gauge, figures in grease pencil) · the flying helmet again · a spent cartridge case
  (the dogfights over the Channel) · a stopped propeller tip (the glide) · a flare pistol (he
  burns his Spitfire on the beach).
- The three shelves converge on the aft bulkhead at one object: **the newspaper** from the
  train, folded to Churchill's speech. Objects shared by two lines (the flying helmet, the life
  ring) sit where those lines cross. Touching an object plays its sound and lights its place on
  the other clocks; no caption cards along the shelves (the three shelf labels are the only
  text).

**The people: the log book.** On the chart table, Dawson's log, *MOONSTONE, persons aboard*.
Open it and the pages are cast cards (face from `cast`, character, actor, fate), two lists:
- *Aboard:* Mr. Dawson (Mark Rylance, sails his own boat to Dunkirk and brings them home) ·
  Peter (Tom Glynn-Carney, sails with his father, gets George into the paper) · George (Barry
  Keoghan, hurt below deck in the struggle, dies, remembered in the paper as a hero) · Shivering
  Soldier (Cillian Murphy, pulled off an upturned hull, will not go back, lives) · Collins (Jack
  Lowden, ditches, Peter breaks his canopy, saved) · Tommy (Fionn Whitehead, a week of trying
  to leave, home by train, reads the speech) · Alex (Harry Styles, home by train, braced to be
  jeered and cheered instead).
- *Seen from the boat:* Farrier (Tom Hardy, glides with no fuel, shoots down the bomber over
  the Mole, lands on the beach, burns his plane, taken prisoner) · Commander Bolton (Kenneth
  Branagh, stays on the Mole for the French) · Colonel Winnant (James D'Arcy) · Gibson (Aneurin
  Barnard, a French soldier in a British uniform, drowns when the trawler goes down).
- Figures in the room: Dawson at the wheel, Peter on deck, Collins sitting on the foredeck
  hatch in wet flying kit, the shivering soldier wrapped in a blanket in the cockpit.

**The objects:** the binoculars (look through: the Mole far off), the pocket watch (open it:
the tick), the chalked fuel gauge, the leaflet, the tin mug, the blanket, the newspaper (open:
the speech, a few lines as text) (lead, 2026-12-06, exactly: "we shall fight on the beaches, we shall fight on the
landing grounds, we shall fight in the fields and in the streets, we shall fight in the hills;
we shall never surrender"; no invented masthead or headline; the clipping is a photo block and
columns too small to read), the clipping, the life ring, the flying helmet. Every one can
be picked up or opened with the existing touch kinds.

**The game: Three Clocks.** On the saloon table, a deck of nine moments from the film, one at a
time (*George falls below deck*, *the trawler fills with water*, *Farrier chalks his fuel*...).
Put each on its clock: THE MOLE, THE SEA or THE AIR. A wrong answer shows where it belongs.
After nine, the three clock hands on the bulkhead swing round and meet. Replayable, shuffled.
The nine (lead, 2026-12-06; no moment where two clocks cross):
- THE MOLE: Tommy and Gibson carry a stretcher onto the hospital ship · The destroyer is
  torpedoed at night · The trawler fills with water
- THE SEA: Dawson takes the Moonstone before the Navy can · They pull a shivering soldier off an
  upturned hull · George falls below deck
- THE AIR: Farrier chalks his fuel gauge · Farrier glides with his engine dead · Farrier burns
  his Spitfire on the beach

**The event: the glide.** Take the wheel (touch it). About 40 s, flash-safe, resets on its own:
1. The tick quickens; a rising tone climbs and never arrives (a Shepard tone, synthesised);
   the haze thins.
2. The flotilla resolves out of the haze all around you, ensigns up; far off, a cheer from the
   Mole.
3. The tone cuts out and the engine stops. Silence but wind. The light warms toward sunset
   over a few seconds. Farrier's Spitfire comes low over the stern with its propeller
   stopped, gliding silent, banking away toward the beach.
4. A slow swell of chords (Elgar's Nimrod, public domain, synthesised, a few bars, under).
5. The light eases back to the grey day over about 10 s; the engine and the slow tick return.
No flashes at all; every light change is slow. Honours `content.roomEvents` (off: the wheel
does nothing) and reduced motion. Add a `hazards.js` entry only for the gentle deck roll.

**His words (verbatim from `hot_take`; nothing else of his is quoted):**
- Chart table, under the watch: *wow wow wow woah woah woah jesus fucking christ what a movie.
  that man is a goddamn genius. still so mindblown honestly.*
- The stern rail, looking back at the wake: *and how did i cry like 3 times?!*
- On Alex's page in the log book: *and harry fucking styles!?*
- Where the three shelves meet, above the newspaper: *the timelines slowly starting to blend and
  make sense was just like watching a horrific but stunning mona lisa being painted.*
- The three cries, each where it happened: *the little boats* at the bow, facing the
  flotilla · *the blind man saying just surviving was enough* on the folded blanket · *the
  final speech obvi hello churchill* on the newspaper.

**The record (house lights up):** the house lights bring up a pinned HouseNote in the
wheelhouse and lift the haze so the whole flotilla is visible. What was real and what was
made (only these facts):
- Operation Dynamo ran 26 May to 4 June 1940; 338,226 men were brought off.
- The little ships were civilian boats that crossed to bring men off the beaches. Some of the
  surviving real ones sailed again in the film.
- The Moonstone is invented. Mr. Dawson is loosely drawn from Charles Lightoller, the senior
  surviving officer of the Titanic, whose yacht Sundowner brought back 127 men.
- The tick in the score is Nolan's own pocket watch. The rising tone is a Shepard tone, built
  to climb forever. The little boats arrive under Elgar's Nimrod.
- Churchill gave the speech in the Commons on 4 June 1940.
- Harry Styles' first film.
- What he felt: Oct 5, solo, a late Monday second feature after Frailty, finished after
  midnight. Cried three times. His second 10.0, tied with Memento at the top.

**The sound (synthesised only, no recorded film audio):**
- Arrival bus: wind, surf on the beach, water at the piles, gulls, a far crowd murmur, distant
  artillery thuds (low, spaced), the tick, a very low rising pad.
- Room buses: hull creak, the engine putter, sea wash along the hull, the tick; Spitfire passes
  now and then (a filtered drone with doppler); in the saloon everything outside goes muffled.
- Event: as above. Captions per sound, as `audio.captions` expects.

Text surfaces in the Room (target 12, cast cards not counted): three shelf labels as one board
(1), the newspaper with the clipping (1), the fuel gauge figures (1), the game card (1), the
HouseNote (1), his words (6). Eleven.

## Facts to check before copy ships

Checked by the lead 2026-12-06 against the film and the historical record as commonly cited:
the dates and 338,226; Lightoller, Sundowner and 127; Nolan's watch; the Shepard tone; Nimrod
under the little boats; the speech on 4 June 1940; Harry Styles' film debut; every fate above.
Nothing else goes on a surface. Anything a builder wants to add that is not here is
`TODO(lead)`.

Lead rulings at build (2026-12-06): the fuel gauge's grease-pencil figures (70, 55, 40, 25,
crossed off, with tally marks) are illustrative, not the film's own; MOONSTONE is livery and not
counted as a text surface; the leaflet face counts, so the Room has 12.
