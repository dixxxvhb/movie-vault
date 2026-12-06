# Memento (2000)

Built to `docs/VAULT-TWO-SCENE-STANDARD.md`. Score 10.0, tied #1 of 82 with Dunkirk. His first
perfect score: 5.0 when five was the top, 10.0 when the wall moved to ten. Its old room
(`src/rooms/bespoke/Memento.jsx`, the Discount Inn as a plaster box and a corridor that
un-develops) was built before the standard; this sheet replaces it with a Two-Scene build.
Sheet written 2026-12-06.

**The feeling:** you don't know where you are, and then the whole thing clicks. His words:
*MY GOD WHAT THE FUCKKKKK BRO*. His key is `awe`; the vibes are mind-bendy, twisty,
structure-as-twist, tragic. The film is two strands, black-and-white running forwards and colour
running backwards, and they meet when a Polaroid develops. So the Arrival is the end of the story
in full colour, the Room is the start of it in black-and-white, and the Room's event is the
moment the two strands meet and the colour comes back.

References, vendored by `npm run data` from `data/stills.json` into `public/stills/memento/`
(reference only; a room may also use them as images):
`arrival` Teddy and Leonard at the Jaguar's open trunk, the Chevrolet, the corrugated wall ·
`doorway` (b/w) a man silhouetted in the warehouse doorway, board walls · `warehouse` Leonard and
Teddy inside, a sheet over a sunlit window · `teddy` Teddy in the warehouse doorway · `polaroid`
Leonard holding a Polaroid out to camera, a low white wall and hills behind · `room` the colour
motel room: panelled headboard, blue quilted spread, swing-arm lamps with amber cones, Leonard
writing on Polaroids on the bed · `bw` (b/w) the motel room: sheers blazing, the round pedestal
table, the wall AC unit · `table` Leonard at the round table by the window, the envelope, the
ashtray, the phone · `phone` (b/w) on the phone on the bed, hourglass sconces · `cord` (b/w) the
phone cord and the handset · `never` (b/w) NEVER ANSWER THE PHONE · `fact` FACT 5: DRUG DEALER and
fact 6 · `chest` JOHN G. RAPED AND MURDERED MY WIFE · `mirror` the chest tattoo seen in a mirror ·
`sammy` (b/w) the care home · `natalie` Natalie at the bar · `house` Natalie outside her house ·
`diner` Natalie and Leonard in a diner booth · `camera` the Polaroid camera.

Cast with faces: `CAST_ROOMS` now includes `memento`; 13 headshots in `public/cast/`.

---

## Arrival: the warehouse lot

- **Place:** the lot outside the abandoned warehouse where the story ends and the film begins:
  Leonard shoots Teddy here (the opening, played in reverse), and Leonard kills Jimmy here (the
  last black-and-white scene). Hard afternoon sun, Los Angeles outskirts.
- **Reference stills:** `arrival` (the hero frame), `doorway`, `polaroid`. Inside the doorway:
  `warehouse`, `teddy`.
- **Hero frame (from spawn):** you stand in the gravel lot at eye height, facing the warehouse.
  Its long wall of pale galvanised corrugated metal runs across the frame, streaked and rusting at
  the seams, with one dark doorway in it, a little left of centre, under a plain lintel. On the
  left, nose to the wall, Teddy's car: a boxy dark grey Chevrolet sedan, chrome bumper, three red
  tail lights a side. Teddy stands at its rear quarter facing you: white polo shirt, dark trousers,
  wire glasses, moustache, a watch. On the right, nose to the wall, the black Jaguar XJ8 with its
  trunk lid up and a cardboard box inside. Between the cars, dirt and gravel, weeds, one scraggly
  plant against the wall. Above the wall: the roof edge, a power pole and its line, dry brown hills
  far off, a white-hot sky. Palette from `arrival`: sun-bleached and warm, pale blue-grey metal,
  black car, white shirt, red lights.
