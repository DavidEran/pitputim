import { useEffect } from 'react'
import { audio } from '../../audio/audio'
import { formatClock } from '../report'
import { useCheck } from '../useDiagnostics'

/** Check i: sound still works after the app returns from the background. */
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
    await audio.playTone(440)
    await new Promise((resolve) => setTimeout(resolve, 500))
    const high = await audio.playToneWithElement(880)
    setFacts({
      [`test ${formatClock(Date.now())}`]: `ctx before=${before}, after=${audio.contextState()}, player=${high.outcome}${high.error ? `, ${high.error}` : ''}`,
    })
  }

  return (
    <button type="button" className="button primary" onClick={test}>
      ▶ צפצוף נמוך ואז גבוה
    </button>
  )
}
