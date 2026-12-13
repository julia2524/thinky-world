import type { BlockBuilderPuzzle } from "../types/blockBuilder.types";
import { puzzlePools } from "./puzzlePools.generated";
import { levelConfigs, ROUNDS_PER_LEVEL, TOTAL_LEVELS } from "./levelConfigs";
import { selectRounds, type Rng } from "../logic/selectRounds";

/**
 * 퍼즐 조회.
 *
 * 퍼즐은 "고정 75개"가 아니라 레벨별 풀(puzzlePools.generated.ts)에서 매번 무작위로 뽑는다.
 * (풀 생성: scripts/block-builder/generatePuzzles.ts, 레벨 규칙: levelConfigs.ts)
 */

/** 같은 앱 실행 중에 방금 나온 퍼즐이 바로 또 나오지 않도록 레벨별로 기억 (메모리 only) */
const recentByLevel = new Map<number, Set<string>>();

const clampLevel = (level: number) =>
  Math.min(Math.max(1, Math.round(level)), TOTAL_LEVELS);

export function getLevelConfig(level: number) {
  return levelConfigs[clampLevel(level) - 1];
}

/** 한 Level 의 Round 3개를 새로 만든다. 호출할 때마다 다른 조합이 나온다. */
export function createLevelPuzzles(
  level: number,
  rng: Rng = Math.random,
): BlockBuilderPuzzle[] {
  const l = clampLevel(level);
  const pool = puzzlePools[l - 1];
  const recent = recentByLevel.get(l) ?? new Set<string>();

  const rounds = selectRounds(
    pool,
    getLevelConfig(l),
    rng,
    recent,
    ROUNDS_PER_LEVEL,
  );

  // 최근 기록 갱신 (풀의 절반 이상 쌓이면 초기화)
  rounds.forEach((p) => recent.add(p.id.split("~")[0]));
  if (recent.size > pool.length / 2) recent.clear();
  recentByLevel.set(l, recent);

  return rounds;
}

export { puzzlePools, ROUNDS_PER_LEVEL, TOTAL_LEVELS };
