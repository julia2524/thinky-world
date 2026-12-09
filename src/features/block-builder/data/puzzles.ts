import type { BlockBuilderPuzzle } from "../types/blockBuilder.types";
import { generatedPuzzles } from "./puzzles.generated";
import { levelConfigs, ROUNDS_PER_LEVEL, TOTAL_LEVELS } from "./levelConfigs";

/**
 * 퍼즐 조회. 데이터는 scripts/block-builder/generatePuzzles.ts 가 만든
 * puzzles.generated.ts 에 들어 있습니다. (레벨 규칙은 levelConfigs.ts)
 */
const index = new Map<string, BlockBuilderPuzzle>(
  generatedPuzzles.map((p) => [`${p.level}-${p.round}`, p]),
);

/** stageNumber(=level)와 round(1~3)로 퍼즐을 찾는다. 범위를 벗어나면 가장 가까운 값으로 보정 */
export function getPuzzle(level: number, round: number): BlockBuilderPuzzle {
  const l = Math.min(Math.max(1, Math.round(level)), TOTAL_LEVELS);
  const r = Math.min(Math.max(1, Math.round(round)), ROUNDS_PER_LEVEL);
  const p = index.get(`${l}-${r}`);
  if (!p) throw new Error(`Puzzle not found: level ${l} round ${r}`);
  return p;
}

export function getLevelConfig(level: number) {
  return levelConfigs[Math.min(Math.max(1, level), TOTAL_LEVELS) - 1];
}

export { generatedPuzzles, ROUNDS_PER_LEVEL, TOTAL_LEVELS };
