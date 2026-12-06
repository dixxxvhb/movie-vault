// DUNKIRK: every string the room shows, and nothing the film sheet
// (docs/films/dunkirk.md) or the lead's ruling does not say. Pure data, no
// imports, so ?text (TextMode.jsx) can read it without three.js.
//
// No em or en dashes, no emojis. His words are verbatim from his hot take,
// placed where the sheet says; nothing of his is paraphrased.

export const FILM = {
  title: 'Dunkirk',
  year: 2017,
  // for ?text: "Inside the room: <place>, <when>"
  place: "the Moonstone, Mr. Dawson's motor yacht in the middle of the Channel",
  when: 'the hour the three timelines meet',
}

// The arrival card: black, the tick, then the film's own opening card as the
// kicker and the title in wide tracked caps, pale steel blue (palette acc).
export const ARRIVAL_CARD = {
  kicker: 'The enemy have driven the British and French armies to the sea.',
  title: 'D U N K I R K',
  color: '#9DB7C2',
}

// Lettered on her bows, her transom and the life ring (a marking, not a
// text surface).
export const BOAT_NAME = 'MOONSTONE'

// The German leaflet: a map of the pocket, and these words.
export const LEAFLET_WORDS = 'WE SURROUND YOU'

// ------------------------------------------------------------ the plot
// The three clocks. Each shelf is a timeline; its objects in film order,
// forward to aft. `shared` objects sit where two lines cross. `id`s are
// internal; nothing below but the clock names is written in the room.
export const CLOCKS = [
  { id: 'mole', name: 'THE MOLE', span: 'ONE WEEK', side: 'port' },
  { id: 'sea', name: 'THE SEA', span: 'ONE DAY', side: 'starboard' },
  { id: 'air', name: 'THE AIR', span: 'ONE HOUR', side: 'overhead' },
]

// what each object is, for ?text and for anyone reading the code; not shown
export const CLOCK_OBJECTS = {
  mole: [
    { id: 'leaflet', what: 'the leaflet' },
    { id: 'boots', what: 'a pair of boots (Gibson)' },
    { id: 'armband', what: 'a red cross armband (the stretcher onto the hospital ship)' },
    { id: 'bread', what: 'bread and jam with a tin mug (the destroyer, torpedoed at night)' },
    { id: 'plate', what: 'a hull plate with bullet holes letting light through (the beached trawler)' },
    { id: 'lifejacket', what: 'an oil-black lifejacket (the minesweeper)' },
  ],
  sea: [
    { id: 'rope', what: 'the mooring rope (Weymouth: the Navy wants the boat, Dawson takes her himself)' },
    { id: 'blanket', what: 'the blanket (the shivering soldier off the upturned hull)' },
    { id: 'step', what: "the companionway step (George's fall)" },
    { id: 'helmet', what: 'a flying helmet (Collins)', shared: 'air' },
    { id: 'lifering', what: 'the life ring (Tommy and Alex out of the oil)', shared: 'mole' },
    { id: 'clipping', what: 'the clipping (George in the local paper)' },
  ],
  air: [
    { id: 'gauge', what: "the chalked fuel gauge (Farrier's broken gauge, figures in grease pencil)" },
    { id: 'helmet', what: 'the flying helmet again', shared: 'sea' },
    { id: 'cartridge', what: 'a spent cartridge case (the dogfights over the Channel)' },
    { id: 'prop', what: 'a stopped propeller tip (the glide)' },
    { id: 'flare', what: 'a flare pistol (he burns his Spitfire on the beach)' },
  ],
  meet: { id: 'newspaper', what: "the newspaper from the train, folded to Churchill's speech" },
}

// The newspaper, open: the speech, these lines and no others. No masthead,
// no headline.
export const SPEECH =
  'we shall fight on the beaches, we shall fight on the landing grounds, we shall fight in the fields and in the streets, we shall fight in the hills; we shall never surrender'

// ------------------------------------------------------------ the people
// Dawson's log. Cards: face from vault-data cast (by TMDB id, `cast`),
// the actor's name from the same record, the fate in the sheet's words.
export const LOG = {
  title: 'MOONSTONE, persons aboard',
  lists: [
    {
      name: 'Aboard',
      people: [
        { character: 'Mr. Dawson', cast: 40900, actor: 'Mark Rylance', fate: 'sails his own boat to Dunkirk and brings them home' },
        { character: 'Peter', cast: 1765227, actor: 'Tom Glynn-Carney', fate: 'sails with his father, gets George into the paper' },
        { character: 'George', cast: 1290466, actor: 'Barry Keoghan', fate: 'hurt below deck in the struggle, dies, remembered in the paper as a hero' },
        { character: 'Shivering Soldier', cast: 2037, actor: 'Cillian Murphy', fate: 'pulled off an upturned hull, will not go back, lives' },
        { character: 'Collins', cast: 1334638, actor: 'Jack Lowden', fate: 'ditches, Peter breaks his canopy, saved' },
        { character: 'Tommy', cast: 1687041, actor: 'Fionn Whitehead', fate: 'a week of trying to leave, home by train, reads the speech' },
        { character: 'Alex', cast: 1052109, actor: 'Harry Styles', fate: 'home by train, braced to be jeered and cheered instead', words: 'alex' },
      ],
    },
    {
      name: 'Seen from the boat',
      people: [
        { character: 'Farrier', cast: 2524, actor: 'Tom Hardy', fate: 'glides with no fuel, shoots down the bomber over the Mole, lands on the beach, burns his plane, taken prisoner' },
        { character: 'Commander Bolton', cast: 11181, actor: 'Kenneth Branagh', fate: 'stays on the Mole for the French' },
        { character: 'Colonel Winnant', cast: 19655, actor: "James D'Arcy", fate: '' },
        { character: 'Gibson', cast: 145143, actor: 'Aneurin Barnard', fate: 'a French soldier in a British uniform, drowns when the trawler goes down' },
      ],
    },
  ],
}

