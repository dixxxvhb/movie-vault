# Memento, the Two-Scene room — brief for builder-opus
Date: 2026-12-06 · Repo: /Users/dixonb/Code/movie-vault · Branch: claude/dunkirk-room (already checked out, equal to master; work in place, no worktree, do not switch branches) · Author: lead session (Opus)

## 1. Decision (what and why)
Memento is 10.0, tied #1 on the wall with Dunkirk. Its current room (`src/rooms/bespoke/Memento.jsx`
+ `mementoTextures.js`, the Discount Inn as a plaster box with a corridor) predates the standard and
is replaced outright. It becomes the third film built to `docs/VAULT-TWO-SCENE-STANDARD.md` after
Le Gamaar and Dunkirk: an Arrival (the lot outside the abandoned warehouse, in full colour, Teddy
waiting by his Chevrolet, the Jaguar's trunk up), a Threshold (walk into the warehouse doorway: a
Polaroid border closes over the view, the picture fades to an undeveloped white, cut), and one Room
(Leonard's motel room at the Discount Inn, **black-and-white at rest**, whose event is the Polaroid
developing and the colour coming back).
**The film sheet is the spec: `docs/films/memento.md`. Read it first and build exactly that.**
Rejected and not to drift back to: the old room's plaster box and corridor, a wall of index cards,
six half-built spaces, any info cards on the Arrival, a room that is in colour at rest.

