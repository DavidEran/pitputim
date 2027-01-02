import { liveQuery } from 'dexie'
import { useEffect, useState } from 'react'
import { needsBackup } from '../backup/backup'
import { getChild, getChildren, getParentLock, loadGameData } from '../db/store'
import type { CardSet, Category, Child, Said, VerbForm, WordImage } from '../db/types'
import { buildSnapshot, fitsForm, type Snapshot, type WordInfo } from '../engine/snapshot'
import type { Stage } from '../engine/stages'

/** What the parent area shows. Read again after every change. */
export interface ParentData {
  /** The child who plays now. Everything but the cards is about this child. */
  child: Child
  children: Child[]
  /** Newest first, without the stories. */
  sets: CardSet[]
  snapshot: Snapshot
  said: Said[]
  backupDue: boolean
  /** The parent area opens only with a long press. */
  locked: boolean
}

async function loadParentData(): Promise<ParentData | undefined> {
  const [child, children] = await Promise.all([getChild(), getChildren()])
  if (!child) return undefined
  const [data, backupDue, locked] = await Promise.all([loadGameData(child.id), needsBackup(Date.now()), getParentLock()])
  return {
    child,
    children,
    sets: data.sets.filter((s) => !s.story).sort((a, b) => b.createdAt - a.createdAt),
    snapshot: buildSnapshot(data, child, Date.now()),
    said: data.said,
    backupDue,
    locked,
  }
}

/** The result of a database query, updated when the data changes. A failed query stops the screen. */
export function useLive<T>(query: () => Promise<T>, key = ''): T | undefined {
  const [state, setState] = useState<{ key: string; value?: T; error?: unknown }>({ key })
  useEffect(() => {
    const live = liveQuery(query).subscribe({
      next: (value) => setState({ key, value }),
      error: (error: unknown) => setState({ key, error }),
    })
    return () => live.unsubscribe()
    // The query changes with its key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  if (state.error) throw state.error
  return state.key === key ? state.value : undefined
}

export const useParentData = (): ParentData | undefined => useLive(loadParentData)

/** The words of a set, in the order they were added. */
export const wordsOfSet = (data: ParentData, set: CardSet): WordInfo[] => wordsById(data, set.wordIds)

export const wordsById = (data: ParentData, ids: string[]): WordInfo[] =>
  ids.map((id) => data.snapshot.info.get(id)).filter((w): w is WordInfo => w !== undefined && !w.word.hidden)

/** The photos that are still as they were taken, maybe with the table around the card. */
export const uncutPhotos = (words: WordInfo[]): { info: WordInfo; image: WordImage }[] =>
  words.flatMap((info) => info.images.filter((i) => i.source === 'photo' && i.blobId && !i.originalBlobId).map((image) => ({ info, image })))

export const allWords = (data: ParentData): WordInfo[] =>
  [...data.snapshot.info.values()].filter((w) => !w.word.hidden && !w.inStory).sort((a, b) => a.word.label.localeCompare(b.word.label, 'he'))

/** Photos can be added first and named later, but a name is a must (spec §10.1). */
export const labelOf = (info: WordInfo): string => info.word.label || 'בלי שם'

/** Can't be played yet: nobody could tell what the word is. */
export const isWaiting = ({ word }: WordInfo): boolean => !word.label && !word.audioClipId

/** Words that still need a name, or somebody who says them. */
export const unfinished = (words: WordInfo[]): WordInfo[] => words.filter((w) => !w.says || !w.word.label)

/** Words that the parent says in the games. */
export const withoutRecording = (words: WordInfo[]): WordInfo[] => words.filter((w) => !w.says)

/** The first free name: "סט 3". */
export function nextSetName(sets: CardSet[]): string {
  const names = new Set(sets.map((s) => s.name))
  let n = sets.length + 1
  while (names.has(`סט ${n}`)) n++
  return `סט ${n}`
}

export const CATEGORY_NAMES: Record<Category, string> = {
  verb: 'פועל',
  noun: 'שם עצם',
  adjective: 'שם תואר',
  sentence: 'משפט',
  other: 'אחר',
}

const STAGES: [string, string, string, string] = ['חדשה', 'מוכרת', 'נאמרת בקול', 'נאמרת גם מחוץ למשחק']

export const stageName = (stage: Stage): string => STAGES[stage]

export const FORM_NAMES: Record<VerbForm, string> = { m: 'זכר', f: 'נקבה' }

export const VERB_FORMS: { value: VerbForm | 'both'; text: string }[] = [
  { value: 'm', text: 'רק זכר' },
  { value: 'f', text: 'רק נקבה' },
  { value: 'both', text: 'גם וגם' },
]

/** Why a word stays out of this child's games even when its set is in play. */
export const outOfPlay = ({ child }: ParentData, { word, hidden }: WordInfo): string | undefined =>
  hidden ? 'מוסתרת' : fitsForm(word, child.settings.verbForms) ? undefined : `${FORM_NAMES[word.form!]}, לא במשחק`

/** "ההתקדמות של נועה", or only "התקדמות" if there is nobody to tell apart. */
export const ofChild = ({ child, children }: ParentData, title: string): string =>
  children.length > 1 && child.name ? `${title} · ${child.name}` : title

/** "3 מילים", "מילה אחת". */
export const countWords = (n: number): string => (n === 1 ? 'מילה אחת' : `${n} מילים`)

/** "3 משפטים", "משפט אחד". */
const countSentences = (n: number): string => (n === 1 ? 'משפט אחד' : `${n} משפטים`)

/** What is in a set: "8 מילים", "8 משפטים", or "5 מילים ו-3 משפטים". */
export function countCards(cards: { category: Category }[]): string {
  const sentences = cards.filter((c) => c.category === 'sentence').length
  const words = cards.length - sentences
  if (!sentences) return countWords(words)
  return words ? `${countWords(words)} ו${sentences === 1 ? '' : '-'}${countSentences(sentences)}` : countSentences(sentences)
}

/** "נבחרו 3 כרטיסיות". */
export const chosenText = (n: number): string => (n === 1 ? 'נבחרה כרטיסייה אחת' : `נבחרו ${n} כרטיסיות`)

/** The chosen ids after a tap on one of them. */
export const toggled = (chosen: string[], id: string): string[] =>
  chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id]

/** "היום", "אתמול", "לפני 5 ימים", or a date. */
export function agoText(ts: number, now: number): string {
  const day = (t: number) => new Date(new Date(t).toDateString()).getTime()
  const days = Math.round((day(now) - day(ts)) / 86_400_000)
  if (days <= 0) return 'היום'
  if (days === 1) return 'אתמול'
  if (days === 2) return 'שלשום'
  if (days <= 14) return `לפני ${days} ימים`
  return new Date(ts).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit' })
}

/** A day of the journal: "היום, יום שלישי, 5 במאי". */
export function dayText(key: string, now: number): string {
  const ts = new Date(`${key}T12:00`).getTime()
  const date = new Date(ts).toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' })
  const ago = agoText(ts, now)
  return ['היום', 'אתמול', 'שלשום'].includes(ago) ? `${ago}, ${date}` : date
}
