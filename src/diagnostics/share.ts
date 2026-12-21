export type ShareOutcome = 'shared' | 'cancelled' | 'not-allowed' | 'unsupported' | 'failed'

/** What a failed navigator.share() means, from the error it rejected with. */
export function classifyShareError(err: unknown): ShareOutcome {
  if (err instanceof TypeError) return 'unsupported'
  const name = typeof err === 'object' && err !== null ? (err as { name?: unknown }).name : undefined
  if (name === 'AbortError') return 'cancelled'
  if (name === 'NotAllowedError') return 'not-allowed'
  return 'failed'
}
