// Per-film room configs for the template engine (src/rooms/registry.js).
//
// Config shape:
//   {
//     family: 'mind-bender' | 'dread' | 'momentum' | 'spectacle' |
//             'intimate-tension' | 'weird-fable',
//     grade: {
//       bg, fogColor,          // hex — the room's base color
//       fogDensity,            // 0-1ish; GenericRoom derives fog far from it
//       key, keyIntensity,     // the room's one accent light
//       fill,                  // cool/neutral counter-light
//       ambient,               // ambient light intensity
//       sat, contrast, hue,    // world-aware Post grade pass (App.jsx),
//                              // fed to HueSaturation + BrightnessContrast
//     },
//     camera: { pos: [x,y,z], look: [x,y,z], fov, far },  // far optional
//     place: {
//       shell: 'box' | 'open' | 'corridor' | 'deck',
//       shellParams: {...},        // GenericRoom.jsx per-shell params
//       props: [ { type, pos, rot, scale, ...propParams } ],  // props.jsx
//       systems: [ { type, ...systemParams, wrapsProps? } ],  // systems/
//     },
//     info: { hotTakePos, hotTakeRot, scorePos, metaPos },  // optional
//   }
//
// Wave B fills all 41 ledger slugs below, transcribed from
// docs/IMMERSION-WAVEB-SPEC.md's table with docs/VAULT-IMMERSION-BRIEF-v2.md
// §5 winning wherever the two differ in spirit (the brief is the design
// intent; the table is structure). Tier 1 slugs (per the brief) get engine
// stand-ins here — bespoke rooms are Phase 2, not this wave. Any slug not
// listed still resolves through defaultConfigFor() below.
//
// Phase 3 cleanup: the first 16 entries below (memento through
// disclosure-day, registry.js's BESPOKE map) are now hand-built rooms —
// their component reads `film`/`config`/`infoVisible` directly and stages
// its own geometry, never GenericRoom. registry.js's getRoomComponent()
// picks BESPOKE[slug] over the family/place-driven path unconditionally
// once a slug is in that map, so a bespoke entry here is thin ON PURPOSE:
// only `family` (still feeds preset defaults into any grade/camera/lights
// field the entry doesn't set itself — see getRoomConfig's merge order),
// `grade`/`camera` (FilmWorld's ambient fill + the pre-enter camera, and
// each bespoke component's own `config.camera.pos`/`config.grade.bg`
// reads), and `lights` where a bespoke room actually asks for the layered
// rig (nightcrawler, currently the only one). `place` (shell/props/systems)
// and `info` (hotTake/score/meta positions) are BOTH dead for these 16 —
// grep confirms no bespoke component ever reads `config.place` or
// `config.info`; each one builds its own geometry and its own diegetic
// record placement by hand. They used to carry a full `place` block anyway
// (each was a Wave B GenericRoom stand-in before Phase 2 replaced it with a
// bespoke component) — stripped here rather than left as inert weight.

// Lays an authored scrap flat on a top (info.fragments tilt).
const FLAT = -Math.PI / 2

