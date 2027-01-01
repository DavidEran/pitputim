import data from '../../art/places.json'
import type { PlaceId, RacerId, WorldId } from '../db/types'

/** The places in the sticker album (spec §12). Each page of the album is one of them. */
export interface Place {
  id: PlaceId
  name: string
  /** "לים": where the next page goes. */
  to: string
  /** Children who like this world start here. */
  world?: WorldId
  /** The racers that belong here. Without any it is the child's own ones. */
  racers: RacerId[]
  /** The pictures that belong here. */
  stickers: string[]
  /** Where things stand, from the back to the front, as parts of the page's height. */
  floor: number[]
  /** What a parent can ask while a sticker looks for its place. */
  ask: string[]
}

/** A page is full with this many. It is not a limit: more can be stuck on it. */
export const PAGE_STICKERS = 12

/** Width to height. */
export const PAGE_RATIO = 1.6

export const PLACES = data.places as Place[]

const byId = new Map(PLACES.map((p) => [p.id, p]))
export const placeOf = (id: PlaceId): Place => byId.get(id) ?? PLACES[0]

/** The places of these worlds, in their order. */
export const homesOf = (worlds: WorldId[]): Place[] => worlds.flatMap((w) => PLACES.filter((p) => p.world === w))

const SIZES: Partial<Record<string, number>> = data.sizes
const SIZE = 10

/** How wide a picture is on a page, in hundredths of the page's width. A cat is smaller than a bus. */
export const pictureWidth = (name: string): number => SIZES[name] ?? SIZE

const pages = import.meta.glob<string>('../../art/places/*.svg', { query: '?url', import: 'default', eager: true })
const pictures = import.meta.glob<string>('../../art/stickers/*.svg', { query: '?url', import: 'default', eager: true })

export const pageUrl = (id: PlaceId): string => pages[`../../art/places/${id}.svg`]
export const pictureUrl = (name: string): string | undefined => pictures[`../../art/stickers/${name}.svg`]
