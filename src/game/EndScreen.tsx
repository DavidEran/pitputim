import type { CSSProperties } from 'react'
import type { Card } from '../engine/cards'
import { Sticker } from '../theme/Sticker'
import { WORLDS, WorldRacer } from '../theme/worlds'
import { CheckIcon, CrossIcon, HomeIcon, RotateIcon, SpeechIcon } from '../ui/icons'
import { CardImage } from './Choices'
import { Confetti } from './Confetti'
import type { EarnedSticker, Ended, Run } from './run'
import { useStore } from './store'

const why = ({ reason, setName }: EarnedSticker): string =>
  reason === 'set' ? `כל המילים של "${setName}" מוכרות!` : reason === 'race' ? 'ניצחון במירוץ!' : 'בלי אף טעות!'

const title = ({ completed, winner }: Ended): string =>
  !completed ? 'עצרנו באמצע' : winner === 'child' ? 'ניצחון!' : winner === 'parent' ? 'ההורה ניצח הפעם' : 'סיימנו!'

/** The end of a game (spec §5.2): the celebration, what was earned and why, and how it went. */
export function EndScreen({ run, onAgain, onHome }: { run: Run; onAgain: () => void; onHome: () => void }) {
  const { ended, said } = useStore(run.view)
  if (!ended) return null
  const { world } = run.deps
  const { results, stickers, completed, winner } = ended
  const judged = results.filter((r) => r.right !== undefined)
  const right = judged.filter((r) => r.right).length
  return (
    <main className={`end-screen world-${world} ${completed ? 'party' : ''}`}>
      {completed && <div className="end-rays" aria-hidden="true" />}
      {completed && (
        <div className={`end-racer moves-${WORLDS[world].moves}`} aria-hidden="true">
          <WorldRacer world={world} paint={winner === 'parent' ? 'orange' : 'green'} />
        </div>
      )}
      <div className="end-top">
        {stickers.map((s, i) => (
          <div key={i} className="end-sticker" style={{ '--i': i } as CSSProperties}>
            <Sticker sticker={s.sticker} gold={s.reason === 'set'} />
            <p>
              <b>מדבקה חדשה!</b> {why(s)}
            </p>
          </div>
        ))}
        {!stickers.length && <h1>{title(ended)}</h1>}
      </div>
      <section className="end-summary">
        {judged.length > 0 && (
          <p className="end-score">
            <b>
              {right} מתוך {judged.length}
            </b>{' '}
            נכון בפעם הראשונה
          </p>
        )}
        <p className="end-ask">
          <SpeechIcon /> נאמרה מילה בקול? מקישים עליה, והיא נשמרת ביומן.
        </p>
        <div className="end-words">
          {results.map((r) => {
            const card: Card = { wordId: r.wordId, imageId: r.imageId }
            const on = said.includes(r.wordId)
            return (
              <button
                key={r.wordId}
                type="button"
                className={`end-word ${on ? 'said' : ''}`}
                aria-pressed={on}
                onClick={() => run.toggleSaid(r.wordId)}
              >
                <span className="end-picture">
                  <CardImage run={run} card={card} />
                  {r.right !== undefined && (
                    <span className={`end-mark ${r.right ? 'right' : 'wrong'}`}>{r.right ? <CheckIcon /> : <CrossIcon />}</span>
                  )}
                  {on && (
                    <span className="end-said">
                      <SpeechIcon />
                    </span>
                  )}
                </span>
                <span className="end-label">{run.word(r.wordId).word.label}</span>
              </button>
            )
          })}
        </div>
        <div className="end-buttons">
          <button type="button" className="end-button" onClick={onHome}>
            <HomeIcon /> למסך הראשי
          </button>
          <button type="button" className="end-button primary" onClick={onAgain}>
            <RotateIcon /> עוד פעם
          </button>
        </div>
      </section>
      {completed && <Confetti emoji={WORLDS[world].party} />}
    </main>
  )
}
