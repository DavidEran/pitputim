import { CardImage } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import { THINK_MS, type Run } from '../game/run'
import { useStore } from '../game/store'
import { askAbout, thing, together } from '../ui/ask'
import { BackIcon, SoundIcon } from '../ui/icons'
import { Listener } from '../ui/Listener'
import { createTeach } from './teachScript'

export function teachGame(run: Run): Game {
  const { view, taps, play } = createTeach(run)
  const auto = run.settings.teachSays === 'auto'
  return {
    run,
    play,
    View: function Teach() {
      const { card, step, phase } = useStore(view)
      if (!card) return null
      const { word, images } = run.word(card.wordId)
      const what = thing(word)
      const quiet = phase === 'quiet'
      const recorded = run.canReplay(card.wordId)
      return (
        <div className="stage teach" onPointerDown={() => taps.send()}>
          <div className="card big-card" key={step}>
            <span className="card-face">
              <CardImage run={run} card={card} />
            </span>
          </div>
          <p className="parent-line">
            {quiet ? (
              <>
                <b>{askAbout(word, images.find((i) => i.id === card.imageId))}</b> מחכים רגע.{' '}
                {!recorded
                  ? `הקשה מציגה את ${what}, ואתם אומרים.`
                  : auto
                    ? `עוד רגע שומעים את ${what}, או מיד בהקשה.`
                    : `הקשה משמיעה את ${what}.`}
              </>
            ) : (
              together(word)
            )}
          </p>
          {quiet ? (
            <>
              <Listener key={`listener${step}`} />
              <button
                type="button"
                className={`next-button quiet ${auto ? '' : 'calls'}`}
                key={`quiet${step}`}
                style={auto ? undefined : { animationDelay: `${THINK_MS}ms` }}
              >
                {auto && (
                  <svg className="quiet-ring" viewBox="0 0 100 100" aria-hidden="true" style={{ animationDuration: `${THINK_MS}ms` }}>
                    <circle cx="50" cy="50" r="46" pathLength="1" />
                  </svg>
                )}
                <SoundIcon />
                <span className="quiet-word">
                  {recorded ? 'לשמוע' : 'להציג'} את {what}
                </span>
              </button>
            </>
          ) : (
            <button type="button" className={`next-button ${phase === 'ready' ? 'ready' : ''}`} aria-label="לכרטיסייה הבאה">
              <BackIcon />
            </button>
          )}
        </div>
      )
    },
  }
}
