/** Encodes mono samples as a 16-bit WAV file. Samples outside -1..1 are clamped. */
export function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const dataBytes = samples.length * 2
  const view = new DataView(new ArrayBuffer(44 + dataBytes))
  const text = (at: number, value: string) => {
    for (let i = 0; i < value.length; i++) view.setUint8(at + i, value.charCodeAt(i))
  }
  text(0, 'RIFF')
  view.setUint32(4, 36 + dataBytes, true)
  text(8, 'WAVE')
  text(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  text(36, 'data')
  view.setUint32(40, dataBytes, true)
  samples.forEach((sample, i) => {
    view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, sample)) * 32767), true)
  })
  return new Blob([view.buffer as ArrayBuffer], { type: 'audio/wav' })
}

/** A sine tone that fades in over 20 ms and out over the rest, like audio.playTone. */
export function toneSamples(freq: number, ms: number, sampleRate: number, level: number): Float32Array {
  const samples = new Float32Array(Math.round((ms / 1000) * sampleRate))
  const attack = Math.round(0.02 * sampleRate)
  for (let i = 0; i < samples.length; i++) {
    const envelope = i < attack ? i / attack : Math.pow(0.001, (i - attack) / (samples.length - attack))
    samples[i] = level * envelope * Math.sin((2 * Math.PI * freq * i) / sampleRate)
  }
  return samples
}
