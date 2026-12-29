import type { CSSProperties } from 'react'
import type { Card } from '../engine/cards'
import { CheckIcon, CrossIcon, EarIcon } from '../ui/icons'
import { Picture } from '../ui/Picture'
import type { Choices } from './choose'
import type { Run } from './run'
import { useStore } from './store'

export function CardImage({ run, card }: { run: Run; card: Card }) {
  return <Picture image={run.word(card.wordId).images.find((i) => i.id === card.imageId)} />
}

/** How a card looks now: a wrong one, the right one, one that no longer matters, or a hint. */
export function stateOf({ dimmed, picked, targetId, hintTarget }: Choices, { wordId }: Card) {
  if (dimmed.includes(wordId)) return 'dimmed'
  if (picked) return wordId === targetId ? 'picked' : 'faded'
  return hintTarget && wordId === targetId ? 'wiggle' : ''
}

/** A card's picture, with its V or X. */
export function CardFace({ run, card, choices }: { run: Run; card: Card; choices: Choices }) {
  const state = stateOf(choices, card)
  return (
    <>
      {/* The wiggle restarts after every mistake. */}
      <span className="card-face" key={state === 'wiggle' ? `w${choices.dimmed.length}` : 'face'}>
        <CardImage run={run} card={card} />
      </span>
      <Verdict right={state === 'picked' ? true : state === 'dimmed' ? false : undefined} />
    </>
  )
}

/** A green V or a red X. */
export function Verdict({ right }: { right?: boolean }) {
  if (right === undefined) return null
  return (
    <span className={`verdict ${right ? 'right' : 'wrong'}`} aria-hidden="true">
      {right ? <CheckIcon /> : <CrossIcon />}
    </span>
  )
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
        const state = stateOf(choices, card)
        return (
          <button
            key={card.wordId}
            type="button"
            className={`card ${state}`}
            style={{ '--i': i } as CSSProperties}
            aria-label={`כרטיסייה ${i + 1}`}
            data-word={card.wordId}
            disabled={state === 'dimmed' || choices.picked}
            onPointerDown={() => onPick(card.wordId)}
          >
            <CardFace run={run} card={card} choices={choices} />
          </button>
        )
      })}
    </div>
  )
}

/** Says the word again. After a mistake it calls: the word doesn't come by itself. Hidden when the word has no recording. */
export function EarButton({ run, wordId }: { run: Run; wordId: string }) {
  const { missed } = useStore(run.view)
  if (!run.canReplay(wordId)) return <div className="ear-space" />
  return (
    <button type="button" className={`ear-button ${missed ? 'calls' : ''}`} aria-label="לשמוע שוב" onClick={() => run.replay(wordId)}>
      <EarIcon />
    </button>
  )
}
