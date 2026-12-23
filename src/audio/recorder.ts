import { audio } from './audio'

/**
 * Microphone recording for word clips (spec §4.1). iPad Safari records AAC in
 * mp4; desktop Chrome records Opus in webm. Both decode with decodeAudioData.
 */

export const RECORDER_MIME_PREFERENCE = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'] as const

/** The longest word recording. */
export const WORD_MAX_MS = 4000

/** How long to wait for the recorder's 'stop' event before using what it has. */
const STOP_WATCHDOG_MS = 2000

export function pickRecorderMime(isTypeSupported: (type: string) => boolean): string | undefined {
  return RECORDER_MIME_PREFERENCE.find((type) => isTypeSupported(type))
}

export interface Recording {
  blob: Blob
  mime: string
  durationMs: number
  /** Every microphone track ended, so the iPad's microphone indicator turns off. */
  tracksEnded: boolean
}

export interface RecordingSession {
  /** Stops recording, if it has not stopped itself, and releases the microphone. Safe to call twice. */
  stop(): Promise<Recording>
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

  // The audio module sets the session to 'playback' so speech plays in silent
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
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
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
      result = Promise.race([stopped, delay(STOP_WATCHDOG_MS)]).then(() => {
        const tracksEnded = releaseMic()
        if (recorderError) throw recorderError
        const type = recorder.mimeType || mime || ''
        return {
          blob: new Blob(chunks, type ? { type } : undefined),
          mime: type,
          durationMs: Math.round(stoppedAt - startedAt),
          tracksEnded,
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

  return { stop: finish }
}
