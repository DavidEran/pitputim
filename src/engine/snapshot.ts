import type { CardSet, Category, Child, Said, Session, Settings, Trial, VerbForm, Word, WordImage, WordMark } from '../db/types'
import { voiceOf } from '../library/voice'
import { dayKey } from './days'
import { isSelection, recentAccuracy, stageOf, type Stage } from './stages'
import { storiesOf, type StoryInfo } from './stories'

/** What the engine knows about a word at the start of a run. */
export interface WordInfo {
  word: Word
  /** The pictures that are in use. */
  images: WordImage[]
  /** Pictures that another one replaced. They can come back. */
  aside: WordImage[]
  /** The ready-made voice that fits it: the id of a card of the library (src/library/voice.ts). */
  voice?: string
  /** Who says it in the games: the family's recording or the ready-made voice. Without either, the parent does. */
  says?: 'own' | 'ready'
  trials: Trial[]
  /** Hidden for this child. */
  hidden: boolean
  /** When a parent marked the word as already known. */
  knownSince?: number
  stage: Stage
  /** Selection trials in the last 10, and how many were right on the first try. */
  n: number
  accuracy: number
  selectionsToday: number
  /** 0 if the word was never shown. */
  lastSeen: number
  /** The days on which the child said the word, and not just repeated it. */
  saidDays: number
  /** How often another word was picked for this one. */
  confusedWith: Map<string, number>
  /** Only a picture of a story, and not a card of the other games. */
  inStory: boolean
}

export interface GameData {
  sets: CardSet[]
  words: Word[]
  images: WordImage[]
  /** From here on: only this child's. */
  marks: WordMark[]
  trials: Trial[]
  sessions: Session[]
  said: Said[]
}

export interface Snapshot {
  today: string
  info: Map<string, WordInfo>
  /** The words in play that are still new. */
  current: WordInfo[]
  /** The words in play that are already known. */
  review: WordInfo[]
  /** current and review together. */
  inPlay: WordInfo[]
  stories: StoryInfo[]
  sessions: Session[]
  trials: Trial[]
  settings: Settings
}

function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const group = groups.get(key(item))
    if (group) group.push(item)
    else groups.set(key(item), [item])
  }
  return groups
}

const days = (said: Said[]): number => new Set(said.map((x) => x.dayKey)).size

/** The word a wrong answer was confused with (spec §11.2), or undefined. */
export function confusionOf(t: Trial): { target: string; chosen: string } | undefined {
  if (t.probe || t.firstTryCorrect !== false) return undefined
  if (t.kind === 'selection' && t.chosenWordId && t.chosenWordId !== t.wordId) {
    return { target: t.wordId, chosen: t.chosenWordId }
  }
  // "Yes, that's it" about the wrong picture.
  if (t.tf && !t.tf.expected && t.tf.answered) return { target: t.tf.audioWordId, chosen: t.tf.cardWordId }
  return undefined
}

/** What a parent chose for this card comes first, then the family's recording, and then the ready-made voice. */
export function soundOf(word: Word, pictures: WordImage[], { readyVoice }: Pick<Settings, 'readyVoice'>): Pick<WordInfo, 'voice' | 'says'> {
  const voice = voiceOf(word, pictures)
  const says = voice && word.prefers === 'ready' ? 'ready' : word.audioClipId ? 'own' : voice && readyVoice ? 'ready' : undefined
  return { voice, says }
}

export function buildSnapshot(data: GameData, child: Pick<Child, 'setsOff' | 'settings'>, now: number): Snapshot {
  const today = dayKey(now)
  const trials = [...data.trials].sort((a, b) => a.ts - b.ts)
  const byWord = groupBy(trials, (t) => t.wordId)
  // The newest is the last one, and stands for the card wherever there is place for one.
  const imagesByWord = groupBy([...data.images].sort((a, b) => a.createdAt - b.createdAt), (i) => i.wordId)
  const saidByWord = groupBy(data.said, (x) => x.wordId)
  const marks = new Map(data.marks.map((m) => [m.wordId, m]))
  const confusions = new Map<string, Map<string, number>>()
  for (const t of trials) {
    const c = confusionOf(t)
    if (!c) continue
    const counts = confusions.get(c.target) ?? new Map<string, number>()
    counts.set(c.chosen, (counts.get(c.chosen) ?? 0) + 1)
    confusions.set(c.target, counts)
  }

  const words = new Set(data.sets.filter((s) => !s.story).flatMap((s) => s.wordIds))
  const told = new Set(data.sets.filter((s) => s.story).flatMap((s) => s.wordIds))
  const info = new Map<string, WordInfo>()
  for (const word of data.words) {
    const own = byWord.get(word.id) ?? []
    // Repeating a word that was just heard is practice, and no sign yet that the word is remembered.
    const said = (saidByWord.get(word.id) ?? []).filter((x) => x.how !== 'repeat')
    const saidDays = days(said)
    const { knownSince, hidden = false } = marks.get(word.id) ?? {}
    const pictures = imagesByWord.get(word.id) ?? []
    info.set(word.id, {
      word,
      images: pictures.filter((i) => i.role !== 'aside'),
      aside: pictures.filter((i) => i.role === 'aside'),
      ...soundOf(word, pictures, child.settings),
      trials: own,
      hidden,
      knownSince,
      stage: stageOf({ trials: own, knownSince, saidDays, useDays: days(said.filter((x) => x.outside)) }),
      ...recentAccuracy(own),
      selectionsToday: own.filter((t) => isSelection(t) && t.dayKey === today).length,
      lastSeen: own.length ? own[own.length - 1].ts : 0,
      saidDays,
      confusedWith: confusions.get(word.id) ?? new Map(),
      inStory: told.has(word.id) && !words.has(word.id),
    })
  }

  const inPlay = wordsInPlay(data.sets, info, child)
  return {
    today,
    info,
    current: inPlay.filter((w) => w.stage === 0),
    review: inPlay.filter((w) => w.stage > 0),
    inPlay,
    stories: storiesOf(data.sets, info, data.sessions, child.setsOff),
    sessions: data.sessions,
    trials,
    settings: child.settings,
  }
}

/** Whether a child practices this form of a verb or a feeling. Every other word fits. */
export const fitsForm = (w: { category: Category; form?: VerbForm }, forms: Settings['verbForms']): boolean =>
  (w.category !== 'verb' && w.category !== 'adjective') || !w.form || forms === 'both' || w.form === forms

/** The cards of the sets that are in play, without hidden ones and verbs in the other form (spec §8.1). A story has its own game. */
function wordsInPlay(
  sets: CardSet[],
  info: Map<string, WordInfo>,
  { setsOff, settings }: Pick<Child, 'setsOff' | 'settings'>,
): WordInfo[] {
  const ids = new Set(
    [...sets]
      .sort((a, b) => b.createdAt - a.createdAt)
      .filter((s) => !s.story && !setsOff.includes(s.id))
      .flatMap((s) => s.wordIds),
  )
  return [...ids]
    .map((id) => info.get(id))
    .filter(
      (w): w is WordInfo =>
        w !== undefined &&
        !w.word.hidden &&
        !w.hidden &&
        fitsForm(w.word, settings.verbForms) &&
        // A photo waits for a name or a recording: before that, nobody can tell what the word is.
        (w.word.label !== '' || w.word.audioClipId !== undefined) &&
        w.images.some((i) => i.role === 'practice'),
    )
}
