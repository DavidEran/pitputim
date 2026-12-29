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
  /** Other words of the library that are clearly in the picture too: a ball in "kicks". */
  shows?: string[]
}

export const LIBRARY = list as LibraryCard[]

const files = import.meta.glob<string>('../../art/cards/*.svg', { query: '?url', import: 'default', eager: true })

export const libraryUrl = (id: string): string => files[`../../art/cards/${id}.svg`]

/** Ready-made sets by topic (spec §10.1). A verb is named without its form. Every word is in one of them. */
export const TOPICS: { name: string; words: string[] }[] = [
  { name: 'שגרת היום', words: ['sleep', 'dress', 'wash_hands', 'brush_teeth', 'comb', 'eat', 'drink', 'shower'] },
  { name: 'בתנועה', words: ['walk', 'run', 'jump', 'climb', 'throw', 'catch', 'kick', 'ride', 'fall'] },
  { name: 'בגן', words: ['draw', 'cut', 'build', 'read', 'sit', 'stand', 'laugh', 'cry', 'hug'] },
  { name: 'עושים בידיים', words: ['opening', 'closing', 'push', 'pull', 'pour', 'sweep'] },
  { name: 'חלקי הגוף', words: ['hand', 'leg', 'belly', 'eye', 'ear', 'nose', 'mouth', 'hair'] },
  { name: 'חיות וטבע', words: ['dog', 'cat', 'bird', 'fish', 'cow', 'tree', 'flower'] },
  { name: 'אוכל וכלים', words: ['apple', 'banana', 'bread', 'egg', 'cheese', 'cup', 'teaspoon', 'plate'] },
  { name: 'בגדים', words: ['shirt', 'pants', 'shoe', 'sock', 'hat'] },
  { name: 'בבית', words: ['house', 'door', 'bed', 'chair', 'table', 'ball', 'book'] },
  { name: 'כלי תחבורה', words: ['car', 'bus', 'garbage', 'bicycle', 'spaceship'] },
  { name: 'הפכים: גדול, ארוך, מלא', words: ['big', 'small', 'long', 'short', 'high', 'low', 'full', 'empty', 'open', 'closed'] },
  { name: 'הפכים: נקי, חם, מהיר', words: ['clean', 'dirty', 'wet', 'dry', 'hot', 'cold', 'heavy', 'light', 'fast', 'slow'] },
]
