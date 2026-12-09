import type { Cell, PiecePlacement } from "../types/blockBuilder.types";
import { cellKey, getPieceCellsAt, rotateCells } from "./cells";

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** 목표 영역 외곽선 길이 (칸 변 기준) */
export function perimeter(cells: Cell[]): number {
  const set = new Set(cells.map(cellKey));
  let p = 0;
  for (const c of cells)
    for (const [dx, dy] of DIRS) if (!set.has(`${c.x + dx},${c.y + dy}`)) p++;
  return p;
}

/**
 * 외곽 복잡도: 같은 면적의 가장 둥근 직사각형 둘레와의 차이 / 2.
 * 0 = 직사각형에 가까움 (쉬움), 클수록 들쭉날쭉 (어려움).
 */
export function shapeComplexity(cells: Cell[]): number {
  const area = cells.length;
  const minPerimeter = 2 * Math.ceil(2 * Math.sqrt(area));
  return Math.max(0, (perimeter(cells) - minPerimeter) / 2);
}

/** 정답 조각들이 서로 맞닿는 (서로 다른 두 조각) 쌍의 수 */
export function adjacentPiecePairs(boardPieces: Cell[][]): number {
  const owner = new Map<string, number>();
  boardPieces.forEach((cells, i) => cells.forEach((c) => owner.set(cellKey(c), i)));
  const pairs = new Set<string>();
  boardPieces.forEach((cells, i) => {
    for (const c of cells)
      for (const [dx, dy] of DIRS) {
        const j = owner.get(`${c.x + dx},${c.y + dy}`);
        if (j !== undefined && j !== i) pairs.add(`${Math.min(i, j)}-${Math.max(i, j)}`);
      }
  });
  return pairs.size;
}

/** 목표 영역 안에 구멍(갇힌 빈칸)이 있는가 */
export function hasHoles(cells: Cell[]): boolean {
  const set = new Set(cells.map(cellKey));
  const minX = Math.min(...cells.map((c) => c.x)) - 1;
  const maxX = Math.max(...cells.map((c) => c.x)) + 1;
  const minY = Math.min(...cells.map((c) => c.y)) - 1;
  const maxY = Math.max(...cells.map((c) => c.y)) + 1;
  const seen = new Set<string>();
  const stack: [number, number][] = [[minX, minY]];
  seen.add(`${minX},${minY}`);
  while (stack.length) {
    const [x, y] = stack.pop()!;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx;
      const ny = y + dy;
      const k = `${nx},${ny}`;
      if (nx < minX || nx > maxX || ny < minY || ny > maxY) continue;
      if (set.has(k) || seen.has(k)) continue;
      seen.add(k);
      stack.push([nx, ny]);
    }
  }
  const total = (maxX - minX + 1) * (maxY - minY + 1);
  return seen.size + set.size !== total;
}

export function placementToBoardCells(
  baseCells: Cell[],
  p: Pick<PiecePlacement, "rotation" | "x" | "y">,
): Cell[] {
  return getPieceCellsAt(rotateCells(baseCells, p.rotation), p.x, p.y);
}
