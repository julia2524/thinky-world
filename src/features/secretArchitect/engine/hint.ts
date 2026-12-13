import type { BoardState } from "../types/slidingPuzzle.types";
import { emptyPos, isSolved } from "./board";
import { solve } from "./solver";

/**
 * 힌트: "지금 밀어야 할 조각" 하나를 고른다.
 *
 * 1) Solver 로 최단 풀이의 첫 수를 찾는다 (2×2·3×3 은 항상, 4×4 도 대부분 즉시).
 * 2) 4×4 에서 탐색 한도를 넘으면, 지나온 배치 기록(trail)을 한 칸 거꾸로 따라가는 수를 알려 준다.
 *    trail 은 완성 상태에서 시작해 고리를 잘라 낸 기록이므로, 이 수를 계속 따르면 반드시 완성된다.
 *
 * 반환값: 밀어야 할 조각의 칸 번호 (이미 완성이면 null)
 */
const HINT_SOLVE_BUDGET: Record<number, number> = {
  2: 10_000,
  3: 400_000,
  4: 60_000,
};

export function findHintMove(
  tiles: BoardState,
  size: number,
  trail: number[][],
): number | null {
  if (isSolved(tiles)) return null;

  const result = solve(tiles, size, { maxNodes: HINT_SOLVE_BUDGET[size] ?? 60_000 });
  if (result && result.path.length > 0) return result.path[0];

  const prev = trail[trail.length - 2];
  if (!prev) return null;
  // 직전 배치에서 빈칸이던 자리에 지금 있는 조각을 되돌리면 한 단계 거꾸로 간다
  return emptyPos(prev, size);
}
