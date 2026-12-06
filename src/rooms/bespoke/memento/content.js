// MEMENTO: every string the room shows, and nothing the film sheet
// (docs/films/memento.md) does not say. Pure data, no imports, so ?text
// (TextMode.jsx) can read it without three.js.
//
// No em or en dashes, no emojis. His words are verbatim from the sheet;
// nothing of his is paraphrased.

export const FILM = {
  title: 'Memento',
  year: 2000,
  // for ?text: "Inside the room: <place>, <when>"
  place: "Leonard's room at the Discount Inn",
  when: 'where every black-and-white scene happens',
}

// The arrival card: black, the whirr of a Polaroid ejecting a print, the
// print in the black with its picture fading to white, the film's own last
// line as the kicker and the title in black marker caps on the print's
// bottom border.
export const ARRIVAL_CARD = {
  kicker: 'Now... where was I?',
  title: 'MEMENTO',
  ink: '#141312',
}

// Livery on the two cars (badges, not text surfaces). The sheet names both
// cars; the XJ8 badge is checked against the stills.
export const BADGES = {
  chevrolet: 'CHEVROLET',
  jaguar: 'JAGUAR',
  xj8: 'XJ8',
}

// ------------------------------------------------------------ the plot
// Two strands meeting at the table. Objects in story order from the door; `id`
// is internal, `what` is for ?text and for anyone reading the code. Nothing
// along the strands carries a caption.
export const STRANDS = {
  left: {
    name: 'Black-and-white, forwards',
    where: 'the bed wall, door to table',
    objects: [
      { id: 'sammy', what: "Sammy Jankis' claim file (Leonard tested Sammy, found he could not learn by repetition, and denied the claim)" },
      { id: 'phone', what: 'the phone on the near nightstand (the unknown caller he talks to through the whole strand)' },
      { id: 'insulin', what: 'the insulin kit, a vial and a syringe (Mrs. Jankis asked Sammy for her shots again and again; the overdose)' },
      { id: 'polaroid', what: 'the blank Polaroid at the table (Teddy sends him to the warehouse; he kills Jimmy and photographs him)' },
    ],
  },
  right: {
    name: 'Colour, backwards',
    where: 'the dresser wall, door to table',
    objects: [
      { id: 'gun', what: 'the gun near the door (he shoots Teddy at the warehouse)' },
      { id: 'licence', what: "a photocopied driver's licence for JOHN EDWARD GAMMELL with Teddy's face (Natalie runs the plate; it is Teddy's full name)" },
      { id: 'dodd', what: 'a hotel room key on a plastic fob (Leonard ambushes Dodd in his hotel room; he and Teddy drive him out of town at gunpoint)' },
      { id: 'coaster', what: "Natalie's beer coaster with a folded note on it (a note in his clothes sends him to her bar; she mistakes him for Jimmy)" },
      { id: 'fact6', what: 'fact 6, framed beside a tattoo machine (he has the licence plate tattooed)' },
      { id: 'jimmy', what: "Jimmy's suit over the chair, the two burned photographs in the ashtray and the car key (he swaps clothes with Jimmy, burns the photographs, and drives off in Jimmy's car)" },
    ],
  },
}

// Sammy's file: the tab, the only words on it you can read.
export const SAMMY_TAB = 'SAMMY JANKIS'
// The licence: the name on it. The face is Teddy's (cast 532).
export const LICENCE_NAME = 'JOHN EDWARD GAMMELL'
export const LICENCE_FACE = 532

// ------------------------------------------------------------ the people
// Thirteen Polaroids on the spread. `name` is what he has written on the
// border; the card shows the face (cast id), the character, the actor, who
// they are and the fate line, only where the sheet gives them.
export const PEOPLE = [
  { name: 'Leonard Shelby', character: 'Leonard Shelby', cast: 529, actor: 'Guy Pearce', who: 'A former insurance investigator who cannot make new memories.', fate: 'Shoots Teddy at the warehouse, believing he has found John G.' },
  { name: 'Natalie', character: 'Natalie', cast: 530, actor: 'Carrie-Anne Moss', who: "A bartender, Jimmy's girlfriend.", fate: "Uses Leonard against Dodd, then out of pity runs the plate that gives him Teddy's name." },
  { name: 'Teddy', character: 'Teddy, John Edward Gammell', cast: 532, actor: 'Joe Pantoliano', who: "An undercover cop who has used Leonard's hunt for his own ends.", fate: 'Shot by Leonard at the warehouse.' },
  { name: 'Jimmy Grantz', character: 'Jimmy Grantz', cast: 544, actor: 'Larry Holden', who: "Natalie's boyfriend.", fate: 'Strangled by Leonard at the warehouse; whispers "Sammy".' },
  { name: 'Catherine Shelby', character: 'Catherine Shelby', cast: 536, actor: 'Jorja Fox', who: '', fate: 'Per Teddy, she survived the attack. She was diabetic, and Leonard gave her the overdose.' },
  { name: 'Sammy Jankis', character: 'Sammy Jankis', cast: 537, actor: 'Stephen Tobolowsky', who: 'An amnesiac whose insurance claim Leonard denied.', fate: "Per Teddy, Leonard folded his own story into Sammy's." },
  { name: 'Mrs. Jankis', character: 'Mrs. Jankis', cast: 538, actor: 'Harriet Sansom Harris', who: '', fate: "Asked Sammy for her insulin shots again and again, hoping he would remember. The overdose killed her, in Leonard's telling." },
  { name: 'Dodd', character: 'Dodd', cast: 540, actor: 'Callum Keith Rennie', who: "Jimmy's associate, after the money Jimmy took.", fate: 'Driven out of town at gunpoint.' },
  { name: 'Burt', character: 'Burt', cast: 534, actor: 'Mark Boone Junior', who: "The Discount Inn's desk clerk.", fate: '' },
  { name: 'Doctor', character: 'Doctor', cast: 539, actor: 'Thomas Lennon', who: '', fate: '' },
  { name: 'Blonde', character: 'Blonde', cast: 542, actor: 'Kimberly Campbell', who: '', fate: '' },
  { name: 'Tattooist', character: 'Tattooist', cast: 543, actor: 'Marianne Muellerleile', who: '', fate: '' },
  { name: 'Waiter', character: 'Waiter', cast: 535, actor: 'Russ Fega', who: '', fate: '' },
]

