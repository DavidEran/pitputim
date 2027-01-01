import { useEffect, useState, type CSSProperties } from 'react'
import { isSentence } from '../engine/shown'
import { Avatar } from '../theme/Avatar'
import { Sticker } from '../theme/Sticker'
import { isSpecial } from '../theme/stickers'
import { RacerArt, RACERS, WORLDS } from '../theme/worlds'
import { CheckIcon, CrossIcon, HomeIcon, RotateIcon } from '../ui/icons'
import { ParentSticker } from '../ui/ParentSticker'
import { Picture } from '../ui/Picture'
import { Confetti } from './Confetti'
import type { EarnedSticker, Ended, Run } from './run'
import { useStore } from './store'

const why = ({ reason, setName }: EarnedSticker): string =>
  reason === 'set'
    ? `כל המילים של "${setName}" מוכרות!`
    : reason === 'race'
      ? 'ניצחון במירוץ!'
      : reason === 'parent'
        ? 'מההורה!'
        : 'בלי אף טעות!'

const title = ({ completed, winner }: Ended): string =>
  !completed ? 'עצרנו באמצע' : winner === 'child' ? 'ניצחון!' : winner === 'parent' ? 'ההורה ניצח הפעם' : winner === 'tie' ? 'תיקו!' : 'סיימנו!'

/** A child who was still tapping when the game ended must not press anything here. */
const CALM_MS = 1000

/** The end of a game (spec §5.2): the celebration, what was earned and why, and how it went. */
export function EndScreen({ run, onAgain, onHome, onAlbum }: { run: Run; onAgain: () => void; onHome: () => void; onAlbum: () => void }) {
  const { ended, paints } = useStore(run.view)
  const [calm, setCalm] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setCalm(true), CALM_MS)
    return () => clearTimeout(timer)
  }, [])
  if (!ended) return null
  const { racer } = run.deps
  const { world, moves } = RACERS[racer]
  const { results, stickers, completed, winner } = ended
  const judged = results.filter((r) => r.right !== undefined)
  const right = judged.filter((r) => r.right).length
  const story = run.session.story && run.snapshot.stories.find((s) => s.id === run.session.story?.setId)
  return (
    <main className={`end-screen world-${world} ${completed ? 'party' : ''}`}>
      {completed && <div className="end-rays" aria-hidden="true" />}
      {completed && (
        <div className={`end-racer moves-${moves}`} aria-hidden="true">
          <RacerArt racer={racer} {...(winner === 'parent' ? { paint: paints.parent } : { paint: paints.child, driver: run.child.avatar })} />
        </div>
      )}
      <div className="end-top">
        {completed && run.child.avatar && (
          <span className="end-avatar">
            <Avatar look={run.child.avatar} happy={winner !== 'parent'} />
          </span>
        )}
        {stickers.map((s, i) => (
          <button
            key={i}
            type="button"
            className={`end-sticker ${s.reason === 'parent' ? 'given' : ''}`}
            style={{ '--i': i } as CSSProperties}
            onClick={() => calm && onAlbum()}
          >
            <Sticker sticker={s.sticker} gold={isSpecial(s)} />
            <span className="end-why">
              <span>
                <b>{isSpecial(s) ? 'מדבקה מיוחדת!' : 'מדבקה חדשה!'}</b> {why(s)}
              </span>
              <span className="end-stick">להדביק</span>
            </span>
          </button>
        ))}
        {!stickers.length && <h1>{title(ended)}</h1>}
      </div>
      <section className="end-summary" inert={!calm}>
        {/* From the story to the child's own life. */}
        {story && completed && <p className="end-ours">{story.ours}</p>}
        {judged.length > 0 && !story && (
          <p className="end-score">
            <b>
              {right} מתוך {judged.length}
            </b>{' '}
            נכון בפעם הראשונה
          </p>
        )}
        <div className={`end-words ${story ? 'sentences' : ''}`}>
          {results.map((r) => {
            // In True or False the word may have come up with the picture of another word.
            const pictures = run.word(r.wordId).images.filter((i) => i.role === 'practice')
            const picture = pictures.find((i) => i.id === r.imageId) ?? pictures[0]
            return (
              <div key={r.wordId} className={`end-word ${isSentence(run.word(r.wordId).word) ? 'long' : ''}`}>
                <span className="end-picture">
                  <Picture image={picture} />
                  {r.right !== undefined && (
                    <span className={`end-mark ${r.right ? 'right' : 'wrong'}`}>{r.right ? <CheckIcon /> : <CrossIcon />}</span>
                  )}
                </span>
                <span className="end-label">{run.word(r.wordId).word.label}</span>
              </div>
            )
          })}
        </div>
        <div className="end-buttons">
          <button type="button" className="end-button" onClick={onHome}>
            <HomeIcon /> למסך הראשי
          </button>
          {!stickers.some((s) => s.reason === 'parent') && <ParentSticker onGive={() => run.gift()} />}
          <button type="button" className="end-button primary" onClick={onAgain}>
            <RotateIcon /> עוד פעם
          </button>
        </div>
      </section>
      {completed && <Confetti emoji={WORLDS[world].party} />}
    </main>
  )
}
