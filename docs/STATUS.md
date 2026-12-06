# STATUS

The running list. Open, agreed, done. Keep it current so a new session or a new
agent picks up without Dixon re-explaining.

Plan: `docs/plans/2026-09-04-no-vacancy-plan.md`
Source material: `docs/plans/2026-09-04-six-designs.md`

---

## Memento, the third Two-Scene room (2026-12-06)

Commit `f971a58`. Spec `docs/films/memento.md`, brief `docs/plans/2026-12-06-memento-room.md`. Replaces the old bespoke room (`bespoke/Memento.jsx`, a plaster box and corridor from before the standard), now deleted. Built by a builder-opus agent in two phases plus a fix round; the lead reviewed every frame (r1 10 shots, r2 22, r3 13) against 19 TMDB stills and walked the production build headless.

- Arrival: the lot outside the abandoned warehouse, in colour (Teddy at his Chevrolet, the Jaguar XJ8 with its trunk up). The Threshold: walk into the doorway, a Polaroid border closes and the picture fades to white (about 1.9 s). The Room: Leonard's room at the Discount Inn, black-and-white at rest through the grade bus. The way back: the motel door.
- The eight slots: two strands of objects (black-and-white forwards down the bed wall, colour backwards down the dresser wall) meeting at the table; 13 cast Polaroids on the bed; the phone with three Wikiquote lines, the Bible drawer, the camera; Story Order on the vanity (five of thirteen); the event, the Polaroid develops and the room comes into colour for about 25 s then drains back; his words in four places (two from `hot_take`, two from the wall panel's chat lines); the mirror line; the rate card HouseNote on the back of the door.
- Facts checked against Wikipedia (plot, structure, development, filming, release, cast), Wikiquote and the stills. Nothing unconfirmed is on a surface (room numbers, his Polaroid captions, the trunk money, tattoo placements).
- Checks: `npm run build`, `node scripts/check_memento.mjs` (flood-fill, both walk-ins, scenes share no floor, 11 text surfaces, strings only from content.js, his words verbatim, no dashes, the game deals five of thirteen in story order). Zero console errors in every shot and in the production walk.
- Frame rate on the Neo (ANGLE Metal, headless Chrome): DPR 1 at 60 in both scenes; DPR 2 lot about 18 to 19, Room about 21 to 23 (Dunkirk 19 to 20).
- Shared changes: `kit/ArrivalCard.jsx` gains an optional `decorate` slot (Basterds and Dunkirk unchanged); `houseLights.js` honours an opt-in `houseKeepSat` so a room can stay black-and-white under the house lights (every other room unchanged); `TextMode.jsx` reads Memento's content; `index.html` loads Permanent Marker and Courier Prime.

### Open after this room

- The sound was never listened to (headless has no audio). The phone ring, the line and the event's cold-to-warm chord most of all.
- Leonard and Teddy are the kit's faceless mannequins; the Jaguar's open lid still reads flat from spawn; the hills are smooth shapes.
- Kit gotcha found here: `Touchable` swaps a mesh's material for a clone on first hover, so any fade must drive `mesh.material`, not the material it was built with.
- Next by the standard's rule (top down by score): the two 9.9s, Sicario and The Departed. Both already have older bespoke rooms, so each keeps its best interior and gains an Arrival, or is replaced outright as Memento was if the interior is below the bar.

---

## Dunkirk, the second Two-Scene room (2026-12-06)

Commit `e24546e`. Spec `docs/films/dunkirk.md`, brief `docs/plans/2026-12-06-dunkirk-room.md`. Built by a builder-opus agent in two phases; the lead reviewed every frame (r1 10 shots, r2 17 shots) against the stills and walked the production build headless.

- Arrival: the East Mole. The Threshold: Bolton's binoculars (about 1.75 s). The Room: the Moonstone. The way back: the boarding ladder.
- The eight slots: three clocks in the saloon, the log book of 11 cast cards, ten touchable objects, the Three Clocks game (nine moments, written into the sheet), the glide at the wheel, his words in seven places, a HouseNote, synthesised sound with captions.
- Checks: `npm run build`, `node scripts/check_dunkirk.mjs` (flood-fill, reachability, text surfaces 12, strings only from content.js, his words verbatim, no dashes, the game deals nine and resets). Zero console errors in every shot and in the production walk.
- Frame rate on the Neo (A18 Pro, ANGLE Metal, headless Chrome): DPR 1 at 60 in all three scenes, the same as Memento; DPR 2 about 19 to 20 (Memento about 24). No Vault room reaches 60 at DPR 2 on this machine.
- Shared changes: `figure.jsx` helmet (the dome floated 2 cm above the brim in every helmeted figure, Maverick's deck crew too); new `kit/crowd.jsx` (baked instanced crowds) and `kit/mergeStatic.js` (merge static meshes per material); `TextMode.jsx` reads `CHAPTERS_HEADING`.

### Open after this room

- The sound was never listened to. It runs without errors; someone has to hear it, the glide above all.
- `kit/crowd.jsx` and `kit/mergeStatic.js` deserve a read before a third room uses them.
- `arrivalWanted()` in `kit/ArrivalCard.jsx` matches "arrival" anywhere in the query, so `?spot=arrival` plays the card. Dunkirk works round it.
- Uncapped frame rate slides about 10% over the first minute in one page (Memento does not). Still above 60 at DPR 1. Cause unknown.
- Small composition: the flare pistol hangs across the hands dial at the shelves spot; the chart binoculars rest on the log page corner; the port side deck is a dead end.
- ~~Next by the standard's rule (top down by score): Memento, the other 10.0.~~ Done 2026-12-06, see above.

---

## Wall pass Dec 5: six films, wall at 82 (2026-12-05)

Same pass as Oct 31. Panels in `film_ledger_panels` from `film_log` and the night notes, his words verbatim (every quote checked by SQL against `hot_take` and `film_session_notes`). Nothing committed or pushed from the pass; the lead reviews and pushes, then writes the "published through" marker.

| Film | Date | Link | Notes |
|---|---|---|---|
| Wind River | Nov 8 | already linked, 395834, Taylor Sheridan | panel from the Nov 8 note + hot take |
| Unabomber | Nov 8 | linked by `film-enrich` `link`, 1492640 (2026, Janus Metz, Russell Crowe, Jacob Tremblay) | decided from his words: the Murray experiments, Netflix, 2026. Its `film_titles` row says `media_type` movie |
| The Ides of March | Nov 8 | 10316, George Clooney, Ryan Gosling | |
| Out of Sight | Nov 16 | 1389, Steven Soderbergh, George Clooney, Jennifer Lopez | envelope 8.6 was unsaved; panel says so |
| Strange Darling | Dec 5 | 1029281, JT Mollner, Willa Fitzgerald, Kyle Gallner | |
| Arlington Road | Dec 5 | 1073, Mark Pellington, Jeff Bridges, Tim Robbins | hot take only, no night note |

- Template rooms for all six (`rooms: 82 / 82`): Cory's kitchen, the cabin, the war room, the hotel bar, the motel room, the living room across the street. Take scraps placed by hand (`of:` matches `splitTake`: 2, 4, 4, 2, 2, 2). Sound recipe and caption each. Staging is from memory of the films, not checked against stills.
- vibe_tags written from his own words for Insomnia, The Whisper Man and Gosford Park.
- The `link` action links every thin row, so Wake Up Dead Man (812583) and A Killer Story (332910, tv, documentary) got linked too; both are queue titles, nothing wall-side changed.
- Night notes owed for Jul to Oct: none written. Most are covered by the next day's note (see the Sep 11 mailbox); Oct 12, 25 and 30 have no source, and Amadeus, Bullet Train, Triangle, The Matrix and Pressure have none from their own nights.

---

## Rooms for the eleven Oct 8 to Oct 30 films (2026-10-31)

Same shape as the Oct 10 pass: a template room in the film's own place, his take scraps placed by hand (`of:` = `splitTake` count for each take), a sound recipe each from `kit.js` only, a caption line each. Commit `66f3405`. `npm run data` now reads `rooms: 76 / 76`. Every room shot headless (swiftshader) at desk 1280x800 and phone 390x844, three rounds of framing fixes, zero console errors in all 22 final shots; a sound-on smoke run over all eleven came back clear. Data files, `vault-data.json` and the building layout untouched.

| Film | Room |
|---|---|
| BlacKkKlansman | The Colorado Springs PD intelligence office: Ron at his desk with the phone, the membership card on the blotter, Flip by the second desk and its typewriter, filing cabinets, the cork board, the mountain through the blinds. Sound: fluorescent hum, office air, a rotary phone that rings twice and stops |
| Insomnia | The Nightmute motel room under the midnight sun: blinds down, light coming through every slat anyway, Dormer on the edge of the bed, the clock at 4:47, the chair jammed under the window. Sound: little fridge hum, a clock tick, a thin high air |
| Requiem for a Dream | Sara's apartment: the red chair turned to the set, the game show glowing, the side table with her pills, the fridge (the verdict is on its door). Sound: a fridge hum that swells and falls back, a TV murmur, a far studio bell |
| Companion | The lake house living room: glass back wall, the black lake and far shore, the couch facing it, the bar counter with the corkscrew, Iris at the glass facing back into the room. Sound: water lapping, crickets, a too-perfect held tone |
| The Wolf of Wall Street | The Stratton Oakmont floor: six desks of green-screen monitors and phones, brokers on their feet, Jordan in the aisle with his arm up, the glass office and the firm's name at the back. Sound: crowd roar, phones everywhere, a cheer now and then |
| Heat | The coffee shop booth at night: Hanna and McCauley across the table in near-identical dark suits, two coffees, the city lights in the window. Sound: diner hum, a cup set down, a low cold synth bed |
| Compliance | The back office: the desk with the handset off the hook, the camera-feed monitor, the manager on the phone by the kitchen doorway with the fryer glow through it, the lockers, the security camera in the corner. Sound: fryer hiss, an open phone line, a click on the line |
| Animals | The campaign office at night: desks and phones, VOTE / FOR MAYOR posters (no candidate name), yard signs, the clock, him at the window over the city grid. Sound: city low through glass, a far siren, a wall clock |
| Sacrifice | The gala: the stage with the podium under its truss lights, the speaker, white tables of guests, and through the open terrace between the wing flats the volcano glowing. Sound: applause swelling and thinning, a low rumble that hangs on after |
| The Whisper Man | Jake's bedroom at night: the small bed, the toy box and blocks, his drawings, the nightlight, the window open a crack onto the dark garden, curtains. A PeripheralFigure behind you; `hazards.js` flags slow dread and a figure at the edge of view. Sound: wind at the window, a faint breathy tone, the house settling |
| Gosford Park | The drawing room, 1932: the fire, the two sofas facing each other in front of it, the bridge table, the piano, the portrait over the mantel, a servant standing by the door at the back. Sound: fire crackle, the mantel clock, a soft piano chord from far off |

- ~~Found while building: `screenPanel` multiplies its canvas by `color`, so a drawn panel whose `color` is its dark background renders near black.~~ Fixed the same night in `props.jsx`: a panel with `draw` is no longer tinted (plain panels keep their tint). 15 rooms changed, shot before and after: Dunkirk's three clocks, Sandford and The Crown, the screens in Upgrade, The Big Short and The Amateur now read. Sunshine's sun now blazes, so its score moved to the dark wall beside it (`info.scorePos`).
- Staging is from memory of the films, not checked against stills. Animals' posters carry no candidate name on purpose.

### Open after this pass
- Insomnia's score (a cream numeral) is low contrast against the blown-out wall, worst on phone where it slides under the window glare.
- The box-shell ceiling fixture glares over the title on phone in the brighter rooms (BlacKkKlansman, Animals, Wolf); it is the shell's, not these configs'.
- Sounds were smoke-tested (AudioContext up, no errors), not listened to.
- The eleven are template rooms, not Two-Scene builds.

---

## Room polish pass (2026-10-14)

Every room shot headless (desk 16:10 and phone portrait) before and after, swiftshader. Zero console errors either side. Branch `claude/project-thread-9iy0k6`, commits `9386bd4`, `f83f435`. Settings, data files and the building layout untouched (other threads own them).

| What | Notes |
|---|---|
| People | Capsule people replaced by a jointed `Figure` (`src/rooms/figure.jsx`): real limbs, joints, head, poses (stand, walk, sit, crouch, kneel, aim, lie, dive, hold, huddle, raise), optional clothes, hair, hats (fedora, cap, helmet, veil, cowl), coat, robe, cape, guns, a breathing idle. Config rooms get dressed people; PeripheralFigure, BR2049 and The Matrix keep the bare silhouette |
| Staging | Figures re-posed per film: Dunkirk queue in helmets facing the sea, Stalin and Grey lying down, Angel diving with two guns, the nuns in The Town, Sarah and John at the rail, Doe kneeling, Mills aiming |
| Rebuilt | Se7en (the pylons, the car, the van, the three of them), One Battle After Another (the rolling desert road, hills, scrub, the car cresting with its lights on), Batman Begins (it was a blue slot; now the brick well with the boy, the crack and the bats), The Dark Knight (table at real height, the Joker cuffed under the light, Batman standing in a cape) |
| Kit | `src/rooms/landmarks.jsx`: pylonLine, hills, roadStrip, scrub. `vehicleMass` now draws a car, van or boat with cabin glass, wheels and lights |
| Bugs | Nightcrawler caption bar, BR2049 reflected score and the door plaque rendered solid white (an unkeyed conditional material reused its map-less program); keyed. Phone portrait cut the score off the right in about ten rooms; score and meta now slide into view on narrow screens (desktop unchanged). Dunkirk's fog wall was a hard gray card; now a soft haze. Hereditary and Source Code had the score inside the ceiling |

### Open after this pass
- The other weak template rooms from the audit (Malignant, Triangle, Sunshine, The Game, Annihilation, Stardust, Poor Things, Coherence, TDKR) were not rebuilt.
- Faces are plain; figures have no expressions or hands with fingers.

---

## Loose ends from the Oct 10 check-in (2026-10-14)

| What | Notes |
|---|---|
| Skip and warn, for real | `src/hazards.js` names what each room does (flashes, hard cuts, timed cuts, horror, a figure at the edge of view), from the rooms' own code. `src/RoomGate.jsx` is the per-room card: every way into a ledger room (step inside, Enter, a bloodline door) asks first when the room is flagged and `content.warnBefore` is on, or when the room is on `content.skip`. Go in, go in calmly (the calm-room preset, this tab only), or skip. A skipped room stays on the wall; the card is how you open it again |
| Describe sounds in text | `audio.captions` now shows a line naming what the room is playing, only while it is audible. One caption per room in `src/rooms/audio/captions.js`, written from each recipe's own header comment, plus the motel air handler |
| Narrow the view while moving | `motion.moveVignette` now darkens the screen edges while the camera travels (`src/MoveVignette.jsx`: a probe in the Canvas, an overlay in the DOM). A one-frame jump is a cut and is ignored |
| Plain language | `reading.plain` shows only each case file's plot paragraph, on the wall and in `?text`. No machine-simplified text; the Phase 1 hand-written `plain_summary` is still owed if he wants shorter |
| Emotional key | Not blank. It has emitted as `key` (not `emotional_key`) on all 65 films since the slice; the Oct 10 note looked for the wrong field name. It was simply never read. Now it is: a "how it felt" row in the lens, "feels tense" and a "by feel" sort in `?text`. The seven wings stay with the building-layout work |
| Em dashes | The emitter swaps them out of every emitted string except his own words (hot take, case file, quotes) and prints the count: 69 this run, 0 left in `vault-data.json`. Done in the pipeline so a re-pull cannot bring them back |
| Far wing | Not published. The 78 pitched titles and the recommendations are not in `data/` (`vault_pull()` does not return them), and "the 78 pitched doors are public. Comfortable?" is still open for Dixon below. Needs his yes, then a pull change, then the layout thread's doors |

Still open from the audit list: `reading.speak` (no UI), text size in world signage.

---

## Rooms for the eight Oct 4 and Oct 7 films (2026-10-10)

Dixon's pick from the Oct 10 check-in. Same shape as the Sep 27 fifteen: a template room in the film's own place, verbatim take scraps placed by hand, a sound recipe each. Headless check of every room in swiftshader: zero console errors, framing looked at.

| Film | Room |
|---|---|
| Dunkirk | The Mole: the queue down the boards, crates, a stretcher, the sea below, a little boat alongside, the boats' light coming out of the haze. The board at the end carries the three clocks (THE MOLE ONE WEEK, THE SEA ONE DAY, THE AIR ONE HOUR); the verdict is pinned to it. Sound: surf, a watch tick, a tone that climbs and never arrives |
| Gone Baby Gone | Helene's apartment at the end: Patrick and Amanda on the couch, the TV on low, the MISSING poster still up |
| Hot Fuzz | Sandford's square: Village of the Year sign, fete table, bench, police car, the swan, the Crown, the church, Angel mid-air with two guns |
| The Death of Stalin | The dacha study: rug, desk, the record still on the player, him on the floor, the Committee round him. One scrap (one-clause take), Yudina's note on the floor |
| Upgrade | The hospital bed he dreamed: Grey in bed, Asha in the chair, the monitor at 60 (PulseBeat) |
| Primal Fear | The courtroom between sessions: bench, witness stand, both counsel tables, rail, gallery. Duplicates (subtle) on everything |
| Frailty | The cellar under the rose garden: the stair, one bare bulb, the axe on the bench, his list, a set on a crate showing the security tape, a PeripheralFigure in the corner |
| Terminator 2 | The steel mill catwalk: Sarah and John at the rail, the arm rising out of the pit with its thumb up |

- `emit_vault_data.py` now prints `rooms: N / M` and names any wall film with no CONFIGS entry and no bespoke room (the Default fog disc). Checked against the pre-change configs: it named exactly these eight.
- Staging is from memory of the films, not checked against stills. Hot Fuzz's square and Frailty's security-tape set are compositions, not literal sets.

### Open after this pass
- ~~`emotional_key` is null for all 65 films~~ not so: it emits as `key`, all 65 (checked 2026-10-14).
- The eight are template rooms, not Two-Scene builds, same as the fifteen.

---

## Wall pass, Oct 4 catch-up (2026-10-05)

Leonard's brief, every item pre-decided. Commit `5e9f8ea`, marker "published through gone-baby-gone 2026-10-04".

| What | Notes |
|---|---|
| 5 panels | Gone Baby Gone (his three lines lead the back as `p.take`, nothing around them), Primal Fear, Upgrade, The Death of Stalin, Terminator 2. Every quoted span checked verbatim against `film_log` and `film_session_notes` in SQL before the write |
| Re-scores | Spotlight 8.9 to 9.4, Memories of Murder 9.2 to 8.9, Primal Fear 8.3 to 9.0. Panels refreshed; `span.rescored data-was` on the meta line; the card front prints the first number struck through. Calibration keeps first-night numbers |
| Links | 13 of Leonard's + 2 proposed (Masters of the Universe to Inglourious Basterds, Pressure to Valkyrie). The Amateur to American Assassin dropped: American Assassin is unseen. Archive ends now resolve (Rogue One to Dune) |
| Hydration | 7 thin rows linked through `film-enrich` action `link`. The 4 umbrellas copy genres, language, keywords and cast from their first film but keep `tmdb_id` null: `film_titles.tmdb_id` is UNIQUE and the first films already own theirs. Bond copies from Casino Royale, the poster it already wore. Sinners' thin duplicate skipped (duplicate of `5373f321`) |
| Docket guard | Emitter withholds TMDB-Documentary titles (American Nightmare, Tickled) from wall, average, Shoebox, Drawer, quotes. No schema marker yet; the DB side (`film_rank`, brief, debt, calibration, the clerk) is unguarded until Dixon rules |
| Quote | "Make me a fucking martini, you fat fucking retard!" Patrick Kenzie, verified against subtitles, transcript and clip (20:38) |

### Open after the pass
- ~~STALE PANEL: The Matrix and Nightcrawler~~ fixed the same night: The Matrix re-scored Aug 18 (decree, The Departed night), Nightcrawler Aug 26 (decree, his words added). Both carry the struck first number.
- `film_expire_recs()` will flip American Nightmare's sealed envelope to expired after 2026-10-25 20:28 UTC.
- Hot-take split (Dixon approved 2026-10-05, briefed to Leonard in film_mailbox): 14 film_log takes mix Leonard's narration into Dixon's words. Leonard moves the narration to long_form. Next wall pass: re-pull, then re-check every panel that quotes an old take (The Matrix's p.quote prints "Screamed out loud at 'dodge this.'" inside Dixon's quote marks).
- Envelope timestamp on the polaroid back: not built. Needs `vault_pull()` to carry the envelope plus a ruling on re-sealed rows (The Death of Stalin) and duplicates (Memories of Murder has two, one sealed 107 seconds before its log).

---

## Full audit, every room and view (2026-09-27)

Three read-only audits (motel and HUD, the template engine, the bespoke and
archive rooms), then fixes, then a headless sweep of every film room, the
archive rooms, the motel and `?text`. Swiftshader in the cloud container, so
fps numbers from that sweep mean nothing; errors, framing and leaks do.

| What | Commit | Notes |
|---|---|---|
| Rooms for the 15 placeholder films | `6b8086c` | Se7en, One Battle After Another, Gladiator, The Big Short, L.A. Confidential, Fight Club, Operation Finale, Valkyrie, Memories of Murder, Frost/Nixon, Spotlight, Inside Man, The Town, The Amateur, In the Grey. Each was the Default fog disc (no walls, doors or sound). Now a template room in the film's own place, authored scraps, a recipe each. Every slug on the wall has a config or a bespoke room. In the Grey's staging is a guess (a briefing room): its real sets were not checked |
| Maverick rebuilt | `6b8086c` | The cockpit box was a black void with the record against the lens. Now the carrier deck at golden hour |
| Engine | `6b8086c` | Shells paint from the unlit grade (the house switch leaked a texture set per tick: 41 to 173 live textures over three flips); scraps sit on a carrier's real surface instead of inside it (Catch Me If You Can, Coherence, Obsession showed no take); Develop's wash claims the flash budget; `content.roomReactsToYou` read at last; press flashes visible through hover; PulseBeat no longer pins the key; config defects (tdkr rope, Ex Machina forest, train seats through walls, doors over the mirror and through ceilings, spawns outside bounds, Rogue One's glow through the lens, switch anchors) |
| Motel and HUD | `e605e72` | Tab works; Enter in Find or on a button no longer enters a room; URL overrides session-only; sound button tells the truth; phone header wraps and clears the gear; text size, invert Y, hold-to-toggle, mono, keep signage wired; dialog roles, focus trap, contrast to 4.5:1; queued-film links; wall textures disposed |
| Bespoke and archive rooms | `1f17dc1` | Barbarian's smash cut and Stby's swerve claim the flash budget and honour room events; Memento's tube flicker and Enemy's two-clock blink go through `flicker()`; Motu, BR2049, Baby Driver scaled by `flashGain()`. `kit/paint.js` `useOwned`: barbarian +58 GPU textures per visit to 0, nightcrawler +17..46 to 0. Memento and Sicario stop re-rendering App every frame. `i` hides the record in all twelve rooms that ignored it. No Country's wind obeys the sound switch. House lights in the print and hazy rooms |

### Open after the audit
- ~~`audio.captions`, `reading.plain`, `motion.moveVignette`, `content.skip` / `content.warnBefore`~~
  wired 2026-10-14, see the loose-ends pass above.
- Text size reaches the 2D chrome only, not in-world signs and numerals.
- ~~78 em dashes in `vault-data.json` notes and reasons~~ swapped in the emitter 2026-10-14.
- Barbarian's smash-cut override carries key/fill/ambient that no light reads; only bg and the
  post grade move. Wire it through FilmWorld if the daylight cut should relight the room.
- The 15 new rooms are template rooms, not Two-Scene builds. Each still wants its film sheet.
- Door-hop Back was fixed in code but not walked headless (needs a 3D door click).

---

## Done

| What | Commit | Notes |
|---|---|---|
| Wall refreshed to 47 films | `841a56a` | Se7en, Inside Man, The Big Short, The Amateur, L.A. Confidential + 3 bloodlines. avg 8.55 |
| `scripts/PULL.sql` | `3074cc6` | 13 queries, one per data file, each returns its file's final contents. Caught the 10 hand-authored archive slugs a naive slugify would have orphaned |
| Two live WCAG 2.3.1 failures fixed | `43569e6` | `flashPolicy.js`. 3.5 Hz to 2.17 Hz, red saturation 0.862 to 0.668, swing 0-40 to 6.1-34.0 |
| `settings.js` | `b6b6d73` | One versioned profile, OS-derived defaults, four presets, URL overrides |
| `input.js`, `walkKeys.js` retired | `f8067d3` | 16 named actions, rebindable, gamepad, keyboard + snap turn wired. Verified: ArrowRight then W moves (0, 2.00) to (1.82, 1.82) |
| `?text` route | `02221ef` | Whole Vault as a document, split ahead of the 3D bundle. 460 KB to 50 KB on that path |
| Derived citation graph | `c778382` | 20 of 21 taste laws now cite their evidence films, 40 citations, no hand-authored table |

## Done, session two (the slice)

| What | Commit | Notes |
|---|---|---|
| Pipeline: emotional_key + forward bloodlines | `6be2f8c` | 47 keys emitted; the 4 "dropped" links point at queued films and now resolve with state. Zero dropped for the first time |
| Portrait phone fits the wall | `4aed73e` | Stations declare `frame`, the world width they must show; the rig dollies back on narrow viewports. Desktop byte-identical |
| THE HOUSE LIGHTS | `f18f244` | A switch by the door in every room, derived from the shell. Film state and motel state, ~700ms apart. All 26 template rooms, every shell kind, 60fps in both |
| FRAGMENTS | `bfa5831` | The take is printed on the room's own props, not a card. Auto-split, verified lossless across all 47 takes. The floating card stands down |
| THE LAWS | `5e55bc0` | `visits.js`, the first persistence. The Mirror fills in behind you: walk the films a law cites and it writes itself |
| House lights in the bespoke 16 | `9ccb970` | Rig moved up to FilmWorld. Every room has the switch now, zero lines changed in any bespoke file. Blend applied after the room's own grade override, so it composes with Stby's swerve instead of fighting it |
| Options panel + real pause | `d2746d8` | 14 switches, 11 radio groups, 4 presets, in every world. `frameloop="never"` actually stops the loop |
| Settings that do things | `c2f1201` | cut-instead-of-fly, head bob, cold open, dust, high contrast. Edge luminance 42.0 to 55.8 in high contrast |
| Flash budget + Threshold | `9e3df53` | One shared 700ms floor across all full-view events. A content warning that names the specific hazards, before any WebGL runs |

**Final QA, all green:** 41 rooms in both house states, zero console errors.
The loop with real visits. `?text` at 47 films with zero canvas. The gate on a
clean profile. 60fps in every room in both states. Bundle 420 KB gzipped.

**The slice is proven.** Stand in Malignant for seven seconds, stand in Sorry
to Bother You for seven seconds, walk to the Mirror, and the doctrine those two
films taught him has written itself on the wall. Real visits, no test hook.

## Movie Night v5, the friend and the clerk (2026-09-22)

Plan: `docs/plans/2026-09-22-movie-night-v5.md`. Leonard moves into a claude.ai Project
(`docs/movie-night-project/INSTRUCTIONS.md`); the skill becomes a silent clerk; panels, links
and publishing become a weekly Code wall pass.

| What | Where | Notes |
|---|---|---|
| Project instructions | `docs/movie-night-project/` | Personality, taste doctrine, picking, debrief, games, care. README has the setup steps |
| SKILL.md v5 + `references/clerk.sql` | `docs/movie-night/` | `session-open.sql` removed. Packaged to `~/Desktop/movie-night.skill` |
| Lessons | Supabase | 10 v4-night rows set inactive, 3 v5 rows at weight 4; law still 10 |
| `film-debrief` skill | `~/.claude/_archive/` | Stale 0-5 scale twin, retired |

**Setup done by Dixon 2026-09-22:** Movie Night project created with the instructions, skill re-saved. Next: after about a week of nights, re-check pick acceptance and note length (see the plan's Why section).

## Movie Night v4, pass 1

Brief: `docs/plans/2026-09-13-movie-night-v4.md`. Database side only. Applied
live to Supabase `swjqlfcqvcrnydpyjyog` through the MCP, never `db push`.

| What | Commit | Notes |
|---|---|---|
| Recs expire | `977b224` | `film_recommendations.status` gains `expired`; 61 suggested rows older than 21 days backfilled. `film_expire_recs()` is idempotent and runs at the top of the brief. `film_status` ranks `expired` below `dismissed`; `film_check` reads `FRESH (pitched Aug 2026, passed)` |
| Open rec cap | `977b224` | Insert trigger refuses a 16th open suggested row with `open rec cap 15, dismiss or expire first`. Tested in a rolled-back transaction |
| Prediction loop | `977b224` | `predicted_score`, `predicted_on`. The log trigger appends `{title, predicted, live, date}` to the profile's `calibration.predictions[]`. `film_calibration` reports n, mean signed error, mean absolute error, error by key and by tag. Reported, never applied |
| `film_taste_signals` | `977b224` | Report-only. tag (n>=3), emotional key, runtime band, decade, director (n>=2), genre (n>=3). 63 rows on current data. No subtitled row this pass |
| `film_sessions`, `film_key_tags` | `977b224` | The night's shape written at session open; the key-to-tag map created empty for Chat to seed |
| `film_pitch_pool` | `977b224` | Fresh or expired, on an active service, inside the runtime budget, ranked by key match then taste signal then never-pitched. Works with `film_key_tags` empty |
| `film_recall(q)` | `977b224` | Full text over hot takes and long form, session notes, lesson rules and evidence, plus trigram on titles. GIN indexes added |
| `film_rank(title_id)` | `977b224` | Rank over ledger plus certified. Top 5 verified identical to the wall's hang order in `emit_vault_data.py` |
| `film_certify_shelf` | `977b224` | Archive, memory 9 or better, uncertified, top 3. In the retro always, in the brief only on a week with no sessions |
| Brief diet | `977b224` | `film_session_brief()` 27,523 chars to 7,221. Acceptance was under 8,000 |
| Retro grows | `977b224` | Calibration report, certify shelf, law audit (active weight 5 against the cap of 10) |
| SKILL.md to v4 plus four references | `ea7e4c4` | Session open writes the session row, pick gate gets Mode and Pool first, predictions on every pitch, the rank line out loud, weight 4 vs weight 5 semantics, `film_recall` before memory |

### Open after pass 1, all closed by pass 2 below

- **The retro pass.** Chat and Dixon demote the 31 active weight-5 laws to 10.
  Until that lands, the brief carries first sentences instead of verbatim law
  (`lessons_digest.law_verbatim` says which). Everything else is waiting on it.
- **The law-cap trigger.** The cap of 10 is documented and audited in
  `film_retro().law_audit`, not enforced. It ships after the demotion.
- **TMDB enrichment.** The four title columns are deferred; the brief says so
  and `references/schema.md` marks them "pass 2, not live".
- **Repackage `docs/movie-night/movie-night.skill`.** Untouched on purpose.
  The installed skill is still v3 until this is repackaged after the retro.

### Hazard worth naming

The open rec cap is live at 15 while the table is still being drained. Open
suggested was 13 at the end of this pass, so there is room, but the cap can
refuse a pitch mid-session. The error text says what to do; it is not a bug.

## LE GAMAAR, Session 1 done (2026-09-22)

Plan: `docs/plans/2026-09-22-le-gamaar-basterds-room.md` (build log §18). Watch it:
`preview_start vault-dev-b` (port 5191), then `/dailies.html`.

| What | Commit | Notes |
|---|---|---|
| Wall to 53 films | `f4ce63c` | avg 8.6, all 53 posters; mailbox marker written |
| One-command pull | `f4ce63c` | `python scripts/pull.py` then `npm run data`. `vault_pull()` + `vault-pull` fn. Token: `~/.vault-cron-token` (the cron secret) |
| film-enrich v4 | `f4ce63c` | keeps cast (`cast_top`), `images` action, strict `link` action. Source now in `supabase/functions/` |
| Cast + Familiar Faces | `add1b54` | `data/cast.json` (119 slugs), headshots in `public/cast/`, `faces` in vault-data |
| Greybox, whole building | `47067ad` | `src/rooms/bespoke/basterds/` zones.js + Basterds.jsx; lazy chunk 3.9 KB gz |
| content.js, ?text, Threshold, interact key | this commit | `?text` has "Inside the room"; F/Enter/Space/pad A now use touchables in every room |
| THE DAILIES | `f4ce63c` | `dailies.html` (dev only) + `scripts/dailies.py` |

**Session 2 done (2026-09-22):** the street (facade to the film's own, marquee + ladder state,
rain, Morris column doors), the five lobby cards with stills, the floorboard (chapter 1 under
glass), the vitrine, the counter, Chapter Six arrival. Build log §18.

**Session 3 done (2026-09-22):** the seating chart, the Box, the screen and its reels, the
booth, behind the screen, the fire. Build log §18.

**Session 4 done (2026-09-23):** La Louisiane (`dabfdc7`: Who am I? deck, three fingers,
Bridget's shoe and its pair on her seat, banner, clock, Wilhelm's table), the sound recipe
(`f877036`, six zone buses), house lights = history (`d47f34e`: switch on the lobby wall, the
screen's history card, pinned notes), polish (`ec92df6` + final: beam via HazeCone, chandelier,
pilasters, Zoller's card). 60 fps every zone at DPR 2; 7 lights. Build log §18.

**Le Gamaar FINISHED (2026-09-23, ~1:40am):** every item on `docs/films/inglourious-basterds.md` built, checks JSON green, kit extracted to `src/rooms/kit/`. Only Dixon's walk is open.

**Two-Scene rebuild (2026-09-23), merged to master:** the room is now the pilot for
`docs/VAULT-TWO-SCENE-STANDARD.md` (the format for every film: Arrival, Threshold, ONE Room).
The street doors cut into one picture-palace volume holding everything (chapter cases, seating
chart, booth at the balcony front with the round port, opera box, La Louisiane in the arch,
Stolz der Nation playing, the fire). First kit pieces in `src/rooms/kit/architecture.jsx`.
Film sheet and what's left: `docs/films/inglourious-basterds.md`.

**Left (optional, plan §15.5):** signature lines on seat-card backs (need a checked source per
line), the walkable Box. **Dixon's gate:** walk it himself in about a week and run the §0 test.
Open for Dixon: merge the duplicate Sinners row in `film_titles`. (Valkyrie's panel landed in
`cc87451`; the header at 390 was fixed in `e605e72`.)

## Agreed, not started


**LE GAMAAR, the Inglourious Basterds room (planned 2026-09-22).** Plan:
`docs/plans/2026-09-22-le-gamaar-basterds-room.md`. A walkable cinema (street, lobby with five
chapter cards, auditorium seating chart of the whole cast, projection booth with chapter
reels, behind-the-screen fire, La Louisiane cellar card game), plus the Morris column
(Familiar Faces, cross-film doors by shared actor). Four build sessions. Session 1 starts
with the owed wall pass (47 to 53 films) and the PULL.sql emotional_key fix. Rules opened
up the same day (brief §1): faces, stills, logos, real fonts and dialogue as text are all in;
recorded film audio is the one hard line. Owed to Dixon: 3D actor figures (recommended not yet).

**Phase 1, the pipeline.** Half done. Remaining, and still blocking:
- [ ] Emit the 78 `pitched` titles with their reasons (the far wing)
- [ ] Emit the 154 recommendations with reasoning (every proposed ending needs them)
- [ ] Emit full `film_status` state per title, plus `certified_on` / `certified_score`
- [ ] `plain_summary` per film, 2-3 sentences, ~8th-grade. Hand-written, never auto-simplified
- [ ] `data/archive.json` is 64 against 65 live. `PULL.sql` query 10 fixes it

**Phase 2, the slice.** House lights done everywhere. Still owed:
- [x] ~~Fragments in the 16 bespoke rooms~~ **CLOSED, do not reopen.** Tried
      deriving carriers from each room's collider registry so the take could
      auto-place without per-room authoring. Built it, looked at it, reverted
      it. Two reasons. The placement was bad: a scrap ends up edge-on beside a
      door frame, which is worse than no scrap. And more importantly the
      premise was wrong. The floating-card problem is a TEMPLATE-room problem.
      The bespoke sixteen already hand-place his writing in world (Memento's
      wall of notes, Sicario's mission brief on its stand, Sorry to Bother
      You's RegalView poster), and a generic fallback degrades rooms that
      already solved it better. If a specific bespoke room ever reads as
      card-y, author `info.fragments` for that one room.
- [ ] The bloodline door between the two, opening on the authored note
- [ ] The pocket you cannot see from the door, and one go-stand-somewhere-else
      sightline per room
- [ ] Ear to the door (needs the walkway)
- [ ] Judge the whole thing on a phone

**Then:** spine (zustand store, controller, lazy rooms, render path,
deterministic mode), shell and arrival, the building, the rooms, below grade,
the ending.

## Owed to Dixon (decisions only he can make)

1. ~~The Court or the flat strip?~~ **The Court** (Dixon, 2026-10-14, after walking both prototypes). Built as Phase 5's first pass: `src/building/`.
2. The basement guess: does dialling a number beside his cheapen the numbers?
3. Dawn as a soft ending at ~40 minutes, or no clock?
4. The 78 pitched doors are public. Comfortable?
5. The owner's verb. What do you want at 1am with the take just written?

## Verified this session, worth not re-deriving

- **All 60fps.** Wall, malignant, enemy, memento, darkknight, br2049, sicario,
  stby, barbarian: zero console errors, 60fps each when measured in isolation.
  A sweep that opens nine pages in one browser reports 22fps for the wall and
  35 for memento; that is measurement contention, not a regression. Measure
  one page per browser instance.
- **The mobile arrival WAS broken and is now fixed** (`4aed73e`). At 390x844
  the wall used to crop on both sides with Memento off the left edge. Stations
  now declare the world width they must show and the rig steps back to fit.
  Before and after: `_shots/sweep-mobile.png` and `_shots/frame-phone.png`.
  Still true that the wall sits small in portrait with dead ceiling and floor
  above and below it; the arrival composition is Phase 4 work.

## Movie Night v4, pass 2

Brief: `docs/plans/2026-09-13-movie-night-v4.md`, order of operations step 3.
Database side only, applied live to Supabase `swjqlfcqvcrnydpyjyog` through
the MCP, never `db push`. Migrations `20260914015644` and `20260914015720`.

| What | Notes |
|---|---|
| Law-cap trigger | `film_lessons`, before insert or update. An eleventh active weight-5 row raises `law cap 10: supersede or demote a weight-5 first`. Updating a law in place passes, because the row does not count itself. Proved in a rolled-back DO block with the count sitting at exactly 10 |
| Digest verbatim again | No code change needed. Pass 1's `law_n <= 10` test flipped on its own once the retro demoted 31 laws to 10. `law_verbatim` true, brief 7,213 chars, acceptance was under 8,000 |
| Registry enrichment | `film_titles` gains `original_language`, `origin_country text[]`, `keywords text[]`, `tmdb_fetched_at`. All 231 rows with a `tmdb_id` backfilled, zero failures. Idempotent: a second run fetched 0 and skipped 231 |
| `film-enrich` edge function | New, `verify_jwt` off at the gateway, cron secret or Dixon's JWT checked in-function, same pattern as `film-tmdb`. The TMDB key stays a Supabase secret and never touches the PC |
| `scripts/enrich_titles.py` | Calls the function and prints fetched, skipped, failed. Needs `FILM_ENRICH_TOKEN` in the environment, nothing else |
| Subtitled signal | `film_taste_signals` gains the `subtitled` dim: `yes` when `original_language` is not `en`, `no` when it is, `?` when unknown. `taste_summary` picked it up with no change because it reads every dim |
| Pitch pool reads keywords | `film_pitch_pool` matches the night's key against TMDB keywords as well as genres, and the taste `why[]` includes keyword tag signals |
| Skill repackaged | `docs/movie-night/movie-night.skill` rebuilt from the v4 SKILL.md plus the four references. The installed skill is v4 now, not v3 |
| `references/schema.md` | The four title columns and the law-cap trigger are documented as live. Nothing is marked "pass 2, not live" any more |

### Open after this pass

- Subtitled has no `yes` row yet: 49 scored films are English, 2 are unknown.
  The dim is live and will fill itself the first time he logs a subtitled film.
- `film_key_tags` is still empty, so the pitch pool's keyword matching does
  nothing until Chat seeds the key-to-tag map.
- Enrichment is a manual run. Nothing schedules `film-enrich` yet; the 90 day
  staleness window is there for when it does.

## Standing hazards

- ~~Flash~~ **CLOSED.** `flashPolicy.js` covers `DwellConcede` and `Enemy`
  (rate and saturation), and `claimFlash` now gates every full-view luminance
  event through one shared budget with a hard 700ms floor, which caps the
  whole app at 1.4 Hz no matter how many systems fire. `ResetFlash` and
  `ScheduledCut` route through it and both respect `content.roomEvents`.
  Barbarian's smash cut, Stby's swerve and `Develop`'s wash route through it
  too since the 2026-09-27 audit. Still unrouted: `ColdOpen`'s blink (it
  already honours `motion.coldOpen`).
- ~~No content warning~~ **CLOSED.** `Threshold.jsx` renders before any WebGL
  work, names the specific hazards with the specific films, and offers the
  calm and steady presets in the same breath. Verified: zero canvas elements
  behind the gate.
- ~~No pause~~ **CLOSED.** `frameloop="never"` while Options is open.
- **`?text` is the only screen-reader path.** The canvas has no focusable
  proxies yet. This is the largest remaining accessibility gap.
- **Some Options switches are stored but unread.** Wired: flash level,
  keyboard turn, travel, head bob, cold open, dust, high contrast, room
  events, rooms react to you, text size, mono, hold-to-toggle, invert Y, keep
  signage. Not yet: captions, plain language, move vignette, per-room content
  skip and warn-before.

| Weekly enrich cron `film-enrich-weekly`, Sundays 09:00 UTC | see git | Same cron-secret pattern as provider refresh. Proved live: 200, fetched 0 / skipped_fresh 231. Open: Dixon re-saves `movie-night.skill` in Chat |

## Oct 7 wall pass and sweep

- Published through Hot Fuzz: 65 films, average 8.70. Frailty, Dunkirk and Hot Fuzz have full backs, no bespoke fronts. Death of Stalin re-scored 9.1 to 9.3 (struck first number kept).
- Rank lines ("#N of M, tied at S with ...") are now computed by `emit_vault_data.py` from the live scores. Hand-typed ones had gone stale at 53, 57 and 62. Keep writing the sentence in that shape and the emitter keeps it true.
- Frailty linked to TMDB 12149 (US release 2002, so its year is 2002, matching every other title). Duplicate Sinners row merged into 5373f321.
- By design, not bugs: the four franchise rows (Bond, Bourne, LOTR, Apes) have no year or tmdb_id; the "No. N" label in each panel is hidden by CaseFile; `lessons.json` is taste-scope only, so the Oct 7 "rewatch to rescore" rule stays off the wall.

## The Court, Phase 5 first pass (2026-10-14)

- A plain visit lands on the Court (`src/building/`): a U around a lit pool, one floor per whole point, the tens in a rooftop penthouse, the office (Room 4) out front. Every door is placed from `vault-data.json` by `building/layout.js`; nothing lists films. Room number = score x 10, ties lettered by watch date (93A to 93I).
- Doors open the real rooms with the develop wash; "back outside" (and Esc) puts you on the walkway beside the door you went in by. The office door opens the wall, unchanged; the dock's "outside" goes back out.
- `?wall` (or any `?film=`/`?print=`/`?room=` address) still lands straight in the motel room. `scripts/shot.py` station shots now pass `&wall`.
- Not built yet from the plan's Phase 5 list: blank nights, shared-night porch lights, the north wall as a scale model, ear to the door. Calls 2 to 5 above are still open.

