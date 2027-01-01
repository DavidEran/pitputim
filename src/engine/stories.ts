import type { CardSet, Session } from '../db/types'
import { OWN_ASK, STORIES, type Story } from '../library/stories'
import type { WordInfo } from './snapshot'

/** Stories of three pictures (spec §9, G12). Each is a set of its own, and its pictures are cards with a sentence. */

export const PICTURES = 3

/** The story of a set that the family made. */
export const OWN = 'own'

export interface StoryInfo extends Pick<Story, 'ask' | 'ours' | 'problem'> {
  /** The id of its set. */
  id: string
  /** The id of a ready-made story, or 'own'. */
  story: string
  name: string
  own: boolean
  /** In order. */
  pictures: WordInfo[]
  cover: WordInfo
  /** In the game of this child. */
  on: boolean
  /** Every picture has its sentence, so it can be told. */
  ready: boolean
  /** How often this child got to the end of it, and how often the child told it alone. */
  told: number
  alone: number
}

/** The stories of a child: first those of the family, the newest one first, and then the ready-made ones. */
export function storiesOf(sets: CardSet[], info: Map<string, WordInfo>, sessions: Session[], setsOff: string[]): StoryInfo[] {
  const place = (set: CardSet) => STORIES.findIndex((s) => s.id === set.story)
  return sets
    .filter((set) => set.story === OWN || place(set) >= 0)
    .sort((a, b) => place(a) - place(b) || b.createdAt - a.createdAt)
    .flatMap((set) => {
      const pictures = set.wordIds.flatMap((id) => info.get(id) ?? []).filter((w) => !w.word.hidden && w.images.length > 0)
      if (pictures.length !== PICTURES) return []
      const own = set.story === OWN
      const about = own ? { ...OWN_ASK, problem: false, cover: 0 } : STORIES[place(set)]
      const ends = sessions.filter((s) => s.story?.setId === set.id && s.story.told)
      return {
        id: set.id,
        story: set.story!,
        name: own ? set.name : STORIES[place(set)].name,
        own,
        pictures,
        cover: pictures[about.cover],
        ask: about.ask,
        ours: about.ours,
        problem: about.problem,
        on: !setsOff.includes(set.id),
        ready: pictures.every(({ word }) => word.label !== '' || word.audioClipId !== undefined),
        told: ends.length,
        alone: ends.filter((s) => s.story?.told === 'alone').length,
      }
    })
}

/** What the child can choose from. */
export const storiesInPlay = (stories: StoryInfo[]): StoryInfo[] => stories.filter((s) => s.on && s.ready)
