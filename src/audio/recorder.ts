import { describeError } from '../platform/errors'
import { audio } from './audio'
import { peakDb } from './level'
import { normalizeSpeech } from './loudness'
import { encodeWav } from './wav'

/**
 * Microphone recording for word clips (spec §4.1). iPad Safari records AAC in
 * mp4; desktop Chrome records Opus in webm. Both decode with decodeAudioData.
 */

export const RECORDER_MIME_PREFERENCE = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'] as const

/** The longest recording of a word, and of a sentence. */
export const WORD_MAX_MS = 4000
export const SENTENCE_MAX_MS = 9000

/** Recording goes on this long after stop(), because people let go of the button while still finishing the word. */
const TAIL_MS = 300

/** Silence added after a clip, so a player that stops a moment early doesn't cut the word. */
const QUIET_END_MS = 150

/** How long to wait for the recorder's 'stop' event before using what it has. */
const STOP_WATCHDOG_MS = 2000

/** How long leveling may take before the clip is kept as recorded. */
const LEVEL_TIMEOUT_MS = 4000

/**
 * Plain microphone sound. Echo cancellation and noise suppression are for calls,
 * and are suspected of making recordings quiet on the iPad.
 */
const MIC: MediaTrackConstraints = {
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: true,
}

/** Enough for speech, and small enough to store and back up: about 190 KB for 4 s. */
const CLIP_RATE = 24000

export function pickRecorderMime(isTypeSupported: (type: string) => boolean): string | undefined {
  return RECORDER_MIME_PREFERENCE.find((type) => isTypeSupported(type))
}

/** What leveling did to a recording, in dB. */
export interface ClipLevels {
  peakDb: number
  /** The speech before the boost, or null if no speech was found. */
  speechDb: number | null
  gainDb: number
  /** The word seems to have started before the microphone was ready. */
  cutStart: boolean
}

export interface Recording {
  /** The clip to keep: leveled and trimmed, or as recorded if that failed. */
  blob: Blob
  /** What the browser recorded. */
  mime: string
  levels?: ClipLevels
  levelError?: string
  durationMs: number
  /** Every microphone track ended, so the iPad's microphone indicator turns off. */
  tracksEnded: boolean
}

export interface RecordingSession {
  /** Records a moment longer, unless recording has stopped itself, and releases the microphone. Safe to call twice. */
  stop(): Promise<Recording>
}

/** Decodes a recording, levels its speech, trims it, and encodes it as WAV. */
async function levelClip(raw: Blob): Promise<{ blob: Blob; levels: ClipLevels }> {
  const decoded = await new OfflineAudioContext(1, 1, CLIP_RATE).decodeAudioData(await raw.arrayBuffer())
  const samples = decoded.getChannelData(0)
  const { samples: out, speechDb, gainDb, cutStart } = normalizeSpeech(samples, decoded.sampleRate)
  const padded = new Float32Array(out.length + Math.round((QUIET_END_MS / 1000) * decoded.sampleRate))
  padded.set(out)
  return {
    blob: encodeWav(padded, decoded.sampleRate),
    levels: { peakDb: peakDb([samples]), speechDb, gainDb, cutStart },
  }
}

type WithAudioSession = Navigator & { audioSession?: { type: string } }

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Starts recording from the microphone. Asks for permission the first time.
 * Recording stops itself after maxMs; stop() then returns the same result.
 */
export async function startRecording(maxMs: number): Promise<RecordingSession> {
  if (typeof MediaRecorder === 'undefined') throw new Error('MediaRecorder unavailable')
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('getUserMedia unavailable')

  // The audio module sets the session to 'playback' so sound plays in silent
  // mode; capture needs 'play-and-record' while it lasts.
  const audioSession = (navigator as WithAudioSession).audioSession
  const previousType = audioSession?.type
  const restoreSession = () => {
    if (audioSession && previousType !== undefined) audioSession.type = previousType
    audio.resetContext()
  }
  if (audioSession) audioSession.type = 'play-and-record'

  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: MIC })
  } catch (e) {
    restoreSession()
    throw e
  }
  const releaseMic = (): boolean => {
    stream.getTracks().forEach((track) => track.stop())
    restoreSession()
    return stream.getTracks().every((track) => track.readyState === 'ended')
  }

  const mime = pickRecorderMime((type) => MediaRecorder.isTypeSupported(type))
  const chunks: Blob[] = []
  let recorder: MediaRecorder
  try {
    recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data)
    }
    recorder.start()
  } catch (e) {
    releaseMic()
    throw e
  }

  const startedAt = performance.now()
  let stoppedAt = startedAt
  let recorderError: unknown
  let result: Promise<Recording> | undefined
  let markStopped = () => {}
  const stopped = new Promise<void>((resolve) => {
    markStopped = resolve
  })

  const finish = (): Promise<Recording> => {
    if (!result) {
      stoppedAt = performance.now()
      clearTimeout(autoStop)
      if (recorder.state !== 'inactive') {
        try {
          recorder.stop()
        } catch (e) {
          recorderError ??= e
        }
      }
      result = Promise.race([stopped, delay(STOP_WATCHDOG_MS)]).then(async () => {
        const tracksEnded = releaseMic()
        if (recorderError) throw recorderError
        const type = recorder.mimeType || mime || ''
        const raw = new Blob(chunks, type ? { type } : undefined)
        const details = { mime: type, durationMs: Math.round(stoppedAt - startedAt), tracksEnded }
        try {
          const late = delay(LEVEL_TIMEOUT_MS).then(() => {
            throw new Error('leveling timed out')
          })
          return { ...details, ...(await Promise.race([levelClip(raw), late])) }
        } catch (e) {
          return { ...details, blob: raw, levelError: describeError(e) }
        }
      })
    }
    return result
  }

  // However recording ends (maxMs, an error, or stop()), the microphone is released.
  const finishQuietly = () => {
    finish().catch(() => {
      // The error reaches whoever calls stop().
    })
  }
  recorder.onerror = (e) => {
    recorderError ??= (e as Event & { error?: unknown }).error ?? new Error('MediaRecorder error')
  }
  recorder.onstop = () => {
    markStopped()
    finishQuietly()
  }
  const autoStop = setTimeout(finishQuietly, maxMs)

  return { stop: () => (result ? result : delay(TAIL_MS).then(finish)) }
}
