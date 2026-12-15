import type { GameId } from "../design-system";

import { GamePlaceholderBoard } from "../components/game/GamePlaceholderBoard";
import type { GameBoardComponent } from "./gameBoardTypes";
import { BlockBuilderBoard } from "./block-builder/screens/BlockBuilderBoard";
import {
  ROUNDS_PER_LEVEL as BLOCK_BUILDER_ROUNDS,
  TOTAL_LEVELS as BLOCK_BUILDER_LEVELS,
} from "./block-builder/data/puzzles";
import { SecretArchitectBoard } from "./secretArchitect/screens/SecretArchitectBoard";
import { RotateLabBoard } from "./rotateLab/screens/RotateLabBoard";
import {
  ROUNDS_PER_LEVEL as ROTATE_LAB_ROUNDS,
  TOTAL_LEVELS as ROTATE_LAB_LEVELS,
} from "./rotateLab/stages/levelConfigs";
import { PatternMachineBoard } from "./patternMachine/screens/PatternMachineBoard";
import { BalanceLabBoard } from "./balanceLab/screens/BalanceLabBoard";
import {
  ROUNDS_PER_LEVEL as BALANCE_LAB_ROUNDS,
  TOTAL_LEVELS as BALANCE_LAB_LEVELS,
} from "./balanceLab/stages/levelConfigs";
import {
  ROUNDS_PER_LEVEL as PATTERN_MACHINE_ROUNDS,
  TOTAL_LEVELS as PATTERN_MACHINE_LEVELS,
} from "./patternMachine/stages/levelConfigs";
import {
  ROUNDS_PER_LEVEL as SECRET_ARCHITECT_ROUNDS,
  TOTAL_LEVELS as SECRET_ARCHITECT_LEVELS,
} from "./secretArchitect/stages/levelConfigs";

/**
 * gameId → GameBoard 연결표.
 *
 * 게임별 GameBoard를 완성할 때마다 아래 주석을 풀고 import만 추가하면 됩니다.
 * 등록하지 않은 게임은 임시 PlaceholderBoard가 표시됩니다.
 */
const gameBoards: Partial<Record<GameId, GameBoardComponent>> = {
  blockBuilder: BlockBuilderBoard, // features/block-builder/screens/
  rotateLab: RotateLabBoard, // features/rotateLab/screens/
  secretArchitect: SecretArchitectBoard, // features/secretArchitect/screens/
  patternMachine: PatternMachineBoard, // features/patternMachine/screens/
  balanceLab: BalanceLabBoard, // features/balanceLab/screens/
};

export function getGameBoard(gameId: GameId): GameBoardComponent {
  return gameBoards[gameId] ?? GamePlaceholderBoard;
}

/**
 * "Level 안에 Round 가 있는" 게임의 Level 수.
 * 여기에 있는 게임은 스테이지맵에서 고른 levelNumber 로 진행·저장되고,
 * 라운드는 각 GameBoard 안에서 진행됩니다.
 */
const levelCounts: Partial<Record<GameId, number>> = {
  blockBuilder: BLOCK_BUILDER_LEVELS,
  secretArchitect: SECRET_ARCHITECT_LEVELS,
  rotateLab: ROTATE_LAB_LEVELS,
  patternMachine: PATTERN_MACHINE_LEVELS,
  balanceLab: BALANCE_LAB_LEVELS,
};

export function isLevelBasedGame(gameId: GameId): boolean {
  return levelCounts[gameId] !== undefined;
}

export function getGameTotalLevels(gameId: GameId, fallback = 25): number {
  return levelCounts[gameId] ?? fallback;
}

/** Level 하나의 Round 수 (개발자 테스트 패널에서 Round 바로 가기에 사용). 없으면 1 */
const roundCounts: Partial<Record<GameId, number>> = {
  blockBuilder: BLOCK_BUILDER_ROUNDS,
  secretArchitect: SECRET_ARCHITECT_ROUNDS,
  rotateLab: ROTATE_LAB_ROUNDS,
  patternMachine: PATTERN_MACHINE_ROUNDS,
  balanceLab: BALANCE_LAB_ROUNDS,
};

export function getGameRoundsPerLevel(gameId: GameId): number {
  return roundCounts[gameId] ?? 1;
}