- **What moves:** heat shimmer over the gravel, the weeds and the plant stirring, a dust devil
  that crosses the lot now and then, a sheet in a broken high window breathing in and out,
  Teddy's idle breathing and his head turning to follow you, a fly, a car crossing far off on the
  road behind you (silhouette, sound).
- **The arrival card:** black, then the whirr of a Polaroid camera ejecting a print
  (synthesised). A Polaroid floats in the black; its picture fades out to white, the film's opening
  shot run backwards. Kicker, small, the film's own last line: *Now... where was I?* Title on the
  print's bottom border in black marker caps, as on the poster: **MEMENTO**. Cut to the lot and a
  slow push toward the doorway.
- **Easter egg (one):** a Polaroid lying face up on the gravel a step from spawn. Touch it and it
  lifts into view and its picture fades to white in your hand (no flash, a few seconds), then
  settles back. The film's first image, backwards. No caption.
- **No info cards.** Nothing explains the lot.
- **The walk:** about 12 m across the lot, between Teddy's car and the Jaguar, to the doorway.
- **Threshold: the doorway, and a Polaroid.** Touch the door frame or walk into the dark: a white
  Polaroid border closes in over your view (the view becomes the picture, thick bottom margin),
  the picture inside drains of colour and fades to the milky grey of an undeveloped print (about
  0.8 s), cut through black, and you are standing inside the door of the motel room, in
  black-and-white. Under 2 s, no wait. The way back is the motel room's door (Room) to the lot,
  facing out toward the road with the cars behind you; from the lot the normal "back outside"
  returns to the Court.

## Room: Leonard's room at the Discount Inn

