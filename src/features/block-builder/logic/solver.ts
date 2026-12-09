import type {
  Cell,
  PieceId,
  PiecePlacement,
  Rotation,
} from "../types/blockBuilder.types";
import { cellKey, getDistinctOrientations } from "./cells";

export type SolverPiece = { id: PieceId; cells: Cell[] };

export type SolveResult = {
  solutions: PiecePlacement[][];
  /** 찾은 정답 수 (limit에서 멈췄다면 truncated = true) */
  count: number;
  truncated: boolean;
  /** 방문한 탐색 노드 수 (탐색량 지표) */
  nodes: number;
  /** 정답에 한 번이라도 쓰인 조각 */
  usedPieceIds: Set<PieceId>;
};

/**
 * 정확 덮기(exact cover) Solver.
 *
 * - 사용 가능한 조각은 "선택적"이다. 오답 조각은 쓰지 않아도 된다.
 * - 조각은 90도 회전만 허용한다 (반전 없음).
 * - 항상 "아직 덮이지 않은 가장 앞쪽(위→아래, 왼→오) 셀"을 먼저 덮으므로
 *   같은 정답을 두 번 세지 않는다.
 */
export function solvePuzzle(
  targetCells: Cell[],
  pieces: SolverPiece[],
  options: { limit?: number } = {},
): SolveResult {
  const limit = options.limit ?? Infinity;

  const cells = [...targetCells].sort((a, b) => a.y - b.y || a.x - b.x);
  const targetSet = new Set(cells.map(cellKey));
  const covered = new Set<string>();
  const used = new Array(pieces.length).fill(false);
  const current: PiecePlacement[] = [];

  const orientations = pieces.map((p) =>
    getDistinctOrientations(p.cells).map((o) => ({
      rotation: o.rotation as Rotation,
      cells: o.cells, // (y, x) 정렬 → [0] 이 "첫 셀"
    })),
  );

  const result: SolveResult = {
    solutions: [],
    count: 0,
    truncated: false,
    nodes: 0,
    usedPieceIds: new Set(),
  };

  const totalArea = cells.length;
  let unusedArea = pieces.reduce((s, p) => s + p.cells.length, 0);
  let coveredCount = 0;

  function dfs(startIndex: number): boolean {
    result.nodes++;
    if (coveredCount === totalArea) {
      result.count++;
      result.solutions.push(current.map((p) => ({ ...p })));
      current.forEach((p) => result.usedPieceIds.add(p.pieceId));
      if (result.count >= limit) {
        result.truncated = true;
        return true;
      }
      return false;
    }
    // 남은 칸을 덮기에 남은 조각 면적이 부족하면 가지치기
    if (totalArea - coveredCount > unusedArea) return false;

    let i = startIndex;
    while (i < cells.length && covered.has(cellKey(cells[i]))) i++;
    const target = cells[i];

    for (let pi = 0; pi < pieces.length; pi++) {
      if (used[pi]) continue;
      for (const o of orientations[pi]) {
        const anchor = o.cells[0];
        const dx = target.x - anchor.x;
        const dy = target.y - anchor.y;

        let ok = true;
        for (const c of o.cells) {
          const k = `${c.x + dx},${c.y + dy}`;
          if (!targetSet.has(k) || covered.has(k)) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;

        for (const c of o.cells) covered.add(`${c.x + dx},${c.y + dy}`);
        used[pi] = true;
        coveredCount += o.cells.length;
        unusedArea -= o.cells.length;
        current.push({ pieceId: pieces[pi].id, rotation: o.rotation, x: dx, y: dy });

        const stop = dfs(i + 1);

        current.pop();
        unusedArea += o.cells.length;
        coveredCount -= o.cells.length;
        used[pi] = false;
        for (const c of o.cells) covered.delete(`${c.x + dx},${c.y + dy}`);

        if (stop) return true;
      }
    }
    return false;
  }

  dfs(0);
  return result;
}
