import { useEffect } from 'react'
import { audio } from '../../audio/audio'
import { formatClock } from '../report'
import { useCheck } from '../useDiagnostics'

/** Check i: sound and speech still work after the app returns from the background. */
export function ResumeCheck() {
  const { setFacts } = useCheck('i')

  useEffect(() => {
    function onVisibility() {
      if (document.visibilityState === 'visible') {
        setFacts({ [`returned ${formatClock(Date.now())}`]: `ctx=${audio.contextState()}` })
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [setFacts])

  async function test() {
    const before = audio.contextState()
    await audio.playTone()
    const speech = await audio.speak('כל הכבוד!')
    setFacts({
      [`test ${formatClock(Date.now())}`]: `ctx before=${before}, after=${audio.contextState()}, speech=${speech.outcome} ${speech.ms} ms${speech.error ? `, ${speech.error}` : ''}`,
    })
  }

  return (
    <button type="button" className="button primary" onClick={test}>
      ▶ צליל ואז הקראה
    </button>
  )
}