export const CONFIGS = {
  // ---------------------------------------------------------------- memento
  // "the motel room, backwards" — Discount Inn room: bed, dresser, wall of
  // notes, mirror. Duplicates as the room's own split-personality doubling;
  // ResetFlash as the reverse-timeline un-development. Score belongs mirrored
  // over the sink — InfoSurfaces has no mirror-flip param yet, so the score
  // plane is simply placed inside the mirror's reflection zone (adapted;
  // flagged for the architect).
  memento: {
    family: 'mind-bender',
    // grain/vignette/bloomIntensity: the Wave P1 baseline triplet, actively
    // overridden per-frame by Memento.jsx's own split-grade lerp (warm room
    // vs. silver corridor) — these three are just what shows before the
    // first useFrame tick and the floor gradeBus falls back to.
    grade: { key: '#c98a4a', fill: '#3a5560', sat: 0.05, grain: 0.06, vignette: 0.75, bloomIntensity: 0.24 },
    // ARCHITECT FIX (arrival composition): the old aim stood near the +Z
    // wall staring straight down -Z at the corridor door — at this room's
    // depth that put the door (a 2m-wide near-black slab) at ~45% of the
    // frame, with the bed and the whole note wall (on the far -X side
    // wall, nearly edge-on to a forward-only look) off-frame or clipped.
    // Pulled toward the +X corner and aimed diagonally across the room:
    // bed + nightstand read left-of-center, the note wall's near columns
    // catch the left edge, and the door still sits in frame but well off
    // to the right rather than dead center — "in frame, not the frame."
    camera: { pos: [1.35, 1.55, 1.95], look: [-1.1, 1.25, -0.75], fov: 52 },
  },

  // ----------------------------------------------------------- the-departed
  // Bespoke now (Phase 2, src/rooms/bespoke/Departed.jsx): camera retuned to
  // the hand-built roof/elevator geometry. `place`/`info` (Wave B's
  // GenericRoom stand-in) stripped Phase 3 — see the file header.
  'the-departed': {
    family: 'intimate-tension',
    // P1 polish pass (IMMERSION-V2-POLISH-SPEC.md): golden-hour triplet —
    // moderate grain (film-stock warmth, not noise), a gentle vignette (this
    // room is wide open sky, a heavy vignette would fight the haze), bloom
    // kept modest so the sun disc/skyline glow reads without blowing out
    // the dossier sheet.
    grade: { key: '#e8b060', fill: '#3a2e22', sat: 0.08, ambient: 0.27, grain: 0.06, vignette: 0.5, bloomIntensity: 0.34 },
    camera: { pos: [0, 1.6, 3.4], look: [0, 1.45, -3.3], fov: 54, far: 90 },
  },

  // ----------------------------------------------------------------- sicario
  // Bespoke now (Phase 2, src/rooms/bespoke/Sicario.jsx): the room's own
  // entry is the dusk staging ground, not the tunnel — grade/camera below
  // match its GROUND_STATION exactly (warm dusk, not tunnel green; the
  // green/thermal grade only exists as gradeBus overrides published once
  // you've actually descended, same seam Memento uses for its own split).
  // `place`/the old tunnel-only camera (Wave B's GenericRoom stand-in)
  // stripped Phase 3 — see the file header.
  sicario: {
    family: 'dread',
    // grain/vignette/bloomIntensity: the dusk-ground baseline — Deakins-dusk
    // reads clean (low grain, wide-open vignette), the tunnel's own
    // green/thermal triplet (Sicario.jsx's GREEN/THERMAL) takes over the
    // instant you're underground.
    grade: { key: '#e8935a', fill: '#2a3a55', sat: 0.05, ambient: 0.3, keyIntensity: 1, grain: 0.045, vignette: 0.6, bloomIntensity: 0.26 },
    camera: { pos: [0, 1.9, 3.2], look: [0, 0.85, -2.4], fov: 56, far: 90 },
  },

  // ------------------------------------------------------------------ matrix
  // Bespoke now (Phase 2, src/rooms/bespoke/Matrix.jsx): camera/grade below
  // match the bespoke room's own entry station exactly, same convention
  // 'the-sting' uses, so FilmWorld's ambientLight and the pre-enter camera
  // agree with what the hand-built rooftop actually shows. `place`/`info`
  // (Wave B's GenericRoom stand-in) stripped Phase 3 — see the file header.
  matrix: {
    family: 'spectacle',
    // P1 polish pass: green pushed properly (this room's gradeBus override
    // republishes sat/hue/contrast off these same fields — see Matrix.jsx),
    // grain low (a clean digital-ish freeze, not film stock), contrast up,
    // vignette moderate so the periphery glyph rain still reads at the edge.
    grade: { key: '#7fae5a', fill: '#2a3a22', sat: 0.12, hue: 0.03, contrast: 0.14, grain: 0.03, vignette: 0.46, bloomIntensity: 0.36 },
    camera: { pos: [0, 1.7, 3.4], look: [0, 1.3, 0], fov: 52, far: 300 },
  },

  // ------------------------------------------------------------------ br2049
  // Bespoke now (Phase 2, src/rooms/bespoke/BR2049.jsx): camera lowered to
  // match the bespoke room's own entry station (the brief's "camera height
  // lowered in this room only"). `place` (Wave B's GenericRoom stand-in)
  // stripped Phase 3 — see the file header.
  br2049: {
    family: 'spectacle',
    // bg/fogColor overridden: the ledger palette's own bg is the film's
    // warm Vegas-orange card gradient, right for a polaroid front but wrong
    // as this room's resting state — the brief's base grade is cold blue-
    // grey night, with the orange only rolling through periodically
    // (ScheduledCut, mounted in the bespoke room itself, owns that beat).
    // Wave P1 finishing pass: grain/vignette/bloomIntensity tuned like a
    // colorist for this film specifically — moody cold night, heavier
    // vignette than a lit interior room since the sea wall is meant to feel
    // like it's closing in at the edges of frame, and enough bloom to catch
    // the billboard glow + the wet-concrete sheen pools without blowing out
    // (the InfoPlinth's hot-take paper stays non-emissive, so it never
    // competes with those two intended bloom sources).
    // ambient lifted from 0.12: this room is a wide-open exterior (a 14m
    // sea wall, not a tight box), so the point-light falloff alone leaves a
    // bigger unlit gap between fixtures than a small interior does — a
    // slightly higher floor keeps far reaches of the wall/deck from reading
    // as pure void without flattening the grazing sheen the wetconcrete
    // material depends on (see BR2049.jsx's own LightRig comment).
    grade: {
      bg: '#0a1620', fogColor: '#0a1620', key: '#3a6a8a', fill: '#0a1620', sat: -0.15, ambient: 0.17,
      grain: 0.07, vignette: 0.84, bloomIntensity: 0.4,
    },
    camera: { pos: [0, 1.35, 3], look: [0, 1.05, -8], fov: 50, far: 200 },
  },

  // ---------------------------------------------------------------- the-sting
  // Bespoke now (Phase 2, src/rooms/bespoke/Sting.jsx): grade/camera below
  // match the bespoke room's own FRONT station exactly (its default entry
  // view) so FilmWorld's ambientLight and the pre-enter camera line up with
  // what the hand-built parlor actually shows. `place`/`info` (Wave B's
  // GenericRoom stand-in) stripped Phase 3 — see the file header.
  'the-sting': {
    family: 'weird-fable',
    grade: { key: '#c8964a', fill: '#3a2c1a', sat: 0.1, ambient: 0.24, grain: 0.07, vignette: 0.55, bloomIntensity: 0.26 },
    camera: { pos: [0, 1.5, 2.2], look: [0, 1.3, -1.6], fov: 50 },
  },

  // ------------------------------------------------------------------- enemy
  // Bespoke now (Phase 2, src/rooms/bespoke/Enemy.jsx): camera/grade below
  // already matched the bespoke room's own entry station, so no change was
  // needed here. `place` (Wave B's GenericRoom stand-in) stripped Phase 3 —
  // see the file header.
  enemy: {
    family: 'mind-bender',
    // P1 finishing pass: sat/contrast pushed past the pre-polish pass
    // (0.12/0.06) per the brief's "yellow-sepia haze grade pushed hard" —
    // Enemy.jsx's own setGradeOverride reads sat/contrast from here with
    // these as its fallback. A first pass pushed to 0.22/0.12 and clipped
    // every close-lit surface (furniture near the practical/bounce lights)
    // to solid white once Bloom's mipmap blur piled on top — contrast that
    // high only reads correctly on large, already-dim wall planes. Backed
    // off to a smaller-but-still-visible push. grain/vignette/bloomIntensity
    // are the Wave P0 grade triplet (spec #5), tuned for a grimy Toronto
    // apartment: more grain than darkknight's proof-room baseline, vignette
    // pulled in a touch, bloom kept modest so only the window/score stay
    // bloom-hot.
    grade: {
      key: '#c9a24a', fill: '#3a3020', sat: 0.16, contrast: 0.08,
      grain: 0.07, vignette: 0.66, bloomIntensity: 0.24,
    },
    camera: { pos: [0, 1.5, 1.8], look: [0, 1.4, -1.8], fov: 46 },
    // The house switch on this set's own wall. The default anchor assumes the
    // preset's 4.2 m box, which put it behind a wall or out in mid-air here.
    place: { shellParams: { switch: [0.62, 2.045, Math.PI] } },
  },

  // ------------------------------------------------------------ nightcrawler
  // Bespoke now (Phase 2, src/rooms/bespoke/Nightcrawler.jsx): grade/camera
  // below match the bespoke room's own entry composition (guardrail,
  // sodium-grid horizon). `lights` below is LIVE — Nightcrawler.jsx reads
  // `config.lights` straight into its own <LightRig>, the one bespoke slug
  // that does (see the file header's note on why these entries are thin).
  // `place` (Wave B's GenericRoom stand-in) stripped Phase 3.
  nightcrawler: {
    family: 'momentum',
    // P1 finishing pass: grade triplet tuned for "clean digital night" —
    // low grain (this is Lou's camcorder footage, not film stock), deep
    // blacks (vignette kept moderate rather than the 0.92 spec default so
    // it stays controlled/digital instead of moody-crushed), bloom pushed
    // enough that the sodium grid nodes and the REC dot actually glow.
    grade: {
      bg: '#050608', fogColor: '#050608', key: '#ff8a2a', fill: '#0e1218', ambient: 0.1, keyIntensity: 1,
      grain: 0.02, vignette: 0.5, bloomIntensity: 0.5,
    },
    camera: { pos: [0, 1.6, 2.2], look: [0, 1.15, -6], fov: 52, far: 200 },
    // The room's own near-field rig (toolkit doctrine, spec #3): a cool
    // moonlight bounce for the digital-night undertone under the sodium
    // key, plus a rim off the guardrail's brushed metal so it doesn't sit
    // as a flat silhouette against the grid.
    lights: {
      bounce: [
        { pos: [0, 3.2, 2.6], color: '#7a8fb0', intensity: 0.4, distance: 9, decay: 2 },
      ],
      rim: { pos: [2.3, 1.2, -1.9], color: '#ffb060', intensity: 0.55, distance: 5.5, decay: 2 },
    },
  },

  // ------------------------------------------------------------------- stby
  // Bespoke now (Phase 2, src/rooms/bespoke/Stby.jsx): grade/camera below
  // match the bespoke room's own fixed office station. `place` (Wave B's
  // GenericRoom stand-in) stripped Phase 3 — see the file header.
  stby: {
    family: 'intimate-tension',
    // P1 polish pass: key nudged green (fluorescent-tube cast, per the
    // brief) and the grade triplet set deliberately for the mundane
    // call-floor half of the cut — flat, slightly grainy, bloom kept low so
    // only the actual strip fixtures (never the paper/monitor clutter) ever
    // bloom. The penthouse half gets its own distinct triplet via
    // setGradeOverride in Stby.jsx (richer bloom, tighter vignette).
    grade: {
      bg: '#3a3c36', fogColor: '#3a3c36', key: '#dfffe0', fill: '#20242a', sat: -0.05, ambient: 0.35,
      grain: 0.045, vignette: 0.88, bloomIntensity: 0.24,
    },
    camera: { pos: [0, 1.5, 2], look: [0, 1.3, -1.8], fov: 48 },
  },

  // ----------------------------------------------------------------- amadeus
  // Bespoke now (Phase 2, src/rooms/bespoke/Amadeus.jsx): grade/camera below
  // match the bespoke room's own bedchamber. `place` (Wave B's GenericRoom
  // stand-in) stripped Phase 3 — see the file header.
  amadeus: {
    family: 'intimate-tension',
    // P1 polish pass: rich warm/cold split, moderate grain (candlelit film
    // stock, not digital-clean), heavy vignette closing the chamber in.
    grade: {
      bg: '#180f08', fogColor: '#180f08', key: '#e8a860', fill: '#1a2a3a', ambient: 0.11,
      contrast: 0.14, sat: 0.06,
      grain: 0.055, vignette: 0.62, bloomIntensity: 0.4,
    },
    camera: { pos: [1.35, 1.5, 1.7], look: [-0.2, 1.1, -1.2], fov: 50 },
    // The house switch on this set's own wall. The default anchor assumes the
    // preset's 4.2 m box, which put it behind a wall or out in mid-air here.
    place: { shellParams: { switch: [1.85, 2.245, Math.PI] } },
  },

  // ---------------------------------------------------------- predestination
  // Bespoke now (Phase 2, src/rooms/bespoke/Predestination.jsx): grade/camera
  // below match the bespoke room's own bar station. `place` (Wave B's
  // GenericRoom stand-in) stripped Phase 3 — see the file header.
  predestination: {
    family: 'mind-bender',
    grade: { bg: '#241a10', fogColor: '#241a10', key: '#e8b860', fill: '#3a2414', ambient: 0.14, grain: 0.06, vignette: 0.6, bloomIntensity: 0.22 },
    camera: { pos: [0.3, 1.5, 1.3], look: [-0.7, 1.35, -1.3], fov: 48 },
  },

  // ------------------------------------------------------------ baby-driver
  // Bespoke now (Phase 2, src/rooms/bespoke/BabyDriver.jsx): the camera below
  // already framed the car/facade well for the hand-built room, so it's
  // unchanged from the Wave B stand-in. `place` (Wave B's GenericRoom
  // stand-in) stripped Phase 3 — see the file header.
  //
  // QA pass (architect review): grade had no bg/fogColor override, so both
  // fell back to defaultConfigFor()'s film-palette bg — this film's card
  // front is '#160D0D', near-black, which is most of why the room read as
  // dim night-amber rather than the brief's sunny Atlanta daylight (the
  // room's own lighting was never the whole story; the backdrop it was
  // fogging into was almost black). bg/fogColor now carry an explicit light
  // sky blue, and ambient/keyIntensity are both raised for daytime exposure.
  'baby-driver': {
    family: 'momentum',
    // P1 polish pass: this is the toolkit's daylight test — bright, crisp,
    // saturated, minimal vignette (a heavy vignette reads as night no
    // matter how hot the key is), grain low (digital daylight, not grungy
    // film stock).
    grade: {
      key: '#ffe6b0', fill: '#bcdce8', ambient: 0.55, keyIntensity: 1.9,
      bg: '#cfe8f2', fogColor: '#cfe8f2',
      sat: 0.14, contrast: 0.1, grain: 0.028, vignette: 0.3, bloomIntensity: 0.3,
    },
    camera: { pos: [0, 1.5, 3.2], look: [0, 1.3, -2], fov: 52, far: 60 },
  },

  // -------------------------------------------------------------------- ncfom
  // Bespoke now (Phase 2, src/rooms/bespoke/Ncfom.jsx): grade/camera below
  // match the bespoke room's own front-of-counter station (the entry
  // viewpoint FilmWorld lands on; the room itself flies to a second,
  // behind-the-counter station via goToStation when you walk around). `place`
  // (Wave B's GenericRoom stand-in) stripped Phase 3 — see the file header.
  ncfom: {
    family: 'dread',
    grade: { key: '#e8d8a0', fill: '#8a7a5a', sat: -0.2, ambient: 0.32, bg: '#8a7a5a', fogColor: '#8a7a5a', grain: 0.05, vignette: 0.35, bloomIntensity: 0.16 },
    camera: { pos: [0, 1.5, 1.8], look: [0, 1.3, -1.4], fov: 44 },
  },

  // ---------------------------------------------------------------- barbarian
  // Bespoke now (Phase 2, src/rooms/bespoke/Barbarian.jsx): grade/camera
  // below match the bespoke room's own living-room entry station (index -1;
  // the descent below it moves via goToStation). `place` (Wave B's
  // GenericRoom stand-in) stripped Phase 3 — see the file header.
  // --------------------------------------------------- inglourious-basterds
  // Bespoke (src/rooms/bespoke/basterds/): LE GAMAAR, a walkable cinema. Plan:
  // docs/plans/2026-09-22-le-gamaar-basterds-room.md. Spawn is the street,
  // facing the doors (zones.js SPOTS.rue). place.shellParams.switch puts the
  // house switch inside the Room, right of the doors as you face them from the house.
  'inglourious-basterds': {
    family: 'intimate-tension',
    grade: { key: '#ffcf8a', fill: '#1c2230', ambient: 0.2, bg: '#0b0a0c', fogColor: '#0b0a0c', fogDensity: 0.01,
             sat: 0.02, grain: 0.06, vignette: 0.55, bloomIntensity: 0.24 },
    camera: { pos: [0, 1.55, 9.2], look: [0, 5.2, 0], fov: 55, far: 90 },
    place: { shell: 'open', shellParams: { switch: [1.75, -11.06, Math.PI] } },
  },

  barbarian: {
    family: 'dread',
    grade: { key: '#e8a860', fill: '#141416', ambient: 0.16, bg: '#141416', fogColor: '#141416', grain: 0.08, vignette: 0.62, bloomIntensity: 0.2 },
    camera: { pos: [0.3, 1.55, 2.5], look: [-0.2, 1.3, -1.6], fov: 58 },
    // The house switch on this set's own wall. The default anchor assumes the
    // preset's 4.2 m box, which put it behind a wall or out in mid-air here.
    place: { shellParams: { switch: [1.945, 1.2, -Math.PI / 2] } },
  },

  // ---------------------------------------- masters-of-the-universe-2026
  // Bespoke now (Phase 2, src/rooms/bespoke/Motu.jsx): grade/camera below
  // match the bespoke room's own fixed throne-hall station. `place` (Wave
  // B's GenericRoom stand-in) stripped Phase 3 — see the file header.
  'masters-of-the-universe-2026': {
    family: 'spectacle',
    // P1 polish pass: camp-grand and saturated, low grain (this is a clean
    // digital spectacle, not grungy film stock), bloom allowed to bloom the
    // bolts/spotlight per the brief.
    grade: {
      key: '#a84fd6', fill: '#2a5a3a', ambient: 0.16, bg: '#1a1424', fogColor: '#1a1424',
      contrast: 0.08, sat: 0.32,
      grain: 0.02, vignette: 0.42, bloomIntensity: 0.55,
    },
    camera: { pos: [0, 1.5, 3], look: [0, 1.4, -1.5], fov: 50 },
  },

  // ------------------------------------------------------------ disclosure-day
  // Bespoke now (Phase 2, src/rooms/bespoke/DisclosureDay.jsx): grade/camera
  // below match the bespoke room's own fixed podium station. `place` (Wave
  // B's GenericRoom stand-in) stripped Phase 3 — see the file header.
  'disclosure-day': {
    family: 'intimate-tension',
    // P1 polish pass: the boring is authored, not defaulted — slightly
    // over-exposed (a hair of extra contrast/brightness reads as "TV-studio
    // flat" rather than "underlit"), minimal vignette (a vignette implies
    // mood; this room specifically has none), grain near zero (digital-clean
    // civic broadcast, not film stock).
    grade: {
      key: '#f4f0e0', fill: '#8a8470', ambient: 0.55, sat: -0.05, bg: '#d8d2b8', fogColor: '#d8d2b8',
      contrast: 0.05,
      grain: 0.015, vignette: 0.12, bloomIntensity: 0.18,
    },
    camera: { pos: [0, 1.5, 3], look: [0, 1.4, -2], fov: 48 },
    // The house switch on this set's own wall. The default anchor assumes the
    // preset's 4.2 m box, which put it behind a wall or out in mid-air here.
    place: { shellParams: { switch: [0.62, 3.445, Math.PI] } },
  },

  // ------------------------------------------------------------------ darkknight
  // Wave P0 PROOF ROOM (IMMERSION-V2-POLISH-SPEC.md #7): the interrogation
  // room, upgraded with every P0 toolkit piece — materials.js surfaces on
  // walls/floor/table, baseboard trim, a full layered lightRig (the white
  // light panel as key, wall-fixture practicals, a cold bounce, a rim
  // catching the mirror edge), authored clutter split ordered/entropic per
  // the brief's own paragraph (§5: "half the room ordered, half entropic"),
  // one 512 shadow (the key panel, casting the table's shadow onto the
  // tile), and a tuned grade triplet (crushed contrast, low grain, a
  // heavy-ish vignette closing the room in). Config-driven only — no
  // bespoke component; GenericRoom renders all of this from `place`/
  // `lights`/`grade` alone, same contract every Tier-2 slug uses.
  darkknight: {
    family: 'intimate-tension',
    grade: {
      // Architect review (2nd pass): grade.fill doubles as the ambient
      // light's own color, and '#141414' is so close to black that
      // ambient's intensity barely moved a pixel regardless of its value —
      // the walls had no uniform base level under them at all, only
      // whatever a point light's falloff happened to reach. Lifted to a
      // dark cool gray (still reads as "steel/concrete", not lit) so the
      // envelope has a genuine floor under it everywhere, corners included.
      key: '#e8f0ff', fill: '#1d2226', ambient: 0.17,
      contrast: 0.16, sat: -0.08,
      grain: 0.05, vignette: 0.72, bloomIntensity: 0.32,
    },
    camera: { pos: [0, 1.5, 2], look: [0, 1.3, -1.4], fov: 44 },
    // The layered rig: one motivated key (the panel overhead), practicals at
    // both side walls, two bounces (front/back), and a rim from the mirror
    // side. Only the key casts a shadow — the room's one 512 map (spec
    // #3/#6: "one shadow map max"). Architect review (2nd pass): the first
    // pass's fills only reached the corners nearest each fixture — a whole
    // wall PLANE still read as pure #000 between them. Every fill below now
    // carries enough distance/intensity to graze the full length of its
    // nearest wall (barely — corners still fall off toward black), and a
    // second practical was added on the mirror-side wall specifically so
    // that wall has two sources instead of leaning on the rim alone.
    lights: {
      key: {
        type: 'spot', pos: [0, 2.4, -0.55], target: [0, 0, -0.8],
        color: '#eef4ff', intensity: 2.0, distance: 8.5, decay: 2,
        angle: 0.72, penumbra: 0.55,
        castShadow: true, shadowMapSize: 512, shadowNear: 0.5, shadowFar: 6,
      },
      practicals: [
        { pos: [-1.9, 2.0, 1.5], color: '#e8b070', intensity: 0.85, distance: 6, decay: 2 },
        { pos: [1.9, 0.95, 0.3], color: '#7a8a94', intensity: 0.45, distance: 4.4, decay: 2 },
      ],
      bounce: [
        { pos: [0, 0.4, -1.9], color: '#3a5468', intensity: 1.3, distance: 6.8, decay: 2 },
        { pos: [0, 1.5, 1.9], color: '#343c42', intensity: 0.85, distance: 6.2, decay: 2 },
      ],
      rim: { pos: [1.9, 1.6, -1.3], color: '#a8c8e0', intensity: 1.3, distance: 6, decay: 2 },
    },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.2, d: 4.2, h: 2.6, wallMat: 'steel',
        // materials.js surfaces — concrete walls/ceiling, tile floor, per
        // the brief's "steel table, two-way mirror" interrogation room.
        mat: { walls: 'concrete', ceiling: 'concrete', floor: 'tile', wallWear: 0.4, floorWear: 0.55 },
        trim: { color: '#15171b', height: 0.08 },
        shadow: true,
      },
      // the doors used to stand on the right wall, right over the two-way
      // mirror; they take the wall behind you instead
      doorMount: { position: [0, 0, 2.06], rotationY: Math.PI, spacing: 1.0 },
      props: [
        // the steel table — a bevelled body with a real metal surface
        // (materials.js), not a flat-colored box.
        {
          type: 'bevelBox', pos: [0, 0.73, -0.8], w: 1.2, h: 0.06, d: 0.7, radius: 0.02,
          mat: { kind: 'metal', tint: '#3a3f46', wear: 0.35 },
          castShadow: true, receiveShadow: true,
          touch: { kind: 'nudge', amplitude: 0.18 },
        },
        { type: 'slab', pos: [0.5, 0.36, -0.55], size: [0.04, 0.72, 0.04], color: '#22252a' },
        { type: 'slab', pos: [-0.5, 0.36, -0.55], size: [0.04, 0.72, 0.04], color: '#22252a' },
        { type: 'slab', pos: [0.5, 0.36, -1.05], size: [0.04, 0.72, 0.04], color: '#22252a' },
        { type: 'slab', pos: [-0.5, 0.36, -1.05], size: [0.04, 0.72, 0.04], color: '#22252a' },
        // Rebuilt 2026-10-14: the table stood knee-high with two empty
        // chairs filling the foreground. It is the scene now. The Joker
        // sits across the table under the light, cuffed and smiling; Batman
        // stands at the end of the table, between him and the mirror.
        { type: 'chairRow', pos: [0, 0, -1.42], count: 1, color: '#2a2d32', cushion: '#2a2d32' },
        {
          type: 'abstractFigure', pos: [0, 0.03, -1.36], rot: [0, 0, 0], pose: 'sit',
          skin: '#9c968c', hair: '#3e5a32', color: '#4a2c58', coat: true, shirt: '#3c5a3a', legs: '#3a2446', shoes: '#1a1418',
        },
        {
          type: 'abstractFigure', pos: [0.82, 0, -1.02], rot: [0, -1.75, 0], pose: 'stand', breathe: true,
          color: '#16171a', legs: '#121316', skin: '#9a7c6a', hat: 'cowl', hatColor: '#0e0f11', coat: 'cape', shirt: false, shoes: '#0a0a0a',
        },
        { type: 'mirrorPlane', pos: [2.08, 1.5, 0], rot: [0, -Math.PI / 2, 0], w: 1.4, h: 1.6 },
        { type: 'frameOn', pos: [-2.08, 1.4, 0.9], rot: [0, Math.PI / 2, 0], w: 0.9, h: 1.2, color: '#15171b' },
        // the coin-flip object at the seam between order and entropy —
        // brief §5's own line for this room.
        { type: 'slab', pos: [0.18, 0.765, -0.62], size: [0.05, 0.006, 0.05], color: '#c8c0a0', touch: { kind: 'nudge', amplitude: 0.1, foley: 'tick' } },
      ],
      // Wave P0 clutter (detail.jsx): the room's own half-and-half rule.
      // Ordered side (camera-left, toward the practical): a squared case-
      // file stack and a single cup. Entropic side (camera-right, toward
      // the mirror/rim): scattered shards, a crooked box, a rag — debris
      // physics stands in for by a deliberately un-squared authored spread
      // rather than a live system (P1's job, not P0's toolkit proof).
      clutter: [
        { type: 'bookStack', pos: [-1.55, 0, 1.4], count: 5, w: 0.24, d: 0.32, colors: ['#3a3226', '#2c2c30', '#3a3226'] },
        { type: 'cup', pos: [-1.3, 0, 1.55], color: '#d8d0bc' },
        { type: 'shardBits', pos: [1.5, 0, 1.45], count: 11, spread: 0.55, color: '#cfe8ea' },
        { type: 'boxPile', pos: [1.75, 0, 1.15], count: 3, color: '#5a4a38', spread: 0.4 },
        { type: 'rag', pos: [1.4, 0.01, 1.7], color: '#3a3630' },
      ],
      atmosphere: [
        // Architect review (2nd pass): the first pass's cone dominated the
        // frame and washed the hot-take sheet out from inside it. Halved
        // (length/radius) and opacity cut by more than half — the light
        // panel now reads as the source of a modest throw over the table,
        // not a wall-to-wall wedge competing with the record for attention.
        { type: 'HazeCone', pos: [0, 2.35, -0.8], rot: [0, 0, 0], length: 1.15, radius: 0.42, color: '#e8f0ff', opacity: 0.07 },
      ],
      systems: [],
    },
    // Architect review (2nd pass) #4: the default info positions (tuned for
    // a ~5x5x2.8 generic box) float mid-room in this 4.2x4.2x2.6 shell —
    // close enough to the table/ceiling that the meta sheet clipped the
    // wall/table-top edge from a low angle. Pinned all three flush to the
    // back wall instead (z matches the wall's own inner face) and off-
    // center from the key's beam column so the record sits BESIDE the
    // light, never inside it.
    info: {
      hotTakePos: [-1.05, 1.45, -2.06], hotTakeRot: [0, 0, 0],
      scorePos: [1.25, 2.05, -2.06],
      metaPos: [-0.95, 0.75, -2.06],
    },
  },

  // ------------------------------------------------------------------------ tdkr
  tdkr: {
    family: 'spectacle',
    // P2 round 2 (architect review): the corridor-shell version above
    // still failed — a corridor is a horizontal shaft with straight walls;
    // "the pit" is a CIRCULAR well you look UP out of, and no amount of
    // light-tuning fixes a shell that's the wrong shape for the shot.
    // Rebuilt on the 'open' shell (just floor + sky backdrop, no walls of
    // its own) with a real shaftRing prop (props.jsx, P2 round 2 addition)
    // standing in for the well's curved stone — a hollow cylinder rendered
    // BackSide so the camera, standing at its base, sees the inner face.
    grade: { key: '#e8caa0', fill: '#5a5038', ambient: 0.58, keyIntensity: 1.7, grain: 0.03, vignette: 0.34, bloomIntensity: 0.36 },
    // Architect review round 2 (attempt 2 — the real bug was shaftRing
    // using standardMat()'s default FrontSide, so the stone wall was
    // invisible from inside the cylinder no matter how the camera was
    // aimed: fixed in props.jsx, BackSide clone). With the wall actually
    // rendering, a near-45-degree up-and-across look (rather than
    // straight up the axis) puts the curved stone across most of the
    // frame at a raking angle — where the roughness map shows — while
    // still catching the disc high and off-center as the focal.
    camera: { pos: [0.95, 1.3, -0.2], look: [-0.9, 4.4, -1.7], fov: 66, far: 40 },
    lights: {
      // the light disc itself is unlit (lightDisc prop) so it always
      // reads bright regardless of scale — this key just grazes the
      // stone near the top so the upper shaft isn't a black ring around
      // a bright dot.
      key: { pos: [0, 12.5, 0], intensity: 1.5, distance: 16, decay: 2, color: '#f0d8a8' },
      // a practical near the camera's OWN height, offset to the same side
      // as the near wall — this is the raking light the stone material
      // needs to actually read as stone rather than a flat gradient.
      practicals: [
        { pos: [1.8, 1.7, -0.8], intensity: 1.7, distance: 6.5, color: '#e0b878', decay: 2 },
        { pos: [-1.4, 4.6, -1.6], intensity: 1.0, distance: 8, color: '#c8a068', decay: 2 },
      ],
      bounce: [{ pos: [0, 0.5, 0], intensity: 0.5, distance: 6, color: '#4a4030', decay: 2 }],
    },
    place: {
      shell: 'open',
      shellParams: { ground: 'concrete', groundColor: '#3a3428', skyTop: '#0a0806', skyBottom: '#0a0806', horizon: false, boundsRadius: 2.35 },
      props: [
        // the well: a wide stone cylinder, camera standing at its base
        // looking up its full 13m — radius 2.6 keeps the curve tight
        // enough to read as a WELL, not an open plaza.
        { type: 'shaftRing', pos: [0, 6.6, 0], radius: 2.6, height: 13.2, segments: 26, mat: { kind: 'concrete', tint: '#8a8064', wear: 0.55 } },
        // ledge courses at three heights — the jump ledge (brief: "the
        // jump ledge is reachable") sits at the lower one, within the
        // walker's reach.
        { type: 'ledgeRing', pos: [0, 1.7, 0], radius: 2.52, tube: 0.05, color: '#221e14' },
        { type: 'ledgeRing', pos: [0, 4.8, 0], radius: 2.5, tube: 0.04, color: '#221e14' },
        { type: 'ledgeRing', pos: [0, 8.6, 0], radius: 2.48, tube: 0.04, color: '#221e14' },
        // the light disc far above — the single bright focal the brief
        // asks for, small in frame at this distance.
        { type: 'lightDisc', pos: [0, 13, 0], radius: 1.4, color: '#fff0cc' },
        // debris worked loose from the well's dry wall — Wave T touch,
        // sitting on the lower ledge within reach.
        { type: 'slab', pos: [1.9, 1.78, -0.6], size: [0.3, 0.12, 0.3], color: '#5a4a3a', touch: { kind: 'nudge', amplitude: 0.14, foley: 'thunk' } },
      ],
      // the rope: hangs from partway up (NOT reaching the disc/opening —
      // brief: "the rope is not attached"), drifting slightly off-plumb
      // like real slack rather than a rigid rod. A detail.jsx clutter
      // piece, not a prop: sitting in `props` it never rendered at all.
      clutter: [
        {
          type: 'wireRun',
          points: [[1.4, 9.2, -0.9], [1.55, 6.4, -0.75], [1.3, 3.2, -0.95]],
          sag: 0.18, radius: 0.02, color: '#3a3226',
        },
      ],
      systems: [
        { type: 'PulseBeat', bpm: 40, depth: 0.3 },
      ],
    },
    // hot take + rating placed on the near stone, roughly along the
    // camera's own upward sightline but offset off-axis from the disc —
    // secondary to the well (small in frame, not blocking the focal),
    // per the architect's framing note. Positions recomputed for the
    // round-2 oblique camera (previous positions sat to the camera's
    // SIDE, outside its cone entirely — that's why the record never
    // rendered in the earlier attempts).
    info: {
      hotTakePos: [0.35, 3.05, -1.65], hotTakeRot: [0, 0.4, 0],
      scorePos: [1.55, 3.75, -1.35],
      metaPos: [0.25, 2.25, -1.75],
    },
  },

  // -------------------------------------------------------------------- batman
  batman: {
    family: 'dread',
    // Rebuilt 2026-10-14. It was a corridor shell stood on end: a square
    // blue slot with nothing in it (the corridor's far-light plane was the
    // only thing in frame). It is the well now, the way TDKR's pit is built:
    // an open shell holding a stone cylinder you look up out of, daylight
    // in a ring at the top, roots hanging down the dry wall, the crack the
    // bats come out of, and the boy at the bottom holding his arm.
    grade: {
      bg: '#0c0e12', fogColor: '#10141a', fogDensity: 0.02,
      key: '#c8d8f0', keyIntensity: 1.6, fill: '#2a3242', ambient: 0.36,
      contrast: 0.12, sat: -0.12, grain: 0.06, vignette: 0.6, bloomIntensity: 0.4,
    },
    camera: { pos: [0.6, 1.05, 0.75], look: [-0.25, 1.15, -1.2], fov: 70, far: 40 },
    lights: {
      key: { pos: [0.3, 9.5, -0.2], intensity: 1.7, distance: 13, decay: 2, color: '#d8e6f8' },
      practicals: [
        { pos: [-0.9, 2.4, -0.6], intensity: 0.7, distance: 4.5, color: '#8aa0c0', decay: 2 },
      ],
      bounce: [{ pos: [0, 0.4, 0], intensity: 0.45, distance: 4, color: '#3a4250', decay: 2 }],
      rim: { pos: [0.9, 5.5, -0.9], intensity: 0.9, distance: 8, color: '#b8cce4', decay: 2 },
    },
    place: {
      shell: 'open',
      shellParams: { ground: 'concrete', groundColor: '#2a2620', skyTop: '#05060a', skyBottom: '#05060a', horizon: false, boundsRadius: 1.15 },
      props: [
        { type: 'shaftRing', pos: [0, 5, 0], radius: 1.55, height: 10, segments: 28, mat: { kind: 'brick', tint: '#7a7266', wear: 0.8, repeat: [7, 9] } },
        { type: 'ledgeRing', pos: [0, 2.6, 0], radius: 1.5, tube: 0.04, color: '#1a1814' },
        { type: 'ledgeRing', pos: [0, 6.2, 0], radius: 1.48, tube: 0.035, color: '#1a1814' },
        // daylight at the top of the well
        { type: 'lightDisc', pos: [0, 10, 0], radius: 1.5, color: '#e4eefc' },
        // the crack low in the wall, where they come from
        { type: 'slab', pos: [-1.12, 0.55, -1.0], rot: [0, 0.85, 0], size: [0.7, 1.1, 0.06], color: '#020203' },
        // rubble and the boy, curled on it, holding his arm
        { type: 'slab', pos: [0.65, 0.15, -1], size: [0.3, 0.3, 0.3], color: '#1c1a16', touch: { kind: 'nudge', amplitude: 0.2, foley: 'thunk', reach: 4.2 } },
        { type: 'bevelBox', pos: [-0.4, 0.06, -1.0], w: 0.5, h: 0.12, d: 0.38, radius: 0.05, color: '#2a2620' },
        { type: 'abstractFigure', pos: [-0.05, 0, -1.05], rot: [0, 0.5, 0], scale: 0.6, color: '#8a8478', legs: '#4a4a52', pose: 'huddle', hair: '#1a120c', shirt: false },
      ],
      clutter: [
        // roots coming down the dry wall
        { type: 'wireRun', points: [[-1.1, 8.5, -1.0], [-1.2, 6.0, -0.9], [-1.05, 3.6, -1.05]], sag: 0.12, radius: 0.018, color: '#2a2216' },
        { type: 'wireRun', points: [[0.9, 9.0, -1.15], [1.0, 6.8, -1.1], [0.85, 4.7, -1.2]], sag: 0.1, radius: 0.014, color: '#2a2216' },
        { type: 'wireRun', points: [[1.35, 7.5, 0.4], [1.4, 5.5, 0.3], [1.3, 3.9, 0.45]], sag: 0.1, radius: 0.012, color: '#241e14' },
      ],
      systems: [
        { type: 'SwarmEvent', period: 40, count: 60, color: '#0d0d10', origin: [-1.0, 0.9, -0.9] },
      ],
    },
    info: {
      hotTakePos: [-0.45, 2.15, -1.05], hotTakeRot: [0.3, 0.4, 0],
      scorePos: [0.62, 1.95, -1.2],
      metaPos: [-0.2, 1.5, -1.25],
    },
  },

  // ---------------------------------------------------------------- poorthings
  poorthings: {
    family: 'weird-fable',
    grade: { key: '#e888c8', fill: '#88c8e8', sat: 0.2, ambient: 0.3 },
    // Fisheye lens feel via FOV, per the brief's composition-homage clause —
    // no fisheye shader, just pushed the lens wide the way the real one reads.
    camera: { pos: [0, 1.5, 2.6], look: [0, 1.5, -2], fov: 95 },
    place: {
      shell: 'open',
      shellParams: { ground: 'grass', groundColor: '#e8c8a0', skyTop: '#f0b0d0', skyBottom: '#f8e8b0', horizon: true },
      props: [
        { type: 'slab', pos: [-1.6, 1, -2], size: [0.8, 2, 0.6], color: '#e8a0c0', touch: { kind: 'nudge', amplitude: 0.16 } },
        { type: 'slab', pos: [1.6, 1.2, -2.4], size: [0.9, 2.4, 0.6], color: '#a0c8e8' },
        { type: 'slab', pos: [0, 2, -3], size: [3, 0.3, 0.3], color: '#e8d8a0' },
      ],
      systems: [],
    },
  },

  // -------------------------------------------------------------------------- cmiyc
  cmiyc: {
    family: 'momentum',
    grade: { key: '#e8c060', fill: '#20242a', ambient: 0.2 },
    camera: { pos: [0, 1.6, 4], look: [0, 1.4, -8], fov: 50, far: 60 },
    place: {
      shell: 'box',
      shellParams: { w: 5, d: 16, h: 4, wallMat: 'flat', window: true },
      props: [
        { type: 'slab', pos: [-1.6, 1.4, -3], size: [0.4, 2.8, 0.4], color: '#8a7040', touch: { kind: 'nudge', amplitude: 0.1, foley: 'thunk' } },
        { type: 'slab', pos: [1.6, 1.4, -3], size: [0.4, 2.8, 0.4], color: '#8a7040' },
        { type: 'slab', pos: [-1.6, 1.4, -7], size: [0.4, 2.8, 0.4], color: '#8a7040' },
        { type: 'slab', pos: [1.6, 1.4, -7], size: [0.4, 2.8, 0.4], color: '#8a7040' },
        { type: 'abstractFigure', pos: [-0.4, 0, -5], color: '#181410', pose: 'walk-cycle-frozen', hat: 'cap' },
        { type: 'abstractFigure', pos: [0.2, 0, -5.6], color: '#181410', pose: 'walk-cycle-frozen', hat: 'cap' },
        { type: 'abstractFigure', pos: [0.8, 0, -5.2], color: '#181410', pose: 'walk-cycle-frozen', hat: 'cap' },
      ],
      systems: [
        { type: 'StreakLights', axis: 'z', speed: 2.5, colors: ['#e8c060'], count: 16, span: 16, y: 0.05, z: 0 },
      ],
    },
    // QA sweep 2026-08-21: default metaPos (y: 0.78) sat low enough to read
    // as buried in the floor-level streak quads, and the default scorePos
    // (x: 1.2) crowded the near pillar (x: 1.6, z: -3) at this FOV — nudged
    // both clear.
    info: { scorePos: [0.95, 2.0, -2.2], metaPos: [0, 1.05, -1.66] },
  },

  // ---------------------------------------------------------------------- bullettrain
  bullettrain: {
    family: 'momentum',
    grade: { key: '#e8d44d', fill: '#2a2a3a', ambient: 0.2 },
    camera: { pos: [0, 1.45, 1.6], look: [0, 1.3, -3], fov: 50 },
    place: {
      shell: 'box',
      shellParams: { w: 2.6, d: 9, h: 2.2, wallMat: 'flat', window: true },
      props: [
        // two seats either side of the aisle, one row per z, inside the 2.6 m
        // car (a single 3-wide row at 1.4 spacing ran 0.7 m out through both walls)
        { type: 'chairRow', pos: [-0.75, 0, -1], count: 2, spacing: 0.48, color: '#c8607a' },
        { type: 'chairRow', pos: [0.75, 0, -1], count: 2, spacing: 0.48, color: '#e8a86a' },
        { type: 'chairRow', pos: [-0.75, 0, -2.6], count: 2, spacing: 0.48, color: '#e8a86a' },
        { type: 'chairRow', pos: [0.75, 0, -2.6], count: 2, spacing: 0.48, color: '#c8607a' },
        // overhead luggage, wedged in the rack above the seats — Wave T touch.
        { type: 'slab', pos: [-0.6, 1.9, -1], size: [0.5, 0.28, 0.34], color: '#2a2420', touch: { kind: 'nudge', amplitude: 0.22, foley: 'thunk', reach: 3.2 } },
      ],
      systems: [
        { type: 'StreakLights', axis: 'z', speed: 5, colors: ['#c8d0ff'], count: 20, span: 12, y: 1, z: -1.28 },
        { type: 'PulseBeat', bpm: 60, depth: 0 },
      ],
    },
    // QA sweep 2026-08-21: the default scorePos (x: 1.2) sits right at this
    // car's wall (w: 2.6, half-width 1.3) — the "9.1" was rendering half
    // inside the wall. Pulled it in from the wall and down from the low
    // 2.2m ceiling.
    info: { scorePos: [0.85, 1.85, -1.4] },
  },

  // ---------------------------------------------------------------------- stardust
  stardust: {
    family: 'weird-fable',
    grade: { key: '#e8b868', fill: '#1c1c30', ambient: 0.1 },
    // pulled back from the wall (was nose-to-stone at 1.6 with a "gap" slab
    // that just read as a second solid wall — no CSG here, so the gap is
    // two pillars with real empty space between them, and the camera sits
    // far back enough to actually see through it to the meadow)
    camera: { pos: [0, 1.5, 2.6], look: [0, 1.4, -3], fov: 50, far: 150 },
    place: {
      shell: 'open',
      shellParams: { ground: 'grass', groundColor: '#2a2818', skyTop: '#0a0a20', skyBottom: '#181430', horizon: false },
      props: [
        { type: 'slab', pos: [-1.25, 1, -2], size: [1.3, 2, 0.5], color: '#4a4438' },
        { type: 'slab', pos: [1.25, 1, -2], size: [1.3, 2, 0.5], color: '#4a4438' },
        { type: 'lampPractical', pos: [1.5, 0.8, 0.4], color: '#ffb868', intensity: 0.9, touch: { kind: 'light', reach: 4.2 } },
      ],
      systems: [
        { type: 'AdvanceGlow', from: [-6, 6, -10], axis: 'x', speed: 0.02, resetAt: 12, color: '#fff6d0', prop: 'sphere' },
      ],
    },
  },

  // -------------------------------------------------------------------- coherence
  coherence: {
    family: 'mind-bender',
    grade: { key: '#e8b060', fill: '#0a0a14', ambient: 0.08 },
    camera: { pos: [0, 1.6, 2.4], look: [0, 1.4, -6], fov: 52, far: 200 },
    place: {
      shell: 'open',
      shellParams: { ground: 'concrete', groundColor: '#141416', skyTop: '#0a0a1a', skyBottom: '#101018', horizon: false },
      props: [
        { type: 'slab', pos: [0, 1, -6], size: [2.2, 2, 1.6], color: '#2a2418' },
        { type: 'slab', pos: [-6, 1, -14], size: [2.2, 2, 1.6], color: '#2a2418' },
        { type: 'slab', pos: [6, 1, -14], size: [2.2, 2, 1.6], color: '#2a2418' },
        { type: 'slab', pos: [0, 1, -22], size: [2.2, 2, 1.6], color: '#2a2418' },
        { type: 'lampPractical', pos: [0, 1.9, -6], color: '#ffcf7a', intensity: 0.7, touch: { kind: 'light' } },
        { type: 'lampPractical', pos: [-6, 1.9, -14], color: '#ffcf7a', intensity: 0.7 },
        { type: 'lampPractical', pos: [6, 1.9, -14], color: '#ffcf7a', intensity: 0.7 },
      ],
      systems: [
        { type: 'ResetFlash', period: 55, jitter: 0.1 },
      ],
    },
  },

  // -------------------------------------------------------------------- exmachina
  exmachina: {
    family: 'intimate-tension',
    grade: { key: '#5ab8d0', fill: '#141a1c', ambient: 0.16 },
    camera: { pos: [0, 1.5, 1.8], look: [0, 1.4, -1.4], fov: 46 },
    place: {
      shell: 'box',
      // openBack: the glass IS the back wall, so the forest beyond it shows
      // (behind an opaque wall the three trees never rendered at all)
      shellParams: { w: 4, d: 4, h: 2.6, wallMat: 'flat', openBack: true },
      props: [
        { type: 'glassWall', pos: [0, 1.3, -1.98], w: 3.8, h: 2.4, color: '#a8e0e8', touch: { kind: 'press', depress: 0.02, foley: 'glass' } },
        { type: 'glassWall', pos: [-1.98, 1.3, 0], rot: [0, Math.PI / 2, 0], w: 3.8, h: 2.4, color: '#a8e0e8' },
        { type: 'tree', pos: [0, 0, -6], scale: 1.4, foliage: '#1c3a24' },
        { type: 'tree', pos: [-2, 0, -7], scale: 1.1, foliage: '#1c3a24' },
        { type: 'tree', pos: [2.4, 0, -6.6], scale: 1.2, foliage: '#1c3a24' },
      ],
      systems: [
        { type: 'ScheduledCut', period: 50, duration: 3000, altGrade: '#a83a3a' },
      ],
    },
  },

  // --------------------------------------------------------------------- niceguys
  niceguys: {
    family: 'momentum',
    grade: { key: '#e8c060', fill: '#4a4a30', ambient: 0.3, sat: 0.06 },
    camera: { pos: [0, 1.5, 2.6], look: [0, 1.2, -1.4], fov: 52 },
    place: {
      shell: 'open',
      shellParams: { ground: 'grass', groundColor: '#7a8a5a', skyTop: '#e8c880', skyBottom: '#f0d8a0', horizon: true },
      props: [
        { type: 'pool', pos: [0.6, 0, -1.6], radius: 1.2, glow: '#3ac8d8' },
        { type: 'abstractFigure', pos: [0.75, 0.55, -1.2], rot: [0, -0.5, 0.15], color: '#0e1218', pose: 'dive' },
        { type: 'paperScatter', pos: [-1, 0, 0.4], count: 16, area: [2, 1.4], color: '#e8dcc0' },
        { type: 'slab', pos: [-2.2, 0.6, -0.4], rot: [0.4, 0.2, 0.6], size: [0.4, 1.2, 0.4], color: '#a05030', touch: { kind: 'nudge', amplitude: 0.2, reach: 3.4 } },
      ],
      systems: [],
    },
  },

  // --------------------------------------------------------------------- rogue-one
  'rogue-one': {
    family: 'dread',
    // fill brightened — a near-black fill caps the ambientLight (which
    // uses grade.fill as its color) near zero (QA sweep 2026-08-21).
    grade: { key: '#c22e2e', fill: '#241418', ambient: 0.16 },
    camera: { pos: [0, 1.5, 2.5], look: [0, 1.3, -6], fov: 48, far: 60 },
    place: {
      shell: 'corridor',
      shellParams: { length: 14, width: 2.2, height: 2.4, ribs: 8, wallTint: '#0e0e10', farLight: true, mouthZ: 2.7 },
      props: [
        // a supply crate shoved against the corridor wall — Wave T touch.
        { type: 'slab', pos: [-0.75, 0.3, -2.2], size: [0.5, 0.6, 0.4], color: '#2e2a24', touch: { kind: 'nudge', amplitude: 0.16, foley: 'thunk', reach: 2.8 } },
        // P2 sweep fix: this was sitting in `systems` (a props.jsx type, not
        // a SYSTEMS one) and never rendered — moved into `props` where it
        // actually resolves. No outer rot: paperScatter already lays flat.
        { type: 'paperScatter', count: 20, area: [1.8, 8], color: '#c8c0a8', pos: [0, 0.02, -3] },
      ],
      systems: [
        // Starts down the corridor and comes at you, resetting before it
        // reaches the camera. Both earlier starts (z +6, then z +9) sat behind
        // the camera, and AdvanceGlow travels toward -Z from a positive start,
        // so the red panel swept through the lens every cycle.
        { type: 'AdvanceGlow', from: [0, 1.3, -12], axis: 'z', speed: 0.2, resetAt: 10, color: '#c22e2e' },
      ],
    },
    // the default scorePos (x 1.2) sat half inside this 2.2 m corridor's wall
    info: { scorePos: [0.5, 1.95, -2.6] },
  },

  // ---------------------------------------------------------------------- maverick
  maverick: {
    family: 'spectacle',
    // Rebuilt 2026-09-27. The cockpit box (2.4 x 2 x 1.8 m, one window
    // plane) rendered as a black void with the record pressed against the
    // lens. The film's place is the carrier deck at the golden hour: the
    // jet on the cat, the shooter, the island, the sea to the horizon.
    grade: {
      bg: '#e2a574', fogColor: '#d9a07a', fogDensity: 0.01,
      key: '#ffc27e', keyIntensity: 2.2, fill: '#5a6a80', ambient: 0.42,
      sat: 0.08, contrast: 0.08, grain: 0.04, vignette: 0.38, bloomIntensity: 0.3,
    },
    camera: { pos: [-0.6, 1.62, 3.4], look: [0.6, 1.3, -4], fov: 50, far: 300 },
    lights: {
      key: { type: 'directional', pos: [-12, 5, -22], intensity: 1.4, color: '#ffb46e' },
      bounce: [{ pos: [0, 1.2, 3.5], intensity: 0.55, distance: 12, color: '#6a7a92', decay: 2 }],
    },
    place: {
      shell: 'open',
      // the ground disc is the sea; the deck is a slab laid on it
      shellParams: { ground: 'concrete', groundColor: '#1e3042', skyTop: '#34466a', skyBottom: '#f2aa6a', horizon: true, boundsRadius: 7.5 },
      props: [
        // the flight deck, and its angled landing line
        { type: 'slab', pos: [0, 0.02, -6], size: [16, 0.04, 40], color: '#3c3e42', roughness: 0.9 },
        { type: 'slab', pos: [-1.6, 0.045, -6], rot: [0, 0.16, 0], size: [0.12, 0.01, 30], color: '#e8c24a' },
        { type: 'slab', pos: [1.4, 0.045, -4], size: [0.08, 0.01, 14], color: '#e8e4d8' },
        // the jet on the catapult: fuselage, wings, canopy, twin tails
        { type: 'slab', pos: [1.4, 1.0, -4.2], size: [0.9, 0.8, 6.2], color: '#8a9098', metalness: 0.35, roughness: 0.5 },
        { type: 'slab', pos: [1.4, 0.95, -4.8], size: [5.4, 0.1, 1.9], color: '#7e848c', metalness: 0.35, roughness: 0.5 },
        { type: 'slab', pos: [1.4, 1.52, -2.4], size: [0.56, 0.36, 1.5], color: '#2a3038', metalness: 0.6, roughness: 0.2 },
        { type: 'slab', pos: [1.05, 1.85, -6.7], rot: [0, 0, 0.35], size: [0.08, 1.1, 1.0], color: '#7e848c', metalness: 0.35 },
        { type: 'slab', pos: [1.75, 1.85, -6.7], rot: [0, 0, -0.35], size: [0.08, 1.1, 1.0], color: '#7e848c', metalness: 0.35 },
        // the jet blast deflector, raised behind it
        { type: 'slab', pos: [1.4, 0.7, -8.6], rot: [0.5, 0, 0], size: [4.2, 1.6, 0.12], color: '#4a4c50', metalness: 0.4 },
        // the island
        { type: 'slab', pos: [7.2, 3.2, -9], size: [2.6, 6.4, 5.5], color: '#50545a', roughness: 0.8 },
        { type: 'lampPractical', pos: [6.0, 4.6, -7.0], color: '#ff5a3a', intensity: 0.5, distance: 4 },
        // the shooter in yellow, crouched to launch; a deck hand by the helmet bag
        { type: 'abstractFigure', pos: [-0.3, 0, -2.4], rot: [0, 0.9, 0], color: '#e0b43a', legs: '#e0b43a', pose: 'kneel', hat: 'helmet', hatColor: '#e0b43a', shirt: false },
        { type: 'abstractFigure', pos: [-2.4, 0, -1.4], rot: [0, 0.5, 0], color: '#3a6ab0', legs: '#3a6ab0', pose: 'raise', hat: 'helmet', hatColor: '#3a6ab0', shirt: false },
        // his flight bag, dropped on the deck: touch it
        { type: 'bevelBox', pos: [-1.6, 0.18, 0.6], w: 0.6, h: 0.36, d: 0.4, radius: 0.05, color: '#4a5236', touch: { kind: 'nudge', amplitude: 0.08, foley: 'thunk' } },
      ],
      atmosphere: [
        // catapult steam drifting off the track
        { type: 'DustField', pos: [1.4, 0.3, -1.2], density: 40, size: 0.02, opacity: 0.18, area: [1.2, 0.6, 5], color: '#f0e8e0', speed: 0.3 },
      ],
      systems: [
        // the flyby: jets streaking along the horizon
        { type: 'StreakLights', axis: 'x', speed: 7, colors: ['#fff2d8'], count: 3, span: 70, y: 9, z: -32 },
        { type: 'PulseBeat', bpm: 90, depth: 0.12 },
      ],
    },
    info: {
      scorePos: [-2.2, 2.3, -3.2],
      metaPos: [-1.4, 1.45, -3.0],
    },
  },

  // -------------------------------------------------------------------------- moon
  moon: {
    family: 'intimate-tension',
    // P2 sweep fix: keyIntensity 0.3 correctly muted the preset's OWN rig
    // (see lightRig.js's scale), but the two lampPractical props are
    // separate point lights baked into props.jsx (not scaled by
    // keyIntensity at all) — at 0.6 authored intensity each, 2m from a
    // near-white 2.6m-wide corridor, those two alone blew the room to
    // solid white regardless of the rig fix. Dimmed both, darkened the
    // wall tint a shade off pure white, and gave the corridor a real
    // materials.js surface now that CorridorShell supports one (P2 lift).
    grade: { key: '#e8e8f0', fill: '#7a7a84', ambient: 0.2, sat: -0.15, keyIntensity: 0.5, grain: 0.03, vignette: 0.4, bloomIntensity: 0.22 },
    camera: { pos: [0, 1.5, 2.2], look: [0, 1.4, -4], fov: 48, far: 40 },
    place: {
      shell: 'corridor',
      shellParams: {
        length: 8, width: 2.6, height: 2.4, ribs: 4, wallTint: '#b8b8bc', farLight: false, mouthZ: 2.4,
        mat: { walls: 'tile', floor: 'tile', ceiling: 'plaster', wallWear: 0.15, floorWear: 0.2 },
      },
      props: [
        // exactly two — the room's own doubling motif: nudge one, its twin
        // answers half a second later (Wave T `pairId`).
        { type: 'lampPractical', pos: [-0.8, 2, -1], color: '#f0f0ff', intensity: 0.28, touch: { kind: 'nudge', amplitude: 0.14, pairId: 'moon-lamps' } },
        { type: 'lampPractical', pos: [0.8, 2, -1], color: '#f0f0ff', intensity: 0.28, touch: { kind: 'nudge', amplitude: 0.14, pairId: 'moon-lamps' } },
        { type: 'chairRow', pos: [0, 0, -2.4], count: 2, spacing: 0.6, color: '#c0c0c8' },
        { type: 'screenPanel', pos: [0, 1.3, -3.9], w: 1.4, h: 0.9, color: '#c8b8a0', draw: (ctx, W, H) => {
          ctx.fillStyle = '#a89880'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#605040'
          for (let i = 0; i < 40; i++) ctx.fillRect(Math.random() * W, Math.random() * H, 6, 6)
        } },
      ],
      systems: [
        { type: 'Duplicates', offset: 0.02, wrongness: 0, wrapsProps: true },
      ],
    },
    // this corridor's width (2.6) puts the default scorePos (x: 1.2) right
    // at the wall — pulled in (QA sweep 2026-08-21).
    info: { scorePos: [0.85, 1.95, -1.6] },
  },

  // ---------------------------------------------------------------------- source-code
  'source-code': {
    family: 'mind-bender',
    grade: { key: '#e8c060', fill: '#3a4a5a', ambient: 0.24 },
    camera: { pos: [0, 1.45, 1.6], look: [0, 1.3, -3], fov: 50 },
    place: {
      shell: 'box',
      shellParams: { w: 2.6, d: 8, h: 2.2, wallMat: 'wood', window: true },
      props: [
        { type: 'chairRow', pos: [-0.75, 0, -1], count: 2, spacing: 0.48, color: '#8a5a3a', touch: { kind: 'nudge', amplitude: 0.12, reach: 2.8 } },
        { type: 'chairRow', pos: [0.75, 0, -1], count: 2, spacing: 0.48, color: '#8a5a3a' },
        { type: 'chairRow', pos: [-0.75, 0, -2.6], count: 2, spacing: 0.48, color: '#8a5a3a' },
        { type: 'chairRow', pos: [0.75, 0, -2.6], count: 2, spacing: 0.48, color: '#8a5a3a' },
      ],
      systems: [
        { type: 'ResetFlash', period: 45, jitter: 0.05 },
      ],
    },
    // the default score height (2.05) ran the number into a 2.2m carriage roof
    info: { scorePos: [1.0, 1.72, -1.68] },
  },

  // ----------------------------------------------------------------------- obsession
  obsession: {
    family: 'weird-fable',
    grade: { key: '#3ab89a', fill: '#e8a860', sat: 0.14, ambient: 0.2 },
    camera: { pos: [0, 1.5, 2.2], look: [0, 1.4, -1], fov: 50 },
    place: {
      shell: 'box',
      shellParams: { w: 4.4, d: 4.4, h: 3, wallMat: 'flat' },
      props: [
        // shifted off the centerline: at scale 1.2 this tree's canopy was
        // ~1.4 wide and sat right where the info surfaces default to,
        // hiding the hot take/score/meta behind solid foliage geometry
        // (QA sweep 2026-08-21).
        { type: 'tree', pos: [-1.5, 0, -1.4], scale: 1.2, foliage: '#2c5a44' },
        { type: 'branchTags', pos: [-1.5, 0, -1.4], count: 20, radius: 1.2, color: '#e8dcc0', touch: { kind: 'swing', amplitude: 0.3 } },
      ],
      systems: [],
    },
  },

  // -------------------------------------------------------------------------- triangle
  triangle: {
    family: 'mind-bender',
    grade: { key: '#c8d0d8', fill: '#3a4048', ambient: 0.12, sat: -0.1 },
    camera: { pos: [0, 1.5, 2], look: [0, 1.4, -3], fov: 48 },
    place: {
      shell: 'deck',
      shellParams: { length: 8, width: 4, railing: true, fogWall: true, floorTint: '#2a2c30' },
      props: [
        // the pile of scratched charms and half-finished shapes — Wave T touch.
        // no outer rot — paperScatter already lays flat on its own (see the
        // memento note above); the old rot=[PI/2,0,0] here double-rotated
        // the pile onto its edge instead of scattered flat on the deck.
        { type: 'paperScatter', pos: [0.9, 0.02, -1.4], count: 10, area: [0.5, 0.5], color: '#c8a860', touch: { kind: 'nudge', amplitude: 0.15 } },
      ],
      systems: [
        { type: 'LookAwayGrow', pos: [1.2, 0, -1.6], max: 34, color: '#c8a860' },
      ],
    },
  },

  // -------------------------------------------------------------------------- pressure
  pressure: {
    family: 'intimate-tension',
    grade: { key: '#e8c060', fill: '#0a0a10', ambient: 0.1 },
    camera: { pos: [0, 1.5, 1.8], look: [0, 1.3, -1.2], fov: 46 },
    place: {
      shell: 'box',
      shellParams: { w: 4.4, d: 4.4, h: 2.6, wallMat: 'flat', window: false },
      props: [
        { type: 'table', pos: [0, 0, -1], w: 1.8, d: 1.1, color: '#3a3f46' },
        { type: 'screenPanel', pos: [0, 0.79, -1], rot: [-Math.PI / 2, 0, 0], w: 1.7, h: 1, color: '#e8e0c8', touch: { kind: 'press', depress: 0.015 }, draw: (ctx, W, H) => {
          ctx.fillStyle = '#e8e0c8'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#3a4a8a'; ctx.lineWidth = 2
          for (let i = 0; i < 5; i++) {
            ctx.beginPath()
            ctx.moveTo(0, 40 + i * 60)
            ctx.bezierCurveTo(W * 0.3, 20 + i * 60, W * 0.6, 70 + i * 60, W, 40 + i * 60)
            ctx.stroke()
          }
        } },
        { type: 'lampPractical', pos: [1.5, 1.2, -1.6], color: '#ffb868', intensity: 0.9 },
      ],
      systems: [
        { type: 'RainField', density: 140, insideOnly: true, area: [4.2, 2.6, 4.2] },
      ],
    },
  },

  // -------------------------------------------------------------------- minority-report
  'minority-report': {
    family: 'mind-bender',
    grade: { key: '#dce8f0', fill: '#5a7a9a', sat: -0.2, contrast: 0.08, ambient: 0.22 },
    camera: { pos: [0, 1.5, 2.2], look: [0, 1.2, -1.4], fov: 48 },
    place: {
      shell: 'box',
      shellParams: { w: 4.6, d: 4.6, h: 3, wallMat: 'flat' },
      props: [
        { type: 'pool', pos: [0, 0.02, -1.2], radius: 1.4, color: '#c8dce8', glow: '#e0eef8' },
        { type: 'glassWall', pos: [-1.4, 1.5, -0.6], rot: [0, 0.5, 0], w: 1, h: 1.2, color: '#dce8f0', touch: { kind: 'press', depress: 0.02, foley: 'glass' } },
        { type: 'glassWall', pos: [1.4, 1.5, -0.6], rot: [0, -0.5, 0], w: 1, h: 1.2, color: '#dce8f0' },
      ],
      systems: [
        { type: 'AdvanceGlow', prop: 'sphere', from: [0, 0.3, -6], axis: 'z', speed: 0.15, resetAt: 5, color: '#e83030' },
      ],
    },
    // default scorePos (x: 1.2) was clipping the right frame edge at this
    // fov/camera distance — pulled in (QA sweep 2026-08-21).
    info: { scorePos: [0.9, 2.05, -1.6] },
  },

  // -------------------------------------------------------------------------- sunshine
  sunshine: {
    family: 'spectacle',
    // P2 round 2 (architect review), two real bugs found in order:
    // (1) grade.fill doubles as ambientLight's color, and keyIntensity was
    //     still well under the neutral 2.4 baseline — fixed by lightening
    //     fill and raising keyIntensity.
    // (2) camera.pos sat at z=2.4 while d=4 caps the room at z=+2 — the
    //     lens was embedded behind its own back wall the entire time.
    // (3) a THIRD bug, found via an A/B diagnostic (mat on vs off at the
    //     same light levels): materials.js's standardMat() surfaces render
    //     dramatically darker than BoxShell's plain wallCanvas fallback at
    //     equal ambient/key values — cranking ambient to 3.5 with `mat` on
    //     barely moved this room's exposure, while dropping `mat` entirely
    //     at ambient 0.5 alone nearly tripled it. That's a materials.js/
    //     BoxShell interaction worth its own investigation (flagged
    //     separately); for this room, staying on the plain wallCanvas path
    //     (still real per-kind noise, just no roughness/bump maps) is the
    //     one that actually reads as a lit room within this round's budget.
    grade: { key: '#ffdf9a', fill: '#8a6c3c', bg: '#5a4424', ambient: 0.55, keyIntensity: 3.2, grain: 0.03, vignette: 0.3, bloomIntensity: 0.36 },
    camera: { pos: [0, 1.5, 1.7], look: [0, 1.6, -1.95], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.6, d: 4, h: 2.8, wallMat: 'flat',
      },
      props: [
        { type: 'chairRow', pos: [0, 0, 0.4], count: 5, spacing: 0.66, color: '#2a2a30' },
        // the sun itself: a wall-filling emissive disc behind a dimming
        // filter, per the brief's own staging ("chairs facing the light").
        { type: 'screenPanel', pos: [0, 1.7, -1.97], w: 3, h: 2.2, color: '#3a2c18', draw: (ctx, W, H) => {
          const g = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W / 2)
          g.addColorStop(0, '#fff2c8'); g.addColorStop(0.55, '#ffcf6a'); g.addColorStop(1, '#3a2410')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
        } },
        // reach bumped: the cinema chairRow (pos z:0.4) blocks the walker
        // well short of this screen (pos z:-1.95) — closest achievable
        // approach is ~2.9m away, past the plain 2.4m default (QA sweep,
        // Wave T touch verification).
        { type: 'screenPanel', pos: [0, 2.6, -1.95], w: 1.2, h: 0.5, color: '#1c1c1c', touch: { kind: 'press', depress: 0.012, reach: 3.4 }, draw: (ctx, W, H) => {
          ctx.fillStyle = '#1c1c1c'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#ffdf9a'; ctx.font = 'bold 60px Georgia'; ctx.fillText('67%', 40, 90)
        } },
      ],
      systems: [
        { type: 'PulseBeat', bpm: 6, depth: 0.2 },
      ],
    },
    // the sun lit up once screenPanel stopped tinting drawn panels (Oct 31),
    // and the default score spot sat on it; the wall beside it is dark
    info: { scorePos: [1.92, 2.2, -1.9] },
  },

  // ------------------------------------------------------------------- annihilation
  annihilation: {
    family: 'weird-fable',
    grade: { key: '#4fd6c8', fill: '#2a1c4a', sat: 0.25, ambient: 0.16 },
    camera: { pos: [0, 1.5, 2.2], look: [0, 1.4, -1.6], fov: 54 },
    place: {
      shell: 'open',
      shellParams: { ground: 'grass', groundColor: '#2a4a3a', skyTop: '#3a2c60', skyBottom: '#4a3a70', horizon: false },
      props: [
        { type: 'glassWall', pos: [0, 1.4, -1.8], w: 3.6, h: 2.6, color: '#8ae8d8' },
        { type: 'tree', pos: [-1.4, 0, -4], scale: 1.1, foliage: '#4fd6c8', trunk: '#2a5a4a', touch: { kind: 'nudge', amplitude: 0.1, reach: 3.4 } },
        { type: 'tree', pos: [1.6, 0, -4.4], scale: 1.3, foliage: '#c84fd6', trunk: '#2a5a4a' },
      ],
      systems: [],
    },
  },

  // ------------------------------------------------------------------------ oblivion
  oblivion: {
    family: 'spectacle',
    // P2 sweep fix: keyIntensity 0.3 muted the point lights fine, but
    // BoxShell's `window` mesh is an UNLIT meshBasicMaterial painted
    // straight from grade.key — a near-white key at full opacity is a
    // bright unlit plane no light-intensity scale can dim. That's what was
    // actually blowing this room to a solid white void. Backed the key off
    // pure white to a pale sky-blue (still reads as "glass pool edge, sky
    // tower" bright) and gave the shell a real material so there's texture
    // to see once the window stops being the whole frame.
    // P2 round 2: same fill-double-duty issue as hereditary/sunshine —
    // lightened the tint the walls actually render with and pushed
    // keyIntensity near neutral (it was still at 46% of the 2.4 baseline).
    grade: { key: '#bfe0f0', fill: '#a8c4d4', bg: '#8098a8', ambient: 0.26, sat: -0.1, keyIntensity: 2.6, grain: 0.03, vignette: 0.32, bloomIntensity: 0.3 },
    camera: { pos: [0, 1.5, 2], look: [0, 1.4, -1.4], fov: 52, far: 200 },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.6, d: 4.6, h: 2.8, wallMat: 'flat', window: true,
        mat: { walls: 'metal', floor: 'tile', ceiling: 'metal', wallWear: 0.1, floorWear: 0.1 },
      },
      props: [
        // darkened off near-white — this flat slab under the key light was
        // the last blown-out patch in the P2 sweep fix above.
        { type: 'slab', pos: [0, 0.02, -1.6], size: [3, 0.05, 1.6], color: '#9ab0bc', roughness: 0.35, metalness: 0.15 },
        { type: 'glassWall', pos: [0, 1, -2.2], w: 3, h: 1, color: '#eaf4ff', touch: { kind: 'press', depress: 0.02, foley: 'glass' } },
      ],
      systems: [
        // P2 round 2: this drone orb was the last hot patch in the room —
        // AdvanceGlow.jsx now exposes `intensity` for exactly this case.
        { type: 'AdvanceGlow', prop: 'sphere', from: [-1.6, 1.6, -1], axis: 'x', speed: 0.06, resetAt: 3.2, color: '#bfe0f0', intensity: 0.4 },
      ],
    },
  },

  // ----------------------------------------------------------------------------- game
  game: {
    family: 'mind-bender',
    grade: { key: '#c9a24a', fill: '#3a3020', ambient: 0.24 },
    camera: { pos: [0, 1.5, 1.8], look: [0, 1.3, -1.2], fov: 48 },
    place: {
      shell: 'box',
      shellParams: { w: 4, d: 4, h: 2.6, wallMat: 'flat' },
      props: [
        { type: 'table', pos: [-0.8, 0, -1], w: 1, d: 0.6 },
        { type: 'chairRow', pos: [-0.8, 0, -0.5], count: 2, spacing: 0.6 },
        { type: 'counter', pos: [1, 0, -1.4], w: 1, d: 0.5 },
        // the game piece sitting on the table, ready to be flicked spinning.
        { type: 'slab', pos: [-0.8, 0.71, -1], size: [0.09, 0.02, 0.09], color: '#c9a24a', touch: { kind: 'spin', maxSpeed: 16 } },
      ],
      systems: [],
    },
  },

  // -------------------------------------------------------------------------- silverlake
  silverlake: {
    family: 'weird-fable',
    grade: { key: '#4fc8d6', fill: '#1c1c30', ambient: 0.14 },
    camera: { pos: [0, 1.4, 2], look: [0, 1.2, -1.6], fov: 52 },
    place: {
      shell: 'open',
      shellParams: { ground: 'concrete', groundColor: '#1a1a24', skyTop: '#20203a', skyBottom: '#302a48', horizon: true, distantCity: 22 },
      props: [
        { type: 'pool', pos: [0, 0.02, -1.6], radius: 1.5, glow: '#4fc8d6' },
        { type: 'screenPanel', pos: [1.6, 1.5, -2], w: 0.9, h: 0.6, color: '#0e0e18', touch: { kind: 'press', depress: 0.015 }, draw: (ctx, W, H) => {
          ctx.fillStyle = '#0e0e18'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#4fc8d6'; ctx.lineWidth = 2
          ctx.strokeRect(20, 20, W - 40, H - 40)
          ctx.beginPath(); ctx.moveTo(40, 60); ctx.lineTo(W - 60, 90); ctx.lineTo(W - 40, H - 40); ctx.stroke()
        } },
      ],
      systems: [
        { type: 'GlyphRain', pos: [0, 0.02, -1.6], area: [3, 3], color: '#4fc8d6', columns: 8, speed: 0.15 },
        { type: 'LookAwayGrow', pos: [1.6, 1.5, -2], max: 1, grow: false, color: '#4fc8d6' },
      ],
    },
  },

  // -------------------------------------------------------------------------- hereditary
  hereditary: {
    family: 'dread',
    // P2 round 2 (architect review): round 1's fix was too timid on TWO
    // fronts that both punish a dark room doubly — grade.fill is not just
    // the ambientLight's color (BoxShell/GenericRoom), it's ALSO the
    // literal tint fed into the wall's own materials.js surface, so a
    // dark fill makes the walls themselves dark AND starves the ambient
    // term at the same time. And keyIntensity 1.4 is still WELL below
    // defaultConfigFor's neutral 2.4 baseline (see lightRig.js's scale) —
    // "raised" from 0 read as raised, but it was still scaling the
    // preset's whole rig down to 58%. Lightened the actual wall/floor
    // tint (still a believable dim wood, just not black-on-black) and
    // pushed keyIntensity to the room's neutral point instead of a
    // fraction of it.
    grade: { key: '#c8b060', fill: '#6a5638', bg: '#443826', ambient: 0.32, keyIntensity: 3.0, grain: 0.07, vignette: 0.5, bloomIntensity: 0.16 },
    camera: { pos: [0, 1.3, 1.8], look: [0, 1.1, -1.4], fov: 44 },
    place: {
      shell: 'box',
      shellParams: {
        w: 3.8, d: 3.8, h: 2.1, wallMat: 'wood', window: true,
        mat: { walls: 'wood', floor: 'wood', ceiling: 'plaster', wallWear: 0.4, floorWear: 0.45 },
      },
      // the dollhouse ceiling is 2.1 m; a full door (2.13 m) punched through it
      doorMount: { scale: 0.86 },
      props: [
        { type: 'table', pos: [0, 0, -0.8], w: 0.6, d: 0.4, h: 0.5, color: '#3a2c1c', touch: { kind: 'nudge', amplitude: 0.12, foley: 'thunk' } },
        { type: 'chairRow', pos: [0, 0, -0.4], count: 2, spacing: 0.35, seatH: 0.28 },
        { type: 'slab', pos: [0, 1.05, -1.89], size: [3.8, 0.02, 0.02], color: '#0a0806' },
        { type: 'slab', pos: [-1.89, 1.05, 0], size: [0.02, 0.02, 3.8], color: '#0a0806' },
      ],
      systems: [
        { type: 'PeripheralFigure', corner: 'high', pos: [1.7, 1.95, -1.7], color: '#0a0806' },
      ],
    },
    // the default score height (2.05) put half the number in a 2.1m ceiling
    info: { scorePos: [1.0, 1.58, -1.86] },
  },

  // -------------------------------------------------------------------------- malignant
  malignant: {
    family: 'dread',
    grade: { key: '#8a3a3a', fill: '#0e0a0e', ambient: 0.1 },
    camera: { pos: [0, 1.4, 1.4], look: [0, 1.3, -1], fov: 46 },
    place: {
      shell: 'box',
      shellParams: { w: 3.4, d: 3.4, h: 2.4, wallMat: 'flat' },
      props: [
        { type: 'bed', pos: [-0.4, 0, -0.6], rot: [0, 0.1, 0], touch: { kind: 'nudge', amplitude: 0.1, foley: 'thunk' } },
        { type: 'mirrorPlane', pos: [1.4, 1.5, -0.8], rot: [0, -0.4, 0], w: 0.8, h: 1.4, tint: '#3a2828' },
        { type: 'abstractFigure', pos: [1.4, 0, -0.4], rot: [0, Math.PI, 0], color: '#0a0808', pose: 'stand', hairStyle: 'long', hair: '#050404', skin: '#4a3a34', shirt: false },
      ],
      systems: [
        { type: 'DwellConcede', afterSec: 25 },
      ],
    },
    // this box is narrow (w:3.4) — default scorePos (x:1.2) was clipping
    // the right frame edge at this fov (QA sweep 2026-08-21).
    info: { scorePos: [0.85, 1.9, -1.35] },
  },

  // ============================================================ 2026-09-27
  // The fifteen films that were still standing in the Default placeholder
  // (a fog disc with no walls, doors or sound). Each is staged in the film's
  // own iconic place, and authors its own hot-take scraps (info.fragments)
  // so the take is never buried inside a carrier prop.

  // -------------------------------------------------------------------- se7en
  // The desert under the power pylons. The box on the ground, the unmarked car,
  // Doe kneeling. Hot take: "WHATS IN THE BOXXXXX", Brad Pitt, "that whole scene".
  se7en: {
    family: 'dread',
    grade: {
      bg: '#a88c62', fogColor: '#a88c62', fogDensity: 0.018,
      key: '#f2c58a', keyIntensity: 2.2, fill: '#6a5840', ambient: 0.34,
      sat: -0.28, contrast: 0.12, grain: 0.07, vignette: 0.52, bloomIntensity: 0.18,
    },
    camera: { pos: [0, 1.6, 1.6], look: [0.3, 0.9, -3], fov: 42, far: 160 },
    lights: {
      key: { type: 'directional', pos: [-8, 5, -12], intensity: 1.1, color: '#ffcf90' },
      bounce: [{ pos: [0, 1.2, 3], intensity: 0.5, distance: 14, color: '#8a6a48', decay: 2 }],
    },
    place: {
      shell: 'open',
      shellParams: { ground: 'grass', groundColor: '#b0915e', skyTop: '#c7a46e', skyBottom: '#e6cf9e', horizon: true, boundsRadius: 12 },
      props: [
        // the box
        { type: 'slab', pos: [0.5, 0.18, -1.4], size: [0.42, 0.36, 0.42], color: '#a8844f', touch: { kind: 'nudge', amplitude: 0.06, foley: 'thunk' } },
        // their car, and the van that brought it, pulled off on the dirt
        { type: 'vehicleMass', pos: [-2.8, 0, -3.4], rot: [0, 0.45, 0], color: '#23262a', w: 1.8, h: 1.25, d: 4.6 },
        { type: 'vehicleMass', pos: [-1.2, 0, -8.5], rot: [0, 0.9, 0], color: '#d8d4c8', w: 1.9, h: 1.6, d: 4.6 },
        // Doe on his knees; Mills over him with the gun; Somerset coming
        // back from the van, too far away to stop it
        { type: 'abstractFigure', pos: [1.9, 0, -3.1], rot: [0, -1.4, 0], color: '#2a2622', pose: 'kneel', hair: false, shirt: false },
        { type: 'abstractFigure', pos: [-0.1, 0, -2.75], rot: [0, 1.72, 0], color: '#d6d0c4', legs: '#2a2a2e', pose: 'aim', holding: 'gun', shirt: false },
        { type: 'abstractFigure', pos: [-1.7, 0, -6.4], rot: [0, 0.4, 0], color: '#4a4038', pose: 'walk', coat: true, hat: 'fedora' },
        // the towers marching off across the flats, two lines of them
        { type: 'pylonLine', from: [-16, -26], to: [22, -110], count: 5, height: 17, color: '#3a3834', wire: '#2a2824' },
        { type: 'pylonLine', from: [12, -34], to: [46, -118], count: 4, height: 15, color: '#3a3834', wire: '#2a2824' },
      ],
      atmosphere: [
        { type: 'DustField', density: 36, size: 0.012, opacity: 0.2, area: [6, 2.2, 6], color: '#d8c08c', speed: 0.18 },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.4, 1.75, -2.4],
      metaPos: [0.2, 0.55, -1.8],
      fragments: [
        { index: 0, of: 3, state: 'film', pos: [0.5, 0.18, -1.4], y: 0.365, dz: 0, tilt: FLAT },
        { index: 1, of: 3, state: 'motel', pos: [-2.8, 0, -3.4], dx: 0.6, dz: 1.24, y: 0.79, tilt: FLAT, ry: 0.45 },
        { index: 2, of: 3, state: 'film', pos: [-1.2, 0, -8.5], dx: 1.33, dz: 1.06, y: 1.252, tilt: FLAT, ry: 0.9 },
      ],
    },
  },

  // ---------------------------------------------------------------- spotlight
  // The Spotlight team's cramped office at the Globe: two desks, the bound
  // Church directories, the list with the circled names on the back wall.
  spotlight: {
    family: 'intimate-tension',
    grade: {
      bg: '#23272d', fogColor: '#23272d', fogDensity: 0.03,
      key: '#e6ead8', keyIntensity: 2.2, fill: '#5a6068', ambient: 0.3,
      sat: -0.12, contrast: 0.06, grain: 0.05, vignette: 0.45, bloomIntensity: 0.16,
    },
    camera: { pos: [0.3, 1.6, 2.1], look: [-0.1, 1.2, -2.2], fov: 46 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5.2, d: 5.6, h: 2.5, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'carpet', ceiling: 'tile', wallWear: 0.35, floorWear: 0.5 },
        trim: { color: '#3a3a36' },
      },
      props: [
        { type: 'table', pos: [-1.1, 0, -1.4], w: 1.5, d: 0.75, color: '#5e5448' },
        { type: 'table', pos: [1.0, 0, -1.9], w: 1.5, d: 0.75, color: '#5e5448' },
        { type: 'chairRow', pos: [-1.1, 0, -0.75], rot: [0, Math.PI, 0], count: 1, color: '#2c3036', cushion: '#3a3e46' },
        // the list: 87, rows of names, the circled ones
        { type: 'screenPanel', pos: [-0.2, 1.55, -2.78], w: 1.5, h: 0.9, color: '#d8d2c0', intensity: 0.7, draw: (ctx, W, H) => {
          ctx.fillStyle = '#d8d2c0'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#2a2a2a'; ctx.font = 'bold 40px Georgia'; ctx.fillText('87', 18, 48)
          ctx.fillStyle = '#6a665c'
          for (let r = 0; r < 13; r++) ctx.fillRect(80, 24 + r * 21, 180 + ((r * 53) % 140), 4)
          ctx.strokeStyle = '#a8231c'; ctx.lineWidth = 3
          ;[2, 5, 6, 9, 11].forEach((r) => { ctx.beginPath(); ctx.ellipse(170, 26 + r * 21, 110, 11, 0, 0, Math.PI * 2); ctx.stroke() })
        } },
        { type: 'bevelBox', pos: [2.0, 0.2, -2.4], w: 0.5, h: 0.4, d: 0.4, color: '#9a8a66', touch: { kind: 'nudge', amplitude: 0.08, foley: 'thunk' } },
        { type: 'lampPractical', pos: [-1.6, 0.95, -1.6], color: '#fff0d0', intensity: 0.45 },
      ],
      clutter: [
        { type: 'bookStack', pos: [-0.65, 0.75, -1.45], count: 6, w: 0.24, d: 0.3, colors: ['#6a2a22', '#2a3a4a', '#4a3a22'] },
        { type: 'boxPile', pos: [1.9, 0, -1.2], count: 4, color: '#9a8660', spread: 0.45 },
        { type: 'cup', pos: [1.35, 0.75, -1.75], color: '#e8e0d0' },
      ],
      systems: [
        // the clippings pile up every time you look away from them
        { type: 'LookAwayGrow', pos: [0.3, 0, -0.6], max: 30, color: '#e8e0c8' },
      ],
    },
    info: {
      scorePos: [1.5, 1.9, -2.77],
      metaPos: [-1.7, 2.12, -2.77],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [-1.1, 0, -1.4], dx: -0.3, dz: 0.1, y: 0.757, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [-0.2, 1.55, -2.78], dx: 1.0, dz: 0.012, y: 1.3 },
      ],
    },
  },

  // ---------------------------------------------------------------- gladiator
  // The Colosseum floor: sand, the curved wall, the tiers, the emperor's box.
  // Maximus stands centre; the verdict is on the wall under the box.
  gladiator: {
    family: 'spectacle',
    grade: {
      bg: '#d6bf94', fogColor: '#d6bf94', fogDensity: 0.02,
      key: '#ffe2a8', keyIntensity: 2.4, fill: '#8a6c46', ambient: 0.36,
      sat: 0.06, contrast: 0.1, grain: 0.04, vignette: 0.4, bloomIntensity: 0.28,
    },
    // camera z < 5.5 so the open-shell door mount (z 5.5, facing -Z) stands behind you
    camera: { pos: [0, 1.6, 3.6], look: [0, 3.2, -10], fov: 56, far: 200 },
    lights: {
      key: { type: 'directional', pos: [6, 12, 4], intensity: 1.2, color: '#fff0d0' },
      bounce: [{ pos: [0, 1.2, 4], intensity: 0.6, distance: 16, color: '#8a6a44', decay: 2 }],
    },
    place: {
      shell: 'open',
      shellParams: { ground: 'grass', groundColor: '#c7a56c', skyTop: '#d9c9a4', skyBottom: '#efe0bd', horizon: false, boundsRadius: 10.2 },
      props: [
        { type: 'shaftRing', pos: [0, 3, 0], radius: 11, height: 6, segments: 48, mat: { kind: 'brick', tint: '#b89a70', wear: 0.6 } },
        { type: 'ledgeRing', pos: [0, 3.4, 0], radius: 10.9, tube: 0.08, color: '#8a7050' },
        { type: 'ledgeRing', pos: [0, 5.6, 0], radius: 10.9, tube: 0.07, color: '#8a7050' },
        // the imperial box
        { type: 'slab', pos: [0, 3.9, -10.4], size: [3.4, 0.25, 1.2], color: '#9a2a22' },
        { type: 'throne', pos: [0, 4.03, -10.6], scale: 0.7, color: '#6a1c18', accent: '#e0c070' },
        { type: 'abstractFigure', pos: [0.4, 0, -2.2], color: '#3a2a1e', pose: 'stand' },
      ],
      systems: [
        { type: 'DustDrift', density: 90, color: '#e2c890', area: [14, 3, 14], speed: 0.1 },
      ],
    },
    info: {
      scorePos: [1.4, 2.2, -3.2],
      metaPos: [-0.3, 0.9, -3.0],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [0.4, 0, -2.2], dx: -0.6, dz: 0.5, y: 0.012, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [0, 0, -10.9], y: 1.6, dz: 0 },
      ],
    },
  },

  // ------------------------------------------------------------- the-big-short
  // Burry's Scion office: the desk, three monitors of tranche data, the Jenga
  // tower Vennett knocks over to explain the CDO. The seven-clause take walks the room.
  'the-big-short': {
    family: 'momentum',
    grade: {
      bg: '#0d1512', fogColor: '#0d1512', fogDensity: 0.035,
      key: '#e8f0e0', keyIntensity: 2.2, fill: '#3a4a40', ambient: 0.22,
      sat: 0.02, contrast: 0.08, grain: 0.04, vignette: 0.45, bloomIntensity: 0.26,
    },
    camera: { pos: [0.3, 1.6, 2.0], look: [0, 1.1, -1.6], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5, d: 5, h: 2.7, wallMat: 'flat',
        mat: { walls: 'plaster', floor: 'wood', ceiling: 'plaster', wallWear: 0.25, floorWear: 0.3 },
        trim: { color: '#2a2622' },
      },
      props: [
        { type: 'table', pos: [0, 0, -1.3], w: 1.9, d: 0.85, color: '#2e2a26' },
        { type: 'screenPanel', pos: [0, 1.0, -1.62], w: 1.6, h: 0.4, color: '#0c1210', intensity: 0.7, draw: (ctx, W, H) => {
          ctx.fillStyle = '#0c1210'; ctx.fillRect(0, 0, W, H)
          for (let p = 0; p < 3; p++) {
            const x0 = 8 + p * (W / 3)
            ctx.strokeStyle = '#2a3a30'; ctx.strokeRect(x0, 8, W / 3 - 16, H - 16)
            for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) {
              ctx.fillStyle = (r * 7 + c * 3 + p) % 11 === 0 ? '#d64b2a' : '#3fa66b'
              ctx.fillRect(x0 + 10 + c * 30, 18 + r * 12, 22, 5)
            }
          }
        } },
        { type: 'chairRow', pos: [0, 0, -0.6], rot: [0, Math.PI, 0], count: 1, color: '#1c1c20', cushion: '#2a2a30' },
        // the Jenga tower
        { type: 'bevelBox', pos: [0.72, 0.99, -1.1], w: 0.12, h: 0.48, d: 0.12, radius: 0.006, color: '#d9c08a', touch: { kind: 'nudge', amplitude: 0.12, foley: 'thunk' } },
        { type: 'lampPractical', pos: [-0.75, 1.05, -1.15], color: '#fff0d0', intensity: 0.5 },
        { type: 'frameOn', pos: [-1.4, 1.65, -2.47], w: 1.0, h: 0.7, color: '#1c1a18' },
      ],
      clutter: [
        { type: 'crumpledPaper', pos: [0.2, 0.78, -1.5] },
        { type: 'cup', pos: [-0.45, 0.75, -1.0], color: '#e8e0d0' },
        { type: 'bookStack', pos: [1.9, 0, -2.1], count: 7, w: 0.3, d: 0.24, colors: ['#e8e4d8', '#d8d4c8'] },
      ],
      systems: [
        // the tonal morph: the room cuts to money green, then back
        { type: 'ScheduledCut', period: 75, duration: 1400, altGrade: '#2f7a50' },
      ],
    },
    info: {
      scorePos: [1.45, 1.95, -2.47],
      metaPos: [-0.2, 2.25, -2.47],
      fragments: [
        { index: 0, of: 7, state: 'film', pos: [0, 1.0, -1.62], dx: -0.5, dz: 0.01, y: 1.26 },
        { index: 1, of: 7, state: 'motel', pos: [0, 0, -1.3], dx: -0.3, dz: 0.25, y: 0.757, tilt: FLAT },
        { index: 2, of: 7, state: 'film', pos: [-1.4, 1.65, -2.47], dz: 0.02, y: 1.65 },
        { index: 3, of: 7, state: 'motel', pos: [0.9, 1.7, -2.48], dz: 0.01, y: 1.7 },
        { index: 4, of: 7, state: 'film', pos: [0.72, 0, -1.1], dx: -0.25, dz: 0, y: 0.757, tilt: FLAT },
        { index: 5, of: 7, state: 'motel', pos: [-2.48, 1.5, -0.6], dz: 0, y: 1.5, ry: Math.PI / 2 },
        { index: 6, of: 7, state: 'film', pos: [2.48, 1.45, -1.8], dz: 0, y: 1.45, ry: -Math.PI / 2 },
      ],
    },
  },

  // ---------------------------------------------------------- la-confidential
  // The Nite Owl coffee shop: red counter, stools, the back bar, a booth.
  // Flashbulb pops (Hush-Hush) through ScheduledCut, i.e. through claimFlash.
  'la-confidential': {
    family: 'intimate-tension',
    grade: {
      bg: '#1a1512', fogColor: '#1a1512', fogDensity: 0.04,
      key: '#e8b474', keyIntensity: 2.4, fill: '#4a3a2c', ambient: 0.22,
      sat: 0.06, contrast: 0.08, grain: 0.06, vignette: 0.58, bloomIntensity: 0.26,
    },
    camera: { pos: [0.5, 1.6, 2.0], look: [-0.2, 1.15, -1.6], fov: 44 },
    place: {
      shell: 'box',
      shellParams: {
        w: 6, d: 5, h: 2.8, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'tile', ceiling: 'plaster', wallWear: 0.35, floorWear: 0.45 },
        trim: { color: '#2a1c16' },
      },
      props: [
        { type: 'counter', pos: [-0.3, 0, -1.4], w: 3.4, d: 0.7, color: '#7a2e24' },
        { type: 'chairRow', pos: [-0.3, 0, -0.72], rot: [0, Math.PI, 0], count: 5, spacing: 0.66, seatH: 0.72, color: '#c8c0b0', cushion: '#8a2a22' },
        { type: 'barShelf', pos: [-0.3, 0.95, -2.35], w: 2.6, rows: 2, count: 12, color: '#3a2a1e', glint: '#e8b060' },
        { type: 'lampPractical', pos: [1.9, 2.3, -2.2], color: '#ffb060', intensity: 0.9, distance: 6 },
        { type: 'slab', pos: [2.2, 0.6, -0.5], size: [0.1, 1.2, 1.4], color: '#5a2420' },
      ],
      systems: [
        { type: 'ScheduledCut', period: 48, duration: 220, altGrade: '#f4efe2' },
      ],
    },
    info: {
      scorePos: [-2.2, 2.2, -2.48],
      metaPos: [0.2, 2.45, -2.48],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [-0.3, 0, -1.4], dx: -1.1, dz: 0.05, y: 1.0, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [-0.3, 0, -2.48], dx: 1.6, dz: 0, y: 1.9 },
      ],
    },
  },

  // --------------------------------------------------------------- fight-club
  // Lou's basement: one bare bulb, concrete, two men squared up, the ring.
  // Duplicates doubles the whole room a hair off; Tyler stands where you are not looking.
  'fight-club': {
    family: 'mind-bender',
    grade: {
      bg: '#141214', fogColor: '#141214', fogDensity: 0.06,
      key: '#e6dca0', keyIntensity: 2.0, fill: '#34402e', ambient: 0.12,
      sat: -0.14, contrast: 0.14, grain: 0.09, vignette: 0.7, bloomIntensity: 0.22,
    },
    camera: { pos: [0, 1.6, 2.4], look: [0, 1.1, -1.4], fov: 50 },
    lights: {
      key: { pos: [0, 2.25, -0.9], intensity: 1.6, distance: 7, decay: 2, color: '#fff0c8' },
      bounce: [{ pos: [0, 0.3, -1.2], intensity: 0.4, distance: 5, color: '#3a4030', decay: 2 }],
    },
    place: {
      shell: 'box',
      shellParams: {
        w: 6, d: 6, h: 2.6, wallMat: 'plaster',
        mat: { walls: 'concrete', floor: 'concrete', ceiling: 'concrete', wallWear: 0.6, floorWear: 0.65 },
        trim: { color: '#0e0e10' },
      },
      props: [
        { type: 'abstractFigure', pos: [-0.35, 0, -1.0], rot: [0, 0.9, 0], color: '#2a2420', pose: 'stand' },
        { type: 'abstractFigure', pos: [0.4, 0, -1.3], rot: [0, -2.2, 0], color: '#3a2a26', pose: 'crouch' },
        { type: 'abstractFigure', pos: [-1.7, 0, -1.9], color: '#161214', pose: 'stand' },
        { type: 'abstractFigure', pos: [1.8, 0, -2.1], color: '#161214', pose: 'stand' },
        // the bulb itself (the light is lights.key above, so Duplicates cannot double it)
        { type: 'slab', pos: [0, 2.25, -0.9], size: [0.07, 0.1, 0.07], color: '#fff0c8', emissive: '#fff0c8', emissiveIntensity: 2.2 },
        { type: 'bevelBox', pos: [-2.2, 0.3, -2.4], w: 0.7, h: 0.6, d: 0.5, color: '#5a4632', touch: { kind: 'nudge', amplitude: 0.06, foley: 'thunk' } },
      ],
      clutter: [
        { type: 'rag', pos: [0.9, 0.01, -0.6], color: '#6a2a24' },
        { type: 'bottleRow', pos: [-2.3, 0.6, -2.4], count: 4, color: '#3a4a2a' },
      ],
      systems: [
        { type: 'Duplicates', offset: 0.05, wrongness: 'subtle', wrapsProps: true },
        { type: 'PeripheralFigure', corner: 'high', pos: [2.4, 0, -2.5], color: '#0e0c0e' },
      ],
    },
    info: {
      scorePos: [1.4, 2.0, -2.97],
      metaPos: [-0.2, 2.2, -2.97],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [0, 0, -0.4], y: 0.012, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [-2.2, 0.3, -2.4], y: 0.35, dz: 0.26 },
      ],
    },
  },

  // --------------------------------------------------------- operation-finale
  // The Buenos Aires safehouse: the bed, Malkin's chair pulled up to it, the
  // table with the travel document, one lamp. "the fucking house was nuts".
  'operation-finale': {
    family: 'intimate-tension',
    grade: {
      bg: '#1a1714', fogColor: '#1a1714', fogDensity: 0.045,
      key: '#e0b878', keyIntensity: 2.2, fill: '#3a3a3e', ambient: 0.16,
      sat: -0.06, contrast: 0.1, grain: 0.06, vignette: 0.62, bloomIntensity: 0.2,
    },
    camera: { pos: [0.4, 1.6, 1.7], look: [-0.5, 1.0, -1.3], fov: 44 },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.4, d: 4.4, h: 2.7, wallMat: 'plaster', window: false,
        mat: { walls: 'plaster', floor: 'wood', ceiling: 'plaster', wallWear: 0.45, floorWear: 0.5 },
        trim: { color: '#241c16' },
      },
      props: [
        { type: 'bed', pos: [-1.3, 0, -1.0], color: '#9a9282', frame: '#3a3226' },
        { type: 'chairRow', pos: [0.1, 0, -1.3], rot: [0, -Math.PI / 2, 0], count: 1, color: '#4a3a2a', cushion: '#5a4a3a' },
        { type: 'table', pos: [1.2, 0, -1.7], w: 0.9, d: 0.6, color: '#4a3a2a' },
        { type: 'lampPractical', pos: [1.45, 0.95, -1.85], color: '#ffcf8a', intensity: 0.55 },
        // the document he will not sign
        { type: 'screenPanel', pos: [1.1, 0.757, -1.6], rot: [-Math.PI / 2, 0, 0], w: 0.3, h: 0.4, color: '#e8e0c8', intensity: 0.5, draw: (ctx, W, H) => {
          ctx.fillStyle = '#e8e0c8'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#5a5448'
          for (let r = 0; r < 18; r++) ctx.fillRect(40, 60 + r * 30, W - 80 - (r % 4) * 40, 5)
          ctx.fillRect(W - 240, H - 70, 180, 3)
        } },
      ],
      systems: [],
    },
    info: {
      scorePos: [0.6, 1.8, -2.18],
      metaPos: [-0.9, 1.72, -2.18],
      fragments: [
        { index: 0, of: 4, state: 'film', pos: [0.1, 0, -1.3], y: 0.53, tilt: FLAT },
        { index: 1, of: 4, state: 'motel', pos: [-1.3, 0, -1.0], dz: -0.85, y: 0.675, tilt: FLAT },
        { index: 2, of: 4, state: 'film', pos: [1.2, 0, -1.7], dx: 0.25, dz: 0.12, y: 0.757, tilt: FLAT },
        { index: 3, of: 4, state: 'film', pos: [0, 1.55, -2.18], dx: -0.9, dz: 0, y: 1.55 },
      ],
    },
  },

  // ------------------------------------------------------------------ valkyrie
  // The Wolf's Lair map room: the long table, the oak support the briefcase
  // ended up behind (why it failed), the map, the chairs. One cut: the blast.
  valkyrie: {
    family: 'intimate-tension',
    grade: {
      bg: '#15171a', fogColor: '#15171a', fogDensity: 0.035,
      key: '#e8d4a8', keyIntensity: 2.4, fill: '#3c3e3a', ambient: 0.2,
      sat: -0.22, contrast: 0.1, grain: 0.06, vignette: 0.55, bloomIntensity: 0.18,
    },
    camera: { pos: [1.4, 1.65, 2.0], look: [0, 0.85, -1.0], fov: 46 },
    place: {
      shell: 'box',
      shellParams: {
        w: 7, d: 5, h: 2.8, wallMat: 'wood',
        mat: { walls: 'wood', floor: 'wood', ceiling: 'plaster', wallWear: 0.3, floorWear: 0.4 },
        trim: { color: '#2a1c12' },
      },
      props: [
        { type: 'table', pos: [0, 0, -1.0], w: 4.2, d: 1.2, h: 0.78, color: '#5a4028' },
        // the heavy support
        { type: 'slab', pos: [0.7, 0.36, -1.0], size: [0.3, 0.72, 0.9], color: '#3a2818' },
        // the briefcase, on the wrong side of it
        { type: 'bevelBox', pos: [1.1, 0.17, -0.8], w: 0.46, h: 0.34, d: 0.12, color: '#3a2a1c', touch: { kind: 'nudge', amplitude: 0.05, foley: 'thunk' } },
        { type: 'chairRow', pos: [0, 0, -0.15], rot: [0, Math.PI, 0], count: 6, spacing: 0.66, color: '#3a2a1c', cushion: '#4a3424' },
        { type: 'screenPanel', pos: [-1.0, 0.785, -1.0], rot: [-Math.PI / 2, 0, 0], w: 1.4, h: 0.9, color: '#d8cca8', intensity: 0.55, draw: (ctx, W, H) => {
          ctx.fillStyle = '#d8cca8'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 2
          for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(0, 30 + i * 45); ctx.bezierCurveTo(W * 0.3, 10 + i * 48, W * 0.6, 60 + i * 40, W, 40 + i * 44); ctx.stroke() }
          ctx.strokeStyle = '#9e2b25'; ctx.lineWidth = 4
          ctx.beginPath(); ctx.moveTo(W * 0.7, 20); ctx.lineTo(W * 0.62, H * 0.5); ctx.lineTo(W * 0.74, H - 20); ctx.stroke()
        } },
        { type: 'frameOn', pos: [0, 1.75, -2.47], w: 1.8, h: 1.1, color: '#2a2018' },
      ],
      systems: [
        { type: 'ScheduledCut', period: 64, duration: 600, altGrade: '#ffd8a8' },
      ],
    },
    info: {
      scorePos: [-2.3, 2.0, -2.48],
      metaPos: [1.75, 1.6, -2.48],
      fragments: [
        { index: 0, of: 6, state: 'film', pos: [0, 0, -0.15], dx: 0.99, y: 0.53, tilt: FLAT },
        { index: 1, of: 6, state: 'motel', pos: [0, 0, -1.0], dx: 1.4, dz: 0.2, y: 0.787, tilt: FLAT },
        { index: 2, of: 6, state: 'film', pos: [1.1, 0.17, -0.8], dz: 0.07, y: 0.2 },
        { index: 3, of: 6, state: 'motel', pos: [0.7, 0.36, -1.0], dz: 0.46, y: 0.45 },
        { index: 4, of: 6, state: 'film', pos: [-1.0, 0, -1.0], dx: 0.1, dz: 0.1, y: 0.79, tilt: FLAT },
        { index: 5, of: 6, state: 'film', pos: [0, 1.75, -2.47], dz: 0.02, y: 1.75 },
      ],
    },
  },

  // -------------------------------------------------------- memories-of-murder
  // The last scene: the concrete drainage culvert in the rice field, Park
  // crouched looking into it. The killer is anyone, so he is in the periphery.
  'memories-of-murder': {
    family: 'dread',
    grade: {
      bg: '#c6b884', fogColor: '#c6b884', fogDensity: 0.025,
      key: '#f2dc98', keyIntensity: 2.4, fill: '#6e6c48', ambient: 0.4,
      sat: -0.12, contrast: 0.06, grain: 0.06, vignette: 0.38, bloomIntensity: 0.22,
    },
    camera: { pos: [0.4, 1.5, 1.4], look: [0, 0.55, -3.2], fov: 46, far: 160 },
    lights: {
      key: { type: 'directional', pos: [5, 9, 4], intensity: 1.1, color: '#fff0c8' },
      bounce: [{ pos: [0, 1, 3], intensity: 0.5, distance: 14, color: '#7a7040', decay: 2 }],
    },
    place: {
      shell: 'open',
      shellParams: { ground: 'grass', groundColor: '#b8a254', skyTop: '#d8d0a8', skyBottom: '#ece0b4', horizon: true, boundsRadius: 14 },
      props: [
        { type: 'slab', pos: [0, 0.92, -3.2], size: [2.4, 0.24, 1.4], color: '#8a8474' },
        { type: 'slab', pos: [-1.02, 0.4, -3.2], size: [0.36, 0.8, 1.4], color: '#7a766a' },
        { type: 'slab', pos: [1.02, 0.4, -3.2], size: [0.36, 0.8, 1.4], color: '#7a766a' },
        // the dark inside of the drain
        { type: 'slab', pos: [0, 0.4, -3.86], size: [1.68, 0.8, 0.06], color: '#070706' },
        { type: 'abstractFigure', pos: [0.25, 0, -2.05], rot: [0, Math.PI, 0], color: '#3a3a2c', pose: 'crouch' },
        { type: 'tree', pos: [-4.5, 0, -7], scale: 1.2, foliage: '#5a6a2a', trunk: '#3a2a1e' },
      ],
      atmosphere: [],
      systems: [
        { type: 'PeripheralFigure', corner: 'high', pos: [-3.2, 0, -4.2], color: '#1e1c16' },
      ],
    },
    info: {
      scorePos: [1.5, 1.5, -2.6],
      metaPos: [-0.2, 1.35, -2.4],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [0, 0.92, -3.2], dz: 0.4, y: 1.045, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [0, 0.4, -3.86], dz: 0.035, y: 0.45 },
      ],
    },
  },

  // --------------------------------------------------------------- frost-nixon
  // The interview set: two armchairs squared off across a side table, the TV
  // camera on its tripod, one hard film light. A two-hander, staged as two chairs.
  'frost-nixon': {
    family: 'intimate-tension',
    grade: {
      bg: '#1a1612', fogColor: '#1a1612', fogDensity: 0.035,
      key: '#f0dcb4', keyIntensity: 2.4, fill: '#3a3630', ambient: 0.2,
      sat: 0.03, contrast: 0.07, grain: 0.06, vignette: 0.52, bloomIntensity: 0.24,
    },
    camera: { pos: [0, 1.55, 2.0], look: [0, 1.0, -1.3], fov: 40 },
    place: {
      shell: 'box',
      shellParams: {
        w: 6, d: 5, h: 2.8, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'carpet', ceiling: 'plaster', wallWear: 0.25, floorWear: 0.3 },
        trim: { color: '#2a2018' },
      },
      props: [
        { type: 'chairRow', pos: [-0.85, 0, -1.3], rot: [0, Math.PI / 2, 0], count: 1, color: '#6a5438', cushion: '#8a6a44' },
        { type: 'chairRow', pos: [0.85, 0, -1.3], rot: [0, -Math.PI / 2, 0], count: 1, color: '#6a5438', cushion: '#8a6a44' },
        { type: 'table', pos: [0, 0, -1.3], w: 0.45, d: 0.45, h: 0.5, color: '#3a2c20' },
        { type: 'bevelBox', pos: [-1.9, 1.45, 0.3], w: 0.34, h: 0.3, d: 0.55, color: '#1c1c1e' },
        { type: 'slab', pos: [-1.9, 0.65, 0.3], size: [0.06, 1.3, 0.06], color: '#2a2a2c' },
        { type: 'lampPractical', pos: [2.1, 2.0, -0.3], color: '#fff2dc', intensity: 1.0, distance: 6 },
      ],
      clutter: [
        { type: 'cup', pos: [0.12, 0.5, -1.25], color: '#dcdcd4' },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.3, 1.85, -2.48],
      metaPos: [-0.9, 1.75, -2.48],
      fragments: [
        { index: 0, of: 1, state: 'film', pos: [0, 0, -1.3], dx: -0.06, y: 0.507, tilt: FLAT },
      ],
    },
  },

  // ---------------------------------------------------------------- inside-man
  // The bank's supply room: the false wall Dalton built, his cell behind it
  // (mattress, one bulb), hostages in identical painter suits, the shelving.
  'inside-man': {
    family: 'momentum',
    grade: {
      bg: '#0f1a24', fogColor: '#0f1a24', fogDensity: 0.035,
      key: '#e6ecf2', keyIntensity: 2.3, fill: '#3a4a5a', ambient: 0.22,
      sat: 0.02, contrast: 0.09, grain: 0.04, vignette: 0.45, bloomIntensity: 0.26,
    },
    camera: { pos: [0.8, 1.6, 2.0], look: [-0.6, 1.1, -1.8], fov: 48 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5, d: 5, h: 2.7, wallMat: 'steel',
        mat: { walls: 'plaster', floor: 'tile', ceiling: 'tile', wallWear: 0.3, floorWear: 0.35 },
        trim: { color: '#1c2228' },
      },
      props: [
        // the false wall; walk round its right end into the cell
        { type: 'slab', pos: [-1.5, 1.2, -1.55], size: [1.6, 2.4, 0.1], color: '#9a9488' },
        { type: 'bevelBox', pos: [-1.55, 0.07, -2.1], w: 1.3, h: 0.14, d: 0.6, radius: 0.03, color: '#3a4658' },
        { type: 'lampPractical', pos: [-1.2, 1.9, -2.2], color: '#e8e0c0', intensity: 0.3, distance: 3 },
        { type: 'slab', pos: [1.5, 1.0, -2.25], size: [1.6, 2.0, 0.45], color: '#5a5a5e' },
        { type: 'abstractFigure', pos: [0.6, 0, -0.9], rot: [0, 0.4, 0], color: '#d4d4cc', legs: '#c8c8c0', pose: 'huddle', shirt: false },
        { type: 'abstractFigure', pos: [1.3, 0, -1.2], rot: [0, -0.3, 0], color: '#d4d4cc', legs: '#c8c8c0', pose: 'huddle', shirt: false },
      ],
      systems: [
        { type: 'PeripheralFigure', corner: 'low', pos: [-1.9, 0, -2.25], color: '#1a1c20' },
      ],
    },
    info: {
      scorePos: [0.2, 2.1, -2.48],
      metaPos: [0.2, 1.7, -2.48],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [-1.5, 1.2, -1.55], dz: 0.06, y: 1.45 },
        { index: 1, of: 2, state: 'film', pos: [-1.55, 0.07, -2.1], y: 0.145, tilt: FLAT },
      ],
    },
  },

  // ------------------------------------------------------------------ the-town
  // Charlestown at night: the getaway van, three nuns with the masks on, a
  // brick row-house front, one sodium streetlight, cruiser light sliding along the brick.
  'the-town': {
    family: 'momentum',
    grade: {
      bg: '#16191d', fogColor: '#16191d', fogDensity: 0.035,
      key: '#ffb46a', keyIntensity: 1.5, fill: '#2a3444', ambient: 0.14,
      sat: -0.04, contrast: 0.08, grain: 0.05, vignette: 0.55, bloomIntensity: 0.32,
    },
    camera: { pos: [0, 1.6, 2.2], look: [-0.4, 1.2, -3], fov: 50, far: 160 },
    place: {
      shell: 'open',
      shellParams: { ground: 'concrete', groundColor: '#1e2024', skyTop: '#0a0e16', skyBottom: '#1a2230', horizon: false, distantCity: 18, boundsRadius: 9 },
      props: [
        { type: 'vehicleMass', pos: [1.1, 0, -2.6], rot: [0, 0.3, 0], color: '#8c8a82', w: 1.9, h: 1.6, d: 4.8 },
        { type: 'abstractFigure', pos: [-1.1, 0, -1.9], rot: [0, 0.35, 0], color: '#0a0a0c', pose: 'stand', coat: 'robe', hat: 'veil', skin: '#e2d8cc', shirt: false, holding: 'gun' },
        { type: 'abstractFigure', pos: [-0.5, 0, -2.5], rot: [0, 0.9, 0], color: '#0a0a0c', pose: 'walk-cycle-frozen', coat: 'robe', hat: 'veil', skin: '#e2d8cc', shirt: false },
        { type: 'abstractFigure', pos: [-1.7, 0, -2.8], rot: [0, 0.2, 0], color: '#0a0a0c', pose: 'aim', coat: 'robe', hat: 'veil', skin: '#e2d8cc', shirt: false, holding: 'guns' },
        { type: 'slab', pos: [0, 2.6, -6.5], size: [14, 5.2, 0.3], color: '#5a3228' },
        { type: 'lampPractical', pos: [2.9, 3.4, -4.2], color: '#ffb060', intensity: 1.2, distance: 9 },
      ],
      atmosphere: [],
      systems: [
        { type: 'StreakLights', axis: 'x', speed: 1.6, colors: ['#3f6fa0', '#a83a3a'], count: 8, span: 12, y: 0.9, z: -6.3 },
      ],
    },
    info: {
      scorePos: [-2.6, 2.3, -6.33],
      metaPos: [-0.4, 2.1, -6.33],
      fragments: [
        { index: 0, of: 4, state: 'film', pos: [1.1, 0, -2.6], dx: 0.426, dz: 1.376, y: 1.252, tilt: FLAT, ry: 0.3 },
        { index: 1, of: 4, state: 'motel', pos: [1.1, 0, -2.6], dx: -0.113, dz: -0.367, y: 1.737, tilt: FLAT, ry: 0.3 },
        { index: 2, of: 4, state: 'film', pos: [0, 2.6, -6.5], dx: -2.2, dz: 0.16, y: 1.6 },
        { index: 3, of: 4, state: 'film', pos: [0, 2.6, -6.5], dx: 2.2, dz: 0.16, y: 1.6 },
      ],
    },
  },

  // --------------------------------------------------------------- the-amateur
  // Heller's basement decryption office at Langley: the desk, the monitor
  // wall, the tracking board, the server rack. "the tech seemed highly unrelalistic".
  'the-amateur': {
    family: 'momentum',
    grade: {
      bg: '#0e1420', fogColor: '#0e1420', fogDensity: 0.04,
      key: '#cfe0ff', keyIntensity: 2.0, fill: '#2a3444', ambient: 0.15,
      sat: -0.06, contrast: 0.08, grain: 0.04, vignette: 0.55, bloomIntensity: 0.3,
    },
    camera: { pos: [0.4, 1.6, 1.8], look: [0, 1.1, -1.8], fov: 46 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5, d: 5, h: 2.5, wallMat: 'steel',
        mat: { walls: 'concrete', floor: 'carpet', ceiling: 'tile', wallWear: 0.3, floorWear: 0.35 },
        trim: { color: '#141820' },
      },
      props: [
        { type: 'table', pos: [0, 0, -1.4], w: 2.0, d: 0.8, color: '#2a2e36' },
        { type: 'screenPanel', pos: [0, 1.02, -1.72], w: 1.8, h: 0.42, color: '#0a0e16', intensity: 0.75, draw: (ctx, W, H) => {
          ctx.fillStyle = '#0a0e16'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#4c9bd6'
          for (let c = 0; c < 24; c++) for (let r = 0; r < 10; r++) if ((c * 13 + r * 7) % 5) ctx.fillRect(10 + c * 21, 10 + r * 11, 12, 5)
        } },
        { type: 'screenPanel', pos: [-1.4, 1.6, -2.47], w: 1.2, h: 0.8, color: '#101822', intensity: 0.7, draw: (ctx, W, H) => {
          ctx.fillStyle = '#101822'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#4c9bd6'; ctx.lineWidth = 2
          ctx.beginPath(); ctx.moveTo(60, H - 60); ctx.lineTo(W * 0.4, H * 0.45); ctx.lineTo(W * 0.62, H * 0.6); ctx.lineTo(W - 60, 60); ctx.stroke()
          ctx.fillStyle = '#e8eef4'; [[60, H - 60], [W * 0.4, H * 0.45], [W * 0.62, H * 0.6], [W - 60, 60]].forEach(([x, y]) => ctx.fillRect(x - 5, y - 5, 10, 10))
        } },
        { type: 'chairRow', pos: [0, 0, -0.7], rot: [0, Math.PI, 0], count: 1, color: '#1c2028', cushion: '#2a3038' },
        { type: 'lampPractical', pos: [0.85, 0.98, -1.25], color: '#cfe0ff', intensity: 0.4 },
        { type: 'bevelBox', pos: [2.0, 1.0, -2.1], w: 0.6, h: 2.0, d: 0.7, color: '#1a1e26' },
      ],
      systems: [
        { type: 'GlyphRain', pos: [2.0, 0.1, -1.74], area: [0.5, 1.8], color: '#4c9bd6', columns: 4, speed: 0.35 },
      ],
    },
    info: {
      scorePos: [0.3, 2.0, -2.48],
      metaPos: [-1.4, 2.2, -2.48],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [0, 0, -1.4], dx: -0.6, dz: 0.15, y: 0.757, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [-1.4, 1.6, -2.47], dz: 0.02, y: 1.05 },
      ],
    },
  },

  // --------------------------------------------------------------- in-the-grey
  // PLACEHOLDER STAGING (real sets unverified): a grey-ops briefing room. The
  // table with the op map, the two leads flanking it, the crate, one hard overhead.
  'in-the-grey': {
    family: 'momentum',
    grade: {
      bg: '#1c1e21', fogColor: '#1c1e21', fogDensity: 0.035,
      key: '#e8e6e0', keyIntensity: 2.2, fill: '#3a3c40', ambient: 0.2,
      sat: -0.08, contrast: 0.1, grain: 0.05, vignette: 0.5, bloomIntensity: 0.24,
    },
    camera: { pos: [0.3, 1.65, 2.0], look: [0, 1.0, -1.4], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 6, d: 5, h: 2.8, wallMat: 'steel',
        mat: { walls: 'concrete', floor: 'concrete', ceiling: 'metal', wallWear: 0.4, floorWear: 0.5 },
        trim: { color: '#18191b' },
      },
      props: [
        { type: 'table', pos: [0, 0, -1.2], w: 2.2, d: 1.1, color: '#2a2c2e' },
        { type: 'screenPanel', pos: [0, 0.757, -1.2], rot: [-Math.PI / 2, 0, 0], w: 1.6, h: 0.9, color: '#9aa0a4', intensity: 0.5, draw: (ctx, W, H) => {
          ctx.fillStyle = '#9aa0a4'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#4a5054'; ctx.lineWidth = 2
          for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.ellipse(W * 0.55, H * 0.5, 40 * i, 26 * i, 0.3, 0, Math.PI * 2); ctx.stroke() }
          ctx.fillStyle = '#b8b9bc'; ctx.fillRect(W * 0.55 - 6, H * 0.5 - 6, 12, 12)
        } },
        { type: 'abstractFigure', pos: [-1.2, 0, -1.6], rot: [0, 0.6, 0], color: '#2a2a2c', pose: 'stand' },
        { type: 'abstractFigure', pos: [1.2, 0, -1.7], rot: [0, -0.6, 0], color: '#1e1e20', pose: 'stand' },
        { type: 'bevelBox', pos: [-2.2, 0.3, -2.0], w: 1.0, h: 0.6, d: 0.5, color: '#3a4030', touch: { kind: 'nudge', amplitude: 0.05, foley: 'thunk' } },
        { type: 'lampPractical', pos: [0, 2.3, -1.2], color: '#e8e8e4', intensity: 0.5, distance: 5 },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.6, 2.1, -2.48],
      metaPos: [-1.5, 2.05, -2.48],
      fragments: [
        { index: 0, of: 5, state: 'film', pos: [0, 0, -1.2], dx: 0.85, dz: 0.35, y: 0.757, tilt: FLAT },
        { index: 1, of: 5, state: 'motel', pos: [0, 0, -1.2], dx: -0.5, dz: 0.1, y: 0.762, tilt: FLAT },
        { index: 2, of: 5, state: 'film', pos: [-2.2, 0.3, -2.0], dz: 0.26, y: 0.35 },
        { index: 3, of: 5, state: 'motel', pos: [0, 1.5, -2.48], dx: -1.2, dz: 0, y: 1.5 },
        { index: 4, of: 5, state: 'film', pos: [0, 1.5, -2.48], dx: 1.3, dz: 0, y: 1.5 },
      ],
    },
  },

  // ---------------------------------------------------- one-battle-after-another
  // The rolling desert highway chase: the road rises over a crest and dips out
  // of sight, Bob's car pulled over, a second car on the crest, a headlight
  // coming over the hill that never arrives (AdvanceGlow stops at z -18).
  'one-battle-after-another': {
    family: 'momentum',
    grade: {
      bg: '#d6c7a2', fogColor: '#d6c7a2', fogDensity: 0.012,
      key: '#fff0d0', keyIntensity: 2.4, fill: '#a88a60', ambient: 0.44,
      sat: 0.04, contrast: 0.08, grain: 0.05, vignette: 0.3, bloomIntensity: 0.28,
    },
    camera: { pos: [0, 1.25, 2.0], look: [0, 0.9, -12], fov: 38, far: 220 },
    lights: {
      key: { type: 'directional', pos: [4, 10, 2], intensity: 1.2, color: '#fff4dc' },
      bounce: [{ pos: [0, 1, 3], intensity: 0.5, distance: 14, color: '#8a7050', decay: 2 }],
    },
    place: {
      shell: 'open',
      // boundsRadius 10 stops the walker before the rise (z -10.9): the walker is flat-floored
      shellParams: { ground: 'grass', groundColor: '#b89a6a', skyTop: '#8fb0cc', skyBottom: '#e6dac0', horizon: true, boundsRadius: 10 },
      props: [
        { type: 'slab', pos: [0, -0.04, -5], size: [3.4, 0.08, 12], color: '#2e2c2a' },
        { type: 'slab', pos: [0, 0.85, -15.8], rot: [0.17, 0, 0], size: [3.4, 0.08, 10], color: '#2e2c2a' },
        { type: 'slab', pos: [0, 0.95, -26.93], rot: [-0.12, 0, 0], size: [3.4, 0.08, 12.5], color: '#2e2c2a' },
        // the asphalt itself, laid over the three pitches: the dip and the
        // crest that hide whoever is coming until they are on you
        { type: 'roadStrip', pos: [0, 0.006, -5], w: 3.3, len: 12 },
        { type: 'roadStrip', pos: [0, 0.896, -15.8], rot: [0.17, 0, 0], w: 3.3, len: 10 },
        { type: 'roadStrip', pos: [0, 0.996, -26.93], rot: [-0.12, 0, 0], w: 3.3, len: 12.5 },
        // the rolling desert either side, scrub on it, the poles keeping pace
        { type: 'hills', count: 14, band: [-70, -6], spread: 90, height: [1.2, 4.5], width: [10, 26], color: '#b39465', seed: 21, clear: 3 },
        { type: 'hills', count: 6, band: [-140, -90], spread: 220, height: [8, 18], width: [50, 90], color: '#9c8a74', seed: 5 },
        { type: 'scrub', count: 90, area: [36, 40], center: [0, -16], clear: 2.4, color: '#5a5a36' },
        { type: 'slab', pos: [3.4, 3, -2], size: [0.16, 6, 0.16], color: '#4a3a2a' },
        { type: 'slab', pos: [3.4, 5.6, -2], size: [1.4, 0.1, 0.1], color: '#4a3a2a' },
        { type: 'slab', pos: [3.4, 3, -12], size: [0.16, 6, 0.16], color: '#4a3a2a' },
        { type: 'slab', pos: [3.4, 5.6, -12], size: [1.4, 0.1, 0.1], color: '#4a3a2a' },
        { type: 'vehicleMass', pos: [-0.7, 0, -4.2], rot: [0, Math.PI, 0], color: '#6a6258', w: 1.8, h: 1.2, d: 4.4 },
        { type: 'vehicleMass', pos: [0.8, 1.58, -19.8], rot: [0.17, 0, 0], color: '#b8b0a0', w: 1.8, h: 1.2, d: 4.4, lights: true },
        { type: 'abstractFigure', pos: [2.3, 0, -3.6], rot: [0, Math.PI - 0.3, 0], color: '#7a6a52', legs: '#3a3a40', pose: 'aim', holding: 'gun', hairStyle: 'long', hair: '#2a1a12' },
      ],
      atmosphere: [],
      systems: [
        { type: 'AdvanceGlow', prop: 'sphere', from: [0.5, 1.9, -34], axis: 'z', speed: 0.05, resetAt: 16, color: '#fff0c0', intensity: 0.5 },
      ],
    },
    info: {
      scorePos: [1.5, 1.8, -3.2],
      metaPos: [1.2, 1.3, -3.2],
      fragments: [
        { index: 0, of: 5, state: 'film', pos: [0, -0.04, -5], dx: 0.9, dz: 4.0, y: 0.012, tilt: FLAT },
        { index: 1, of: 5, state: 'motel', pos: [-0.7, 0, -4.2], dz: 0.3, y: 1.185, tilt: FLAT },
        { index: 2, of: 5, state: 'film', pos: [-0.7, 0, -4.2], dz: 1.6, y: 0.755, tilt: FLAT },
        { index: 3, of: 5, state: 'motel', pos: [0, -0.04, -5], dx: -1.1, dz: -3.5, y: 0.012, tilt: FLAT },
        { index: 4, of: 5, state: 'film', pos: [0, -0.04, -5], dx: 0.3, dz: -4.8, y: 0.012, tilt: FLAT },
      ],
    },
  },
  // ------------------------------------------------------------------ dunkirk
  // The Mole: the long breakwater out into the Channel, the men queued down
  // it facing the sea, a stretcher, a crate, and the little boats coming out
  // of the haze (AdvanceGlow never arrives). The board at the end carries the
  // film's three clocks; the verdict about the timelines blending is pinned
  // to it.
  dunkirk: {
    family: 'spectacle',
    grade: {
      bg: '#7e8a8e', fogColor: '#7e8a8e', fogDensity: 0.03,
      key: '#e4eaea', keyIntensity: 1.8, fill: '#5c686e', ambient: 0.42,
      sat: -0.32, contrast: 0.08, grain: 0.06, vignette: 0.4, bloomIntensity: 0.14,
    },
    camera: { pos: [0.5, 1.6, 6.4], look: [-0.2, 1.2, -6], fov: 50, far: 200 },
    lights: {
      key: { type: 'directional', pos: [-6, 9, 4], intensity: 0.9, color: '#e8eef0' },
      bounce: [{ pos: [0, 1, 4], intensity: 0.5, distance: 14, color: '#6a767c', decay: 2 }],
    },
    place: {
      shell: 'deck',
      shellParams: { length: 16, width: 3.2, railing: true, fogWall: true, floorTint: '#5e5040', skyTop: '#8d989c', skyBottom: '#b9c2c2' },
      props: [
        // the sea on both sides, well below the boards
        { type: 'waterPlane', pos: [0, -1.6, -8], size: [50, 40], color: '#3c4a50', bright: '#8fa4aa' },
        // the queue down the Mole
        { type: 'abstractFigure', rot: [0, 2.96, 0], pos: [-0.75, 0, 3.4], color: '#3e4234', pose: 'stand', hat: 'helmet', shirt: false },
        { type: 'abstractFigure', rot: [0, 3.02, 0], pos: [-0.7, 0, 2.2], color: '#3a3e30', pose: 'stand', hat: 'helmet', shirt: false },
        { type: 'abstractFigure', rot: [0, 3.08, 0], pos: [-0.8, 0, 1.0], color: '#3e4234', pose: 'stand', hat: 'helmet', shirt: false },
        { type: 'abstractFigure', rot: [0, 3.14, 0], pos: [-0.72, 0, -0.2], color: '#3a3e30', pose: 'stand', hat: 'helmet', shirt: false },
        { type: 'abstractFigure', rot: [0, 3.20, 0], pos: [-0.78, 0, -1.4], color: '#3e4234', pose: 'stand', hat: 'helmet', shirt: false },
        { type: 'abstractFigure', rot: [0, 3.26, 0], pos: [-0.7, 0, -2.6], color: '#3a3e30', pose: 'stand', hat: 'helmet', shirt: false },
        { type: 'abstractFigure', rot: [0, 3.32, 0], pos: [-0.76, 0, -3.8], color: '#3e4234', pose: 'stand', hat: 'helmet', shirt: false },
        { type: 'abstractFigure', rot: [0, 3.38, 0], pos: [-0.74, 0, -5.0], color: '#3a3e30', pose: 'stand', hat: 'helmet', shirt: false },
        { type: 'abstractFigure', pos: [1.2, 0, 2.9], rot: [0, -1.9, 0], color: '#3a3e30', pose: 'huddle', hat: 'helmet', shirt: false },
        // the crates by the head of the Mole
        { type: 'bevelBox', pos: [1.05, 0.25, 4.4], w: 0.6, h: 0.5, d: 0.5, color: '#5a5034', touch: { kind: 'nudge', amplitude: 0.05, foley: 'thunk' } },
        { type: 'bevelBox', pos: [1.05, 0.72, 4.4], w: 0.5, h: 0.44, d: 0.42, color: '#4e4630' },
        // lamp standards on the rail
        { type: 'slab', pos: [1.5, 1.3, 1.8], size: [0.14, 2.6, 0.14], color: '#2a2c2c', metalness: 0.4 },
        { type: 'slab', pos: [1.5, 1.3, -3.8], size: [0.14, 2.6, 0.14], color: '#2a2c2c', metalness: 0.4 },
        // the stretcher
        { type: 'table', pos: [0.95, 0, 0.6], w: 0.62, d: 1.9, h: 0.42, color: '#6a6450' },
        // jerry cans
        { type: 'bevelBox', pos: [1.0, 0.25, -2.2], w: 0.5, h: 0.5, d: 0.36, color: '#4a5236' },
        // the board at the end of the Mole: the film's three clocks
        { type: 'slab', pos: [0.3, 1.1, -7.48], size: [2.16, 2.2, 0.06], color: '#3a3226' },
        { type: 'screenPanel', pos: [0.3, 1.55, -7.44], w: 2.0, h: 1.2, color: '#26302c', intensity: 0.55, draw: (ctx, W, H) => {
          ctx.fillStyle = '#26302c'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#e8ece6'; ctx.font = 'bold 30px Georgia'
          ;[['THE MOLE', 'ONE WEEK'], ['THE SEA', 'ONE DAY'], ['THE AIR', 'ONE HOUR']].forEach(([a, b], i) => {
            ctx.fillText(a, 34, 46 + i * 44); ctx.fillText(b, W / 2 + 20, 46 + i * 44)
          })
        } },
        // a little boat alongside, down at the waterline
        { type: 'vehicleMass', kind: 'boat', pos: [3.6, -1.75, -3], rot: [0, 0.2, 0], color: '#d8d4c4', w: 1.6, h: 1.0, d: 4.2 },
      ],
      atmosphere: [],
      systems: [
        // the little boats, coming out of the haze, never arriving
        { type: 'AdvanceGlow', prop: 'sphere', from: [5, -0.8, -36], axis: 'z', speed: 0.04, resetAt: 22, color: '#fff4dc', intensity: 0.4 },
      ],
    },
    info: {
      scorePos: [-1.15, 1.85, -7.4],
      metaPos: [0.3, 0.6, -7.44],
      fragments: [
        { index: 0, of: 7, state: 'film', pos: [1.05, 0.72, 4.4], y: 0.946, dz: 0, tilt: FLAT },
        { index: 1, of: 7, state: 'motel', pos: [1.5, 1.3, 1.8], dz: 0.082, y: 1.45 },
        { index: 2, of: 7, state: 'film', pos: [0.95, 0, 0.6], dz: 0.35, y: 0.426, tilt: FLAT },
        { index: 3, of: 7, state: 'motel', pos: [1.0, 0.25, -2.2], dz: 0, y: 0.506, tilt: FLAT },
        { index: 4, of: 7, state: 'film', pos: [1.5, 1.3, -3.8], dz: 0.082, y: 1.45 },
        { index: 5, of: 7, state: 'motel', pos: [0.3, 1.55, -7.44], dx: -0.5, dz: 0.012, y: 1.12 },
        { index: 6, of: 7, state: 'film', pos: [0.3, 1.55, -7.44], dx: 0.5, dz: 0.012, y: 1.12 },
      ],
    },
  },

  // ----------------------------------------------------------- gone-baby-gone
  // Helene's apartment at the end: the couch, Patrick sitting with Amanda, the
  // TV on low, the missing poster still on the wall. Nobody else is coming.
  'gone-baby-gone': {
    family: 'intimate-tension',
    grade: {
      bg: '#2a2620', fogColor: '#2a2620', fogDensity: 0.035,
      key: '#c8d4e8', keyIntensity: 1.8, fill: '#5a5040', ambient: 0.22,
      sat: -0.18, contrast: 0.06, grain: 0.07, vignette: 0.58, bloomIntensity: 0.2,
    },
    camera: { pos: [0.4, 1.6, 1.9], look: [-0.2, 0.9, -1.6], fov: 46 },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.6, d: 4.8, h: 2.5, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'carpet', ceiling: 'plaster', wallWear: 0.55, floorWear: 0.6 },
        trim: { color: '#3a3226' },
      },
      props: [
        // the couch
        { type: 'bevelBox', pos: [-0.4, 0.22, -1.5], w: 1.9, h: 0.44, d: 0.8, color: '#5c5446' },
        { type: 'bevelBox', pos: [-0.4, 0.6, -1.85], w: 1.9, h: 0.5, d: 0.2, color: '#544c40' },
        // Patrick, and Amanda beside him
        { type: 'abstractFigure', pos: [-0.85, 0, -1.45], color: '#1e1e22', pose: 'sit' },
        { type: 'abstractFigure', pos: [0.05, 0, -1.48], scale: 0.72, color: '#3a2e2e', pose: 'sit', hairStyle: 'long', hair: '#c8a060' },
        { type: 'table', pos: [-0.35, 0, -0.55], w: 1.0, d: 0.5, h: 0.42, color: '#4a3c2c' },
        // the TV on its stand against the left wall, on low
        { type: 'bevelBox', pos: [-2.0, 0.3, -0.6], w: 0.5, h: 0.6, d: 1.0, color: '#2e2620' },
        { type: 'screenPanel', pos: [-1.98, 0.85, -0.6], rot: [0, Math.PI / 2, 0], w: 0.7, h: 0.5, color: '#2a3a5a', intensity: 0.8, draw: (ctx, W, H) => {
          ctx.fillStyle = '#2a3a5a'; ctx.fillRect(0, 0, W, H)
          ctx.globalAlpha = 0.25
          for (let y = 0; y < H; y += 4) { ctx.fillStyle = y % 8 ? '#9ab0d8' : '#1a2440'; ctx.fillRect(0, y, W, 2) }
          ctx.globalAlpha = 1
        } },
        // the poster, still up
        { type: 'screenPanel', pos: [1.0, 1.5, -2.38], w: 0.55, h: 0.75, color: '#e8e4d8', intensity: 0.35, draw: (ctx, W, H) => {
          ctx.fillStyle = '#e8e4d8'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#1a1a1a'; ctx.font = 'bold 72px Arial'; ctx.textAlign = 'center'
          ctx.fillText('MISSING', W / 2, 86)
          ctx.fillStyle = '#8a8a86'; ctx.fillRect(W * 0.2, 120, W * 0.6, H * 0.4)
          ctx.fillStyle = '#4a4a46'
          for (let r = 0; r < 4; r++) ctx.fillRect(W * 0.15, 140 + H * 0.4 + r * 26, W * 0.7, 6)
        } },
        // a photo over the couch
        { type: 'frameOn', pos: [-0.4, 1.6, -2.38], w: 0.6, h: 0.45, color: '#3a2c1e' },
        { type: 'lampPractical', pos: [1.9, 1.35, -2.0], color: '#e8b878', intensity: 0.5 },
      ],
      clutter: [
        { type: 'cup', pos: [-0.65, 0.42, -0.5], color: '#d8d0c0' },
        { type: 'bottleRow', pos: [-0.05, 0.42, -0.6], count: 3, color: '#5a3a1a' },
      ],
      systems: [],
    },
    info: {
      scorePos: [-1.4, 1.95, -2.37],
      metaPos: [0.6, 2.15, -2.37],
      fragments: [
        { index: 0, of: 5, state: 'film', pos: [-0.35, 0, -0.55], dx: -0.2, dz: 0.05, y: 0.426, tilt: FLAT },
        { index: 1, of: 5, state: 'motel', pos: [1.0, 1.5, -2.38], dz: 0.012, y: 1.26 },
        { index: 2, of: 5, state: 'film', pos: [-1.98, 0.85, -0.6], dx: 0.012, y: 0.72, ry: Math.PI / 2 },
        { index: 3, of: 5, state: 'motel', pos: [-0.4, 1.6, -2.38], dz: 0.032, y: 1.47 },
        { index: 4, of: 5, state: 'film', pos: [-0.4, 0.22, -1.5], dx: 0.82, dz: 0.05, y: 0.446, tilt: FLAT },
      ],
    },
  },

  // ----------------------------------------------------------------- hot-fuzz
  // Sandford's square on a summer morning: the Village of the Year sign, the
  // fete table, the bench, the police car, the escaped swan, the shopfronts,
  // the church. Nicholas Angel is mid-air in front of the Crown, two guns.
  'hot-fuzz': {
    family: 'weird-fable',
    grade: {
      bg: '#a9c4d8', fogColor: '#c8d8e2', fogDensity: 0.012,
      key: '#fff4d8', keyIntensity: 2.2, fill: '#7a9a6a', ambient: 0.46,
      sat: 0.1, contrast: 0.05, grain: 0.03, vignette: 0.28, bloomIntensity: 0.26,
    },
    camera: { pos: [0, 1.6, 4], look: [0, 1.4, -4], fov: 54, far: 160 },
    lights: {
      key: { type: 'directional', pos: [5, 10, 4], intensity: 1.1, color: '#fff2d8' },
      bounce: [{ pos: [0, 1, 3], intensity: 0.55, distance: 15, color: '#5a7a4a', decay: 2 }],
    },
    place: {
      shell: 'open',
      shellParams: { ground: 'grass', groundColor: '#6a8a4a', skyTop: '#7aa8d0', skyBottom: '#d8e6ee', horizon: true, boundsRadius: 9 },
      props: [
        // the sign on its two posts
        { type: 'slab', pos: [-2.85, 0.6, -1.7], rot: [0, 0.3, 0], size: [0.08, 1.2, 0.08], color: '#e8e4d8' },
        { type: 'slab', pos: [-1.55, 0.6, -1.3], rot: [0, 0.3, 0], size: [0.08, 1.2, 0.08], color: '#e8e4d8' },
        { type: 'screenPanel', pos: [-2.2, 1.3, -1.48], rot: [0, 0.3, 0], w: 1.4, h: 0.7, color: '#24502e', intensity: 0.5, draw: (ctx, W, H) => {
          ctx.fillStyle = '#24502e'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#e8dcb8'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, W - 20, H - 20)
          ctx.fillStyle = '#f0e6c8'; ctx.textAlign = 'center'
          ctx.font = 'bold 64px Georgia'; ctx.fillText('SANDFORD', W / 2, H * 0.48)
          ctx.font = 'italic 30px Georgia'; ctx.fillText('Village of the Year', W / 2, H * 0.78)
        } },
        // the fete table
        { type: 'table', pos: [-2.6, 0, 1.0], w: 1.6, d: 0.7, color: '#e8e0d0' },
        // the bench
        { type: 'chairRow', pos: [2.8, 0, 0.2], rot: [0, -Math.PI / 2, 0], count: 3, color: '#5a4430', cushion: '#5a4430' },
        // the police car
        { type: 'vehicleMass', pos: [1.6, 0, -2.6], rot: [0, -0.4, 0], color: '#ececf0', w: 1.8, h: 1.2, d: 4.2 },
        // the swan, loose again
        { type: 'bevelBox', pos: [-1.0, 0.18, -0.4], w: 0.24, h: 0.36, d: 0.5, color: '#f4f4f0', touch: { kind: 'nudge', amplitude: 0.08, foley: 'thunk' } },
        // Angel, flying through the air, two guns
        { type: 'abstractFigure', pos: [-0.6, 1.25, -4.2], rot: [0, 1.0, 0.2], color: '#1a1e2a', pose: 'dive', holding: 'guns', hat: 'cap' },
        // the shopfronts and the Crown
        { type: 'slab', pos: [-4.4, 1.6, -8], size: [5, 3.2, 2], color: '#e8dcc0' },
        { type: 'slab', pos: [1.2, 1.8, -8.5], size: [4.5, 3.6, 2], color: '#c8b898' },
        { type: 'screenPanel', pos: [1.2, 3.1, -7.48], w: 2.0, h: 0.4, color: '#1e2a3a', intensity: 0.5, draw: (ctx, W, H) => {
          ctx.fillStyle = '#1e2a3a'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#e8c870'; ctx.textAlign = 'center'; ctx.font = 'bold 60px Georgia'
          ctx.fillText('THE CROWN', W / 2, H * 0.75)
        } },
        { type: 'slab', pos: [6, 2.2, -7], rot: [0, -0.5, 0], size: [3.5, 4.4, 2], color: '#d8ccb0' },
        // the church
        { type: 'slab', pos: [3.5, 4, -14], size: [3, 8, 3], color: '#b8ac90' },
        { type: 'slab', pos: [3.5, 8.6, -14], size: [1.4, 1.2, 1.4], color: '#a89c80' },
        { type: 'tree', pos: [-6, 0, -4], scale: 0.9, foliage: '#4a6a32' },
        { type: 'tree', pos: [6.5, 0, -1], scale: 0.8, foliage: '#3e5e2c' },
      ],
      clutter: [
        { type: 'cup', pos: [-3.0, 0.75, 1.0], color: '#f0ece0' },
        { type: 'cup', pos: [-2.2, 0.75, 1.1], color: '#f0ece0' },
      ],
      atmosphere: [],
      systems: [],
    },
    info: {
      scorePos: [-0.3, 2.55, -7.45],
      metaPos: [2.0, 0.9, -7.45],
      fragments: [
        { index: 0, of: 5, state: 'film', pos: [-2.6, 0, 1.0], dx: 0.2, dz: 0, y: 0.756, tilt: FLAT },
        { index: 1, of: 5, state: 'motel', pos: [2.8, 0, 0.2], y: 0.516, tilt: FLAT, ry: -Math.PI / 2 },
        { index: 2, of: 5, state: 'film', pos: [-2.2, 1.3, -1.48], dx: 0.004, dz: 0.012, y: 1.08, ry: 0.3 },
        { index: 3, of: 5, state: 'motel', pos: [1.6, 0, -2.6], dx: -0.58, dz: 1.3, y: 0.755, tilt: FLAT, ry: -0.4 },
        { index: 4, of: 5, state: 'film', pos: [1.2, 1.8, -8.5], dx: -1.2, dz: 1.012, y: 1.4 },
      ],
    },
  },

  // ------------------------------------------------------ the-death-of-stalin
  // The dacha study, the night of the stroke: the rug, the desk, the record
  // still on the player, Stalin on the floor in his own puddle, the
  // Committee standing round him deciding who fetches a doctor. Yudina's note
  // is on the floor where he dropped it; that is where the take goes.
  'the-death-of-stalin': {
    family: 'intimate-tension',
    grade: {
      bg: '#1e1a16', fogColor: '#1e1a16', fogDensity: 0.035,
      key: '#e8c890', keyIntensity: 2.0, fill: '#4a3a2c', ambient: 0.16,
      sat: -0.2, contrast: 0.1, grain: 0.07, vignette: 0.6, bloomIntensity: 0.2,
    },
    camera: { pos: [0.6, 1.6, 1.9], look: [-0.3, 0.5, -1.2], fov: 46 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5, d: 5, h: 2.8, wallMat: 'wood',
        mat: { walls: 'wood', floor: 'wood', ceiling: 'plaster', wallWear: 0.25, floorWear: 0.3 },
        trim: { color: '#1e140c' },
      },
      props: [
        { type: 'slab', pos: [0, 0.005, -0.8], size: [3, 0.01, 2.4], color: '#5a1e1a' },
        { type: 'table', pos: [-0.9, 0, -1.9], w: 1.6, d: 0.8, color: '#3a2a1c' },
        { type: 'lampPractical', pos: [-1.4, 0.95, -2.0], color: '#d8e0a0', intensity: 0.5 },
        // the record player, the record still on it
        { type: 'bevelBox', pos: [1.4, 0.45, -2.0], w: 0.6, h: 0.9, d: 0.5, color: '#4a3020' },
        { type: 'slab', pos: [1.4, 0.91, -2.0], size: [0.34, 0.02, 0.34], color: '#111111' },
        // him, and the puddle
        { type: 'abstractFigure', pos: [0.3, 0, -0.68], rot: [0, 0.5, 0], color: '#6a6a54', pose: 'lie', breathe: false },
        { type: 'pool', pos: [0.35, 0.012, -0.6], radius: 0.45, color: '#2a2618', glow: '#3a3420' },
        // the Committee
        { type: 'abstractFigure', pos: [-1.2, 0, -0.3], rot: [0, 0.8, 0], color: '#1e1e1e', pose: 'stand' },
        { type: 'abstractFigure', pos: [1.25, 0, -0.6], rot: [0, -0.9, 0], color: '#262420', pose: 'stand' },
        { type: 'abstractFigure', pos: [-0.5, 0, 0.5], rot: [0, 2.6, 0], color: '#1a1a1c', pose: 'stand' },
        { type: 'frameOn', pos: [-0.9, 1.75, -2.48], w: 0.6, h: 0.8, color: '#5a4220' },
        { type: 'bevelBox', pos: [2.25, 1.0, -0.4], w: 0.4, h: 2.0, d: 1.4, color: '#2e2018' },
      ],
      clutter: [
        { type: 'bookStack', pos: [2.2, 2.0, -0.4], count: 4, w: 0.2, d: 0.28, colors: ['#4a2a1a', '#2a2a22'] },
      ],
      systems: [],
    },
    info: {
      scorePos: [0.3, 2.15, -2.48],
      metaPos: [1.2, 1.45, -2.48],
      fragments: [
        { index: 0, of: 1, state: 'film', pos: [0.75, 0, -0.5], y: 0.014, tilt: FLAT, ry: 0.4 },
      ],
    },
  },

  // ------------------------------------------------------------------- upgrade
  // The hospital bed he dreamed: Grey under the sheet, Asha in the chair, the
  // monitor keeping time (PulseBeat at 60), the window giving nothing back.
  upgrade: {
    family: 'mind-bender',
    grade: {
      bg: '#1a2224', fogColor: '#1a2224', fogDensity: 0.035,
      key: '#d8f0f0', keyIntensity: 2.0, fill: '#3a5a5c', ambient: 0.24,
      sat: -0.1, contrast: 0.06, grain: 0.04, vignette: 0.5, bloomIntensity: 0.26,
    },
    camera: { pos: [1.4, 1.65, 1.0], look: [-0.7, 0.55, -1.3], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.4, d: 4.6, h: 2.7, wallMat: 'flat', window: true,
        mat: { walls: 'plaster', floor: 'tile', ceiling: 'tile', wallWear: 0.12, floorWear: 0.15 },
        trim: { color: '#8a9496' },
      },
      props: [
        { type: 'bed', pos: [-0.4, 0, -1.2], color: '#d8e0e0', frame: '#8a9496' },
        { type: 'abstractFigure', pos: [-0.4, 0.4, -1.15], scale: 0.95, color: '#6e7a7c', pose: 'lie' },
        { type: 'chairRow', pos: [0.78, 0, -1.41], rot: [0, -1.2, 0], count: 1, color: '#7a8486', cushion: '#5a6a6c' },
        { type: 'abstractFigure', pos: [0.75, 0, -1.4], rot: [0, -1.2, 0], color: '#4a3a44', pose: 'sit', hairStyle: 'long' },
        // the monitor
        { type: 'slab', pos: [-1.5, 0.7, -1.9], size: [0.06, 1.4, 0.06], color: '#9aa4a6', metalness: 0.5 },
        { type: 'screenPanel', pos: [-1.5, 1.45, -1.86], w: 0.5, h: 0.36, color: '#061210', intensity: 0.85, draw: (ctx, W, H) => {
          ctx.fillStyle = '#061210'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#3ae0a0'; ctx.lineWidth = 4; ctx.beginPath()
          const m = H * 0.55
          ctx.moveTo(0, m)
          for (let x = 0; x < W; x += 120) { ctx.lineTo(x + 50, m); ctx.lineTo(x + 60, m - 90); ctx.lineTo(x + 70, m + 40); ctx.lineTo(x + 80, m) }
          ctx.lineTo(W, m); ctx.stroke()
          ctx.fillStyle = '#3ae0a0'; ctx.font = 'bold 54px Arial'; ctx.fillText('60', W - 90, 60)
        } },
        { type: 'lampPractical', pos: [-0.4, 2.45, -1.2], color: '#e8f4f4', intensity: 0.45 },
      ],
      systems: [
        { type: 'PulseBeat', bpm: 60, depth: 0.1 },
      ],
    },
    info: {
      scorePos: [0.4, 1.6, -2.29],
      metaPos: [-0.2, 2.3, -2.29],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [-0.4, 0, -1.2], dx: 0.36, dz: 0.4, y: 0.516, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [-1.5, 1.45, -1.86], dz: 0.012, y: 1.33 },
      ],
    },
  },

  // --------------------------------------------------------------- primal-fear
  // The Chicago courtroom between sessions: the bench, the witness stand, the
  // two counsel tables, the gallery, the rail. Everything in it is very
  // slightly doubled (Duplicates, subtle): two people in one chair.
  'primal-fear': {
    family: 'intimate-tension',
    grade: {
      bg: '#2a2018', fogColor: '#2a2018', fogDensity: 0.028,
      key: '#f0dcb0', keyIntensity: 2.0, fill: '#5a4430', ambient: 0.26,
      sat: -0.08, contrast: 0.06, grain: 0.05, vignette: 0.5, bloomIntensity: 0.2,
    },
    camera: { pos: [0.2, 1.65, 2.9], look: [0.4, 1.1, -2.6], fov: 52 },
    place: {
      shell: 'box',
      shellParams: {
        w: 6.4, d: 6.6, h: 3.2, wallMat: 'wood',
        mat: { walls: 'wood', floor: 'wood', ceiling: 'plaster', wallWear: 0.2, floorWear: 0.35 },
        trim: { color: '#2a1c10' },
      },
      props: [
        { type: 'counter', pos: [0, 0, -2.6], w: 2.6, d: 0.8, h: 1.15, color: '#4a3020', keys: false },
        { type: 'podium', pos: [1.8, 0, -2.1], color: '#4a3020' },
        { type: 'abstractFigure', pos: [1.8, 0, -2.55], color: '#3a3a42', pose: 'stand' },
        { type: 'table', pos: [-1.4, 0, -0.6], w: 1.8, d: 0.8, color: '#5a3c24' },
        { type: 'chairRow', pos: [-1.4, 0, -0.05], rot: [0, Math.PI, 0], count: 2, color: '#3a2a1e', cushion: '#5a2a24' },
        { type: 'table', pos: [1.2, 0, -0.4], w: 1.6, d: 0.8, color: '#5a3c24' },
        // the rail, with its gate gap
        { type: 'slab', pos: [-1.9, 0.45, 0.75], size: [2.4, 0.9, 0.06], color: '#4a3020' },
        { type: 'slab', pos: [1.9, 0.45, 0.75], size: [2.4, 0.9, 0.06], color: '#4a3020' },
        { type: 'chairRow', pos: [-1.2, 0, 1.4], rot: [0, Math.PI, 0], count: 4, spacing: 0.58, color: '#3a2a1e', cushion: '#3a2a1e' },
        { type: 'frameOn', pos: [0, 2.4, -3.28], w: 0.7, h: 0.7, color: '#6a5020' },
        { type: 'lampPractical', pos: [-0.6, 1.3, -2.6], color: '#f0d8a0', intensity: 0.4 },
      ],
      clutter: [
        { type: 'bookStack', pos: [-1.9, 0.75, -0.6], count: 3, w: 0.24, d: 0.3, colors: ['#3a2a1a', '#5a1a1a'] },
      ],
      systems: [
        { type: 'Duplicates', offset: 0.03, wrongness: 'subtle', wrapsProps: true },
      ],
    },
    info: {
      scorePos: [1.6, 2.4, -3.28],
      metaPos: [-1.6, 2.3, -3.28],
      fragments: [
        { index: 0, of: 5, state: 'film', pos: [-1.4, 0, -0.6], dx: 0.3, dz: 0.05, y: 0.756, tilt: FLAT },
        { index: 1, of: 5, state: 'motel', pos: [1.2, 0, -0.4], dx: 0.1, dz: 0.05, y: 0.756, tilt: FLAT },
        { index: 2, of: 5, state: 'film', pos: [-1.4, 0, -0.6], dx: -0.2, dz: 0.05, y: 0.756, tilt: FLAT },
        { index: 3, of: 5, state: 'motel', pos: [1.8, 0, -2.1], y: 1.106, tilt: FLAT },
        { index: 4, of: 5, state: 'film', pos: [0, 0, -2.6], dx: -0.6, dz: 0.1, y: 1.156, tilt: FLAT },
      ],
    },
  },

  // ------------------------------------------------------------------ frailty
  // The cellar Dad dug under the rose garden: the stair down, one bare bulb,
  // the workbench with the axe on it, his list on the wall, and an old set on
  // a crate playing a security tape. Someone small stands in the corner.
  frailty: {
    family: 'dread',
    grade: {
      bg: '#1c1610', fogColor: '#1c1610', fogDensity: 0.05,
      key: '#ffcf88', keyIntensity: 2.0, fill: '#3a2e20', ambient: 0.1,
      sat: -0.12, contrast: 0.1, grain: 0.09, vignette: 0.65, bloomIntensity: 0.22,
    },
    camera: { pos: [0.5, 1.55, 1.9], look: [-0.2, 0.8, -1.6], fov: 48 },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.6, d: 4.8, h: 2.3, wallMat: 'plaster',
        mat: { walls: 'concrete', floor: 'concrete', ceiling: 'wood', wallWear: 0.7, floorWear: 0.75 },
        trim: { color: '#140e0a' },
      },
      props: [
        { type: 'lampPractical', pos: [0, 2.1, -0.8], color: '#ffcf88', intensity: 0.9, distance: 6 },
        // the stair down
        { type: 'slab', pos: [-1.95, 0.15, 0.4], size: [0.7, 0.3, 0.4], color: '#3a2c1e' },
        { type: 'slab', pos: [-1.95, 0.3, 0.0], size: [0.7, 0.6, 0.4], color: '#3a2c1e' },
        { type: 'slab', pos: [-1.95, 0.45, -0.4], size: [0.7, 0.9, 0.4], color: '#3a2c1e' },
        { type: 'slab', pos: [-1.95, 0.6, -0.8], size: [0.7, 1.2, 0.4], color: '#3a2c1e' },
        { type: 'slab', pos: [-1.95, 0.75, -1.2], size: [0.7, 1.5, 0.4], color: '#3a2c1e' },
        // the bench and the axe
        { type: 'table', pos: [1.2, 0, -1.9], w: 1.6, d: 0.7, color: '#3a2c1e' },
        { type: 'slab', pos: [1.0, 0.775, -1.85], rot: [0, 0.3, 0], size: [0.9, 0.04, 0.05], color: '#6a4a2a' },
        { type: 'slab', pos: [1.42, 0.78, -1.98], rot: [0, 0.3, 0], size: [0.12, 0.05, 0.22], color: '#6a6a6a', metalness: 0.6 },
        // his list
        { type: 'screenPanel', pos: [-0.6, 1.4, -2.38], w: 0.7, h: 0.9, color: '#d8ccb0', intensity: 0.3, draw: (ctx, W, H) => {
          ctx.fillStyle = '#d8ccb0'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3
          for (let r = 0; r < 9; r++) {
            ctx.beginPath(); ctx.moveTo(40, 70 + r * 58)
            for (let x = 40; x < W - 60 - (r * 37) % 120; x += 18) ctx.lineTo(x, 70 + r * 58 + Math.sin(x * 0.4 + r) * 6)
            ctx.stroke()
          }
          ctx.strokeStyle = '#7a1a10'; ctx.lineWidth = 4
          ;[1, 4, 6].forEach((r) => { ctx.beginPath(); ctx.moveTo(30, 70 + r * 58); ctx.lineTo(W - 40, 64 + r * 58); ctx.stroke() })
        } },
        // the set on a crate, the security tape running
        { type: 'bevelBox', pos: [1.9, 0.3, -0.3], w: 0.6, h: 0.6, d: 0.6, color: '#4a3c2a' },
        { type: 'bevelBox', pos: [1.9, 0.81, -0.32], w: 0.5, h: 0.42, d: 0.45, color: '#222222' },
        { type: 'screenPanel', pos: [1.9, 0.82, -0.085], w: 0.4, h: 0.3, color: '#5a5e5a', intensity: 0.8, draw: (ctx, W, H) => {
          for (let i = 0; i < 9000; i++) { const v = Math.floor(Math.random() * 160 + 40); ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(Math.random() * W, Math.random() * H, 3, 2) }
          ctx.fillStyle = '#f0f0f0'; ctx.font = 'bold 40px monospace'; ctx.fillText('REC', 24, 54)
        } },
      ],
      clutter: [
        { type: 'rag', pos: [0.6, 0.75, -1.8], color: '#5a4a3a' },
      ],
      systems: [
        { type: 'PeripheralFigure', corner: 'low', pos: [1.7, 0, -2.0], color: '#120e0a' },
      ],
    },
    info: {
      scorePos: [1.4, 1.75, -2.38],
      metaPos: [-0.6, 2.03, -2.38],
      fragments: [
        { index: 0, of: 7, state: 'film', pos: [-1.95, 0.15, 0.4], dx: 0.1, y: 0.306, tilt: FLAT },
        { index: 1, of: 7, state: 'motel', pos: [-1.95, 0.45, -0.4], dx: 0.1, y: 0.906, tilt: FLAT },
        { index: 2, of: 7, state: 'film', pos: [1.9, 0.3, -0.3], dz: 0.312, y: 0.4 },
        { index: 3, of: 7, state: 'motel', pos: [-1.95, 0.75, -1.2], dx: 0.1, y: 1.506, tilt: FLAT },
        { index: 4, of: 7, state: 'film', pos: [-0.6, 1.4, -2.38], dz: 0.012, y: 1.11 },
        { index: 5, of: 7, state: 'motel', pos: [1.9, 0.82, -0.085], dz: 0.012, y: 0.73 },
        { index: 6, of: 7, state: 'film', pos: [1.2, 0, -1.9], dx: 0.55, dz: -0.05, y: 0.756, tilt: FLAT },
      ],
    },
  },

  // ------------------------------------------------------------- terminator-2
  // The steel mill: the catwalk out over the molten pit, Sarah and John at
  // the rail, and down in the glow, the arm going under with its thumb up.
  'terminator-2': {
    family: 'momentum',
    grade: {
      bg: '#1a1210', fogColor: '#3a1a0c', fogDensity: 0.03,
      key: '#ff8a3a', keyIntensity: 2.4, fill: '#2a3444', ambient: 0.32,
      sat: 0.05, contrast: 0.1, grain: 0.05, vignette: 0.5, bloomIntensity: 0.4,
    },
    camera: { pos: [0.3, 1.6, 3.8], look: [0, 0.8, -9], fov: 52, far: 120 },
    lights: {
      key: { pos: [0, 0.2, -8.4], intensity: 2.4, distance: 16, color: '#ff7a2a', decay: 2 },
      practicals: [
        { pos: [-1.4, 3.5, 0], intensity: 0.9, distance: 9, color: '#8aa4c0', decay: 2 },
        { pos: [1.2, 3.2, -4], intensity: 0.8, distance: 8, color: '#ffb070', decay: 2 },
      ],
      bounce: [{ pos: [0, 0.5, 3], intensity: 0.4, distance: 8, color: '#2a3444', decay: 2 }],
    },
    place: {
      shell: 'deck',
      shellParams: { length: 12, width: 3, railing: true, fogWall: false, floorTint: '#4a4440', skyTop: '#140a06', skyBottom: '#5a2a10' },
      props: [
        // the end rail, and the pit past it
        { type: 'slab', pos: [0, 1.05, -6], size: [3, 0.06, 0.06], color: '#1c1e20', metalness: 0.4 },
        { type: 'slab', pos: [0, 0.55, -6], size: [3, 0.04, 0.04], color: '#1c1e20', metalness: 0.4 },
        // the warning plate wired to the rail
        { type: 'slab', pos: [0.8, 0.78, -6], size: [0.8, 0.32, 0.02], color: '#c8a838' },
        { type: 'pool', pos: [0, -0.6, -9], radius: 3, color: '#5a1a04', glow: '#ff7a1a' },
        // the arm, the fist, the thumb
        { type: 'slab', pos: [0, 0.15, -9], size: [0.14, 1.5, 0.14], color: '#6a6e72', metalness: 0.7 },
        { type: 'bevelBox', pos: [0, 1.0, -9], w: 0.2, h: 0.2, d: 0.18, color: '#6a6e72', metalness: 0.7 },
        { type: 'slab', pos: [0.04, 1.2, -9], size: [0.06, 0.22, 0.06], color: '#6a6e72', metalness: 0.7 },
        // Sarah and John at the rail
        { type: 'abstractFigure', pos: [-1.0, 0, -5.4], rot: [0, Math.PI - 0.15, 0], color: '#14161a', pose: 'hold', hairStyle: 'long', hair: '#2a1c14', shirt: false },
        { type: 'abstractFigure', pos: [-1.38, 0, -5.45], rot: [0, Math.PI + 0.1, 0], scale: 0.84, color: '#3a3430', legs: '#1e2a3a', pose: 'stand', hair: '#4a3020', shirt: false },
        // the control box on the catwalk
        { type: 'bevelBox', pos: [1.0, 0.4, 1.8], w: 0.6, h: 0.8, d: 0.5, color: '#3a3a34' },
        // the crane overhead and its chains
        { type: 'slab', pos: [0, 4.2, -4], size: [8, 0.4, 0.4], color: '#2a2a2a', metalness: 0.5 },
        { type: 'slab', pos: [-1.2, 2.7, -3], size: [0.04, 3, 0.04], color: '#2a2622', metalness: 0.5 },
        { type: 'slab', pos: [1.3, 2.9, -4.6], size: [0.04, 2.6, 0.04], color: '#2a2622', metalness: 0.5 },
      ],
      atmosphere: [
        { type: 'DustField', density: 40, size: 0.016, opacity: 0.5, area: [6, 4, 10], color: '#ffa050', speed: 0.2 },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.0, 1.75, -6.03],
      metaPos: [0, 1.3, -6.03],
      fragments: [
        { index: 0, of: 3, state: 'film', pos: [1.0, 0.4, 1.8], y: 0.806, tilt: FLAT },
        { index: 1, of: 3, state: 'motel', pos: [0.8, 0.78, -6], dx: -0.19, dz: 0.022, y: 0.78 },
        { index: 2, of: 3, state: 'film', pos: [0.8, 0.78, -6], dx: 0.19, dz: 0.022, y: 0.78 },
      ],
    },
  },
  // ----------------------------------------------------------- blackkklansman
  // The Colorado Springs PD intelligence office, late 70s: Ron at his desk
  // with the phone he joins the Klan on, the membership card by his elbow,
  // Flip at the second desk with the typewriter, the filing cabinets, and the
  // mountain through the blinds.
  blackkklansman: {
    family: 'intimate-tension',
    grade: {
      bg: '#2a261c', fogColor: '#2a261c', fogDensity: 0.03,
      key: '#f0e0b8', keyIntensity: 2.1, fill: '#5a5236', ambient: 0.3,
      sat: -0.05, contrast: 0.08, grain: 0.07, vignette: 0.48, bloomIntensity: 0.18,
    },
    camera: { pos: [0.5, 1.6, 2.0], look: [-0.3, 1.0, -1.8], fov: 48 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5, d: 5, h: 2.6, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'tile', ceiling: 'tile', wallWear: 0.4, floorWear: 0.5 },
        trim: { color: '#3a3226' },
      },
      props: [
        // Ron's desk, Ron behind it
        { type: 'table', pos: [-0.8, 0, -1.3], w: 1.5, d: 0.75, color: '#5e4a30' },
        { type: 'chairRow', pos: [-0.8, 0, -1.95], count: 1, color: '#3a2e22', cushion: '#5a3a24' },
        { type: 'abstractFigure', pos: [-0.8, 0, -1.92], color: '#2e2420', skin: '#6a4430', hair: '#140e0a', legs: '#2a2a30', pose: 'sit' },
        // the phone
        { type: 'bevelBox', pos: [-0.3, 0.8, -1.2], w: 0.22, h: 0.1, d: 0.2, color: '#1a1816' },
        { type: 'slab', pos: [-0.3, 0.87, -1.2], size: [0.24, 0.04, 0.06], color: '#1a1816' },
        // the membership card, lying on the blotter
        { type: 'screenPanel', pos: [-1.05, 0.758, -1.02], rot: [-Math.PI / 2, 0, 0.18], w: 0.28, h: 0.18, color: '#ffffff', intensity: 0.4, draw: (ctx, W, H) => {
          ctx.fillStyle = '#ece4cc'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#7a1c18'; ctx.lineWidth = 8; ctx.strokeRect(12, 12, W - 24, H - 24)
          ctx.fillStyle = '#7a1c18'; ctx.textAlign = 'center'
          ctx.font = 'bold 44px Georgia'; ctx.fillText('MEMBERSHIP CARD', W / 2, 96)
          ctx.fillStyle = '#2a2a2a'; ctx.font = 'italic 40px Georgia'; ctx.fillText('Ron Stallworth', W / 2, 200)
          ctx.fillRect(W * 0.2, 240, W * 0.6, 3)
        } },
        { type: 'lampPractical', pos: [-1.4, 1.0, -1.55], color: '#ffe0a0', intensity: 0.5 },
        // Flip's desk and the typewriter
        { type: 'table', pos: [1.3, 0, -0.5], rot: [0, -0.15, 0], w: 1.3, d: 0.7, color: '#5a4a34' },
        { type: 'bevelBox', pos: [1.3, 0.84, -0.55], rot: [0, -0.15, 0], w: 0.42, h: 0.16, d: 0.32, color: '#3a3e3a' },
        { type: 'abstractFigure', pos: [0.75, 0, -1.2], rot: [0, -1.2, 0], color: '#4a4436', hair: '#2a1e14', legs: '#2a2a30', pose: 'stand' },
        // the filing cabinets
        { type: 'bevelBox', pos: [2.15, 0.66, -2.15], w: 0.5, h: 1.32, d: 0.6, color: '#6a6a5a', metalness: 0.3 },
        { type: 'bevelBox', pos: [1.6, 0.66, -2.15], w: 0.5, h: 1.32, d: 0.6, color: '#6e6e5c', metalness: 0.3 },
        // the window, blinds half down, the mountain beyond
        { type: 'screenPanel', pos: [-0.7, 1.6, -2.48], w: 1.4, h: 0.9, color: '#ffffff', intensity: 0.8, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a8c0d4'); g.addColorStop(1, '#e8e4d4')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#7a8a9a'; ctx.beginPath(); ctx.moveTo(0, H * 0.8)
          ctx.lineTo(W * 0.25, H * 0.62); ctx.lineTo(W * 0.42, H * 0.4); ctx.lineTo(W * 0.55, H * 0.5); ctx.lineTo(W * 0.8, H * 0.6); ctx.lineTo(W, H * 0.7); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill()
          ctx.fillStyle = 'rgba(90,80,60,0.55)'
          for (let y = 0; y < H * 0.45; y += 14) ctx.fillRect(0, y, W, 9)
          ctx.fillStyle = '#4a3e2e'; ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8); ctx.fillRect(0, 0, 8, H); ctx.fillRect(W - 8, 0, 8, H); ctx.fillRect(W / 2 - 4, 0, 8, H)
        } },
        // the cork board on the left wall
        { type: 'screenPanel', pos: [-2.48, 1.5, -0.4], rot: [0, Math.PI / 2, 0], w: 1.0, h: 0.7, color: '#ffffff', intensity: 0.4, draw: (ctx, W, H) => {
          ctx.fillStyle = '#8a6a44'; ctx.fillRect(0, 0, W, H)
          ;[[30, 30, 120, 150], [180, 50, 140, 100], [350, 26, 120, 160], [60, 210, 160, 110], [260, 180, 110, 130]].forEach(([x, y, w, h], i) => {
            ctx.fillStyle = i % 2 ? '#e8e2d0' : '#f0ead8'; ctx.fillRect(x, y, w, h)
            ctx.fillStyle = '#5a5246'; for (let r = 0; r < 5; r++) ctx.fillRect(x + 10, y + 18 + r * 18, w - 30 - (r * 13) % 30, 3)
            ctx.fillStyle = '#a02a20'; ctx.beginPath(); ctx.arc(x + w / 2, y + 6, 5, 0, Math.PI * 2); ctx.fill()
          })
        } },
        { type: 'lampPractical', pos: [0.2, 2.5, -0.8], color: '#f0f0d8', intensity: 0.25 },
      ],
      clutter: [
        { type: 'cup', pos: [-1.3, 0.75, -1.35], color: '#d8d0c0' },
        { type: 'bookStack', pos: [1.7, 0.75, -0.4], count: 3, w: 0.3, d: 0.22, colors: ['#e8e2d0', '#d8d0bc'] },
      ],
      systems: [],
    },
    info: {
      scorePos: [0.95, 1.9, -2.47],
      metaPos: [-0.7, 2.3, -2.47],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [-0.8, 0, -1.3], dx: 0.25, dz: 0.18, y: 0.757, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [1.6, 0.66, -2.15], dz: 0.312, y: 1.05 },
      ],
    },
  },

  // ------------------------------------------------------------------ insomnia
  // Nightmute, Alaska, under the midnight sun: Dormer's motel room at some
  // hour that should be night. The blinds do not shut the light out; it comes
  // through every slat, hard and white, and he sits on the edge of the bed
  // with the clock on the nightstand and the chair he has jammed under the
  // window. The sun never sets; that is the room.
  insomnia: {
    family: 'intimate-tension',
    grade: {
      bg: '#3a3c3a', fogColor: '#3a3c3a', fogDensity: 0.03,
      key: '#fffaf0', keyIntensity: 2.4, fill: '#7a8080', ambient: 0.34,
      sat: -0.25, contrast: 0.12, grain: 0.05, vignette: 0.42, bloomIntensity: 0.3,
    },
    camera: { pos: [0.9, 1.6, 1.9], look: [-0.4, 0.95, -1.8], fov: 50 },
    lights: {
      key: { pos: [-0.4, 1.6, -1.9], intensity: 1.4, distance: 7, color: '#fff8ec', decay: 2 },
      bounce: [{ pos: [0.5, 0.6, 0.5], intensity: 0.35, distance: 6, color: '#8a9090', decay: 2 }],
    },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.4, d: 4.8, h: 2.5, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'carpet', ceiling: 'plaster', wallWear: 0.4, floorWear: 0.55 },
        trim: { color: '#4a4236' },
      },
      props: [
        // the window: the blinds down, the light coming through anyway
        { type: 'screenPanel', pos: [-0.4, 1.45, -2.38], w: 1.6, h: 1.1, color: '#ffffff', intensity: 1.5, draw: (ctx, W, H) => {
          ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, W, H)
          for (let y = 6, i = 0; y < H; y += 22, i++) {
            ctx.fillStyle = '#8a8c86'
            // a couple of slats bent where he pried them, more light there
            const bent = i === 5 || i === 11
            ctx.fillRect(0, y, W, bent ? 7 : 15)
          }
          // the tape he put round the edges, which did nothing
          ctx.fillStyle = '#c8b890'; ctx.fillRect(0, 0, W, 10); ctx.fillRect(0, H - 10, W, 10); ctx.fillRect(0, 0, 10, H); ctx.fillRect(W - 10, 0, 10, H)
        } },
        { type: 'slab', pos: [-0.4, 0.86, -2.33], size: [1.8, 0.05, 0.14], color: '#5a5246' },
        // the shaft of light off the blinds
        // the bed, him on the edge of it
        { type: 'bed', pos: [0.9, 0, -1.2], rot: [0, Math.PI, 0], color: '#7a7a6e', frame: '#4a3e30' },
        { type: 'abstractFigure', pos: [0.4, 0.02, -1.0], rot: [0, -Math.PI / 2 + 0.35, 0], color: '#4a4e54', hair: '#8a8478', legs: '#2a2c30', pose: 'sit' },
        // the nightstand and the clock
        { type: 'bevelBox', pos: [1.85, 0.28, -2.05], w: 0.45, h: 0.56, d: 0.4, color: '#4a3e30' },
        { type: 'screenPanel', pos: [1.85, 0.64, -1.95], w: 0.22, h: 0.1, color: '#ffffff', intensity: 0.9, draw: (ctx, W, H) => {
          ctx.fillStyle = '#140c0a'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#ff3a22'; ctx.textAlign = 'center'; ctx.font = 'bold 170px monospace'; ctx.fillText('4:47', W / 2, H * 0.8)
        } },
        { type: 'bevelBox', pos: [1.85, 0.64, -2.02], w: 0.26, h: 0.14, d: 0.12, color: '#1a1614' },
        // the chair jammed under the window
        { type: 'chairRow', pos: [-1.3, 0, -1.9], rot: [0, 0.2, 0], count: 1, color: '#5a4a38', cushion: '#6a5a44' },
        // the little fridge
        { type: 'bevelBox', pos: [-1.9, 0.42, -0.4], w: 0.5, h: 0.84, d: 0.5, color: '#d8d4c8' },
        { type: 'frameOn', pos: [0.9, 1.55, -2.38], w: 0.5, h: 0.38, color: '#4a3e30' },
      ],
      atmosphere: [
        { type: 'HazeCone', pos: [-0.4, 1.45, -1.5], rot: [Math.PI / 2 + 0.35, 0, 0], length: 2.0, radius: 0.8, color: '#fffaf0', opacity: 0.08 },
      ],
      clutter: [
        { type: 'cup', pos: [1.75, 0.57, -2.1], color: '#e8e0d0' },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.4, 1.95, -2.37],
      metaPos: [-0.4, 2.22, -2.37],
      fragments: [
        { index: 0, of: 5, state: 'film', pos: [1.85, 0.28, -2.05], dx: -0.08, dz: 0.1, y: 0.566, tilt: FLAT },
        { index: 1, of: 5, state: 'motel', pos: [-1.9, 0.42, -0.4], y: 0.846, tilt: FLAT, ry: Math.PI / 2 },
        { index: 2, of: 5, state: 'film', pos: [0.9, 0, -1.2], dx: 0.15, dz: 0.3, y: 0.516, tilt: FLAT },
        { index: 3, of: 5, state: 'motel', pos: [-1.3, 0, -1.9], dz: 0.02, y: 0.516, tilt: FLAT },
        { index: 4, of: 5, state: 'film', pos: [-0.4, 0.86, -2.33], dz: 0.08, y: 0.89, tilt: FLAT },
      ],
    },
  },

  // ------------------------------------------------------- requiem-for-a-dream
  // Sara's apartment in Coney Island: the red chair turned to face the set,
  // the game show glowing, the side table with her pills, the fridge that
  // starts to want something. The TV is the only light that matters.
  'requiem-for-a-dream': {
    family: 'dread',
    grade: {
      bg: '#1e1a22', fogColor: '#1e1a22', fogDensity: 0.035,
      key: '#b8d0ff', keyIntensity: 2.0, fill: '#5a2a2a', ambient: 0.22,
      sat: 0.12, contrast: 0.1, grain: 0.08, vignette: 0.58, bloomIntensity: 0.3,
    },
    camera: { pos: [1.1, 1.6, 1.7], look: [-0.4, 0.85, -1.7], fov: 52 },
    lights: {
      key: { pos: [-1.3, 0.9, -1.4], intensity: 1.8, distance: 6, color: '#a8c4ff', decay: 2 },
    },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.4, d: 4.6, h: 2.5, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'carpet', ceiling: 'plaster', wallWear: 0.5, floorWear: 0.55 },
        trim: { color: '#4a3a30' },
      },
      props: [
        // the set on its console, the show on
        { type: 'bevelBox', pos: [-1.3, 0.45, -1.95], w: 1.05, h: 0.9, d: 0.55, color: '#4a3424' },
        { type: 'screenPanel', pos: [-1.3, 0.55, -1.668], w: 0.72, h: 0.54, color: '#ffffff', intensity: 1.1, draw: (ctx, W, H) => {
          const g = ctx.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H * 0.55, W * 0.6)
          g.addColorStop(0, '#f8f0c8'); g.addColorStop(0.4, '#c84a9a'); g.addColorStop(1, '#1a2a7a')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#fff6c0'
          for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; ctx.beginPath(); ctx.arc(W / 2 + Math.cos(a) * W * 0.4, H * 0.55 + Math.sin(a) * H * 0.38, 7, 0, Math.PI * 2); ctx.fill() }
          ctx.fillStyle = '#1a1a2a'; ctx.fillRect(W * 0.46, H * 0.48, W * 0.08, H * 0.36)
          ctx.globalAlpha = 0.18; for (let y = 0; y < H; y += 4) { ctx.fillStyle = '#000'; ctx.fillRect(0, y, W, 2) } ctx.globalAlpha = 1
        } },
        // the red chair, turned to it, and Sara in it
        { type: 'bevelBox', pos: [-1.0, 0.22, -0.45], w: 0.72, h: 0.44, d: 0.7, color: '#9a1414' },
        { type: 'bevelBox', pos: [-1.0, 0.68, -0.13], w: 0.72, h: 0.8, d: 0.16, color: '#8a1212' },
        { type: 'bevelBox', pos: [-1.33, 0.52, -0.45], w: 0.1, h: 0.2, d: 0.7, color: '#8a1212' },
        { type: 'bevelBox', pos: [-0.67, 0.52, -0.45], w: 0.1, h: 0.2, d: 0.7, color: '#8a1212' },
        { type: 'abstractFigure', pos: [-1.0, 0.0, -0.5], rot: [0, Math.PI + 0.25, 0], color: '#7a5a8a', hair: '#a84a24', legs: '#7a5a8a', pose: 'sit' },
        // the side table, the cup, the pills
        { type: 'table', pos: [-0.35, 0, -0.85], w: 0.45, d: 0.45, h: 0.55, color: '#5a4030' },
        { type: 'bevelBox', pos: [-0.25, 0.6, -0.95], w: 0.05, h: 0.09, d: 0.05, radius: 0.01, color: '#e07a1a' },
        // the fridge, and the counter by it
        { type: 'bevelBox', pos: [1.7, 0.85, -1.9], w: 0.7, h: 1.7, d: 0.7, color: '#e0dcc8' },
        { type: 'slab', pos: [1.42, 1.1, -1.53], size: [0.04, 0.4, 0.03], color: '#a8a49a', metalness: 0.5 },
        { type: 'counter', pos: [1.9, 0, -0.6], rot: [0, -Math.PI / 2, 0], w: 1.2, d: 0.55, keys: false, color: '#c8b898' },
        // the photo of her in the red dress
        { type: 'frameOn', pos: [0.4, 1.55, -2.28], w: 0.45, h: 0.55, color: '#6a4a2a' },
        { type: 'lampPractical', pos: [0.5, 1.2, -2.1], color: '#ffb878', intensity: 0.25 },
      ],
      clutter: [
        { type: 'cup', pos: [-0.45, 0.55, -0.8], color: '#e8e0d0' },
        { type: 'bottleRow', pos: [1.95, 0.95, -0.2], count: 2, color: '#d8d0b8' },
      ],
      systems: [],
    },
    info: {
      scorePos: [-0.4, 1.95, -2.27],
      metaPos: [0.9, 2.15, -2.27],
      fragments: [
        { index: 0, of: 3, state: 'film', pos: [-0.35, 0, -0.85], dx: 0.02, dz: 0.08, y: 0.556, tilt: FLAT },
        { index: 1, of: 3, state: 'motel', pos: [1.9, 0, -0.6], dx: -0.05, dz: 0.2, y: 0.956, tilt: FLAT, ry: -Math.PI / 2 },
        { index: 2, of: 3, state: 'film', pos: [1.7, 0.85, -1.9], dx: 0.05, dz: 0.362, y: 1.25 },
      ],
    },
  },

  // ----------------------------------------------------------------- companion
  // The lake house on the weekend: the glass living room, the lake black
  // beyond it with the far shore's trees, the low couch, the bar counter with
  // the corkscrew on it. Iris stands at the glass, facing back into the room.
  companion: {
    family: 'mind-bender',
    grade: {
      bg: '#0c141c', fogColor: '#0c141c', fogDensity: 0.02,
      key: '#ffd8a8', keyIntensity: 2.0, fill: '#2a3a4a', ambient: 0.26,
      sat: -0.02, contrast: 0.08, grain: 0.04, vignette: 0.45, bloomIntensity: 0.3,
    },
    camera: { pos: [1.3, 1.6, 2.0], look: [-1.0, 1.0, -2.4], fov: 54, far: 120 },
    lights: {
      practicals: [
        { pos: [-2.1, 2.1, -0.6], intensity: 0.5, distance: 6, color: '#ffc890', decay: 2 },
        { pos: [3, 4, -12], intensity: 0.6, distance: 30, color: '#8aa8d0', decay: 1 },
      ],
      bounce: [{ pos: [0.6, 1.3, 1.4], intensity: 0.5, distance: 6, color: '#ffd8a8', decay: 2 }],
    },
    place: {
      shell: 'box',
      shellParams: {
        w: 6, d: 5.6, h: 2.8, wallMat: 'wood', openBack: true,
        mat: { walls: 'wood', floor: 'concrete', ceiling: 'wood', wallWear: 0.1, floorWear: 0.15 },
        trim: { color: '#1e1a16' },
      },
      props: [
        // the glass, and the lake past it
        { type: 'glassWall', pos: [0, 1.4, -2.78], w: 5.9, h: 2.75, color: '#9ab8c8' },
        { type: 'waterPlane', pos: [0, -0.3, -16], size: [70, 26], color: '#08121a', bright: '#3a5a7a' },
        { type: 'tree', pos: [-7, -0.3, -26], scale: 1.6, foliage: '#0e1a16' },
        { type: 'tree', pos: [-3, -0.3, -27], scale: 1.3, foliage: '#0c1814' },
        { type: 'tree', pos: [2, -0.3, -26], scale: 1.5, foliage: '#0e1a16' },
        { type: 'tree', pos: [6.5, -0.3, -27], scale: 1.7, foliage: '#0c1814' },
        { type: 'lightDisc', pos: [5, 7, -32], rot: [0, 0, 0], radius: 0.9, color: '#e8eef8', opacity: 0.85 },
        // the deck boards outside the glass
        { type: 'slab', pos: [0, -0.04, -4.2], size: [6, 0.08, 2.6], color: '#3a2e24' },
        // the rug, the couch facing the lake, the coffee table
        { type: 'slab', pos: [-0.6, 0.005, -1.1], size: [3, 0.01, 2.2], color: '#5a5248' },
        { type: 'bevelBox', pos: [-0.6, 0.2, -0.55], w: 2.2, h: 0.4, d: 0.85, color: '#b8b0a4' },
        { type: 'bevelBox', pos: [-0.6, 0.52, -0.18], w: 2.2, h: 0.34, d: 0.16, color: '#aaa296' },
        { type: 'table', pos: [-0.6, 0, -1.55], w: 1.2, d: 0.6, h: 0.38, color: '#2a2420' },
        // Iris at the glass
        { type: 'abstractFigure', pos: [1.1, 0, -2.3], rot: [0, -0.35, 0], color: '#d8c078', hair: '#2a1c14', hairStyle: 'long', legs: false, pose: 'stand' },
        // the bar counter and the corkscrew
        { type: 'counter', pos: [-2.6, 0, -0.4], rot: [0, Math.PI / 2, 0], w: 1.8, d: 0.6, keys: false, color: '#2a2622' },
        { type: 'slab', pos: [-2.5, 0.97, -0.75], size: [0.03, 0.035, 0.18], color: '#d8d8dc', metalness: 0.8 },
        { type: 'slab', pos: [-2.5, 0.98, -0.84], size: [0.16, 0.035, 0.035], color: '#d8d8dc', metalness: 0.8 },
        { type: 'lampPractical', pos: [-2.5, 2.2, -0.4], color: '#ffc890', intensity: 0.5 },
        { type: 'lampPractical', pos: [2.4, 1.45, -1.2], color: '#ffd8a8', intensity: 0.45 },
        { type: 'slab', pos: [2.4, 0.7, -1.2], size: [0.04, 1.4, 0.04], color: '#1a1a1a' },
      ],
      clutter: [
        { type: 'bottleRow', pos: [-2.6, 0.95, -0.1], count: 3, color: '#3a1a1e' },
        { type: 'cup', pos: [-0.8, 0.38, -1.5], color: '#e8e8ec' },
      ],
      systems: [],
    },
    info: {
      scorePos: [2.0, 1.95, -2.74],
      metaPos: [-0.6, 2.4, -2.74],
      fragments: [
        { index: 0, of: 3, state: 'film', pos: [-0.6, 0, -1.55], dx: 0.25, dz: 0.02, y: 0.386, tilt: FLAT },
        { index: 1, of: 3, state: 'motel', pos: [-2.6, 0, -0.4], dx: 0.12, dz: -0.15, y: 0.956, tilt: FLAT, ry: Math.PI / 2 },
        { index: 2, of: 3, state: 'film', pos: [-1.6, 1.4, -2.78], dz: 0.03, y: 1.3 },
      ],
    },
  },

  // ---------------------------------------------------- the-wolf-of-wall-street
  // The Stratton Oakmont floor: rows of desks with phones and green-screen
  // monitors, the brokers on their feet, Jordan in the aisle with his arm up,
  // and his glass office at the back of it all.
  'the-wolf-of-wall-street': {
    family: 'momentum',
    grade: {
      bg: '#2a2418', fogColor: '#2a2418', fogDensity: 0.02,
      key: '#fff0c8', keyIntensity: 2.3, fill: '#6a5a3a', ambient: 0.4,
      sat: 0.08, contrast: 0.08, grain: 0.04, vignette: 0.35, bloomIntensity: 0.3,
    },
    camera: { pos: [0.2, 1.7, 3.6], look: [0, 1.25, -4.5], fov: 56 },
    place: {
      shell: 'box',
      shellParams: {
        w: 10, d: 10, h: 3.4, wallMat: 'flat',
        mat: { walls: 'plaster', floor: 'carpet', ceiling: 'tile', wallWear: 0.15, floorWear: 0.3 },
        trim: { color: '#3a3226' },
      },
      props: [
        // the desks: two banks either side of the aisle, three rows deep
        ...[1.4, -0.4, -2.2].flatMap((z, row) => [-2.6, 2.6].flatMap((x) => [
          { type: 'table', pos: [x, 0, z], w: 2.6, d: 0.8, color: '#4a3c2c' },
          ...[-0.7, 0.7].flatMap((mx) => [
            { type: 'bevelBox', pos: [x + mx, 0.95, z - 0.2], w: 0.42, h: 0.36, d: 0.3, color: '#c8c0ac' },
            { type: 'screenPanel', pos: [x + mx, 0.97, z - 0.044], w: 0.34, h: 0.26, color: '#ffffff', intensity: 0.8, draw: (ctx, W, H) => {
              ctx.fillStyle = '#06140a'; ctx.fillRect(0, 0, W, H)
              ctx.fillStyle = '#3aff7a'; ctx.font = 'bold 30px monospace'
              for (let r = 0; r < 9; r++) ctx.fillText(['STRT', 'AXON', 'MADN', 'DUKE', 'SRMF', 'NWYK'][(r + row) % 6] + '  ' + (r * 7 + row * 3 + 2).toString().padStart(2, '0') + '.' + ((r * 13) % 100).toString().padStart(2, '0'), 20, 36 + r * 38)
            } },
          ]),
          { type: 'bevelBox', pos: [x, 0.8, z + 0.15], w: 0.22, h: 0.08, d: 0.18, color: '#1a1a1c' },
        ])),
        // the brokers, on their feet
        { type: 'abstractFigure', pos: [-2.0, 0, 2.0], rot: [0, Math.PI, 0], color: '#e8e4dc', legs: '#2a2a30', pose: 'raise' },
        { type: 'abstractFigure', pos: [-3.3, 0, 2.0], rot: [0, Math.PI + 0.3, 0], color: '#c8d0e0', legs: '#22242a', pose: 'hold' },
        { type: 'abstractFigure', pos: [3.1, 0, 2.0], rot: [0, Math.PI - 0.2, 0], color: '#e8e4dc', legs: '#2a2a30', pose: 'raise' },
        { type: 'abstractFigure', pos: [-2.9, 0, 0.2], rot: [0, Math.PI, 0], color: '#d0d8e8', legs: '#22242a', pose: 'raise' },
        { type: 'abstractFigure', pos: [2.2, 0, 0.2], rot: [0, Math.PI + 0.2, 0], color: '#e8e4dc', legs: '#22242a', pose: 'hold' },
        { type: 'abstractFigure', pos: [-1.8, 0, -1.6], rot: [0, Math.PI - 0.4, 0], color: '#c8d0e0', legs: '#2a2a30', pose: 'raise' },
        { type: 'abstractFigure', pos: [3.3, 0, -1.6], rot: [0, Math.PI, 0], color: '#e8e4dc', legs: '#2a2a30', pose: 'raise' },
        // Jordan in the aisle, mic arm up, facing his floor
        { type: 'abstractFigure', pos: [0.1, 0, -2.6], rot: [0, 0, 0], color: '#22242c', legs: '#22242c', hair: '#6a4a2a', pose: 'raise' },
        // the glass office at the back
        { type: 'glassWall', pos: [0, 1.3, -3.6], w: 3.2, h: 2.6, color: '#b8d0d8' },
        { type: 'glassWall', pos: [-1.6, 1.3, -4.3], rot: [0, Math.PI / 2, 0], w: 1.4, h: 2.6, color: '#b8d0d8' },
        { type: 'glassWall', pos: [1.6, 1.3, -4.3], rot: [0, Math.PI / 2, 0], w: 1.4, h: 2.6, color: '#b8d0d8' },
        { type: 'table', pos: [0, 0, -4.5], w: 1.6, d: 0.7, color: '#2a1c14' },
        { type: 'chairRow', pos: [0, 0, -4.85], count: 1, color: '#1a1414', cushion: '#2a1e1a' },
        // the firm's name over it
        { type: 'screenPanel', pos: [0, 3.05, -4.97], w: 3.2, h: 0.42, color: '#ffffff', intensity: 0.6, draw: (ctx, W, H) => {
          ctx.fillStyle = '#14203a'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#f0e8d4'; ctx.textAlign = 'center'; ctx.font = 'bold 40px Georgia'; ctx.fillText('STRATTON OAKMONT', W / 2, H * 0.78)
        } },
        { type: 'lampPractical', pos: [-2.6, 3.3, 0.4], color: '#fff4dc', intensity: 0.3, distance: 7 },
        { type: 'lampPractical', pos: [2.6, 3.3, 0.4], color: '#fff4dc', intensity: 0.3, distance: 7 },
        { type: 'lampPractical', pos: [0, 3.3, -3.0], color: '#fff4dc', intensity: 0.3, distance: 7 },
      ],
      clutter: [
        { type: 'crumpledPaper', pos: [-2.2, 0.78, 1.5] },
        { type: 'cup', pos: [2.0, 0.75, -0.3], color: '#e8e0d0' },
        { type: 'crumpledPaper', pos: [0.5, 0, 0.6] },
      ],
      systems: [],
    },
    info: {
      scorePos: [2.9, 2.3, -4.96],
      metaPos: [-2.9, 2.3, -4.96],
      fragments: [
        { index: 0, of: 3, state: 'film', pos: [2.6, 0, 1.4], dx: -1.0, dz: 0.2, y: 0.757, tilt: FLAT },
        { index: 1, of: 3, state: 'motel', pos: [2.6, 0, -0.4], dx: -0.2, dz: 0.18, y: 0.757, tilt: FLAT },
        { index: 2, of: 3, state: 'film', pos: [-2.6, 0, -2.2], dx: 1.0, dz: 0.2, y: 0.757, tilt: FLAT },
      ],
    },
  },

  // ---------------------------------------------------------------------- heat
  // The coffee shop booth, night: Hanna and McCauley across the table from
  // each other, two coffees going cold, the city lights in the window behind
  // them. Two men in dark suits who could be the same man.
  heat: {
    family: 'intimate-tension',
    grade: {
      bg: '#0e1418', fogColor: '#0e1418', fogDensity: 0.03,
      key: '#e8e0d0', keyIntensity: 1.9, fill: '#2a4048', ambient: 0.24,
      sat: -0.12, contrast: 0.1, grain: 0.05, vignette: 0.55, bloomIntensity: 0.3,
    },
    camera: { pos: [0.5, 1.55, 1.6], look: [-0.1, 0.95, -1.7], fov: 48 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5, d: 4.6, h: 2.7, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'tile', ceiling: 'plaster', wallWear: 0.25, floorWear: 0.35 },
        trim: { color: '#2a2622' },
      },
      props: [
        // the window and the city
        { type: 'screenPanel', pos: [0, 1.45, -2.28], w: 2.6, h: 1.2, color: '#ffffff', intensity: 0.9, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060a12'); g.addColorStop(1, '#14202c')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          let s = 7
          const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
          for (let i = 0; i < 220; i++) {
            const y = H * (0.45 + r() * 0.5)
            ctx.fillStyle = r() > 0.7 ? '#f0f4ff' : r() > 0.5 ? '#ffb060' : '#ffd890'
            ctx.globalAlpha = 0.4 + r() * 0.6
            ctx.beginPath(); ctx.arc(r() * W, y, 1 + r() * 2.4, 0, Math.PI * 2); ctx.fill()
          }
          ctx.globalAlpha = 0.7; ctx.fillStyle = '#ff3a2a'; ctx.fillRect(0, H * 0.9, W * 0.35, 2); ctx.fillStyle = '#f8f4e8'; ctx.fillRect(W * 0.55, H * 0.93, W * 0.45, 2)
          ctx.globalAlpha = 1; ctx.fillStyle = '#1a1a1a'; ctx.fillRect(W / 2 - 4, 0, 8, H); ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8)
        } },
        // the booth: the table, the two benches
        { type: 'table', pos: [0, 0, -1.75], w: 0.75, d: 1.0, color: '#7a6e62' },
        { type: 'bevelBox', pos: [-0.68, 0.22, -1.75], w: 0.5, h: 0.44, d: 1.1, color: '#5a2a22' },
        { type: 'bevelBox', pos: [-0.98, 0.66, -1.75], w: 0.12, h: 0.9, d: 1.1, color: '#4e241e' },
        { type: 'bevelBox', pos: [0.68, 0.22, -1.75], w: 0.5, h: 0.44, d: 1.1, color: '#5a2a22' },
        { type: 'bevelBox', pos: [0.98, 0.66, -1.75], w: 0.12, h: 0.9, d: 1.1, color: '#4e241e' },
        // Hanna and McCauley
        { type: 'abstractFigure', pos: [-0.62, 0, -1.75], rot: [0, Math.PI / 2, 0], color: '#2c2c30', hair: '#1a1410', legs: '#2c2c30', pose: 'sit' },
        { type: 'abstractFigure', pos: [0.62, 0, -1.75], rot: [0, -Math.PI / 2, 0], color: '#34363a', hair: '#6a6a66', legs: '#34363a', pose: 'sit' },
        { type: 'lampPractical', pos: [0, 2.0, -1.75], color: '#ffd8a0', intensity: 0.4, distance: 4 },
        // the counter along the right wall
        { type: 'counter', pos: [2.15, 0, 0], rot: [0, -Math.PI / 2, 0], w: 2.2, d: 0.6, keys: false, color: '#7a6a5a' },
        { type: 'lampPractical', pos: [2.0, 2.3, 0], color: '#f0f4f0', intensity: 0.4 },
      ],
      clutter: [
        { type: 'cup', pos: [-0.2, 0.75, -1.65], color: '#f0ece0' },
        { type: 'cup', pos: [0.2, 0.75, -1.85], color: '#f0ece0' },
        { type: 'cup', pos: [2.1, 0.95, 0.5], color: '#f0ece0' },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.75, 1.9, -2.27],
      metaPos: [-1.75, 1.9, -2.27],
      fragments: [
        { index: 0, of: 3, state: 'film', pos: [0, 0, -1.75], dz: 0.32, y: 0.757, tilt: FLAT },
        { index: 1, of: 3, state: 'motel', pos: [2.15, 0, 0], dx: -0.05, dz: -0.4, y: 0.956, tilt: FLAT, ry: -Math.PI / 2 },
        { index: 2, of: 3, state: 'film', pos: [0, 1.45, -2.28], dx: 1.0, dz: 0.012, y: 1.12 },
      ],
    },
  },

  // ---------------------------------------------------------------- compliance
  // The back office of the fast-food place: the desk with the phone and its
  // handset off the cradle, the chair, the camera feed on the little monitor,
  // the fryer glow through the kitchen doorway, the lockers, and the
  // security camera up in the corner watching all of it.
  compliance: {
    family: 'intimate-tension',
    grade: {
      bg: '#1c2020', fogColor: '#1c2020', fogDensity: 0.035,
      key: '#e8f0e0', keyIntensity: 2.0, fill: '#4a5040', ambient: 0.3,
      sat: -0.1, contrast: 0.06, grain: 0.06, vignette: 0.5, bloomIntensity: 0.2,
    },
    camera: { pos: [0.5, 1.6, 1.7], look: [-0.1, 0.95, -1.6], fov: 52 },
    lights: {
      practicals: [
        { pos: [-1.45, 1.2, -1.7], intensity: 0.9, distance: 4, color: '#ffa050', decay: 2 },
      ],
    },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.2, d: 4.2, h: 2.5, wallMat: 'plaster',
        mat: { walls: 'concrete', floor: 'tile', ceiling: 'tile', wallWear: 0.4, floorWear: 0.6 },
        trim: { color: '#3a3a36' },
      },
      props: [
        // the desk, the phone, the handset off the hook
        { type: 'table', pos: [0.35, 0, -1.55], w: 1.3, d: 0.65, color: '#7a7468' },
        { type: 'bevelBox', pos: [0.75, 0.8, -1.6], w: 0.2, h: 0.09, d: 0.18, color: '#d8d4c8' },
        { type: 'slab', pos: [0.98, 0.775, -1.4], rot: [0, 0.5, 0], size: [0.22, 0.04, 0.06], color: '#d8d4c8' },
        // the little monitor with the camera feed
        { type: 'bevelBox', pos: [0.0, 0.98, -1.77], w: 0.4, h: 0.32, d: 0.14, color: '#2a2a2a' },
        { type: 'screenPanel', pos: [0.0, 0.98, -1.695], w: 0.34, h: 0.26, color: '#ffffff', intensity: 0.8, draw: (ctx, W, H) => {
          for (let i = 0; i < 7000; i++) { const v = Math.floor(Math.random() * 90 + 50); ctx.fillStyle = `rgb(${v},${v + 4},${v})`; ctx.fillRect(Math.random() * W, Math.random() * H, 3, 2) }
          ctx.fillStyle = 'rgba(30,30,30,0.6)'; ctx.fillRect(W * 0.3, H * 0.35, W * 0.4, H * 0.5)
          ctx.fillStyle = '#f0f0f0'; ctx.font = 'bold 34px monospace'; ctx.fillText('CAM 2', 18, 44)
        } },
        // the chair
        { type: 'chairRow', pos: [0.75, 0, -0.95], rot: [0, Math.PI + 0.5, 0], count: 1, color: '#3a3e44', cushion: '#2a3a5a' },
        // the manager, on the phone
        { type: 'abstractFigure', pos: [-1.15, 0, -1.55], rot: [0, 0.5, 0], color: '#2a3a5a', legs: '#1e2028', hair: '#6a4a2a', hat: 'cap', pose: 'hold' },
        // the kitchen doorway, the fryer glow through it
        { type: 'screenPanel', pos: [-1.45, 1.0, -2.08], w: 0.9, h: 2.0, color: '#ffffff', intensity: 1.1, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, H, 0, 0); g.addColorStop(0, '#ffb050'); g.addColorStop(0.5, '#c86a2a'); g.addColorStop(1, '#3a2418')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#9aa0a4'; ctx.fillRect(W * 0.1, H * 0.55, W * 0.8, H * 0.1)
          ctx.fillStyle = '#2a2420'; ctx.fillRect(W * 0.22, H * 0.48, W * 0.2, H * 0.07); ctx.fillRect(W * 0.58, H * 0.48, W * 0.2, H * 0.07)
          ctx.fillStyle = '#7a8084'; ctx.fillRect(W * 0.1, H * 0.65, W * 0.8, H * 0.35)
        } },
        { type: 'slab', pos: [-1.45, 2.04, -2.07], size: [1.0, 0.08, 0.06], color: '#3a3a36' },
        // the lockers
        { type: 'bevelBox', pos: [1.82, 0.9, -1.2], w: 0.5, h: 1.8, d: 1.2, color: '#5a6a7a', metalness: 0.3 },
        // the security camera up in the corner
        { type: 'slab', pos: [1.98, 2.42, -1.98], size: [0.05, 0.12, 0.05], color: '#c8c8c4' },
        { type: 'bevelBox', pos: [1.9, 2.32, -1.9], rot: [0.45, -0.78, 0], w: 0.16, h: 0.12, d: 0.26, color: '#d8d8d4' },
        { type: 'lampPractical', pos: [1.86, 2.34, -1.78], scale: 0.25, color: '#ff2a1a', intensity: 0.15, distance: 1 },
        // the schedule pinned on the back wall
        { type: 'screenPanel', pos: [1.3, 1.5, -2.08], w: 0.8, h: 0.6, color: '#ffffff', intensity: 0.45, draw: (ctx, W, H) => {
          ctx.fillStyle = '#f0eee6'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#8a8a86'; ctx.lineWidth = 2
          for (let x = 70; x < W; x += 62) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, H - 10); ctx.stroke() }
          for (let y = 40; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(W - 10, y); ctx.stroke() }
          ctx.fillStyle = '#2a4a8a'; for (let i = 0; i < 16; i++) ctx.fillRect(78 + (i * 3 % 7) * 62, 48 + (i % 9) * 34, 40, 14)
        } },
        { type: 'lampPractical', pos: [0, 2.45, -0.6], color: '#f0f8e8', intensity: 0.5 },
      ],
      clutter: [
        { type: 'cup', pos: [-0.1, 0.75, -1.4], color: '#e8382a' },
        { type: 'boxPile', pos: [1.6, 0, 0.6], count: 3, color: '#a88a5a', spread: 0.35 },
      ],
      systems: [],
    },
    info: {
      scorePos: [0.2, 1.85, -2.08],
      metaPos: [1.3, 2.1, -2.08],
      fragments: [
        { index: 0, of: 3, state: 'film', pos: [0.35, 0, -1.55], dx: -0.15, dz: 0.16, y: 0.757, tilt: FLAT },
        { index: 1, of: 3, state: 'motel', pos: [1.82, 0.9, -1.2], dx: -0.262, y: 1.25, ry: -Math.PI / 2 },
        { index: 2, of: 3, state: 'film', pos: [1.3, 1.5, -2.08], dz: 0.012, y: 1.32 },
      ],
    },
  },

  // ------------------------------------------------------------------- animals
  // The mayoral campaign office at night, after the kidnapping: the desks and
  // their phones, the posters, the yard signs stacked by the wall, the clock
  // going round, the city through the window. He stands at the glass with
  // the phone that has not rung.
  animals: {
    family: 'intimate-tension',
    grade: {
      bg: '#141820', fogColor: '#141820', fogDensity: 0.03,
      key: '#d8e0f0', keyIntensity: 1.9, fill: '#3a4258', ambient: 0.26,
      sat: -0.05, contrast: 0.08, grain: 0.05, vignette: 0.5, bloomIntensity: 0.28,
    },
    camera: { pos: [0.7, 1.6, 2.0], look: [-0.2, 1.05, -1.8], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5.4, d: 5, h: 2.7, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'carpet', ceiling: 'tile', wallWear: 0.2, floorWear: 0.35 },
        trim: { color: '#2a2c30' },
      },
      props: [
        // the window and the city at night
        { type: 'screenPanel', pos: [0.5, 1.45, -2.48], w: 2.4, h: 1.2, color: '#ffffff', intensity: 0.9, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0e1c'); g.addColorStop(0.6, '#2a2030'); g.addColorStop(1, '#1a1418')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          // the grid of the basin, rows of sodium lights running off
          for (let row = 0; row < 14; row++) {
            const y = H * 0.55 + row * row * 0.9
            const n = 12 + row * 4
            for (let i = 0; i < n; i++) {
              ctx.fillStyle = (i + row) % 5 ? '#ffb050' : '#f0f0ff'
              ctx.globalAlpha = 0.5 + ((i * 7 + row) % 5) / 10
              ctx.fillRect((i / n) * W + ((row * 37) % 20), y, 2 + row * 0.2, 2)
            }
          }
          ctx.globalAlpha = 1; ctx.fillStyle = '#1a1c20'; ctx.fillRect(W / 3 - 3, 0, 6, H); ctx.fillRect((2 * W) / 3 - 3, 0, 6, H)
        } },
        // the desks and the phones
        { type: 'table', pos: [-0.9, 0, -1.2], w: 1.5, d: 0.75, color: '#3a3430' },
        { type: 'chairRow', pos: [-0.9, 0, -1.82], count: 1, color: '#22242a', cushion: '#2a2c34' },
        { type: 'bevelBox', pos: [-0.45, 0.8, -1.15], w: 0.2, h: 0.08, d: 0.18, color: '#1a1a1c' },
        { type: 'bevelBox', pos: [-1.4, 0.8, -1.15], w: 0.2, h: 0.08, d: 0.18, color: '#1a1a1c' },
        { type: 'screenPanel', pos: [-0.95, 0.9, -1.4], rot: [-0.2, 0, 0], w: 0.34, h: 0.22, color: '#c8d8f0', intensity: 0.8 },
        { type: 'table', pos: [1.3, 0, -0.3], rot: [0, -0.2, 0], w: 1.3, d: 0.7, color: '#3a3430' },
        { type: 'bevelBox', pos: [1.6, 0.8, -0.35], w: 0.2, h: 0.08, d: 0.18, color: '#1a1a1c' },
        // the posters
        { type: 'screenPanel', pos: [-2.68, 1.5, -1.4], rot: [0, Math.PI / 2, 0], w: 0.6, h: 0.85, color: '#ffffff', intensity: 0.55, draw: (ctx, W, H) => {
          ctx.fillStyle = '#1a2a5a'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#c8282a'; ctx.fillRect(0, H * 0.62, W, H * 0.08)
          ctx.fillStyle = '#f4f0e8'; ctx.textAlign = 'center'; ctx.font = 'bold 120px Arial'; ctx.fillText('VOTE', W / 2, H * 0.4)
          ctx.font = 'bold 56px Arial'; ctx.fillText('FOR MAYOR', W / 2, H * 0.85)
        } },
        { type: 'screenPanel', pos: [-2.68, 1.5, -0.2], rot: [0, Math.PI / 2, 0], w: 0.6, h: 0.85, color: '#ffffff', intensity: 0.55, draw: (ctx, W, H) => {
          ctx.fillStyle = '#f4f0e8'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#1a2a5a'; ctx.fillRect(0, 0, W, H * 0.5)
          ctx.fillStyle = '#c8282a'; ctx.fillRect(0, H * 0.5, W, H * 0.06)
          ctx.fillStyle = '#f4f0e8'; ctx.textAlign = 'center'; ctx.font = 'bold 64px Arial'; ctx.fillText('LOS ANGELES', W / 2, H * 0.3)
          ctx.fillStyle = '#1a2a5a'; ctx.font = 'bold 96px Arial'; ctx.fillText('MAYOR', W / 2, H * 0.8)
        } },
        // the yard signs stacked against the wall
        { type: 'slab', pos: [-2.5, 0.35, 1.0], rot: [0, Math.PI / 2, -0.08], size: [0.9, 0.6, 0.06], color: '#1a2a5a' },
        { type: 'slab', pos: [-2.44, 0.35, 1.0], rot: [0, Math.PI / 2, -0.08], size: [0.9, 0.6, 0.06], color: '#f0ece0' },
        // the clock
        { type: 'screenPanel', pos: [-1.5, 1.95, -2.48], w: 0.34, h: 0.34, color: '#ffffff', intensity: 0.5, draw: (ctx, W, H) => {
          ctx.fillStyle = '#14181f'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#ecece4'; ctx.beginPath(); ctx.arc(W / 2, H / 2, W * 0.46, 0, Math.PI * 2); ctx.fill()
          ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 14; ctx.lineCap = 'round'
          ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2 + W * 0.2, H / 2 - H * 0.1); ctx.stroke()
          ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2 - W * 0.05, H / 2 + H * 0.34); ctx.stroke()
        } },
        // him at the window, the phone in his hands
        { type: 'abstractFigure', pos: [0.8, 0, -2.0], rot: [0, Math.PI + 0.3, 0], color: '#22242a', legs: '#22242a', hair: '#3a2a1e', pose: 'hold' },
        { type: 'lampPractical', pos: [-1.5, 1.05, -1.5], color: '#ffe0b0', intensity: 0.5 },
      ],
      clutter: [
        { type: 'cup', pos: [-1.1, 0.75, -1.0], color: '#e8e0d0' },
        { type: 'cup', pos: [1.0, 0.75, -0.2], color: '#e8e0d0' },
        { type: 'boxPile', pos: [2.2, 0, 1.0], count: 3, color: '#9a8660', spread: 0.4 },
      ],
      systems: [],
    },
    info: {
      scorePos: [2.15, 1.85, -2.47],
      metaPos: [-1.5, 1.42, -2.47],
      fragments: [
        { index: 0, of: 4, state: 'film', pos: [-0.9, 0, -1.2], dx: 0.05, dz: 0.18, y: 0.757, tilt: FLAT },
        { index: 1, of: 4, state: 'motel', pos: [1.3, 0, -0.3], dx: -0.2, dz: 0.1, y: 0.757, tilt: FLAT, ry: -0.2 },
        { index: 2, of: 4, state: 'film', pos: [-2.68, 1.5, -0.8], dx: 0.012, y: 1.35, ry: Math.PI / 2 },
        { index: 3, of: 4, state: 'film', pos: [0.5, 1.45, -2.48], dx: -0.55, dz: 0.012, y: 1.12 },
      ],
    },
  },

  // ------------------------------------------------------------------ sacrifice
  // The charity gala on the island, the night it gets taken: the stage with
  // the podium under its lights, the white tables, the guests in their good
  // clothes, and past the open terrace the volcano glowing orange.
  sacrifice: {
    family: 'weird-fable',
    grade: {
      bg: '#140a08', fogColor: '#2a1208', fogDensity: 0.016,
      key: '#ffe8c0', keyIntensity: 2.2, fill: '#5a2a14', ambient: 0.28,
      sat: 0.05, contrast: 0.1, grain: 0.05, vignette: 0.5, bloomIntensity: 0.4,
    },
    camera: { pos: [0.8, 1.65, 3.2], look: [0, 1.35, -3.5], fov: 54, far: 120 },
    lights: {
      key: { pos: [0.3, 3.2, -2.0], intensity: 1.6, distance: 8, color: '#fff0d0', decay: 2 },
      practicals: [
        { pos: [0, 2, -6], intensity: 1.6, distance: 14, color: '#ff6a20', decay: 2 },
      ],
    },
    place: {
      shell: 'box',
      shellParams: {
        w: 8, d: 8, h: 4, wallMat: 'flat', openBack: true,
        mat: { walls: 'plaster', floor: 'wood', ceiling: 'plaster', wallWear: 0.1, floorWear: 0.2 },
        trim: { color: '#2a1e18' },
      },
      props: [
        // the volcano past the terrace
        { type: 'screenPanel', pos: [0, 4, -18], w: 40, h: 13, color: '#ffffff', intensity: 1.0, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e0608'); g.addColorStop(0.55, '#5a1e0c'); g.addColorStop(0.75, '#c84a14'); g.addColorStop(1, '#2a0e06')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          const glow = ctx.createRadialGradient(W * 0.545, H * 0.58, 2, W * 0.545, H * 0.58, W * 0.1)
          glow.addColorStop(0, 'rgba(255,190,90,0.95)'); glow.addColorStop(1, 'rgba(255,90,20,0)')
          ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#100806'; ctx.beginPath(); ctx.moveTo(0, H * 0.84); ctx.lineTo(W * 0.36, H * 0.8); ctx.lineTo(W * 0.52, H * 0.6); ctx.lineTo(W * 0.57, H * 0.6); ctx.lineTo(W * 0.72, H * 0.79); ctx.lineTo(W, H * 0.82); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill()
          ctx.strokeStyle = '#ff7a24'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(W * 0.545, H * 0.61); ctx.lineTo(W * 0.535, H * 0.68); ctx.lineTo(W * 0.54, H * 0.76); ctx.stroke()
        } },
        { type: 'slab', pos: [0, -0.04, -6], size: [8, 0.08, 4], color: '#2a2420' },
        // the stage, the podium, the speaker
        { type: 'slab', pos: [0, 0.2, -3.0], size: [4.4, 0.4, 1.8], color: '#1a1414' },
        { type: 'podium', pos: [0.4, 0.4, -2.85], color: '#2a2020' },
        { type: 'abstractFigure', pos: [0.4, 0.4, -3.25], color: '#1a1a20', legs: '#1a1a20', hair: '#6a4a2a', pose: 'stand' },
        // the wing flats either side, the open terrace between them
        { type: 'slab', pos: [-2.7, 1.5, -3.7], size: [1.2, 3.0, 0.08], color: '#3a1012' },
        { type: 'slab', pos: [2.7, 1.5, -3.7], size: [1.2, 3.0, 0.08], color: '#3a1012' },
        // the truss and its lamps
        { type: 'slab', pos: [0, 3.7, -2.6], size: [5, 0.12, 0.12], color: '#1a1a1a', metalness: 0.5 },
        { type: 'lampPractical', pos: [-1.6, 3.55, -2.6], color: '#fff0d0', intensity: 0.6 },
        { type: 'lampPractical', pos: [1.6, 3.55, -2.6], color: '#fff0d0', intensity: 0.6 },
        // the tables and the guests
        ...[[-2.0, -0.7], [2.2, -0.6], [-1.6, 1.3]].flatMap(([x, z], i) => [
          { type: 'table', pos: [x, 0, z], w: 1.0, d: 1.0, color: '#c8c0b4' },
          { type: 'lampPractical', pos: [x, 0.82, z], scale: 0.4, color: '#ffb060', intensity: 0.25, distance: 1.6 },
          { type: 'chairRow', pos: [x - 0.3, 0, z + 0.75], rot: [0, Math.PI, 0], count: 1, color: '#c8b898', cushion: '#e8e0d0' },
          { type: 'chairRow', pos: [x + 0.4, 0, z + 0.72], rot: [0, Math.PI, 0], count: 1, color: '#c8b898', cushion: '#e8e0d0' },
          { type: 'abstractFigure', pos: [x - 0.3, 0, z + 0.78], rot: [0, Math.PI, 0], color: ['#6a1420', '#1a3a3a', '#c8c0b0'][i], hair: ['#d8b070', '#2a1a10', '#4a2a18'][i], hairStyle: 'long', pose: 'sit' },
          { type: 'abstractFigure', pos: [x + 0.4, 0, z + 0.75], rot: [0, Math.PI, 0], color: '#14141a', legs: '#14141a', pose: 'sit' },
        ]),
      ],
      clutter: [
        { type: 'bottleRow', pos: [2.2, 0.75, -0.6], count: 2, color: '#1a2a1a' },
        { type: 'cup', pos: [-2.2, 0.75, -0.5], color: '#e8f0f0' },
      ],
      systems: [],
    },
    info: {
      scorePos: [-2.7, 2.2, -3.65],
      metaPos: [2.7, 2.2, -3.65],
      fragments: [
        { index: 0, of: 3, state: 'film', pos: [-1.6, 0, 1.3], dx: 0.15, dz: -0.15, y: 0.757, tilt: FLAT },
        { index: 1, of: 3, state: 'motel', pos: [2.2, 0, -0.6], dx: -0.15, dz: 0.1, y: 0.757, tilt: FLAT },
        { index: 2, of: 3, state: 'film', pos: [0, 0.2, -3.0], dx: -1.2, dz: 0.912, y: 0.3 },
      ],
    },
  },

  // ----------------------------------------------------------- the-whisper-man
  // Jake's bedroom at night: the small bed, the toy box, his drawings on the
  // wall, the nightlight, and the window left open a crack onto the dark
  // garden. Something stands at the edge of the room when you are not
  // looking at it.
  'the-whisper-man': {
    family: 'dread',
    grade: {
      bg: '#0c1018', fogColor: '#0c1018', fogDensity: 0.04,
      key: '#9ab0d8', keyIntensity: 1.7, fill: '#2a3048', ambient: 0.16,
      sat: -0.1, contrast: 0.1, grain: 0.08, vignette: 0.62, bloomIntensity: 0.25,
    },
    camera: { pos: [0.1, 1.5, 1.9], look: [0.0, 0.9, -1.6], fov: 52 },
    lights: {
      key: { pos: [-0.5, 1.5, -1.8], intensity: 1.3, distance: 5, color: '#8aa0d0', decay: 2 },
    },
    place: {
      shell: 'box',
      shellParams: {
        w: 4, d: 4.4, h: 2.5, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'wood', ceiling: 'plaster', wallWear: 0.3, floorWear: 0.35 },
        trim: { color: '#d8d4c8' },
      },
      props: [
        // the window, open a crack, the garden beyond
        { type: 'screenPanel', pos: [-0.5, 1.4, -2.18], w: 1.0, h: 1.1, color: '#ffffff', intensity: 0.7, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a48'); g.addColorStop(1, '#060a12')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#c8d4f0'; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(W * 0.75, H * 0.18, 18, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1
          ctx.fillStyle = '#04060a'
          ctx.beginPath(); ctx.moveTo(0, H * 0.7)
          for (let x = 0; x <= W; x += 24) ctx.lineTo(x, H * (0.62 + Math.sin(x * 0.05) * 0.04 + ((x * 7) % 5) * 0.01))
          ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill()
          ctx.fillRect(W * 0.18, H * 0.25, 10, H * 0.5); ctx.beginPath(); ctx.arc(W * 0.19, H * 0.3, 70, 0, Math.PI * 2); ctx.fill()
          // the sash: the lower one pushed up, the gap black
          ctx.fillStyle = '#d8d4c8'; ctx.fillRect(0, 0, W, 14); ctx.fillRect(0, H - 14, W, 14); ctx.fillRect(0, 0, 14, H); ctx.fillRect(W - 14, 0, 14, H)
          ctx.fillRect(0, H * 0.46, W, 12); ctx.fillRect(0, H * 0.58, W, 12)
          ctx.fillStyle = '#000000'; ctx.fillRect(14, H * 0.82, W - 28, H * 0.06)
        } },
        { type: 'slab', pos: [-1.08, 1.4, -2.1], rot: [0, 0.25, 0.04], size: [0.26, 1.3, 0.03], color: '#3a4a6a' },
        { type: 'slab', pos: [0.08, 1.4, -2.08], rot: [0, -0.4, -0.06], size: [0.26, 1.3, 0.03], color: '#3a4a6a' },
        // the small bed and Jake in it
        { type: 'bed', pos: [1.2, 0, -1.2], rot: [0, -Math.PI / 2, 0], scale: 0.75, color: '#5a6a9a', frame: '#d8d4c8' },
        { type: 'abstractFigure', pos: [1.25, 0.36, -1.2], rot: [0, -Math.PI / 2, 0], scale: 0.55, color: '#6a7aa0', hair: '#5a3a20', pose: 'lie' },
        // the nightstand and its nightlight
        { type: 'bevelBox', pos: [1.72, 0.25, -1.98], w: 0.38, h: 0.5, d: 0.34, color: '#d8d4c8' },
        { type: 'lampPractical', pos: [1.72, 0.6, -1.98], scale: 0.6, color: '#ffc880', intensity: 0.35, distance: 2.5 },
        // the toy box, a toy on the floor
        { type: 'bevelBox', pos: [-1.4, 0.22, -0.6], w: 0.6, h: 0.44, d: 0.4, color: '#6a3a2a' },
        { type: 'bevelBox', pos: [-0.55, 0.08, -0.75], rot: [0, 0.5, 0], w: 0.16, h: 0.16, d: 0.16, color: '#c84a2a' },
        { type: 'bevelBox', pos: [-0.35, 0.06, -0.55], rot: [0, 0.2, 0], w: 0.12, h: 0.12, d: 0.12, color: '#2a6ab8' },
        // his drawings on the wall
        { type: 'screenPanel', pos: [-1.98, 1.25, -1.2], rot: [0, Math.PI / 2, 0], w: 0.9, h: 0.5, color: '#ffffff', intensity: 0.35, draw: (ctx, W, H) => {
          ctx.fillStyle = '#16181f'; ctx.fillRect(0, 0, W, H)
          ;[0, 1, 2].forEach((i) => {
            const x0 = 12 + i * (W / 3), w = W / 3 - 24
            ctx.fillStyle = '#ece8dc'; ctx.fillRect(x0, 20, w, H - 40)
            ctx.strokeStyle = ['#2a4ab8', '#c83a2a', '#2a8a3a'][i]; ctx.lineWidth = 5
            ctx.beginPath(); ctx.moveTo(x0 + 20, H - 60); ctx.lineTo(x0 + w - 20, H - 60); ctx.stroke()
            ctx.beginPath(); ctx.arc(x0 + w / 2, 80, 22, 0, Math.PI * 2); ctx.stroke()
            ctx.beginPath(); ctx.moveTo(x0 + w / 2, 102); ctx.lineTo(x0 + w / 2, H - 100); ctx.stroke()
          })
        } },
      ],
      clutter: [
        { type: 'bookStack', pos: [1.62, 0.5, -1.95], count: 2, w: 0.16, d: 0.22, colors: ['#c83a2a', '#2a4a8a'] },
      ],
      systems: [
        { type: 'PeripheralFigure', corner: 'high', pos: [-1.6, 0, 1.2], color: '#06080c' },
      ],
    },
    info: {
      scorePos: [0.85, 1.9, -2.18],
      metaPos: [-0.5, 2.18, -2.18],
      fragments: [
        { index: 0, of: 5, state: 'film', pos: [1.72, 0.25, -1.98], dx: -0.06, dz: 0.06, y: 0.506, tilt: FLAT },
        { index: 1, of: 5, state: 'motel', pos: [-1.4, 0.22, -0.6], y: 0.446, tilt: FLAT },
        { index: 2, of: 5, state: 'film', pos: [-1.98, 1.25, -1.2], dx: 0.012, y: 1.6, ry: Math.PI / 2 },
        { index: 3, of: 5, state: 'motel', pos: [1.2, 0, -1.2], dx: -0.4, dz: 0.1, y: 0.39, tilt: FLAT },
        { index: 4, of: 5, state: 'film', pos: [-0.5, 1.4, -2.18], dz: 0.03, y: 0.78 },
      ],
    },
  },

  // -------------------------------------------------------------- gosford-park
  // The drawing room at Gosford, November 1932: the fire going, the two
  // sofas facing each other in front of it, the card table, the piano against
  // the wall, the portrait over the mantel. A servant stands by the door,
  // seen by no one, seeing everything.
  'gosford-park': {
    family: 'intimate-tension',
    grade: {
      bg: '#1e1610', fogColor: '#1e1610', fogDensity: 0.028,
      key: '#ffd8a0', keyIntensity: 2.1, fill: '#4a3a28', ambient: 0.26,
      sat: -0.04, contrast: 0.08, grain: 0.06, vignette: 0.5, bloomIntensity: 0.25,
    },
    camera: { pos: [0.5, 1.7, 2.8], look: [-0.1, 1.0, -2.6], fov: 54 },
    lights: {
      key: { pos: [0, 0.5, -2.7], intensity: 1.6, distance: 7, color: '#ff9a48', decay: 2 },
    },
    place: {
      shell: 'box',
      shellParams: {
        w: 6.4, d: 6.4, h: 3.4, wallMat: 'wood',
        mat: { walls: 'wood', floor: 'wood', ceiling: 'plaster', wallWear: 0.15, floorWear: 0.25 },
        trim: { color: '#2a1a10' },
      },
      props: [
        // the fireplace, the fire, the mantel, the portrait
        { type: 'slab', pos: [0, 0.6, -3.12], size: [1.6, 1.2, 0.16], color: '#d8ccb4' },
        { type: 'screenPanel', pos: [0, 0.42, -3.03], w: 0.8, h: 0.6, color: '#ffffff', intensity: 1.1, draw: (ctx, W, H) => {
          ctx.fillStyle = '#0e0604'; ctx.fillRect(0, 0, W, H)
          const g = ctx.createRadialGradient(W / 2, H * 0.85, 4, W / 2, H * 0.8, W * 0.45)
          g.addColorStop(0, '#fff0a0'); g.addColorStop(0.35, '#ff8a2a'); g.addColorStop(1, 'rgba(120,30,0,0)')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#ffb048'
          for (let i = 0; i < 7; i++) { const x = W * (0.2 + i * 0.1); ctx.beginPath(); ctx.moveTo(x - 18, H * 0.85); ctx.quadraticCurveTo(x, H * (0.3 + (i % 3) * 0.1), x + 18, H * 0.85); ctx.fill() }
          ctx.fillStyle = '#2a1408'; ctx.fillRect(W * 0.15, H * 0.86, W * 0.7, H * 0.08)
        } },
        { type: 'slab', pos: [0, 1.24, -3.05], size: [1.9, 0.08, 0.3], color: '#c8bca4' },
        { type: 'bevelBox', pos: [-0.65, 1.4, -3.07], w: 0.2, h: 0.24, d: 0.1, color: '#3a2414' },
        { type: 'frameOn', pos: [0, 2.05, -3.17], w: 0.8, h: 1.0, color: '#6a4a1c' },
        // the rug, the two sofas
        { type: 'slab', pos: [0, 0.005, -1.3], size: [3.6, 0.01, 3], color: '#5a2a22' },
        { type: 'bevelBox', pos: [-1.5, 0.22, -1.6], w: 0.8, h: 0.44, d: 1.9, color: '#6a5a3e' },
        { type: 'bevelBox', pos: [-1.86, 0.62, -1.6], w: 0.16, h: 0.5, d: 1.9, color: '#5e5036' },
        { type: 'bevelBox', pos: [1.5, 0.22, -1.6], w: 0.8, h: 0.44, d: 1.9, color: '#6a5a3e' },
        { type: 'bevelBox', pos: [1.86, 0.62, -1.6], w: 0.16, h: 0.5, d: 1.9, color: '#5e5036' },
        // the countess on her sofa, a guest across from her
        { type: 'abstractFigure', pos: [-1.62, 0, -1.9], rot: [0, Math.PI / 2, 0], color: '#3a3a4a', legs: '#3a3a4a', hair: '#b8b0a8', pose: 'sit' },
        { type: 'abstractFigure', pos: [1.62, 0, -1.2], rot: [0, -Math.PI / 2, 0], color: '#5a3a4a', legs: '#5a3a4a', hair: '#4a2a1a', hairStyle: 'long', pose: 'sit' },
        // the card table, two at bridge
        { type: 'table', pos: [-1.5, 0, 0.5], w: 0.8, d: 0.8, color: '#2a4a2a' },
        { type: 'chairRow', pos: [-1.98, 0, 0.5], rot: [0, Math.PI / 2, 0], count: 1, color: '#3a2414', cushion: '#6a2a22' },
        { type: 'chairRow', pos: [-1.02, 0, 0.5], rot: [0, -Math.PI / 2, 0], count: 1, color: '#3a2414', cushion: '#6a2a22' },
        { type: 'abstractFigure', pos: [-1.95, 0, 0.5], rot: [0, Math.PI / 2, 0], color: '#141418', legs: '#141418', hair: '#5a4a3a', pose: 'sit' },
        { type: 'abstractFigure', pos: [-1.05, 0, 0.5], rot: [0, -Math.PI / 2, 0], color: '#2a3a4a', legs: '#2a3a4a', hair: '#8a6a3a', hairStyle: 'long', pose: 'sit' },
        // the piano against the left wall
        { type: 'bevelBox', pos: [-2.9, 0.55, 1.9], rot: [0, Math.PI / 2, 0], w: 1.4, h: 1.1, d: 0.55, color: '#1a1210' },
        // the door, the servant by it
        { type: 'slab', pos: [2.4, 1.1, -3.16], size: [1.0, 2.2, 0.06], color: '#2a1a10' },
        { type: 'abstractFigure', pos: [2.4, 0, -2.75], rot: [0, -0.3, 0], color: '#121214', legs: '#121214', hair: '#2a1e14', pose: 'stand' },
        // side tables and their lamps
        { type: 'bevelBox', pos: [-2.0, 0.35, -2.7], w: 0.5, h: 0.7, d: 0.5, color: '#3a2414' },
        { type: 'lampPractical', pos: [-2.0, 1.0, -2.7], color: '#ffd8a0', intensity: 0.5 },
      ],
      clutter: [
        { type: 'cup', pos: [-1.65, 0.75, 0.4], color: '#f0ece0' },
        { type: 'bookStack', pos: [-2.9, 1.1, 1.6], count: 2, w: 0.22, d: 0.3, colors: ['#2a1a10', '#4a2a1a'] },
      ],
      systems: [],
    },
    info: {
      scorePos: [-1.5, 2.25, -3.17],
      metaPos: [1.2, 2.5, -3.17],
      fragments: [
        { index: 0, of: 4, state: 'film', pos: [-1.5, 0, 0.5], dz: 0.15, y: 0.757, tilt: FLAT },
        { index: 1, of: 4, state: 'motel', pos: [0, 1.24, -3.05], dx: 0.3, dz: 0.02, y: 1.286, tilt: FLAT },
        { index: 2, of: 4, state: 'film', pos: [-2.9, 0.55, 1.9], dx: 0.05, y: 1.106, tilt: FLAT, ry: Math.PI / 2 },
        { index: 3, of: 4, state: 'film', pos: [1.5, 0.22, -1.6], dx: -0.05, dz: 0.5, y: 0.446, tilt: FLAT, ry: -Math.PI / 2 },
      ],
    },
  },

  // --------------------------------------------------------------- wind-river
  // Cory's kitchen on the reservation, night: the table with a cold coffee
  // and a chair pulled out, the space heater ticking, the window onto
  // the white dark and the mountain line beyond it. Cory stands at the glass.
  'wind-river': {
    family: 'intimate-tension',
    grade: {
      bg: '#141c24', fogColor: '#141c24', fogDensity: 0.03,
      key: '#e8eef4', keyIntensity: 1.8, fill: '#34485a', ambient: 0.26,
      sat: -0.2, contrast: 0.1, grain: 0.06, vignette: 0.5, bloomIntensity: 0.22,
    },
    camera: { pos: [0.5, 1.55, 1.8], look: [-0.2, 1.0, -1.8], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5, d: 4.6, h: 2.6, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'wood', ceiling: 'plaster', wallWear: 0.4, floorWear: 0.45 },
        trim: { color: '#2e2a26' },
      },
      props: [
        // the window: snow in the dark, the mountain line, one star of light
        { type: 'screenPanel', pos: [0, 1.5, -2.28], w: 2.0, h: 1.2, color: '#ffffff', intensity: 0.9, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1018'); g.addColorStop(1, '#3a4c5c')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#c8d8e4'; ctx.beginPath(); ctx.moveTo(0, H * 0.7)
          ctx.lineTo(W * 0.2, H * 0.5); ctx.lineTo(W * 0.38, H * 0.62); ctx.lineTo(W * 0.62, H * 0.4); ctx.lineTo(W * 0.85, H * 0.58); ctx.lineTo(W, H * 0.5); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill()
          let s = 11
          const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
          ctx.fillStyle = '#f4f8fc'
          for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.3 + r() * 0.6; ctx.beginPath(); ctx.arc(r() * W, r() * H, 1 + r() * 2, 0, Math.PI * 2); ctx.fill() }
          ctx.globalAlpha = 1; ctx.fillStyle = '#1a1a1a'; ctx.fillRect(W / 2 - 4, 0, 8, H); ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8)
        } },
        // the table, the empty chair, the one he sits in
        { type: 'table', pos: [-0.6, 0, -1.4], w: 1.2, d: 0.8, color: '#6a5a46' },
        { type: 'chairRow', pos: [-0.6, 0, -0.85], count: 1, color: '#4a3c2c', cushion: '#5a4a38' },
        { type: 'chairRow', pos: [-0.6, 0, -1.95], count: 1, color: '#4a3c2c', cushion: '#5a4a38' },
        // Cory at the glass, coat on
        { type: 'abstractFigure', pos: [0.9, 0, -1.9], rot: [0, 0, 0], color: '#5a4a34', hair: '#3a2e20', legs: '#2c2c30', pose: 'stand' },
        // the space heater, a low orange glow
        { type: 'bevelBox', pos: [1.9, 0.25, -1.2], w: 0.4, h: 0.5, d: 0.25, color: '#3a3a3a' },
        { type: 'lampPractical', pos: [1.9, 0.4, -1.0], color: '#ff8a3a', intensity: 0.5, distance: 3 },
        { type: 'lampPractical', pos: [-0.6, 2.1, -1.4], color: '#ffe0b0', intensity: 0.35, distance: 4 },
      ],
      clutter: [
        { type: 'cup', pos: [-0.4, 0.75, -1.3], color: '#e8e4d8' },
        { type: 'bookStack', pos: [-0.9, 0.75, -1.5], count: 2, w: 0.3, d: 0.22, colors: ['#e8e2d0', '#cfc8b4'] },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.75, 1.9, -2.27],
      metaPos: [-1.75, 1.9, -2.27],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [-0.6, 0, -1.4], dz: 0.3, y: 0.757, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [0, 1.5, -2.28], dx: 0.5, dz: 0.012, y: 1.2 },
      ],
    },
  },

  // ----------------------------------------------------------------- unabomber
  // The cabin: one room, a desk with a typewriter and a stack of pages, a
  // bookcase floor to ceiling, a bunk, the stove, and a small window onto
  // the pines. Nothing in it is there by accident.
  unabomber: {
    family: 'intimate-tension',
    grade: {
      bg: '#1a1612', fogColor: '#1a1612', fogDensity: 0.032,
      key: '#f0d8a8', keyIntensity: 1.8, fill: '#3e3828', ambient: 0.24,
      sat: -0.1, contrast: 0.1, grain: 0.07, vignette: 0.55, bloomIntensity: 0.18,
    },
    camera: { pos: [0.5, 1.55, 1.7], look: [-0.2, 1.0, -1.6], fov: 52 },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.2, d: 4.2, h: 2.4, wallMat: 'wood',
        mat: { walls: 'wood', floor: 'wood', ceiling: 'wood', wallWear: 0.6, floorWear: 0.6 },
        trim: { color: '#2a2018' },
      },
      props: [
        // the desk, the typewriter, the stack of pages, him in the chair
        { type: 'table', pos: [-0.5, 0, -1.4], w: 1.4, d: 0.7, color: '#5a4630' },
        { type: 'chairRow', pos: [-0.5, 0, -1.95], count: 1, color: '#3a2e22', cushion: '#4a3a2c' },
        { type: 'abstractFigure', pos: [-0.5, 0, -1.92], color: '#4a4a3a', hair: '#2a2418', legs: '#2c2c30', pose: 'sit' },
        { type: 'bevelBox', pos: [-0.7, 0.83, -1.4], w: 0.38, h: 0.14, d: 0.3, color: '#2e302e' },
        { type: 'bookStack', pos: [-0.1, 0.75, -1.4], count: 5, w: 0.3, d: 0.22, colors: ['#e8e2d0', '#d8d0bc'] },
        { type: 'lampPractical', pos: [-1.0, 1.0, -1.7], color: '#ffd890', intensity: 0.6, distance: 4 },
        // the bookcase along the back wall, the bunk, the stove
        { type: 'bevelBox', pos: [1.35, 1.0, -1.95], w: 1.1, h: 2.0, d: 0.3, color: '#4a3a28' },
        { type: 'bed', pos: [1.5, 0, 0.4], rot: [0, -Math.PI / 2, 0], color: '#6a6252', frame: '#3a2e22' },
        { type: 'bevelBox', pos: [-1.7, 0.4, -0.2], w: 0.5, h: 0.8, d: 0.5, color: '#2a2a2a', metalness: 0.4 },
        // the window: pines against a dusk sky
        { type: 'screenPanel', pos: [0.4, 1.5, -2.08], w: 0.9, h: 0.7, color: '#ffffff', intensity: 0.7, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a3a48'); g.addColorStop(1, '#8a8a78')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#10180e'
          for (let x = 0; x < W; x += 46) { const h = H * (0.45 + ((x * 7) % 5) * 0.08); ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + 23, H - h); ctx.lineTo(x + 46, H); ctx.fill() }
          ctx.fillStyle = '#2a2018'; ctx.fillRect(W / 2 - 4, 0, 8, H); ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8)
        } },
      ],
      clutter: [
        { type: 'cup', pos: [-0.9, 0.75, -1.3], color: '#d8d0c0' },
        { type: 'paperScatter', pos: [-0.5, 0.02, -0.7], count: 8, area: [1.4, 0.8], color: '#e0d8c0' },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.3, 1.95, -2.07],
      metaPos: [-1.4, 1.95, -2.07],
      fragments: [
        { index: 0, of: 4, state: 'film', pos: [-0.5, 0, -1.4], dx: 0.15, dz: 0.28, y: 0.757, tilt: FLAT },
        { index: 1, of: 4, state: 'motel', pos: [0.4, 1.5, -2.08], dx: 0.05, dz: 0.012, y: 1.2 },
        { index: 2, of: 4, state: 'film', pos: [-1.7, 0.4, -0.2], dx: 0.262, y: 0.5, ry: Math.PI / 2 },
        { index: 3, of: 4, state: 'film', pos: [1.35, 1.0, -1.95], dz: 0.162, y: 1.3 },
      ],
    },
  },

  // --------------------------------------------------------- the-ides-of-march
  // The campaign war room after hours: the long table with its chairs pushed
  // back, the VOTE banner on the wall behind, the podium at the end, the
  // side cabinet with the coffee, two men in shirtsleeves at either end.
  'the-ides-of-march': {
    family: 'intimate-tension',
    grade: {
      bg: '#10141f', fogColor: '#10141f', fogDensity: 0.03,
      key: '#f0e4cc', keyIntensity: 2.0, fill: '#2e3a58', ambient: 0.26,
      sat: -0.08, contrast: 0.1, grain: 0.05, vignette: 0.5, bloomIntensity: 0.2,
    },
    camera: { pos: [0.5, 1.6, 2.0], look: [-0.1, 1.0, -1.8], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5.4, d: 5, h: 2.7, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'carpet', ceiling: 'tile', wallWear: 0.3, floorWear: 0.4 },
        trim: { color: '#242830' },
      },
      props: [
        // the banner
        { type: 'screenPanel', pos: [0, 1.7, -2.48], w: 2.4, h: 1.0, color: '#ffffff', intensity: 0.7, draw: (ctx, W, H) => {
          ctx.fillStyle = '#16264a'; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#b02a2a'; ctx.fillRect(0, H * 0.78, W, H * 0.12)
          ctx.fillStyle = '#f2ecdc'; ctx.textAlign = 'center'; ctx.font = 'bold 150px Georgia'; ctx.fillText('VOTE', W / 2, H * 0.62)
          ctx.fillStyle = '#f2ecdc'; ctx.fillRect(0, H * 0.9, W, H * 0.02)
        } },
        // the long table and its chairs
        { type: 'table', pos: [0, 0, -1.3], w: 2.4, d: 0.9, color: '#5e4a34' },
        { type: 'chairRow', pos: [0, 0, -2.0], count: 4, spacing: 0.6, color: '#2a2e38', cushion: '#3a3e4a' },
        { type: 'abstractFigure', pos: [-1.5, 0, -1.3], rot: [0, Math.PI / 2, 0], color: '#2a3248', hair: '#2a1e14', legs: '#2c2c30', pose: 'stand' },
        { type: 'abstractFigure', pos: [1.5, 0, -1.3], rot: [0, -Math.PI / 2, 0], color: '#3a3a3e', hair: '#8a8a86', legs: '#2c2c30', pose: 'stand' },
        // the podium and the side cabinet
        { type: 'podium', pos: [2.2, 0, -2.0], color: '#3a2a1e' },
        { type: 'bevelBox', pos: [-2.2, 0.5, -2.1], w: 0.9, h: 1.0, d: 0.4, color: '#4a4036' },
        { type: 'lampPractical', pos: [0, 2.3, -1.3], color: '#fff0d0', intensity: 0.45, distance: 5 },
      ],
      clutter: [
        { type: 'cup', pos: [-0.6, 0.75, -1.2], color: '#f0ece0' },
        { type: 'cup', pos: [0.7, 0.75, -1.45], color: '#f0ece0' },
        { type: 'paperScatter', pos: [0, 0.755, -1.3], count: 10, area: [1.8, 0.6], color: '#e8e2d0' },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.9, 2.35, -2.47],
      metaPos: [-1.9, 2.35, -2.47],
      fragments: [
        { index: 0, of: 4, state: 'film', pos: [0, 0, -1.3], dx: -0.3, dz: 0.3, y: 0.757, tilt: FLAT },
        { index: 1, of: 4, state: 'motel', pos: [0, 1.7, -2.48], dx: -0.7, dz: 0.012, y: 1.45 },
        { index: 2, of: 4, state: 'film', pos: [-2.2, 0.5, -2.1], dz: 0.212, y: 0.9 },
        { index: 3, of: 4, state: 'film', pos: [0, 1.7, -2.48], dx: 0.8, dz: 0.012, y: 1.95 },
      ],
    },
  },

  // -------------------------------------------------------------- out-of-sight
  // The hotel bar: the long counter and the lit shelf of bottles behind it,
  // two people side by side on stools with their drinks, a window onto the
  // street. Two sides of the law, close enough to touch.
  'out-of-sight': {
    family: 'intimate-tension',
    grade: {
      bg: '#1e1810', fogColor: '#1e1810', fogDensity: 0.03,
      key: '#ffd8a0', keyIntensity: 2.0, fill: '#4a3a28', ambient: 0.26,
      sat: 0.0, contrast: 0.08, grain: 0.05, vignette: 0.48, bloomIntensity: 0.28,
    },
    camera: { pos: [0.4, 1.55, 1.8], look: [-0.2, 1.0, -1.8], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5, d: 4.6, h: 2.7, wallMat: 'wood',
        mat: { walls: 'wood', floor: 'wood', ceiling: 'plaster', wallWear: 0.2, floorWear: 0.3 },
        trim: { color: '#2a1a10' },
      },
      props: [
        // the shelf of bottles behind the bar, lit
        { type: 'barShelf', pos: [-0.3, 0.95, -2.2], w: 2.4, rows: 2, count: 10, color: '#3a2a1e', glint: '#e8b060' },
        // the counter and two stools
        { type: 'counter', pos: [-0.3, 0, -1.5], w: 3.0, d: 0.6, color: '#6a3a28' },
        { type: 'bottleRow', pos: [-1.2, 0.96, -1.5], count: 3, color: '#4a3a1a' },
        { type: 'chairRow', pos: [-0.6, 0, -0.8], count: 2, spacing: 0.7, color: '#4a2a20', cushion: '#6a3a2a' },
        { type: 'abstractFigure', pos: [-0.6, 0, -0.85], rot: [0, 0, 0], color: '#2a2a36', hair: '#2a1a10', legs: '#2c2c30', pose: 'sit' },
        { type: 'abstractFigure', pos: [0.1, 0, -0.85], rot: [0, 0, 0], color: '#6a2a34', hair: '#3a2210', legs: '#3a2a2a', pose: 'sit' },
        // the street window
        { type: 'screenPanel', pos: [1.8, 1.5, -2.28], w: 0.9, h: 1.1, color: '#ffffff', intensity: 0.7, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#10182a'); g.addColorStop(1, '#3a3a4a')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#ffc870'
          for (let i = 0; i < 14; i++) ctx.fillRect(20 + (i % 4) * 70, 30 + Math.floor(i / 4) * 80, 28, 34)
          ctx.fillStyle = '#1a1a1a'; ctx.fillRect(W / 2 - 4, 0, 8, H); ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8)
        } },
        { type: 'lampPractical', pos: [-0.3, 2.2, -1.9], color: '#ffd090', intensity: 0.5, distance: 4 },
      ],
      clutter: [
        { type: 'cup', pos: [-0.5, 0.96, -1.45], color: '#e8e0d0' },
        { type: 'cup', pos: [0.1, 0.96, -1.5], color: '#e8e0d0' },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.75, 2.1, -2.27],
      metaPos: [-1.75, 2.1, -2.27],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [-0.3, 0, -1.5], dx: 0.5, dz: 0.1, y: 0.957, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [1.8, 1.5, -2.28], dz: 0.012, y: 1.3 },
      ],
    },
  },

  // ----------------------------------------------------------- strange-darling
  // The motel room: the bed with its sheet pulled back, the nightstand and
  // its lamp, a small table by the door, the window with a red sign burning
  // outside it. One person on the edge of the bed, one by the door.
  'strange-darling': {
    family: 'intimate-tension',
    grade: {
      bg: '#180e12', fogColor: '#180e12', fogDensity: 0.032,
      key: '#ffb8c0', keyIntensity: 1.7, fill: '#5a2030', ambient: 0.22,
      sat: 0.05, contrast: 0.12, grain: 0.08, vignette: 0.58, bloomIntensity: 0.34,
    },
    camera: { pos: [0.5, 1.55, 1.8], look: [-0.2, 0.95, -1.7], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 4.4, d: 4.6, h: 2.5, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'carpet', ceiling: 'plaster', wallWear: 0.5, floorWear: 0.55 },
        trim: { color: '#2e2024' },
      },
      props: [
        // the bed, the nightstand, the lamp
        { type: 'bed', pos: [-0.6, 0, -1.3], color: '#a89890', frame: '#3a2a2e' },
        { type: 'bevelBox', pos: [0.4, 0.25, -1.9], w: 0.5, h: 0.5, d: 0.4, color: '#4a3a3a' },
        { type: 'lampPractical', pos: [0.4, 0.8, -1.9], color: '#ffc8a0', intensity: 0.55, distance: 4 },
        // the two of them
        { type: 'abstractFigure', pos: [0.05, 0, -0.9], rot: [0, -1.2, 0], color: '#6a2a34', hair: '#3a2210', legs: '#3a2a3a', pose: 'sit' },
        { type: 'abstractFigure', pos: [1.7, 0, -0.3], rot: [0, -1.8, 0], color: '#2e3038', hair: '#1a1410', legs: '#2c2c30', pose: 'stand' },
        // the table by the door
        { type: 'table', pos: [-1.7, 0, -0.3], w: 0.6, d: 0.6, color: '#5a4a46' },
        // the window and the red sign
        { type: 'screenPanel', pos: [1.0, 1.5, -2.28], w: 1.1, h: 0.9, color: '#ffffff', intensity: 1.1, draw: (ctx, W, H) => {
          ctx.fillStyle = '#12060a'; ctx.fillRect(0, 0, W, H)
          const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 4, W * 0.5, H * 0.45, W * 0.5)
          g.addColorStop(0, 'rgba(255,40,70,0.95)'); g.addColorStop(1, 'rgba(255,40,70,0)')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#ff2a4a'; ctx.textAlign = 'center'; ctx.font = 'bold 120px Georgia'; ctx.fillText('MOTEL', W / 2, H * 0.55)
          ctx.fillStyle = '#1a1010'; ctx.fillRect(W / 2 - 4, 0, 8, H); ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8)
        } },
      ],
      clutter: [
        { type: 'cup', pos: [-1.7, 0.75, -0.25], color: '#d8d0c8' },
        { type: 'bottleRow', pos: [0.4, 0.5, -1.85], count: 2, color: '#4a2a2a' },
      ],
      systems: [],
    },
    info: {
      scorePos: [-0.9, 2.05, -2.27],
      metaPos: [0.4, 2.05, -2.27],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [-1.7, 0, -0.3], dz: 0.05, y: 0.757, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [1.0, 1.5, -2.28], dz: 0.012, y: 1.1 },
      ],
    },
  },

  // ------------------------------------------------------------- arlington-road
  // The living room, dusk, looking across the street: the big front window
  // with the house opposite lit in it, the table under the window with
  // spread plans, a man standing at the glass with his back to the room.
  'arlington-road': {
    family: 'intimate-tension',
    grade: {
      bg: '#161a1a', fogColor: '#161a1a', fogDensity: 0.03,
      key: '#e8e8d8', keyIntensity: 1.8, fill: '#3a4a44', ambient: 0.26,
      sat: -0.12, contrast: 0.08, grain: 0.05, vignette: 0.48, bloomIntensity: 0.2,
    },
    camera: { pos: [0.5, 1.55, 1.9], look: [-0.1, 1.0, -1.8], fov: 50 },
    place: {
      shell: 'box',
      shellParams: {
        w: 5, d: 4.8, h: 2.6, wallMat: 'plaster',
        mat: { walls: 'plaster', floor: 'wood', ceiling: 'plaster', wallWear: 0.2, floorWear: 0.3 },
        trim: { color: '#2a2e2a' },
      },
      props: [
        // the picture window: the street, the house across it, one lit room
        { type: 'screenPanel', pos: [0, 1.5, -2.38], w: 2.6, h: 1.3, color: '#ffffff', intensity: 0.9, draw: (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a4a5a'); g.addColorStop(1, '#7a8a80')
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
          ctx.fillStyle = '#2a3a2a'; ctx.fillRect(0, H * 0.78, W, H * 0.22)
          ctx.fillStyle = '#1a1e1c'; ctx.fillRect(W * 0.55, H * 0.4, W * 0.34, H * 0.38)
          ctx.beginPath(); ctx.moveTo(W * 0.52, H * 0.4); ctx.lineTo(W * 0.72, H * 0.22); ctx.lineTo(W * 0.92, H * 0.4); ctx.fill()
          ctx.fillStyle = '#ffd890'; ctx.fillRect(W * 0.6, H * 0.5, W * 0.07, H * 0.12)
          ctx.fillStyle = '#10100e'; ctx.fillRect(W / 2 - 4, 0, 8, H); ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8)
        } },
        // the table under it, the plans spread out
        { type: 'table', pos: [-1.0, 0, -1.6], w: 1.3, d: 0.8, color: '#6a5a44' },
        { type: 'screenPanel', pos: [-1.0, 0.758, -1.6], rot: [-Math.PI / 2, 0, 0.1], w: 0.9, h: 0.6, color: '#ffffff', intensity: 0.4, draw: (ctx, W, H) => {
          ctx.fillStyle = '#e4e8e8'; ctx.fillRect(0, 0, W, H)
          ctx.strokeStyle = '#2a4a7a'; ctx.lineWidth = 4
          ctx.strokeRect(40, 40, W - 80, H - 80); ctx.strokeRect(W * 0.2, H * 0.25, W * 0.3, H * 0.5); ctx.strokeRect(W * 0.55, H * 0.25, W * 0.25, H * 0.3)
        } },
        // him at the glass; the couch behind
        { type: 'abstractFigure', pos: [0.8, 0, -2.0], rot: [0, 0, 0], color: '#3a4a58', hair: '#2a1e14', legs: '#2c2c30', pose: 'stand' },
        { type: 'bevelBox', pos: [1.5, 0.25, -0.4], w: 1.6, h: 0.5, d: 0.8, color: '#4a4a40' },
        { type: 'bevelBox', pos: [1.5, 0.65, -0.05], w: 1.6, h: 0.5, d: 0.15, color: '#464638' },
        { type: 'lampPractical', pos: [-2.0, 1.3, -1.4], color: '#ffe0b0', intensity: 0.5, distance: 4 },
      ],
      clutter: [
        { type: 'cup', pos: [-0.5, 0.75, -1.5], color: '#e8e4d8' },
      ],
      systems: [],
    },
    info: {
      scorePos: [1.9, 2.1, -2.37],
      metaPos: [-1.9, 2.1, -2.37],
      fragments: [
        { index: 0, of: 2, state: 'film', pos: [-1.0, 0, -1.6], dx: 0.3, dz: 0.2, y: 0.757, tilt: FLAT },
        { index: 1, of: 2, state: 'film', pos: [0, 1.5, -2.38], dx: -0.5, dz: 0.012, y: 1.2 },
      ],
    },
  },
}

const CAMERA = { pos: [0, 1.55, 3.2], look: [0, 1.3, 0], fov: 50, far: undefined }

const INFO = {
  hotTakePos: [0, 1.55, -1.7],
  hotTakeRot: [0, 0, 0],
  scorePos: [1.2, 2.05, -1.68],
  metaPos: [0, 0.78, -1.66],
}

export function defaultConfigFor(film) {
  const p = film?.palette || {}
  const bg = p.bg || '#0d1418'
  const key = p.acc || p.fg || '#4FB6D9'
  const fill = p.sub || '#22334a'

  return {
    family: 'default',
    grade: {
      bg,
      fogColor: bg,
      fogDensity: 0.065,
      key,
      keyIntensity: 2.4,
      fill,
      ambient: 0.16,
      sat: 0,
      contrast: 0,
      hue: 0,
    },
    camera: { ...CAMERA },
    place: {},
    info: { ...INFO },
  }
}
