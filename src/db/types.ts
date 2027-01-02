/** The stored data (spec §6). IDs are UUIDs, times are epoch milliseconds, and days are local dates. */

/** A sentence is a card like a word: a picture, and what is said about it (spec §10.1). */
export type Category = 'verb' | 'noun' | 'adjective' | 'sentence' | 'other'
/** What a noun belongs to, for "what belongs where?". */
export type WordKind = 'animals' | 'food' | 'dishes' | 'clothes' | 'home' | 'toys' | 'vehicles' | 'nature' | 'body' | 'people' | 'places' | 'shapes'

export type GameId =
  | 'teach'
  | 'find'
  | 'race'
  | 'light'
  | 'bubbles'
  | 'truefalse'
  | 'missing'
  | 'peek'
  | 'memory'
  | 'sort'
  | 'puzzle'
  | 'story'

/** Scratch and reveal ended with version 1.2. What was played stays in the journal. */
export type PlayedGame = GameId | 'reveal'

/** Hebrew verbs come as "he does" and "she does". */
export type VerbForm = 'm' | 'f'

/** What a child is into: stickers, racers and celebrations come from here (src/theme/worlds.tsx). */
export const WORLD_IDS = ['vehicles', 'space', 'heroes', 'animals', 'dinosaurs', 'fairy', 'sea', 'sport'] as const
export type WorldId = (typeof WORLD_IDS)[number]

/** The places in the sticker album (art/places.json). An id is never removed: it is stored with the child. */
export const PLACE_IDS = ['city', 'build', 'night', 'sea', 'space', 'garden', 'farm', 'jungle', 'dinosaurs', 'castle', 'field', 'stage', 'room', 'snow'] as const
export type PlaceId = (typeof PLACE_IDS)[number]

/** Who moves along with the child (src/theme/worlds.tsx). The first racer of a world has the name of the world. */
export type RacerId = WorldId | 'helicopter' | 'plane' | 'fire' | 'tractor'

/** The colors of the racers (src/theme/paint.ts). */
export type Paint = 'green' | 'orange' | 'blue' | 'pink' | 'purple' | 'red'

/** The figure of the child (src/theme/Avatar.tsx). The colors stay when a hat or glasses are taken off. */
export interface AvatarLook {
  skin: 'light' | 'tan' | 'brown' | 'dark'
  hair: 'short' | 'spiky' | 'curls' | 'long' | 'pony' | 'buns'
  hairColor: 'black' | 'brown' | 'blond' | 'red'
  glasses: 'none' | 'round' | 'square' | 'sun'
  glassesColor: Cloth
  hat: 'none' | 'cap' | 'beanie' | 'helmet' | 'crown' | 'bow'
  hatColor: Cloth
  shirt: 'plain' | 'stripes' | 'star'
  shirtColor: Cloth
}
export type Cloth = 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'pink'

export interface Settings {
  verbForms: VerbForm | 'both'
  /** When Teach says a word that was met before: only after a tap, or also by itself after a few seconds. */
  teachSays: 'tap' | 'auto'
  /** How many questions a quick game has. The other games follow it: see src/engine/length.ts. */
  length: number
  findOptions: 2 | 3 | 4
  /** The child's own racers. With more than one it is another one in every game, and without a choice the first of the first world. */
  racers: RacerId[]
  /** The colors of the child and of the parent. The first race asks for them. */
  paint?: Paint
  rivalPaint?: Paint
  /** The child's side of the screen in the race. */
  raceSide: 'right' | 'left'
  /** The last choice. */
  puzzlePieces: 4 | 9 | 16
  puzzleGhost: boolean
  /** The last choice. 2 only when there are no more words. */
  memoryPairs: 2 | 3 | 6 | 8
  /** Games that a parent chose to play before the app advises it. It doesn't ask again. */
  playAnyway: GameId[]
  /** Whether the ready-made voice says a card that the family didn't record. Without it, the parent does. */
  readyVoice: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  verbForms: 'm',
  readyVoice: true,
  teachSays: 'tap',
  length: 8,
  findOptions: 3,
  raceSide: 'right',
  puzzlePieces: 4,
  puzzleGhost: true,
  memoryPairs: 3,
  playAnyway: [],
  racers: [],
}