- **Place:** the motel room where every black-and-white scene happens ("So where are you? You're
  in some motel room."). An honest composite of the two motel rooms in the stills: the colour
  room's headboard, spread and swing-arm lamps (`room`) and the window, table and AC unit of the
  black-and-white room (`bw`, `table`). The real rooms were the Travel Inn in Tujunga, repainted.
- **Reference stills:** `room`, `bw`, `table`, `phone`, `cord`.
- **Period, palette, type:** a cheap late-1990s Los Angeles motel room. Blue-grey painted walls
  (`room`), a dark stained headboard of raised square panels, a blue quilted polyester spread,
  two pairs of swing-arm wall lamps with amber cone shades, a laminate dresser, worn patterned
  carpet, heavy tan drapes and white sheers, a wall AC unit, a beige touch-tone phone with a coiled
  cord, a popcorn ceiling. **At rest the Room is black-and-white**: the grade takes saturation to
  -1 and lifts contrast, the silver high-key look of `bw` and `phone`, the window blazing white.
  Everything is still modelled in its true colours, so the event can bring them back.
  Type: Leonard's marker hand (black marker caps and lower case, like his Polaroid captions) for
  his words and the Polaroid borders; a plain office typeface for the licence and the file tab;
  the HouseNote in the room's existing HouseNote style.
- **Floor plan (one room, door at +z, window at -z, about 4 m by 6.5 m, ceiling 2.4 m):**
  ```
   -z   WINDOW: sheers blazing, drapes. AC unit high on the right wall by the window.
        THE ROUND TABLE + two chairs, where the strands meet: the blank Polaroid (event),
        Jimmy's suit over a chair back, two burned photographs in the ashtray, a car key.
   LEFT wall (black-and-white, forwards)        RIGHT wall (colour, backwards)
        far nightstand: the insulin kit,           dresser end: fact 6
          the Polaroid camera
        HEADBOARD + BED: the people (Polaroids     dresser + TV: Natalie's coaster and note,
          on the spread), Leonard writing             Dodd, the licence
        near nightstand: the phone, the notepad,   near the door: the gun
          the lamp, the drawer with the Bible
        Sammy's claim file
        VANITY + MIRROR by the bathroom door (the game on the counter)
   +z   DOOR: chain, peephole; the HouseNote on its back, where a motel pins its rate card.
  ```
  The bathroom door stays shut (scenery). Walk from the door to the table and you see the film as
  it was told: black-and-white moving forwards down the bed wall, colour moving backwards down the
  dresser wall, meeting at the table.
- **Hero frames:**
  1. **Door** (just inside the door, looking toward the window): the bed on the left under its
     lamps with Leonard sitting on it, the near nightstand and phone, the window ahead blazing
     through the sheers with the round table and chairs against it, the AC unit, the dresser on the
     right. Black-and-white. Matches `bw`.
  2. **The bed** (from the dresser side near the window, looking across at the headboard): the
     panelled headboard, both pairs of lamps glowing, the spread, Leonard bent over the Polaroids,
     the phone on the nightstand. Matches `room`.
  3. **Centrepiece** (the round table close, from the window side looking in): the blank Polaroid,
     the ashtray with the burned photographs, Jimmy's suit on the chair, the envelope, the phone
     cord crossing. Matches `table`.
- **Figures:** Leonard sitting on the edge of the bed in his tan suit and blue shirt, bent over
  the Polaroids with a pen (`room`). Nobody else is in the Room.

### The eight slots

**The plot: two strands meeting at the table.** Objects in story order, each one a real thing.
Walking from the door to the table you read the film in the order it was told.
- **Left, the bed wall, BLACK-AND-WHITE, forwards (door to table):** Sammy Jankis' claim file by
  the vanity (a manila folder, tab SAMMY JANKIS; Leonard tested Sammy, found he could not learn
  by repetition, and denied the claim) · the phone on the near nightstand (the unknown caller he
  talks to through the whole strand) · the insulin kit on the far nightstand, a vial and a syringe
  (Mrs. Jankis asked Sammy for her shots again and again; the overdose) · at the table, the blank
  Polaroid (Teddy sends him to the warehouse; he kills Jimmy and photographs him).
- **Right, the dresser wall, COLOUR, backwards (door to table):** the gun near the door (he
  shoots Teddy at the warehouse) · the licence, a photocopied driver's licence for JOHN EDWARD
  GAMMELL with Teddy's face (Natalie runs the plate; it is Teddy's full name) · Dodd, a hotel room
  key on a plastic fob (Leonard ambushes Dodd in his hotel room; he and Teddy drive him out of
  town at gunpoint) · Natalie's beer coaster with a folded note on it (a note in his clothes sends
  him to her bar; she mistakes him for Jimmy) · fact 6 at the dresser's far end, the `fact` still
  in a frame beside a tattoo machine (he has the licence plate tattooed) · at the table, Jimmy's
  suit over the chair, the two burned photographs in the ashtray and the car key (he swaps
  clothes with Jimmy, burns the photographs, and drives off in Jimmy's car).
- Touching a strand object lifts it and plays its sound. No captions along the strands.

**The people: the Polaroids on the bed.** Thirteen Polaroids spread on the quilt around Leonard,
the way he lays them out in `room`. Touch one and it lifts as a cast card (face from `cast`,
character, actor, and a fate line only where the sheet gives one). The border of each Polaroid
carries the character's name in his marker hand.
- Leonard Shelby (Guy Pearce): a former insurance investigator who cannot make new memories.
  Shoots Teddy at the warehouse, believing he has found John G.
- Natalie (Carrie-Anne Moss): a bartender, Jimmy's girlfriend. Uses Leonard against Dodd, then
  out of pity runs the plate that gives him Teddy's name.
- Teddy, John Edward Gammell (Joe Pantoliano): an undercover cop who has used Leonard's hunt for
  his own ends. Shot by Leonard at the warehouse.
- Jimmy Grantz (Larry Holden): Natalie's boyfriend. Strangled by Leonard at the warehouse;
  whispers "Sammy".
- Catherine Shelby (Jorja Fox; TMDB credits her as Leonard's Wife): per Teddy, she survived the
  attack. She was diabetic, and Leonard gave her the overdose.
- Sammy Jankis (Stephen Tobolowsky): an amnesiac whose insurance claim Leonard denied. Per Teddy,
  Leonard folded his own story into Sammy's.
- Mrs. Jankis (Harriet Sansom Harris): asked Sammy for her insulin shots again and again, hoping
  he would remember. The overdose killed her, in Leonard's telling.
- Dodd (Callum Keith Rennie): Jimmy's associate, after the money Jimmy took. Driven out of town
  at gunpoint.
- Burt (Mark Boone Junior): the Discount Inn's desk clerk. No fate line.
- Doctor (Thomas Lennon), Blonde (Kimberly Campbell), Tattooist (Marianne Muellerleile), Waiter
  (Russ Fega): face, character and actor only, no fate line.

**The objects:** the phone (pick it up: the line, and three of Leonard's lines as captions, see
below), the near nightstand drawer (open it: a Gideon Bible and nothing else, "There's nothing in
the drawers, but you look anyway"; no caption), the Polaroid camera (pick it up: the motor whirrs
and a blank print slides out, no flash), the insulin kit, Sammy's claim file (open: a typed form
too small to read and the tab), the licence, the hotel key, Natalie's coaster and note (the note
is folded, its writing not readable), Jimmy's suit, the burned photographs, the car key, the
notepad by the phone (his words, below). Every one uses the existing touch kinds.
The phone's three lines, verbatim (Wikiquote, Leonard on the phone in the black-and-white strand):
*You said we talked before. I don't remember that.* · *I remember everything up until my injury.
I just can't make new memories.* · *Sammy's story helps me understand my own situation.*