// ------------------------------------------------------------ the game
export const GAME = {
  title: 'Three Clocks',
  moments: [
    { text: 'Tommy and Gibson carry a stretcher onto the hospital ship', clock: 'mole' },
    { text: 'The destroyer is torpedoed at night', clock: 'mole' },
    { text: 'The trawler fills with water', clock: 'mole' },
    { text: 'Dawson takes the Moonstone before the Navy can', clock: 'sea' },
    { text: 'They pull a shivering soldier off an upturned hull', clock: 'sea' },
    { text: 'George falls below deck', clock: 'sea' },
    { text: 'Farrier chalks his fuel gauge', clock: 'air' },
    { text: 'Farrier glides with his engine dead', clock: 'air' },
    { text: 'Farrier burns his Spitfire on the beach', clock: 'air' },
  ],
}

// ------------------------------------------------------------ his words
// Verbatim from his hot take, each where the sheet puts it.
export const WORDS = {
  chart: 'wow wow wow woah woah woah jesus fucking christ what a movie. that man is a goddamn genius. still so mindblown honestly.',
  stern: 'and how did i cry like 3 times?!',
  alex: 'and harry fucking styles!?',
  meet: 'the timelines slowly starting to blend and make sense was just like watching a horrific but stunning mona lisa being painted.',
  bow: 'the little boats',
  blanket: 'the blind man saying just surviving was enough',
  newspaper: 'the final speech obvi hello churchill',
}

// ------------------------------------------------------------ the record
// House lights up: what was real and what was made. Only these facts.
// the note's label is the kit's own (kit/notes.jsx HouseNote), the same in every room
export const RECORD_LABEL = 'HOUSE LIGHTS'
export const RECORD = [
  'Operation Dynamo ran 26 May to 4 June 1940; 338,226 men were brought off.',
  'The little ships were civilian boats that crossed to bring men off the beaches. Some of the surviving real ones sailed again in the film.',
  'The Moonstone is invented. Mr. Dawson is loosely drawn from Charles Lightoller, the senior surviving officer of the Titanic, whose yacht Sundowner brought back 127 men.',
  "The tick in the score is Nolan's own pocket watch. The rising tone is a Shepard tone, built to climb forever. The little boats arrive under Elgar's Nimrod.",
  'Churchill gave the speech in the Commons on 4 June 1940.',
  "Harry Styles' first film.",
  'What he felt: Oct 5, solo, a late Monday second feature after Frailty, finished after midnight. Cried three times. His second 10.0, tied with Memento at the top.',
]

// ------------------------------------------------------------ the text budget
// Every text surface in the Room (cast cards and the log's title page are not
// counted, the standard says so; the boat's name is a marking). The check
// script holds this to twelve.
export const TEXT_SURFACES = [
  'shelf board (the three clock names)',
  'the newspaper with the clipping',
  'the fuel gauge figures',
  'the game card',
  'the house note',
  'his words: the chart table',
  'his words: the stern rail',
  'his words: where the shelves meet',
  'his words: the bow',
  'his words: the blanket',
  'his words: the newspaper',
  'the leaflet on the Mole shelf',
]

// ------------------------------------------------------------ ?text
// TextMode.jsx renders a room's CHAPTERS, CHARACTERS and HISTORY. For this
// room the chapters are the three clocks, each with its objects in order.
export const CHAPTERS_HEADING = 'The three clocks'
export const CHAPTERS = CLOCKS.map((c, i) => ({
  n: i + 1,
  title: c.name,
  where: c.side === 'overhead' ? 'the rail overhead' : 'the ' + c.side + ' shelf',
  when: c.span.toLowerCase(),
  recap: CLOCK_OBJECTS[c.id].map((o) => o.what).join(', ') + '.',
}))
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) + '.' : '')
export const CHARACTERS = LOG.lists.flatMap((l) => l.people.map((p) => ({
  id: p.character, cast: p.cast, actor: p.actor, name: p.character, who: l.name + '.', fate: cap(p.fate),
})))
export const HISTORY = RECORD
