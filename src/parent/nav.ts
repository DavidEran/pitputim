import { useState } from 'react'
import type { ParentData } from './data'

/** The pages of the parent area. */
export type Page =
  | { name: 'menu' }
  | { name: 'sets' }
  | { name: 'set'; id: string }
  /** Without a set, a new one is created when cards are added. */
  | { name: 'library'; setId?: string }
  | { name: 'photo'; setId?: string }
  | { name: 'crop'; imageId: string }
  | { name: 'known'; wordIds: string[] }
  /** 'back' returns to the page before, and otherwise the parent is asked to play. `at`: the word to start from. */
  | { name: 'record'; wordIds: string[]; then?: 'back'; at?: number }
  | { name: 'ready' }
  | { name: 'word'; id: string }
  | { name: 'recap' }
  | { name: 'heard' }
  | { name: 'progress' }
  | { name: 'settings' }
  | { name: 'backup' }
  | { name: 'guide' }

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
