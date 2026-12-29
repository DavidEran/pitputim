import { ChoiceRow, EarButton } from '../game/Choices'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { useStore } from '../game/store'
import { createFind } from './findScript'

export function findGame(run: Run): Game {
  const { view, taps, play } = createFind(run)
  return {
    run,
    play,
    View: function Find() {
      const { choices, trial } = useStore(view)
      if (!choices) return null
      return (
        <div className="stage">
          <ChoiceRow key={trial} run={run} choices={choices} onPick={taps.send} />
          <EarButton run={run} wordId={choices.targetId} />
        </div>
      )
    },
  }
}
