import type { GameId } from '../db/types'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { findGame } from './Find'
import { missingGame } from './Missing'
import { puzzleGame } from './Puzzle'
import { raceGame } from './Race'
import { revealGame } from './Reveal'
import { teachGame } from './Teach'
import { trueFalseGame } from './TrueFalse'

export const GAME_LIST: Record<GameId, (run: Run) => Game> = {
  teach: teachGame,
  find: findGame,
  race: raceGame,
  puzzle: puzzleGame,
  reveal: revealGame,
  truefalse: trueFalseGame,
  missing: missingGame,
}
