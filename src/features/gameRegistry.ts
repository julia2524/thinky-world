import type { GameId } from "../design-system";

import { GamePlaceholderBoard } from "../components/game/GamePlaceholderBoard";
import type { GameBoardComponent } from "./gameBoardTypes";
import { BlockBuilderBoard } from "./block-builder/screens/BlockBuilderBoard";

/**
 * gameId → GameBoard 연결표.
 *
 * 게임별 GameBoard를 완성할 때마다 아래 주석을 풀고 import만 추가하면 됩니다.
 * 등록하지 않은 게임은 임시 PlaceholderBoard가 표시됩니다.
 */
const gameBoards: Partial<Record<GameId, GameBoardComponent>> = {
  blockBuilder: BlockBuilderBoard, // features/block-builder/screens/
  // rotateLab: RotateLabBoard,             // features/rotate-lab/screens/
  // secretArchitect: SecretArchitectBoard, // features/secret-architect/screens/
  // patternMachine: PatternMachineBoard,   // features/pattern-machine/screens/
  // balanceLab: BalanceLabBoard,           // features/balance-lab/screens/
};

export function getGameBoard(gameId: GameId): GameBoardComponent {
  return gameBoards[gameId] ?? GamePlaceholderBoard;
}
