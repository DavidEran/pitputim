import type { CSSProperties } from 'react'
import type { Card } from '../engine/cards'
import { CheckIcon, CrossIcon, EarIcon } from '../ui/icons'
import { Picture } from '../ui/Picture'
import type { Choices } from './choose'
import type { Run } from './run'

export function CardImage({ run, card }: { run: Run; card: Card }) {
  return <Picture image={run.word(card.wordId).images.find((i) => i.id === card.imageId)} />
}

/** The cards the child picks from. */
export function ChoiceRow({
  run,
  choices,
  onPick,
  className = '',
}: {
  run: Run
  choices: Choices
  onPick: (wordId: string) => void
  className?: string
}) {
  return (
    <div className={`choices ${className}`} style={{ '--n': choices.cards.length } as CSSProperties}>
      {choices.cards.map((card, i) => {
        const target = card.wordId === choices.targetId
        const dimmed = choices.dimmed.includes(card.wordId)
        const state = dimmed
          ? 'dimmed'
          : choices.picked
            ? target
              ? 'picked'
              : 'faded'
            : target && choices.hintTarget
              ? 'wiggle'
              : ''
        return (
          <button
            key={card.wordId}
            type="button"
            className={`card ${state}`}
            style={{ '--i': i } as CSSProperties}
            aria-label={`כרטיסייה ${i + 1}`}
            data-word={card.wordId}
            disabled={dimmed || choices.picked}
            onPointerDown={() => onPick(card.wordId)}
          >
            {/* The wiggle restarts after every mistake. */}
            <span className="card-face" key={state === 'wiggle' ? `w${choices.dimmed.length}` : 'face'}>
              <CardImage run={run} card={card} />
            </span>
            {(state === 'picked' || state === 'dimmed') && (
              <span className={`verdict ${state === 'picked' ? 'right' : 'wrong'}`} aria-hidden="true">
                {state === 'picked' ? <CheckIcon /> : <CrossIcon />}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** Says the word again. Hidden when the word has no recording. */
export function EarButton({ run, wordId }: { run: Run; wordId: string }) {
  if (!run.canReplay(wordId)) return <div className="ear-space" />
  return (
    <button type="button" className="ear-button" aria-label="לשמוע שוב" onClick={() => run.replay(wordId)}>
      <EarIcon />
    </button>
  )
}
