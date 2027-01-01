/** Runs `work` on every item, several at a time and from the last one to the first. One that fails doesn't stop the others. */
export async function inParallel<T>(items: readonly T[], atOnce: number, work: (item: T) => Promise<unknown>): Promise<void> {
  const left = [...items]
  const worker = async () => {
    while (left.length) await work(left.pop()!).catch(() => {})
  }
  await Promise.all(Array.from({ length: atOnce }, worker))
}
