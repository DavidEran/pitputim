import { useState } from 'react'
import type { ParentData } from './data'

/** Where new cards go: to a set that is there, or to a new one, which is created when they are added. */
export interface Target {
  setId?: string
  setName?: string
}

/** What the progress page shows. */
export type ProgressTab = 'summary' | 'words' | 'journal'

/** The pages of the parent area. */
export type Page =
  | { name: 'menu' }
  | { name: 'sets' }
  | { name: 'set'; id: string }
  | { name: 'new-set' }
  | ({ name: 'library' } & Target)
  /** With the photos that were added here, so they are still there after a visit to another page. */
  | ({ name: 'photo'; wordIds?: string[] } & Target)
  | ({ name: 'existing' } & Target)
  | { name: 'crop'; imageId: string }
  /** Cutting the photos that are already in a set. */
  | { name: 'cut'; setId: string }
  /** Without words: all the words in play. */
  | { name: 'known'; wordIds?: string[] }
  /** 'back' returns to the page before, and otherwise the parent is asked to play. `at`: the word to start from. */
  | { name: 'record'; wordIds: string[]; then?: 'back'; at?: number }
  | { name: 'ready' }
  | { name: 'word'; id: string }
  | { name: 'progress'; tab?: ProgressTab }
  | { name: 'said'; dayKey: string }
  | { name: 'children' }
  /** Without an id: a new child. */
  | { name: 'child'; id?: string }
  | { name: 'avatar'; id: string }
  | { name: 'settings' }
  | { name: 'backup' }

export interface Nav {
  open(page: Page): void
  /** Goes on to a page in place of this one. */
  swap(page: Page): void
  back(): void
  /** Back to the child's main screen. */
  exit(): void
  /** After adding cards: on to marking the known words and recording, straight to recording, or to the set. */
  added(setId: string, wordIds: string[], then?: 'known' | 'record' | 'later'): void
  /** Runs a change, and shows the parent if it failed. */
  attempt(work: () => Promise<unknown>): void
}

export interface PageProps {
  data: ParentData
  nav: Nav
}

/** For a change that must not run twice: whether it is under way, and a way to start it. A second tap does nothing. */
export function useWork(nav: Pick<Nav, 'attempt'>): [boolean, (task: () => Promise<void>) => void] {
  const [busy, setBusy] = useState(false)
  const work = (task: () => Promise<void>) => {
    if (busy) return
    setBusy(true)
    nav.attempt(() => task().finally(() => setBusy(false)))
  }
  return [busy, work]
}