**The game: Story Order.** On the vanity counter under the mirror, five Polaroids dealt face up,
each a moment from the film, shuffled. Tap them in the order they happened in the story. A wrong
tap gives a small shake and the right one lifts; when all five are in order they slide into a row.
Deal again for five more. The pool of thirteen, in story order (lead, 2026-12-06, from the
Wikipedia plot):
1. Leonard tells an unknown caller about Sammy Jankis
2. Teddy sends Leonard to an abandoned warehouse
3. Leonard strangles Jimmy and photographs him
4. Teddy tells Leonard what really happened to his wife
5. Leonard burns the two photographs
6. Leonard drives off in Jimmy's car
7. Leonard has a licence plate tattooed
8. Natalie mistakes Leonard for Jimmy
9. Natalie blames her bruises on Dodd
10. Dodd tries to shoot Leonard
11. Leonard and Teddy drive Dodd out of town
12. Natalie gives Leonard John Edward Gammell's licence
13. Leonard shoots Teddy at the warehouse

**The event: the Polaroid develops.** Touch the blank Polaroid on the table. About 45 s,
flash-safe, resets on its own:
1. The Polaroid lifts toward you and shakes gently in Leonard's way; a low pad starts under the
   room tone.
2. Over about 6 s the picture comes up in the print (a dim warm image: warehouse boards, sun from
   a window, a dark shape on the floor; nothing graphic) and the room develops with it, the way a
   Polaroid does: the black-and-white takes a faint cold cyan cast first, then the warm comes in,
   then full colour. The blue spread, the amber lamp cones, the tan drapes, the window going from
   silver to hot yellow-white. The pad resolves from a cold chord to a warm one.
3. Colour holds for about 25 s. On the print's bottom border, his words appear in marker as if
   written now: *MY GOD WHAT THE FUCKKKKK BRO*.
4. Then the colour drains back to black-and-white over about 10 s, the way his memory resets, the
   print fades blank again and settles on the table, and the phone rings once. The loop starts
   over.
No flashes, every change slow. Honours `content.roomEvents` (off: the Polaroid lifts and does
nothing else) and reduced motion (no shake; the colour still comes and goes, slowly).

**His words (verbatim; nothing else of his is quoted).** Written in marker the way Leonard writes
on things:
- On the event Polaroid's border, during the event (above): *MY GOD WHAT THE FUCKKKKK BRO*
  (`hot_take`).
