import type { BoardState } from "../types/slidingPuzzle.types";
import { emptyPos, emptyTileId, neighbors } from "./board";

/**
 * 최소 이동 Solver (IDA* + 맨해튼 거리 + 선형 충돌).
 *
 * - 2×2 · 3×3 은 항상 즉시 풀린다.
 * - 4×4 는 깊은 상태에서 오래 걸릴 수 있으므로 maxNodes 로 탐색량을 제한한다.
 *   제한을 넘으면 null 을 돌려주고, 호출한 쪽이 대체 방법을 쓴다.
 */

export type SolveOptions = {
  /** 탐색할 최대 노드 수 (넘으면 포기) */
  maxNodes?: number;
  /** 이 깊이를 넘는 해는 찾지 않음 */
  maxDepth?: number;
};

export type SolveResult = {
  /** 차례대로 눌러야 하는 조각의 칸 번호 (각 단계의 상태 기준) */
  path: number[];
  nodes: number;
};

/** 맨해튼 거리 + 선형 충돌 (허용 가능한 하한값) */
export function heuristic(tiles: BoardState, size: number): number {
  const E = emptyTileId(size);
  let h = 0;
  for (let pos = 0; pos < tiles.length; pos++) {
    const t = tiles[pos];
    if (t === E) continue;
    h +=
      Math.abs(Math.floor(pos / size) - Math.floor(t / size)) +
      Math.abs((pos % size) - (t % size));
  }
  return h + linearConflict(tiles, size);
}

function linearConflict(tiles: BoardState, size: number): number {
  const E = emptyTileId(size);
  let lc = 0;
  for (let line = 0; line < size; line++) {
    // 행
    for (let a = 0; a < size; a++) {
      const ta = tiles[line * size + a];
      if (ta === E || Math.floor(ta / size) !== line) continue;
      for (let b = a + 1; b < size; b++) {
        const tb = tiles[line * size + b];
        if (tb === E || Math.floor(tb / size) !== line) continue;
        if (ta % size > tb % size) lc += 2;
      }
    }
    // 열
    for (let a = 0; a < size; a++) {
      const ta = tiles[a * size + line];
      if (ta === E || ta % size !== line) continue;
      for (let b = a + 1; b < size; b++) {
        const tb = tiles[b * size + line];
        if (tb === E || tb % size !== line) continue;
        if (Math.floor(ta / size) > Math.floor(tb / size)) lc += 2;
      }
    }
  }
  return lc;
}

const FOUND = -1;

export function solve(
  start: BoardState,
  size: number,
  options: SolveOptions = {},
): SolveResult | null {
  const maxNodes = options.maxNodes ?? 250_000;
  const maxDepth = options.maxDepth ?? 80;

  const tiles = start.slice();
  const E = emptyTileId(size);
  const neighborTable = Array.from({ length: size * size }, (_, p) =>
    neighbors(p, size),
  );
  const path: number[] = [];
  let nodes = 0;
  let aborted = false;

  const search = (empty: number, g: number, bound: number, prevEmpty: number): number => {
    nodes++;
    if (nodes > maxNodes) {
      aborted = true;
      return Infinity;
    }
    const h = heuristic(tiles, size);
    const f = g + h;
    if (f > bound) return f;
    if (h === 0) return FOUND;

    let min = Infinity;
    for (const pos of neighborTable[empty]) {
      if (pos === prevEmpty) continue; // 직전 이동을 바로 되돌리지 않음
      // pos 의 조각을 빈칸으로 이동
      tiles[empty] = tiles[pos];
      tiles[pos] = E;
      path.push(pos);

      const t = search(pos, g + 1, bound, empty);
      if (t === FOUND) return FOUND;
      if (t < min) min = t;

      path.pop();
      tiles[pos] = tiles[empty];
      tiles[empty] = E;
      if (aborted) return Infinity;
    }
    return min;
  };

  const startEmpty = emptyPos(tiles, size);
  let bound = heuristic(tiles, size);
  while (bound <= maxDepth) {
    const t = search(startEmpty, 0, bound, -1);
    if (t === FOUND) return { path: path.slice(), nodes };
    if (aborted || t === Infinity) return null;
    bound = t;
  }
  return null;
}