The work comes in two phases. **Do Phase 1 only, then report.** Phase 2 (the eight slots' content)
comes as a follow-up message.

## 2. Files you own
- `src/rooms/bespoke/memento/` (new folder): `Memento.jsx` (default export, the room), `zones.js`
  (footprints, floors, zones, SPOTS, entry/return points, triggers), `Lot.jsx` (the Arrival),
  `Motel.jsx` (the Room), `content.js` (every string, from the film sheet only), `*Textures.js` as
  needed. Phase 2 files go here too.
- `src/rooms/registry.js`: replace the eager `import Memento from './bespoke/Memento.jsx'` and its
  `memento: Memento` entry with `memento: lazy(() => import('./bespoke/memento/Memento.jsx'))`,
  next to Dunkirk's.
- Delete `src/rooms/bespoke/Memento.jsx` and `src/rooms/bespoke/mementoTextures.js` once nothing
  imports them (grep first; comments elsewhere that mention them can stay).
- `src/rooms/audio/recipes/memento.js`: replace the old recipe with the bespoke one (zone buses, as
  `recipes/dunkirk.js` does). Keep `recipes/index.js` resolving it.
- `src/rooms/audio/captions.js`: Memento's caption lines.
- `src/rooms/configs.js`: the `memento` entry's `grade` and `camera` only (and its comment).
- `src/hazards.js`: the `memento` entry only (the old "flickering tube light" is gone; say what the
  new room has, if anything: the colour change is slow and has no flash).
- `src/App.jsx`: only the `SLOW_WASH_SLUGS` line, and only if Memento's long develop wash fights
  the arrival card. Say so in the report if you change it.
- `index.html`: you may add Google Font families to the existing fonts `<link>` (one marker hand
  for Leonard's writing, for example Permanent Marker; one typewriter or office face if needed).
  Nothing else in that file.
- `src/rooms/kit/`: NEW files only, if you lift something reusable (say so in the report). Do not
  change existing kit files' behaviour.
- `scripts/check_memento.mjs` (new): walk check modelled on `scripts/check_dunkirk.mjs`.
Touch nothing outside this list. Data files, `public/vault-data.json`, `scripts/emit_vault_data.py`,
`src/building/`, other rooms, `docs/` and `docs/STATUS.md` are the lead's. If you need another
file, stop and put it in OPEN / BLOCKED.

## 3. Hard rules
- Never commit or push; never rename or move files (the two deletions above are the only removals).
  The lead commits.
- Do your own recon first. The closest model is Dunkirk: `src/rooms/bespoke/dunkirk/` end to end
  (Dunkirk.jsx, zones.js, Mole.jsx, Moonstone.jsx, Sea.jsx, content.js, lift.jsx, Clocks.jsx,
  Game.jsx, Glide.jsx, LogBook.jsx), then `src/rooms/kit/*` (ArrivalCard, threshold, architecture,
  notes, paint, crowd, mergeStatic), `src/rooms/FilmWorld.jsx`, `src/rooms/colliders.js`,
  `src/rooms/figure.jsx`, `src/rooms/audio/engine.js`, `recipes/dunkirk.js`, `src/rooms/gradeBus.js`
  and how `App.jsx` applies a grade override (`HueSaturation`, `saturation: -1` is full
  black-and-white), `houseLights.js`/`useHouseLights.js`, `src/hazards.js`, `src/flashPolicy.js`,
  `src/settings.js`, `scripts/check_dunkirk.mjs`. Skim the old `bespoke/Memento.jsx` for its split
  grade only. Write your plan to your scratchpad before building.
- Read the standard's "Lessons from the pilot build" (all eleven) and follow them, especially:
  hero frames before geometry; hand-authored walls for one volume; 2D collision with one floor per
  point; the Threshold is a cut, the two scenes share no footprint, guard the walk-in trigger after
  rig flights; glow does the lighting (seven real lights max per scene); never repaint big canvas
  textures on a timer; time the arrival by painted frames; blank gamepads in headless scripts;
  write source files atomically (temp file then rename).
- Known from Dunkirk (docs/STATUS.md): `arrivalWanted()` in `kit/ArrivalCard.jsx` matches
  "arrival" anywhere in the query, so `?spot=arrival` plays the card; work round it as Dunkirk does.
- The Room is black-and-white at rest through the grade bus (`setGradeOverride`, saturation -1,
  contrast up), not by painting things grey. Every material keeps its true colour so the event can
  bring it back. Clear the override on unmount and when you leave for the Arrival; the Arrival is
  in colour.
- Content: only what the film sheet says. Every visible string lives in `content.js`. No facts,
  names or dialogue beyond the sheet: if you want one, write `TODO(lead)` and report it. His words
  are verbatim from the sheet, never edited. No emojis. No em dashes or en dashes in any string.
  No recorded film audio (everything synthesised). Stills from `public/stills/memento/` may be
  used as images where the sheet says so.
- The gun is a prop on the dresser: no muzzle flash, no firing, nothing triggered by it.
- No new npm dependencies.
- This Mac is the Neo (8 GB): ONE dev server (port 5173, reuse one if it is already up), ONE
  headless browser at a time, closed after each shot run. Never several in parallel. The Browser
  pane draws nothing while hidden: shoot with playwright from `~/Code/holler/node_modules`
  (`channel: 'chrome'`, which gives ANGLE Metal on the GPU).
- Personal project: no DWD branding, no gold, no Tamara Mark.

## 4. Intent (Phase 1)
Everything is in `docs/films/memento.md`. Phase 1 builds the places, the movement, the light, the
sound beds and the transitions; Phase 2 fills the slots.

**Phase 1 delivers:**
1. `zones.js`: footprints and floors for the lot and the motel room, zones `lot` and `room` (plus
   `table` and `vanity` if useful for audio), and SPOTS: `arrival` (the hero frame), `lot-mid`,
   `doorway`, `inside` (hero frame 1, just inside the motel door), `bed` (hero frame 2, from the
   dresser side near the window looking at the headboard), `table` (hero frame 3, the round table
   close), `vanity`, `window`. `?spot=` and a `window.__mementoSpot(name)` hook like Dunkirk.
2. **The Arrival, the lot**, complete to its hero frame against `public/stills/memento/arrival.jpg`
   (and `doorway.jpg`, `polaroid.jpg`): the long pale galvanised corrugated wall with its seams,
   rust and one dark doorway under a lintel; the boxy dark grey Chevrolet on the left (chrome
   bumper, three red tail lights a side); Teddy standing at its rear quarter (white polo, dark
   trousers, wire glasses, moustache, watch); the black Jaguar XJ8 on the right with its trunk lid
   up and a cardboard box inside; gravel and dirt, weeds, the plant against the wall; the roof
   edge, a power pole and line, dry hills far off, a white-hot sky. Hard warm afternoon sun.
   Movement: heat shimmer, weeds and plant stirring, an occasional dust devil, a sheet breathing in
   a broken high window, Teddy's idle breathing with his head turning to follow you, a fly, a car
   far off on the road behind you.
   The Polaroid on the gravel near spawn is touchable (Phase 2 fills the un-develop; give it the
   touch now).
   **Arrival card** via the kit's `ArrivalCard`: the eject whirr, a Polaroid whose picture fades
   to white, the kicker *Now... where was I?*, and **MEMENTO** in black marker caps on the print's
   bottom border, as the sheet describes; then the cut and a slow push toward the doorway.
3. **The Threshold:** touch the door frame or walk into the doorway → a white Polaroid border
   closes in over the view (the view is the picture, thick bottom margin), the picture drains of
   colour and fades to an undeveloped milky grey (about 0.8 s), `cutTo` through black, land at
   `inside`, black-and-white. Under 2 s, the Room chunk already loaded. **Way back:** the motel
   room door (touch, or walk into it) → cut to the lot facing out toward the road.
4. **The Room, the motel room**, complete as architecture against `room.jpg`, `bw.jpg`,
   `table.jpg`, `phone.jpg`: blue-grey walls with a real finish (not flat raster), baseboards, a
   popcorn ceiling, worn patterned carpet; the panelled headboard (two rows of raised square
   panels) on the left wall with the blue quilted spread on the bed; two pairs of swing-arm wall
   lamps with amber cone shades, glowing; two nightstands (near: the touch-tone phone with its
   coiled cord, a lamp, a notepad, a drawer that can open; far: an empty top for Phase 2); the
   window wall at the far end with heavy tan drapes and white sheers blazing, the wall AC unit high
   beside it; the round pedestal table and two padded chairs against the window; the laminate
   dresser with a CRT TV along the right wall; the vanity with a sink and a big mirror by the shut
   bathroom door near the entry; the room door with a chain and peephole. No greybox or flat raster
   wall survives. Three light layers, seven real lights max, the rest emissive; the window is the
   key. **Black-and-white at rest** through the grade bus, silver and high key like `bw.jpg`.
   Leonard placed: sitting on the edge of the bed in his tan suit and blue shirt, bent forward,
   pen in hand, over an empty patch of the spread (the Polaroids come in Phase 2).
5. **Sound beds** (recipe `memento.js`, zone buses): the Arrival bus and the Room bus as the sheet
   lists (the phone's ring is Phase 2). Event sounds are Phase 2.
6. **House lights** work in both scenes (the house switch lives inside the Room, never on the lot).
7. The colour switch: expose a 0..1 `colour` control on the Room (0 black-and-white, 1 full
   colour, with the sheet's develop curve in between: a faint cold cast first, then warm, then
   full), driven by the grade override. Phase 2's event drives it; in Phase 1 give it a debug hook
   (`window.__mementoColour(v)`) so the lead can shoot both states.
8. Registry entry, lazy. The room resolves through `getRoomConfig` like every other.

**Iterate each hero frame against its reference at least three times** (shoot, compare, fix)
before the checks. "Matches" means: same composition and eye line, the same big shapes in the same
places, the same palette and light; not pixel-identical.

## 5. Verification
- Run: `npm run build` (must pass); the dev server; `node scripts/check_memento.mjs`.
- Shots, real headless Chrome at DPR 2 (playwright from `~/Code/holler/node_modules`,
  `channel: 'chrome'`, gamepads blanked), saved to `_shots/memento/` with exactly these names:
  `01-arrival-desk.png`, `02-arrival-phone.png` (390 wide), `03-doorway-desk.png`,
  `04-threshold-mid.png` (the Polaroid border mid-transition), `05-inside-desk.png`,
  `06-inside-phone.png`, `07-bed-desk.png`, `08-table-desk.png`, `09-inside-colour-desk.png`
  (`__mementoColour(1)`), `10-bed-colour-desk.png`.
- Console: zero errors in every shot.
- Frame rate: measure each scene (one page per browser instance). Report the number at DPR 1 and
  DPR 2 AND whether headless used the GPU or SwiftShader. Every room on the Neo reaches 60 at DPR 1
  and about 20 to 24 at DPR 2 (Dunkirk 19 to 20); compare against that, never claim 60 at DPR 2.
- Checks JSON (every value true when you report, or say why not):
```json
{
  "build_passes": false,
  "zero_console_errors_all_shots": false,
  "arrival_matches_reference_three_passes": false,
  "arrival_has_no_info_cards": false,
  "threshold_under_2s_no_wait": false,
  "way_back_to_lot_works": false,
  "room_is_one_space": false,
  "no_greybox_walls": false,
  "room_matches_reference_three_passes": false,
  "room_black_and_white_at_rest": false,
  "colour_control_works": false,
  "seven_lights_max_per_scene": false,
  "hero_frames_desktop_and_390": false,
  "house_lights_both_scenes": false,
  "no_recorded_film_audio": false,
  "no_strings_outside_content_js": false,
  "no_em_or_en_dashes_in_strings": false,
  "old_room_removed_cleanly": false
}
```

## 6. Report format (fixed — use exactly this)
```
STATUS: done | partial | blocked
FILES TOUCHED: <paths, one per line>
WHAT CHANGED: <three to six lines, plain words>
CHECKS: <the JSON above, filled in>
SCREENSHOTS: <the named paths>
VERIFIED vs BELIEVED: <one line each — what you actually ran and saw, versus what you assume>
OPEN / BLOCKED: <anything you could not do, and why; every TODO(lead)>
```
