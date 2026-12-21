/**
 * Test data for the storage and backup checks: deterministic bytes that look
 * like media (they don't compress), and a checksum to prove they came back intact.
 */

/** `size` pseudo-random bytes from xorshift32. The same seed always gives the same bytes. */
export function makePayload(size: number, seed: number): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(size)
  let x = seed | 0 || 0x9e3779b9
  for (let i = 0; i < size; i += 4) {
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    // Writes past the end of a typed array are ignored, so the last word may be partial.
    out[i] = x
    out[i + 1] = x >>> 8
    out[i + 2] = x >>> 16
    out[i + 3] = x >>> 24
  }
  return out
}

/** The SHA-256 of the bytes, as lowercase hex. */
export async function sha256Hex(data: Uint8Array | ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data as BufferSource)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}
