/** Returns a number from 0 up to 1, like Math.random. Injected, so tests can repeat a run. */
export type Rng = () => number

export const pickOne = <T>(items: readonly T[], rng: Rng): T => items[Math.floor(rng() * items.length)]

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Sorted by the numbers `keys` returns, compared left to right. Ties are in random order. */
export function sortByKeys<T>(items: readonly T[], keys: (item: T) => number[], rng: Rng): T[] {
  return shuffle(items, rng)
    .map((item) => ({ item, key: keys(item) }))
    .sort((a, b) => {
      for (let i = 0; i < a.key.length; i++) if (a.key[i] !== b.key[i]) return a.key[i] - b.key[i]
      return 0
    })
    .map((x) => x.item)
}