/** Where the words of a plan come from: a scene of the day (src/library/scenes.ts), or the family's own cards. */
export type SceneId = 'meal' | 'dressing' | 'sleep' | 'garden' | 'home' | 'play' | 'street' | 'animals' | 'own'

/** What comes next in the child's language (spec §10.6). */
export type GoalId = 'understand' | 'say' | 'join' | 'tell'

export type SignId =
  | 'lost'
  | 'noReply'
  | 'noContact'
  | 'family'
  | 'meaning'
  | 'strangers'
  | 'bond'
  | 'story'
  | 'instructions'
  | 'listening'
  | 'conversation'
  | 'worry'

/** What the parent answered in "where do we start?". Every answer is saved at once. */
export interface StartAnswers {
  /** A speech-language pathologist already treats the child. */
  therapist?: boolean
  /** 5 is also older. */
  age?: 2 | 3 | 4 | 5
  /** Understands a simple request when nobody points. */
  hears?: 'yes' | 'sometimes' | 'no'
  /** How many words the longest sentence of the week had. 4 is also more. */
  longest?: 0 | 1 | 2 | 3 | 4
  signs: SignId[]
  scenes: SceneId[]
  /** What the parent thinks of a word, by its key: see src/engine/start.ts. */
  marks: Record<string, 'unsure' | 'understood' | 'said'>
  /** What the child showed in the last check. It counts more than what the parent thinks. */
  showed: Record<string, boolean>
}

/** What came out: a set of a few new words, and some that are known. The words are keys. */
export interface StartPlan {
  setId: string
  goal: GoalId
  scenes: SceneId[]
  fresh: string[]
  /** The new words that were understood from the start, so what is left to learn is to say them. */
  recall: string[]
  known: string[]
  madeAt: number
}

/** A check after some days of play. */
export interface StartCheck {
  ts: number
  /** On how many days the new words were played. */
  days: number
  /** The new words of the plan. */
  fresh: string[]
  /** Said in the check or at home, without help. */
  said: string[]
  /** A word that was new is learned when it is recognized, and one that was understood when it is said. */
  learned: string[]
  /** Words of earlier plans that were asked again, and were forgotten. */
  forgot: string[]
}

export interface Start {
  answers: StartAnswers
  plan?: StartPlan
  /** Oldest first. */
  checks: StartCheck[]
}

/** A child who plays. The cards are shared, and everything else belongs to one child. */
export interface Child {
  id: string
  name: string
  worlds: WorldId[]
  /** Sets that are out of play. A new set is in play. */
  setsOff: string[]
  createdAt: number
  settings: Settings
  /** Until there is one, the racer stands for the child. */
  avatar?: AvatarLook
  /** "Where do we start?", once a parent opened it. */
  start?: Start
  /** The pages of the sticker album, in order: a place each. Until there are any, the stickers from before 1.9 have no page either. */
  album?: PlaceId[]
}

export interface CardSet {
  id: string
  name: string
  createdAt: number
  wordIds: string[]
  /** A story of three pictures in order, and not words for the games: the id of a ready-made one (src/library/stories.ts), or 'own'. */
  story?: string
}

export interface Word {
  id: string
  label: string
  category: Category
  /** The family's recording: a StoredBlob id. */
  audioClipId?: string
  /** The ready-made voice that a parent chose for this card: the id of a card of the library. Otherwise it is that of the card with this name. */
  voice?: string
  /** What the chosen voice says, when that isn't the label. Filled in when the cards are read, and never stored. */
  also?: string
  /** What a parent wants to hear. Without a choice, the family's recording comes first. */
  prefers?: 'own' | 'ready'
  oppositeWordId?: string
  /** Verbs. Without a form, the word is in play whatever the child practices. */
  form?: VerbForm
  /** The two forms of one verb share this, and never appear in one question. */
  verb?: string
  /** Nouns. A drawing brings its own (art/cards.json), and for a photo the parent chooses. */
  kind?: WordKind
  /** Deleted, but kept for its history. */
  hidden: boolean
  createdAt: number
}

