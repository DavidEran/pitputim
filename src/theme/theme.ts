/**
 * What a family's child is into (spec §12): stickers and, in later versions, other
 * vehicles. The first version ships the garbage truck, drawn in Truck.tsx.
 */
export const STICKERS = [
  '🚛', '🚚', '🚜', '🚒', '🚌', '🚑', '🚓', '🏎️', '🚗', '🚂', '🚁', '✈️', '🚀', '⛵', '🚲',
  '♻️', '🗑️', '🚧', '🔧', '⚙️', '🦺', '🧤',
  '🦁', '🐯', '🐻', '🐼', '🐶', '🐱', '🐰', '🦊', '🐸', '🐵', '🐧', '🦉', '🦄', '🐢', '🐙', '🐬', '🦋', '🐞',
  '🍎', '🍓', '🍌', '🍉', '🍦', '🍪', '🎂', '🎈', '⚽', '🏀', '🎸', '🥁', '🎨', '🌈', '⭐', '🌞', '🌻', '🍄',
] as const

/** A sticker the child doesn't have yet, or any one after the whole list is collected. */
export function nextSticker(collected: string[], rng: () => number): string {
  const missing = STICKERS.filter((s) => !collected.includes(s))
  const from = missing.length ? missing : STICKERS
  return from[Math.floor(rng() * from.length)]
}
