import type { WordKind } from '../db/types'

/** What things belong to: the sign on the basket, and its name for the parents. */
export const KINDS: Record<WordKind, { name: string; sign: string }> = {
  animals: { name: 'חיות', sign: '🐾' },
  food: { name: 'אוכל ושתייה', sign: '🥪' },
  dishes: { name: 'כלי אוכל', sign: '🍽️' },
  clothes: { name: 'בגדים', sign: '👗' },
  home: { name: 'בית ורהיטים', sign: '🛋️' },
  toys: { name: 'משחקים וספרים', sign: '🧸' },
  vehicles: { name: 'כלי תחבורה', sign: '🚂' },
  nature: { name: 'צמחים וטבע', sign: '🌿' },
  body: { name: 'חלקי הגוף', sign: '✋' },
  people: { name: 'אנשים', sign: '🧑' },
  places: { name: 'מקומות', sign: '🗺️' },
  shapes: { name: 'צורות', sign: '🔷' },
}
