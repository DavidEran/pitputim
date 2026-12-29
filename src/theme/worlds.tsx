import type { ComponentType } from 'react'
import type { RacerId, WorldId } from '../db/types'
import type { RacerProps } from './paint'
import { Ball, Dino, Dolphin, Hero, Lion, Rocket, Unicorn } from './Racers'
import { Truck, TruckFromAbove } from './Truck'
import { FireTruck, FireTruckFromAbove, Helicopter, Plane, PlaneFromAbove, Tractor, TractorFromAbove } from './Vehicles'

/** What a child is into (spec §12): the racers, the stickers and the celebration. */
export interface World {
  name: string
  stickers: string[]
  /** Falls with the confetti. */
  party: string[]
}

export const WORLDS: Record<WorldId, World> = {
  vehicles: {
    name: 'כלי רכב',
    stickers: ['🚛', '🚚', '🚜', '🚒', '🚌', '🚑', '🚓', '🏎️', '🚗', '🚂', '🚁', '✈️', '⛵', '🚲', '🏍️', '🚧'],
    party: ['🚗', '⭐', '🚦'],
  },
  space: {
    name: 'חלל ורקטות',
    stickers: ['🚀', '🛸', '🪐', '🌍', '🌙', '⭐', '🌟', '☄️', '👽', '👾', '🤖', '👩‍🚀', '👨‍🚀', '🛰️', '🔭', '🌌'],
    party: ['⭐', '🪐', '🌟'],
  },
  heroes: {
    name: 'גיבורי על',
    stickers: ['🦸', '🦸‍♀️', '🦸‍♂️', '⚡', '💥', '🛡️', '💪', '🌟', '🔥', '🏙️', '🥇', '🦅'],
    party: ['⚡', '💥', '⭐'],
  },
  animals: {
    name: 'חיות',
    stickers: ['🦁', '🐯', '🐻', '🐼', '🐶', '🐱', '🐰', '🦊', '🐸', '🐵', '🐧', '🦉', '🐢', '🦋', '🐞', '🐘', '🦒', '🐴'],
    party: ['🐾', '🦋', '🌿'],
  },
  dinosaurs: {
    name: 'דינוזאורים',
    stickers: ['🦕', '🦖', '🥚', '🌋', '🦴', '🐊', '🦎', '🌴', '🌿', '🪨', '🐾', '🐉'],
    party: ['🦴', '🌿', '🥚'],
  },
  fairy: {
    name: 'נסיכות ופיות',
    stickers: ['🦄', '👸', '🤴', '🧚', '🧚‍♀️', '🧜‍♀️', '👑', '🏰', '🌈', '💎', '🪄', '🌸', '💖', '🎀'],
    party: ['💖', '✨', '🌸'],
  },
  sea: {
    name: 'ים',
    stickers: ['🐬', '🐳', '🐙', '🐠', '🐟', '🐡', '🦈', '🦀', '🐚', '🦑', '🪼', '🦭', '🏖️', '⛵', '🌊'],
    party: ['🫧', '🐠', '🐚'],
  },
  sport: {
    name: 'ספורט ומוזיקה',
    stickers: ['⚽', '🏀', '🎾', '🏐', '🏆', '🥇', '🛹', '🛼', '🥁', '🎸', '🎹', '🎺', '🎤', '🎵', '🥋'],
    party: ['⚽', '🎵', '🏆'],
  },
}

/** Who moves along with the child, on the way through every game. */
export interface Character {
  name: string
  world: WorldId
  /** From the side, facing left. */
  Racer: ComponentType<RacerProps>
  /** On the way up in the race: a car heads where the road goes. Without it the racer itself goes up: see `turned`. */
  Climber?: ComponentType<RacerProps>
  /** How it gets around: see the styles. */
  moves: 'drive' | 'fly' | 'hover' | 'hop' | 'swim' | 'roll'
  /** The top of its head, for a crown: x, y and a turn. */
  head: [number, number, number]
}

export const RACERS: Record<RacerId, Character> = {
  vehicles: { name: 'משאית זבל', world: 'vehicles', Racer: Truck, Climber: TruckFromAbove, moves: 'drive', head: [86, 54, 0] },
  fire: { name: 'כבאית', world: 'vehicles', Racer: FireTruck, Climber: FireTruckFromAbove, moves: 'drive', head: [84, 54, 0] },
  helicopter: { name: 'מסוק', world: 'vehicles', Racer: Helicopter, moves: 'hover', head: [167, 24, 0] },
  plane: { name: 'מטוס', world: 'vehicles', Racer: Plane, Climber: PlaneFromAbove, moves: 'fly', head: [132, 92, -4] },
  tractor: { name: 'טרקטור', world: 'vehicles', Racer: Tractor, Climber: TractorFromAbove, moves: 'drive', head: [256, 30, 0] },
  space: { name: 'חללית', world: 'space', Racer: Rocket, moves: 'fly', head: [176, 58, -4] },
  heroes: { name: 'גיבור על', world: 'heroes', Racer: Hero, moves: 'fly', head: [152, 40, 0] },
  animals: { name: 'אריה', world: 'animals', Racer: Lion, moves: 'hop', head: [113, 36, 0] },
  dinosaurs: { name: 'דינוזאור', world: 'dinosaurs', Racer: Dino, moves: 'hop', head: [98, 26, 6] },
  fairy: { name: 'חד קרן', world: 'fairy', Racer: Unicorn, moves: 'hop', head: [152, 44, 20] },
  sea: { name: 'דולפין', world: 'sea', Racer: Dolphin, moves: 'swim', head: [126, 82, -18] },
  sport: { name: 'כדור', world: 'sport', Racer: Ball, moves: 'roll', head: [200, 34, 0] },
}

export const RACER_IDS = Object.keys(RACERS) as RacerId[]

/** The racers of these worlds, in the order of the worlds. */
export const racersIn = (worlds: WorldId[]): RacerId[] => worlds.flatMap((w) => RACER_IDS.filter((id) => RACERS[id].world === w))

/** Goes up nose first: it flies, swims or rolls, and has no drawing for the way up. */
export const turned = ({ Climber, moves }: Character): boolean => !Climber && (moves === 'fly' || moves === 'swim' || moves === 'roll')

export function RacerArt({ racer, ...props }: { racer: RacerId } & RacerProps) {
  const { Racer } = RACERS[racer]
  return <Racer {...props} />
}
