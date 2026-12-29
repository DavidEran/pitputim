import type { ComponentType } from 'react'
import type { WorldId } from '../db/types'
import { PAINTS, type Paint, type RacerProps } from './paint'
import { Ball, Dino, Dolphin, Hero, Lion, Rocket, Unicorn } from './Racers'
import { Truck, TruckFromAbove } from './Truck'

/** What a child is into (spec §12): the racer, the stickers and the celebration. */
export interface World {
  name: string
  Racer: ComponentType<RacerProps>
  /** On the way up in the race: a car heads where the road goes. */
  Climber?: ComponentType<RacerProps>
  /** How the racer gets around: see the styles. */
  moves: 'drive' | 'fly' | 'hop' | 'swim' | 'roll'
  stickers: string[]
  /** Falls with the confetti. */
  party: string[]
}

export const WORLDS: Record<WorldId, World> = {
  vehicles: {
    name: 'כלי רכב',
    Racer: Truck,
    Climber: TruckFromAbove,
    moves: 'drive',
    stickers: ['🚛', '🚚', '🚜', '🚒', '🚌', '🚑', '🚓', '🏎️', '🚗', '🚂', '🚁', '✈️', '⛵', '🚲', '🏍️', '🚧'],
    party: ['🚗', '⭐', '🚦'],
  },
  space: {
    name: 'חלל ורקטות',
    Racer: Rocket,
    moves: 'fly',
    stickers: ['🚀', '🛸', '🪐', '🌍', '🌙', '⭐', '🌟', '☄️', '👽', '👾', '🤖', '👩‍🚀', '👨‍🚀', '🛰️', '🔭', '🌌'],
    party: ['⭐', '🪐', '🌟'],
  },
  heroes: {
    name: 'גיבורי על',
    Racer: Hero,
    moves: 'fly',
    stickers: ['🦸', '🦸‍♀️', '🦸‍♂️', '⚡', '💥', '🛡️', '💪', '🌟', '🔥', '🏙️', '🥇', '🦅'],
    party: ['⚡', '💥', '⭐'],
  },
  animals: {
    name: 'חיות',
    Racer: Lion,
    moves: 'hop',
    stickers: ['🦁', '🐯', '🐻', '🐼', '🐶', '🐱', '🐰', '🦊', '🐸', '🐵', '🐧', '🦉', '🐢', '🦋', '🐞', '🐘', '🦒', '🐴'],
    party: ['🐾', '🦋', '🌿'],
  },
  dinosaurs: {
    name: 'דינוזאורים',
    Racer: Dino,
    moves: 'hop',
    stickers: ['🦕', '🦖', '🥚', '🌋', '🦴', '🐊', '🦎', '🌴', '🌿', '🪨', '🐾', '🐉'],
    party: ['🦴', '🌿', '🥚'],
  },
  fairy: {
    name: 'נסיכות ופיות',
    Racer: Unicorn,
    moves: 'hop',
    stickers: ['🦄', '👸', '🤴', '🧚', '🧚‍♀️', '🧜‍♀️', '👑', '🏰', '🌈', '💎', '🪄', '🌸', '💖', '🎀'],
    party: ['💖', '✨', '🌸'],
  },
  sea: {
    name: 'ים',
    Racer: Dolphin,
    moves: 'swim',
    stickers: ['🐬', '🐳', '🐙', '🐠', '🐟', '🐡', '🦈', '🦀', '🐚', '🦑', '🪼', '🦭', '🏖️', '⛵', '🌊'],
    party: ['🫧', '🐠', '🐚'],
  },
  sport: {
    name: 'ספורט ומוזיקה',
    Racer: Ball,
    moves: 'roll',
    stickers: ['⚽', '🏀', '🎾', '🏐', '🏆', '🥇', '🛹', '🛼', '🥁', '🎸', '🎹', '🎺', '🎤', '🎵', '🥋'],
    party: ['⚽', '🎵', '🏆'],
  },
}

export const WORLD_IDS = Object.keys(WORLDS) as WorldId[]

export function WorldRacer({ world, ...props }: { world: WorldId } & RacerProps) {
  const { Racer } = WORLDS[world]
  return <Racer {...props} />
}

/** A sticker is an emoji, or a racer in one of its colors: 'art:space-blue'. */
const drawn = (world: WorldId, paint: Paint) => `art:${world}-${paint}`

export const stickersOf = (world: WorldId): string[] => [
  ...PAINTS.map((paint) => drawn(world, paint)),
  ...WORLDS[world].stickers,
]

/** The racer on a drawn sticker, or undefined for an emoji. */
export function drawingOf(sticker: string): { world: WorldId; paint: Paint } | undefined {
  const [world, paint] = sticker.startsWith('art:') ? sticker.slice(4).split('-') : []
  return WORLD_IDS.includes(world as WorldId) && PAINTS.includes(paint as Paint)
    ? { world: world as WorldId, paint: paint as Paint }
    : undefined
}

/** A sticker of the child's worlds that is still missing, or any of them after all were collected. */
export function nextSticker(collected: string[], worlds: WorldId[], rng: () => number): string {
  const all = worlds.flatMap(stickersOf)
  const missing = all.filter((s) => !collected.includes(s))
  const from = missing.length ? missing : all
  return from[Math.floor(rng() * from.length)]
}
