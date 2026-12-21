/** The loudest sample across all channels, in dB below full scale; -Infinity for silence. */
export function peakDb(channels: ArrayLike<number>[]): number {
  let max = 0
  for (const channel of channels) {
    for (let i = 0; i < channel.length; i++) {
      const v = Math.abs(channel[i])
      if (v > max) max = v
    }
  }
  return max > 0 ? 20 * Math.log10(max) : -Infinity
}

export function formatPeak(db: number): string {
  return Number.isFinite(db) ? `${db.toFixed(1)} dB` : 'silent'
}