/** What one child's parent decided about a word. */
export interface WordMark {
  childId: string
  wordId: string
  /** When the word was marked as already known. */
  knownSince?: number
  /** Out of play for this child. */
  hidden?: boolean
}

export interface WordImage {
  id: string
  wordId: string
  source: 'photo' | 'library'
  /** Photos. */
  blobId?: string
  /** The photo as it was taken, if it was cropped later. */
  originalBlobId?: string
  /** Library drawings: an id in art/cards.json, which is never removed or reused. */
  libraryId?: string
  /** 'aside': another picture was put in its place. It waits, so that it can come back. */
  role: 'practice' | 'probe' | 'aside'
  createdAt: number
}

export interface StoredBlob {
  id: string
  kind: 'image' | 'audio'
  data: Blob
}

export type EndReason = 'completed' | 'time' | 'parent' | 'abandoned'

/** One run of a mini-game. */
export interface Session {
  id: string
  childId: string
  dayKey: string
  game: PlayedGame
  startedAt: number
  endedAt?: number
  activeMs?: number
  endedReason?: EndReason
  appVersion: string
  /** The story that was told, and how. Without `told` nobody got to the end. */
  story?: { setId: string; told?: ToldHow }
}

/** Whether the child told the story alone, or somebody helped. */
export type ToldHow = 'alone' | 'together'

export interface TrialOption {
  wordId: string
  imageId: string
  position: number
}

/** One thing the child did. What the parent does in Race is not stored. */
export interface Trial {
  id: string
  childId: string
  sessionId: string
  dayKey: string
  game: PlayedGame
  /** Only a selection, a word that was heard and found, shows that the word is understood. */
  kind: 'selection' | 'judgment' | 'activity'
  round?: 1 | 2
  /** The target. */
  wordId: string
  imageId: string
  probe: boolean
  options?: TrialOption[]
  chosenWordId?: string
  chosenPosition?: number
  firstTryCorrect?: boolean
  attempts?: number
  /** From the end of the most recent play of the word to the first tap. */
  responseMs?: number
  audioSource?: 'clip' | 'silent'
  replays?: number
  tf?: { cardWordId: string; audioWordId: string; expected: boolean; answered: boolean }
  puzzle?: { pieces: number; durationMs: number; helpsUsed: number; completed: boolean }
  reveal?: { durationMs: number; completed: boolean }
  /** How many of the covers were off at the first guess. */
  peek?: { uncovered: number }
  /** The baskets, and the one that was tried first. */
  sort?: { kinds: WordKind[]; chosen: WordKind }
  memory?: { pairs: number; by: 'child' | 'parent' }
  ts: number
}

/** How a word was said: on its own, after a hint such as its first sound, or right after someone said it. */
export type SaidHow = 'alone' | 'hint' | 'repeat'

/** A word the child said out loud: marked after a game, or added to the journal. */
export interface Said {
  id: string
  childId: string
  wordId: string
  dayKey: string
  ts: number
  /** The game it was said in, if it is known. */
  sessionId?: string
  /** Said in daily life, not in a game. */
  outside?: boolean
  /** Marks from before version 1.3 don't say. */
  how?: SaidHow
  note?: string
}

/** 'parent' was given by a parent. 'gift' is from before stickers had to be earned. */
export type StickerReason = 'gift' | 'perfect' | 'race' | 'set' | 'parent'

export interface StickerAward {
  id: string
  childId: string
  /** The game it was earned in. A parent also gives stickers in the album. */
  sessionId?: string
  /** The name of a picture: see src/theme/stickers.ts. */
  sticker: string
  reason: StickerReason
  /** The set that was completed. */
  setId?: string
  ts: number
  /** Where it was stuck. Until then it waits at the side of the album. */
  at?: Spot
}

/** A place on a page of the album: the middle of the sticker, as parts of the page's width and height. */
export interface Spot {
  page: number
  x: number
  y: number
}

export type Meta =
  | { key: 'lastBackupAt'; value: number }
  | { key: 'activeChild'; value: string }
  /** Whether the parent area opens only with a long press. */
  | { key: 'parentLock'; value: boolean }
