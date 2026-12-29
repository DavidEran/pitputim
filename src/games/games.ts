import type { GameId } from '../db/types'
import type { Game } from '../game/GameScreen'
import type { Run } from '../game/run'
import { findGame } from './Find'

export const GAME_LIST: Record<GameId, (run: Run) => Game> = {
  teach: findGame,
  find: findGame,
  race: findGame,
  puzzle: findGame,
  reveal: findGame,
  truefalse: findGame,
  missing: findGame,
}
