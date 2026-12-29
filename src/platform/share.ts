export type ShareOutcome = 'shared' | 'cancelled' | 'failed'

/** What a rejected navigator.share() means. */
export function classifyShareError(err: unknown): ShareOutcome {
  const name = typeof err === 'object' && err !== null ? (err as { name?: unknown }).name : undefined
  return name === 'AbortError' ? 'cancelled' : 'failed'
}

export const canShareFile = (file: File): boolean =>
  typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }) === true

/** Opens the share sheet. Must be called straight from a tap. */
export async function shareFile(file: File): Promise<ShareOutcome> {
  try {
    await navigator.share({ files: [file] })
    return 'shared'
  } catch (e) {
    return classifyShareError(e)
  }
}