// ------------------------------------------------------------ the objects
// The phone: lift the handset and the line opens, and his three lines come up
// as captions (Wikiquote, Leonard on the phone in the black-and-white strand).
export const PHONE_LINES = [
  "You said we talked before. I don't remember that.",
  "I remember everything up until my injury. I just can't make new memories.",
  "Sammy's story helps me understand my own situation.",
]

// ------------------------------------------------------------ the game
// Story Order, on the vanity counter. Five dealt from these thirteen, in the
// order they happen in the story (the lead's list, from the Wikipedia plot).
export const GAME = {
  title: 'Story Order',
  pool: [
    'Leonard tells an unknown caller about Sammy Jankis',
    'Teddy sends Leonard to an abandoned warehouse',
    'Leonard strangles Jimmy and photographs him',
    'Teddy tells Leonard what really happened to his wife',
    'Leonard burns the two photographs',
    "Leonard drives off in Jimmy's car",
    'Leonard has a licence plate tattooed',
    'Natalie mistakes Leonard for Jimmy',
    'Natalie blames her bruises on Dodd',
    'Dodd tries to shoot Leonard',
    'Leonard and Teddy drive Dodd out of town',
    "Natalie gives Leonard John Edward Gammell's licence",
    'Leonard shoots Teddy at the warehouse',
  ],
}

// ------------------------------------------------------------ his words
// Verbatim, in his marker hand, where the sheet puts them. The first two are
// his hot take; the last two are the wall panel's "more from the chat" lines
// labelled Dixon.
export const WORDS = {
  event: 'MY GOD WHAT THE FUCKKKKK BRO',
  notepad: 'this has been my favorite thus far. it deserves the 5.0 and everything else should be lowered a percentage',
  licence: 'the whole thing was a fucking set up bullshittery for lenny',
  insulin: 'right here right now i think leonard killed her and invented the story to protect his brain. very much life of pi coded',
}

// The mirror: Leonard's line from the closing monologue (Wikiquote).
export const MIRROR_LINE = 'We all need mirrors to remind ourselves who we are.'

// ------------------------------------------------------------ the record
// House lights up: the note on the back of the door, where a motel pins its
// rate card. What was real and what was made, only these facts.
export const RECORD_LABEL = 'HOUSE LIGHTS'
export const RECORD = [
  'Based on "Memento Mori", a short story by Jonathan Nolan, the director\'s brother. He pitched it on a road trip from Chicago to Los Angeles in July 1996.',
  'Shot in 25 days in 1999.',
  'The colour scenes run backwards and the black-and-white scenes run forwards, 22 of each, taking turns. They meet as a Polaroid develops.',
  'The Travel Inn in Tujunga, California, repainted, played the Discount Inn, inside and out.',
  'To sell it, the makers mailed Polaroids to strangers: a bloody, shirtless Leonard pointing at a bare spot on his chest.',
  'Premiered at Venice in September 2000. Two Oscar nominations: Original Screenplay and Film Editing.',
  'What he felt: July 16, on Peacock. His first perfect score: 5.0 when five was the top, 10.0 when the wall moved to ten. Dunkirk tied it in October. The night his movie friend got the name Leonard.',
]

// ------------------------------------------------------------ the text budget
// Every text surface in the Room (cast cards are not counted; the Bible's
// cover and the TV's brand are livery). The check holds this to twelve.
export const TEXT_SURFACES = [
  "Sammy's file tab",
  'the licence',
  'fact 6',
  "the phone's lines",
  'the game card',
  'the mirror line',
  'the house note',
  'his words: the event Polaroid',
  'his words: the notepad',
  'his words: the back of the licence',
  'his words: the slip under the insulin kit',
]

// ------------------------------------------------------------ ?text
// TextMode.jsx renders a room's CHAPTERS, CHARACTERS and HISTORY. For this
// room the chapters are the two strands, each with its objects in order.
export const CHAPTERS_HEADING = 'The two strands'
export const CHAPTERS = [STRANDS.left, STRANDS.right].map((s, i) => ({
  n: i + 1,
  title: s.name,
  where: s.where,
  when: i === 0 ? 'the start of the story, told forwards' : 'the end of the story, told backwards',
  recap: s.objects.map((o) => o.what).join(', ') + '. They meet at the table, where a Polaroid develops.',
}))
export const CHARACTERS = PEOPLE.map((p) => ({
  id: p.name, cast: p.cast, actor: p.actor, name: p.character, who: p.who, fate: p.fate,
}))
export const HISTORY = RECORD
