import type { GameId } from '../db/types'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { bubblesGame } from './Bubbles'
import { findGame } from './Find'
import { lightGame } from './Light'
import { memoryGame } from './Memory'
import { missingGame } from './Missing'
import { peekGame } from './Peek'
import { puzzleGame } from './Puzzle'
import { raceGame } from './Race'
import { sortGame } from './Sort'
import { storyGame } from './Story'
import { teachGame } from './Teach'
import { trueFalseGame } from './TrueFalse'

export const GAME_LIST: Record<GameId, (run: Run) => Game> = {
  teach: teachGame,
  find: findGame,
  race: raceGame,
  memory: memoryGame,
  light: lightGame,
  bubbles: bubblesGame,
  peek: peekGame,
  sort: sortGame,
  puzzle: puzzleGame,
  truefalse: trueFalseGame,
  missing: missingGame,
  story: storyGame,
}