- On the motel notepad by the phone: *this has been my favorite thus far. it deserves the 5.0 and
  everything else should be lowered a percentage* (`hot_take`).
- On the back of the licence photocopy, where Teddy's name is: *the whole thing was a fucking set
  up bullshittery for lenny* (the wall panel's "Dixon, on Teddy's speech").
- On a slip tucked under the insulin kit: *right here right now i think leonard killed her and
  invented the story to protect his brain. very much life of pi coded* (the wall panel's "Dixon,
  the insulin verdict").
The last two come from `data/ledger_panels.json` (the "more from the chat" lines labelled Dixon),
on his wall since July; `hot_take` alone is two lines. Lead's call, 2026-12-06.

**The mirror:** written across the vanity mirror in marker, Leonard's line from the closing
monologue (Wikiquote): *We all need mirrors to remind ourselves who we are.*

**The record (house lights up):** the house lights bring up every lamp and light the HouseNote on
the back of the door, where a motel pins its rate card. The room stays black-and-white (only the
event brings colour). What was real and what was made (only these facts):
- Based on "Memento Mori", a short story by Jonathan Nolan, the director's brother. He pitched it
  on a road trip from Chicago to Los Angeles in July 1996.
- Shot in 25 days in 1999.
- The colour scenes run backwards and the black-and-white scenes run forwards, 22 of each, taking
  turns. They meet as a Polaroid develops.
- The Travel Inn in Tujunga, California, repainted, played the Discount Inn, inside and out.
- To sell it, the makers mailed Polaroids to strangers: a bloody, shirtless Leonard pointing at a
  bare spot on his chest.
- Premiered at Venice in September 2000. Two Oscar nominations: Original Screenplay and Film
  Editing.
- What he felt: July 16, on Peacock. His first perfect score: 5.0 when five was the top, 10.0 when
  the wall moved to ten. Dunkirk tied it in October. The night his movie friend got the name
  Leonard.

**The sound (synthesised only, no recorded film audio):**
- Arrival bus: dry wind, cicadas in the heat, a far freeway hush, the Jaguar's engine ticking as
  it cools (slowing over a minute, then starting again), the sheet flapping in the high window, a
  fly passing, a car going by on the road.
- Room bus: the AC unit's hum and rattle, traffic hush through the window, a low drone, and now
  and then a swell played backwards (it rises to a sudden stop); the phone rings now and then
  (twice, then stops). The line when you lift the handset.
- Event: the Polaroid motor whirr, a pad that resolves cold to warm as the colour comes up, then
  falls away as it drains; the one ring at the end.
- Captions per sound, as `audio.captions` expects.

Text surfaces in the Room (target 12, cast cards not counted): Sammy's file tab (1), the licence
(1), fact 6 (1), the phone's lines (1), the game card (1), the mirror line (1), the HouseNote
(1), his words (4). Eleven. The Polaroid names on the people are part of the cast cards. The
Bible's cover and the TV's brand are livery, not text surfaces.

## Facts to check before copy ships

Checked by the lead 2026-12-06 against the Wikipedia article (plot, film structure, development,
filming, release, cast), Wikiquote (the phone lines, the mirror line, the kicker) and the TMDB
stills (the cars and the XJ8 badge, the tattoo wording, both motel rooms): the warehouse as the
place of both killings, Teddy's full name, Natalie as a bartender and Jimmy Grantz, Dodd and the
drive out of town, the licence, the burned photographs, Jimmy's car, the 22 and 22 with the
Polaroid transition, the Travel Inn in Tujunga, the Polaroid mail-out, the road trip in July
1996, 25 days, Venice on September 5, 2000, the two nominations, every fate above. "Ferdy's" is
the bar in Wikipedia's filming section; it is not used on any surface.

Not on any surface because no source confirmed it: room numbers, the Polaroid captions he writes
on Teddy and Natalie, the money in the trunk, where on his body each tattoo sits, the
electrified-objects test, the care home shot of Sammy. Anything a builder wants to add that is
not here is `TODO(lead)`.
