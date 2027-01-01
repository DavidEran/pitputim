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

/** Opens the share sheet, or copies `text` where there is none. Must be called straight from a tap. */
async function shareOrCopy(data: ShareData, text: string): Promise<ShareOutcome | 'copied'> {
  try {
    if (typeof navigator.share === 'function') {
      await navigator.share(data)
      return 'shared'
    }
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch (e) {
    return classifyShareError(e)
  }
}

/** Must be called straight from a tap. */
export async function copyText(text: string): Promise<'copied' | 'failed'> {
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}

export const shareText = (text: string): Promise<ShareOutcome | 'copied'> => shareOrCopy({ text }, text)

export const shareLink = (title: string, url: string): Promise<ShareOutcome | 'copied'> => shareOrCopy({ title, url }, url)
