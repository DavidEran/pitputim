import { liveQuery } from 'dexie'
import { useEffect, useState } from 'react'
import { needsBackup } from '../backup/backup'
import { getChild, loadGameData } from '../db/store'
import type { CardSet, Category, Child, DayRecap, Gender, SpontaneousUse } from '../db/types'
import { buildSnapshot, type Snapshot, type WordInfo } from '../engine/snapshot'
import type { Stage } from '../engine/stages'

/** What the parent area shows. Read again after every change. */
export interface ParentData {
  child: Child
  /** Newest first. */
  sets: CardSet[]
  snapshot: Snapshot
  recaps: DayRecap[]
  uses: SpontaneousUse[]
  backupDue: boolean
}

async function loadParentData(): Promise<ParentData | undefined> {
  const child = await getChild()
  if (!child) return undefined
  const [data, backupDue] = await Promise.all([loadGameData(), needsBackup(Date.now())])
  return {
    child,
    sets: data.sets.sort((a, b) => b.createdAt - a.createdAt),
    snapshot: buildSnapshot(data, child.settings.practiceScope, Date.now()),
    recaps: data.recaps,
    uses: data.uses,
    backupDue,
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

/** The words of a set that are not hidden, in the order they were added. */
export const wordsOfSet = (data: ParentData, set: CardSet): WordInfo[] => wordsById(data, set.wordIds)

export const wordsById = (data: ParentData, ids: string[]): WordInfo[] =>
  ids.map((id) => data.snapshot.info.get(id)).filter((w): w is WordInfo => w !== undefined && !w.word.hidden)

export const allWords = (data: ParentData): WordInfo[] =>
  [...data.snapshot.info.values()].filter((w) => !w.word.hidden).sort((a, b) => a.word.label.localeCompare(b.word.label, 'he'))

/** Photos can be added first and named later. */
export const labelOf = (info: WordInfo): string => info.word.label || 'בלי שם'

/** Can't be played yet: nobody could tell what the word is. */
export const isWaiting = ({ word }: WordInfo): boolean => !word.label && !word.audioClipId

/** Words that still need a recording or a name. */
export const unfinished = (words: WordInfo[]): WordInfo[] => words.filter((w) => !w.word.audioClipId || !w.word.label)

export const withoutRecording = (words: WordInfo[]): WordInfo[] => words.filter((w) => !w.word.audioClipId)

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
  other: 'אחר',
}

const STAGES: Record<Gender, [string, string, string, string]> = {
  boy: ['חדשה', 'מבין', 'אומר', 'משתמש לבד'],
  girl: ['חדשה', 'מבינה', 'אומרת', 'משתמשת לבד'],
}

export const stageName = (stage: Stage, gender: Gender): string => STAGES[gender][stage]

/** "3 מילים", "מילה אחת". */
export const countWords = (n: number): string => (n === 1 ? 'מילה אחת' : `${n} מילים`)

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
