# Dunkirk, the Two-Scene room — brief for builder-opus
Date: 2026-12-06 · Repo: /Users/dixonb/Code/movie-vault · Branch: claude/dunkirk-room (already checked out, work in place, no worktree) · Author: lead session (Opus)

## 1. Decision (what and why)
Dunkirk is 10.0, #1 on the wall, and the only 10 still in a template room (the Mole config in
`src/rooms/configs.js`). It becomes the second film built to `docs/VAULT-TWO-SCENE-STANDARD.md`
after the Le Gamaar pilot: an Arrival (the East Mole, ending at Commander Bolton's binoculars),
a Threshold (look through the binoculars, a little boat comes out of the haze, cut), and one
Room (Mr. Dawson's boat, the Moonstone, in mid-Channel, where the three timelines meet).
**The film sheet is the spec: `docs/films/dunkirk.md`. Read it first and build exactly that.**
Rejected and not to drift back to: a bigger template room, six half-built spaces (the pilot's
mistake), a train-carriage or beached-trawler Room, any info cards on the Arrival.

The work comes in two phases. **Do Phase 1 only, then report.** Phase 2 (the eight slots'
content) comes as a follow-up message.

## 2. Files you own
- `src/rooms/bespoke/dunkirk/` (new folder): `Dunkirk.jsx` (default export, the room), `zones.js`
  (footprints, floors, zones, SPOTS, entry/return points), `Mole.jsx` (the Arrival), `Moonstone.jsx`
  (the boat), `Sea.jsx` (water, flotilla, far beach, smoke, Spitfires), `content.js` (every string,
  from the film sheet only), `*Textures.js` as needed. Phase 2 files will go here too.
- `src/rooms/registry.js`: add `dunkirk: lazy(() => import('./bespoke/dunkirk/Dunkirk.jsx'))` to `BESPOKE`.
- `src/rooms/audio/recipes/dunkirk.js`: replace the template recipe with the bespoke one (zone
  buses, as `recipes/basterds.js` does). Keep `recipes/index.js` resolving it.
- `src/rooms/audio/captions.js`: Dunkirk's caption lines.
- `src/rooms/configs.js`: the `dunkirk` entry's `grade` and `camera` only, if the bespoke room needs them changed.
- `src/rooms/kit/`: NEW files only, if you lift something reusable (say so in the report). Do not change existing kit files' behaviour.
- `scripts/check_dunkirk.mjs` (new, optional in Phase 1): walk check modelled on `scripts/check_basterds.mjs`.
Touch nothing outside this list. Data files, `public/vault-data.json`, `scripts/emit_vault_data.py`,
`src/building/`, other rooms and `docs/STATUS.md` are the lead's. If you need another file, stop
and put it in OPEN / BLOCKED.

## 3. Hard rules
- Never commit or push; never rename or move files. The lead commits.
- Do your own recon first: `src/rooms/bespoke/basterds/` end to end (Basterds.jsx, zones.js,
  Rue.jsx, Hall.jsx, Theatre.jsx, ArrivalCard.jsx), `src/rooms/kit/*`, `src/rooms/FilmWorld.jsx`,
  `src/rooms/colliders.js`, `src/rooms/figure.jsx`, `src/rooms/audio/engine.js`,
  `recipes/basterds.js`, `houseLights.js`/`useHouseLights.js`, `src/hazards.js`,
  `src/flashPolicy.js`, `src/settings.js`. Write your plan to your scratchpad before building.
- Read the standard's "Lessons from the pilot build" (all eleven) and follow them, especially:
  hero frames before geometry; hand-authored walls for one volume; 2D collision with one floor
  per point (the saloon sits under nothing walkable); the Threshold is a cut, the two scenes
  share no footprint, guard the walk-in trigger after rig flights; glow does the lighting (seven
  real lights max per scene); never repaint big canvas textures on a timer; time the arrival by
  painted frames; blank gamepads in headless scripts; write source files atomically (temp file
  then rename).
- Content: only what the film sheet says. Every visible string lives in `content.js`. No facts,
  names or dialogue beyond the sheet: if you want one, write `TODO(lead)` and report it.
  His words are verbatim from the sheet, never edited. No emojis. No em dashes or en dashes in
  any string. No recorded film audio (everything synthesised). No swastikas.
- No new npm dependencies.
- This Mac is the Neo (8 GB): ONE dev server (port 5173, reuse one if it is already up), ONE
  headless browser at a time, closed after each shot run. Never several in parallel.
- Personal project: no DWD branding, no gold, no Tamara Mark.

## 4. Intent (Phase 1)
Everything is in `docs/films/dunkirk.md`. Phase 1 builds the places, the movement, the light,
the sound beds and the transitions; Phase 2 fills the slots.

**Phase 1 delivers:**
1. `zones.js`: footprints and floors for the Mole walkway and the boat (foredeck, wheelhouse
   raised ~0.3 m, saloon down three steps, aft cockpit), zones `mole`, `foredeck`,
   `wheelhouse`, `saloon`, `cockpit`, and SPOTS: `arrival`, `mole-mid`, `bolton`, `aboard`
   (hero frame 1, aft cockpit looking forward), `bow` (hero frame 2, looking aft), `chart`
   (hero frame 3, chart table close), `saloon`. `?spot=` and a `window.__dunkirkSpot(name)` hook
   like Basterds.
2. **The Arrival, the Mole**, complete to its hero frame against `public/stills/dunkirk/arrival.jpg`,
   `mole.jpg` and `bolton.jpg`: the plank walkway on piles with both rails, the two packed files
   of helmeted soldiers down the left side (near ones as `Figure`, far ones instanced cheap
   silhouettes), the hospital ship moored far down on the right, the beach curving away on the
   left with its queues into the surf (`beach.jpg`, `queues.jpg`), the two leaning smoke columns
   on the left horizon with a faint orange base, low white sky, haze. Movement: surf, water at the
   piles, drifting smoke, idle breathing, a gull, the occasional falling leaflet, a high far pair
   of Spitfires (no flash).
   The leaflet on the boards near spawn is touchable (Phase 2 fills what it shows; give it the
   touch now).
   **Arrival card** via the kit's `ArrivalCard`: the tick, the kicker and **D U N K I R K** as the
   sheet describes, then the cut and a slow push down the walkway.
   **Bolton** at the right rail at the end of the walk (greatcoat, peaked cap), binoculars on the rail.
3. **The Threshold:** touch the binoculars or walk into the spot → a binocular mask closes over a
   view of the open sea and haze with a white boat coming out of it, about 1.5 s, `cutTo` through
   black, land at `aboard`. The Room chunk is already loaded (the whole room is one lazy chunk,
   so this is free). **Way back:** the boarding ladder at the Moonstone's stern quarter, touch → cut
   to the Mole facing land.
4. **The Room, the Moonstone**, complete as architecture against `room.jpg`, `boats.jpg`,
   `deck.jpg`, `hull.jpg`, `peter.jpg`: white hull with sheer and flare (not a box), teak deck
   planks, varnished mahogany wheelhouse with big framed windows and a white roof, the mast and
   rigging, brass wheel, binnacle and bell, the chart table, the companionway down to the saloon,
   a real saloon interior (panelled mahogany, portholes showing the sea, benches, the table, two
   lamps, a skylight, and the three EMPTY shelves: port, starboard, and an overhead rail, plus the
   aft bulkhead where they meet), the aft cockpit with the red ensign on its staff and the stern
   rail, the boarding ladder. MOONSTONE lettered on the bows and the life ring. No greybox or flat
   raster wall survives. Three light layers, seven real lights max, the rest emissive.
   Figures placed: Dawson at the wheel, Peter on deck, Collins sitting on the foredeck hatch in wet
   flying kit, the shivering soldier wrapped in a blanket in the cockpit.
5. **Around the boat (`Sea.jsx`):** sea on every side with a gentle swell (a cheap shader, it must
   hold 60 fps), the flotilla of little boats instanced at 60 to 400 m ghosted in haze (Phase 2's
   event brings them out: expose a 0..1 `reveal` control), the far Mole and beach under the smoke
   (low detail; the Arrival's full crowd must not render from out here), the minesweeper's oil
   slick off the port quarter, an occasional Spitfire pass. The gentle deck roll: move the world
   around the boat by a fraction of a degree, never the camera; off under reduced motion.
6. **Sound beds** (recipe `dunkirk.js`, zone buses): Arrival bus and Room buses as the sheet lists,
   the saloon muffled. The tick runs in both. Event sounds are Phase 2.
7. **House lights** work in both scenes (the house switch lives inside the Room, never on the Mole).
8. Registry entry, lazy. The room resolves through `getRoomConfig` like every other.

**Iterate each hero frame against its reference at least three times** (shoot, compare, fix)
before the checks. "Matches" means: same composition and eye line, the same big shapes in the
same places, the same palette and haze; not pixel-identical.

## 5. Verification
- Run: `npm run build` (must pass); the dev server; your walk check if written.
- Shots, real headless Chrome at DPR 2 (use `scripts/dailies.py --room dunkirk --spot <name>`
  with `--phone` for 390 wide, or the repo's shot tooling), saved to `_shots/dunkirk/` with
  exactly these names: `01-arrival-desk.png`, `02-arrival-phone.png`, `03-bolton-desk.png`,
  `04-threshold-mid.png` (the binocular mask mid-transition), `05-aboard-desk.png`,
  `06-aboard-phone.png`, `07-bow-desk.png`, `08-chart-desk.png`, `09-saloon-desk.png`,
  `10-saloon-phone.png`.
- Console: zero errors in every shot.
- Frame rate: measure each scene with `scripts/peek.py --fps` (one page per browser instance).
  Report the number AND whether headless used a GPU or SwiftShader; a SwiftShader number is not a
  GPU number, say so rather than claiming 60.
- Checks JSON (every value true when you report, or say why not):
```json
{
  "build_passes": false,
  "zero_console_errors_all_shots": false,
  "arrival_matches_reference_three_passes": false,
  "arrival_has_no_info_cards": false,
  "threshold_under_2s_no_wait": false,
  "way_back_to_mole_works": false,
  "room_is_one_space": false,
  "no_greybox_walls": false,
  "room_matches_reference_three_passes": false,
  "seven_lights_max_per_scene": false,
  "hero_frames_desktop_and_390": false,
  "house_lights_both_scenes": false,
  "no_recorded_film_audio": false,
  "no_strings_outside_content_js": false,
  "no_em_or_en_dashes_in_strings": false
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
