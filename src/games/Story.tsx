import type { ReactNode } from 'react'
import { PICTURES, type StoryInfo } from '../engine/stories'
import { CardImage, ChoiceRow, EarButton } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { BackIcon, ParentIcon, StarIcon } from '../ui/icons'
import { Listener } from '../ui/Listener'
import { Picture } from '../ui/Picture'
import { createStory } from './storyScript'

/** The three places of a story, and what to ask for each of them. */
const PLACES = [
  { name: 'קודם', ask: 'מה קרה קודם?' },
  { name: 'אחר כך', ask: 'ומה קרה אחר כך?' },
  { name: 'בסוף', ask: 'ומה קרה בסוף?' },
]

export function storyGame(run: Run): Game {
  const { view, stories, picks, nexts, taps, ends, play } = createStory(run)

  /** The comic strip, from right to left. `under` is what stands under a picture that is in its place. */
  function Strip({ under, now, className = '' }: { under: (place: number) => ReactNode; now?: number; className?: string }) {
    const { cards, shown } = useStore(view)
    return (
      <ol className={`strip ${className}`}>
        {Array.from({ length: PICTURES }, (_, i) => (
          <li key={i} className={i < shown ? (i === now ? 'now' : '') : 'empty'}>
            {i < shown ? (
              <button type="button" className="strip-picture" aria-label={`לשמוע שוב את תמונה ${i + 1}`} onClick={() => run.replay(cards[i].wordId)}>
                <CardImage run={run} card={cards[i]} />
              </button>
            ) : (
              <span className="strip-picture">{i + 1}</span>
            )}
            <p>{under(i)}</p>
          </li>
        ))}
      </ol>
    )
  }

  const Pick = () => (
    <div className="stage story-pick">
      <h1 className="size-title">איזה סיפור מספרים?</h1>
      <div className="story-choices">
        {stories.map((s) => (
          <StoryButton key={s.id} story={s} onPick={() => picks.send(s)} />
        ))}
      </div>
    </div>
  )

  return {
    run,
    play,
    View: function Story() {
      const { phase, story, cards, shown, ready, choices } = useStore(view)
      if (phase === 'pick' || !story) return <Pick />
      const text = (i: number) => run.word(cards[i].wordId).word.label
      const recorded = cards.every((c) => run.canReplay(c.wordId))
      if (phase === 'hear') {
        return (
          <div className="stage story hear">
            <Strip under={(i) => (i < shown ? text(i) : '')} now={shown - 1} />
            <p className="parent-line">{recorded ? 'מקשיבים. הקשה על תמונה משמיעה אותה שוב.' : 'אתם קוראים את המשפט שמתחת לתמונה, לאט.'}</p>
            <button type="button" className={`next-button ${ready ? 'ready' : ''}`} aria-label={shown < PICTURES ? 'לתמונה הבאה' : 'לסדר את הסיפור'} onClick={() => nexts.send()}>
              <BackIcon />
            </button>
          </div>
        )
      }
      if (phase === 'order') {
        return (
          <div className="stage story order">
            <Strip under={(i) => PLACES[i].name} className="small" />
            <h1 className="story-ask" key={choices ? choices.cards.length : 0}>
              {choices ? PLACES[PICTURES - choices.cards.length].ask : ' '}
            </h1>
            <div className="story-loose">
              {choices && <ChoiceRow key={choices.cards.length} run={run} choices={choices} onPick={taps.send} />}
              {/* Before a mistake it would give the answer away. */}
              {choices && choices.dimmed.length > 0 && <EarButton run={run} wordId={choices.targetId} />}
            </div>
          </div>
        )
      }
      return (
        <div className="stage story tell">
          <h1 className="story-ask">עכשיו מספרים את הסיפור!</h1>
          <Strip under={(i) => story.ask[i]} />
          <p className="parent-line">
            מצביעים על תמונה, שואלים ומחכים. {recorded ? 'קשה להיזכר? הקשה על התמונה משמיעה את המשפט שלה.' : 'קשה להיזכר? אתם מתחילים את המשפט.'}
          </p>
          <div className="story-ends">
            <button type="button" className="end-button" onClick={() => ends.send('together')}>
              <ParentIcon /> סיפרנו ביחד
            </button>
            <button type="button" className="end-button" onClick={() => ends.send('alone')}>
              <StarIcon /> סופר לבד!
            </button>
          </div>
          <Listener />
        </div>
      )
    },
  }
}

/** A story to choose. The star says that it was told alone. */
function StoryButton({ story: { name, cover, alone }, onPick }: { story: StoryInfo; onPick: () => void }) {
  return (
    <button type="button" className="story-choice" onClick={onPick}>
      <span className="story-cover">
        <Picture image={cover.images.at(-1)} />
        {alone > 0 && (
          <span className="story-star">
            <StarIcon />
          </span>
        )}
      </span>
      <b>{name}</b>
    </button>
  )
}
