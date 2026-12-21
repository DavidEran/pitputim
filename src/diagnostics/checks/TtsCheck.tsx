import { useEffect, useState } from 'react'
import { audio } from '../../audio/audio'
import { hebrewVoices, loadVoices, type VoiceLike } from '../../audio/speech'
import { useCheck } from '../useDiagnostics'

/** Pairs to compare: without niqqud, then with it (spec §4.1). */
const PHRASES: string[][] = [
  ['לקנח', 'לְקַנֵּחַ'],
  ['תורך', 'תּוֹרְךָ', 'תּוֹרֵךְ'],
  ['עצום עיניים', 'עֲצוֹם עֵינַיִם', 'עִצְמִי עֵינַיִם'],
  ['כל הכבוד! מה עושים פה?'],
]

function describeVoice(v: VoiceLike): string {
  return `${v.name} (${v.lang}, ${v.localService ? 'local' : 'remote'})`
}

/** Check a: Hebrew TTS. */
export function TtsCheck() {
  const { setFacts } = useCheck('a')
  const [voices, setVoices] = useState<VoiceLike[] | null>(null)
  const [voiceURI, setVoiceURI] = useState('')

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

  async function say(text: string) {
    const result = await audio.speak(text, { voiceURI: voiceURI || undefined })
    const voice = voices?.find((v) => v.voiceURI === voiceURI)?.name ?? 'default'
    setFacts({
      [`say ${text}`]: `${result.outcome} ${result.ms} ms, voice ${voice}${result.error ? `, ${result.error}` : ''}`,
    })
  }

  if (voices === null) return <p className="hint">טוען קולות…</p>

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
          <select value={voiceURI} onChange={(e) => setVoiceURI(e.target.value)}>
            <option value="">ברירת מחדל</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {describeVoice(v)}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="phrase-grid">
        {PHRASES.map((group) => (
          <div key={group[0]} className="phrase-group">
            {group.map((text) => (
              <button key={text} type="button" className="button" onClick={() => say(text)}>
                ▶ {text}
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}
