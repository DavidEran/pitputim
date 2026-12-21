import { useEffect, useRef, useState } from 'react'
import { audio } from '../../audio/audio'
import { hebrewVoices, loadVoices, type SpeakResult, type VoiceLike } from '../../audio/speech'
import { useCheck } from '../useDiagnostics'

/** Pairs to compare: without niqqud, then with it (spec §4.1). */
const PHRASES: string[][] = [
  ['לקנח', 'לְקַנֵּחַ'],
  ['תורך', 'תּוֹרְךָ', 'תּוֹרֵךְ'],
  ['עצום עיניים', 'עֲצוֹם עֵינַיִם', 'עִצְמִי עֵינַיִם'],
  ['כל הכבוד! מה עושים פה?'],
]
const ALL_PHRASES = PHRASES.flat()

/** The pause between phrases in "play all", so no phrase interrupts another. */
const SEQUENCE_PAUSE_MS = 600

function describeVoice(v: VoiceLike): string {
  return `${v.name} (${v.lang}, ${v.localService ? 'local' : 'remote'})`
}

function describeSpeak(r: SpeakResult, voice: string, inSequence: boolean): string {
  const parts = [`${r.outcome} ${r.ms} ms`, `voice ${voice}`]
  if (r.waitedMs > 0) parts.push(`waited ${r.waitedMs} ms`)
  if (r.error) parts.push(r.error)
  if (inSequence) parts.push('in sequence')
  return parts.join(', ')
}

/** Check a: Hebrew TTS. Every attempt gets its own numbered fact, so drops show up. */
export function TtsCheck() {
  const { result, setFacts } = useCheck('a')
  const [voices, setVoices] = useState<VoiceLike[] | null>(null)
  const [voiceURI, setVoiceURI] = useState('')
  const [progress, setProgress] = useState('')
  const attempts = useRef(Object.keys(result.facts).filter((key) => /^say\d+ /.test(key)).length)

  useEffect(() => {
    const synth = audio.synth()
    if (!synth) {
      setVoices([])
      setFacts({ voices: 'speechSynthesis unavailable' })
      return
    }
    let alive = true
    loadVoices(synth).then((all) => {
      if (!alive) return
      const hebrew = hebrewVoices(all)
      setVoices(hebrew)
      setFacts({
        voices: String(all.length),
        hebrewVoices: hebrew.length ? hebrew.map(describeVoice).join('; ') : 'none',
      })
    })
    return () => {
      alive = false
    }
  }, [setFacts])

  async function say(text: string, inSequence = false) {
    const n = ++attempts.current
    const voice = voices?.find((v) => v.voiceURI === voiceURI)?.name ?? 'default'
    const r = await audio.speak(text, { voiceURI: voiceURI || undefined })
    setFacts({ [`say${n} ${text}`]: describeSpeak(r, voice, inSequence) })
  }

  async function sayAll() {
    for (const [i, text] of ALL_PHRASES.entries()) {
      setProgress(`${i + 1} מתוך ${ALL_PHRASES.length}`)
      await say(text, true)
      await new Promise((resolve) => setTimeout(resolve, SEQUENCE_PAUSE_MS))
    }
    setProgress('')
  }

  if (voices === null) return <p className="hint">טוען קולות…</p>

  const running = progress !== ''
  return (
    <>
      {voices.length === 0 ? (
        <p className="hint">
          לא נמצא קול עברי. אפשר להוריד אחד: הגדרות ← נגישות ← תוכן מדובר ← קולות ← עברית. אחרי
          ההורדה פתחו את האפליקציה מחדש.
        </p>
      ) : (
        <label className="inline-field">
          קול:
          <select value={voiceURI} disabled={running} onChange={(e) => setVoiceURI(e.target.value)}>
            <option value="">ברירת מחדל</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {describeVoice(v)}
              </option>
            ))}
          </select>
        </label>
      )}
      <button type="button" className="button primary" disabled={running} onClick={sayAll}>
        {running ? `משמיעים… ${progress}` : '▶ השמעת כל המילים ברצף'}
      </button>
      <div className="phrase-grid">
        {PHRASES.map((group) => (
          <div key={group[0]} className="phrase-group">
            {group.map((text) => (
              <button
                key={text}
                type="button"
                className="button"
                disabled={running}
                onClick={() => void say(text)}
              >
                ▶ {text}
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}
