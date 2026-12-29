import list from '../../art/cards.json'
import type { Category, VerbForm, WordKind } from '../db/types'

/** The ready-made drawings that ship with the app (spec §10.1). */
export interface LibraryCard {
  id: string
  label: string
  category: Category
  /** The id of the opposite adjective. */
  opposite?: string
  /** Verbs come in two forms, which share `verb`. */
  verb?: string
  form?: VerbForm
  /** Nouns. */
  kind?: WordKind
}

export const LIBRARY = list as LibraryCard[]

const files = import.meta.glob<string>('../../art/cards/*.svg', { query: '?url', import: 'default', eager: true })

export const libraryUrl = (id: string): string => files[`../../art/cards/${id}.svg`]
