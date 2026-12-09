import type { Cell, Rotation } from "../types/blockBuilder.types";

export const cellKey = (c: Cell): string => `${c.x},${c.y}`;

/** 같은 모양이면 같은 문자열이 되는 키 (정규화 + 정렬) */
export function shapeKey(cells: Cell[]): string {
  return normalizeCells(cells).map(cellKey).join("|");
}

/** 최소 x, 최소 y가 0이 되도록 이동하고 (y, x) 순으로 정렬 */
export function normalizeCells(cells: Cell[]): Cell[] {
  if (cells.length === 0) {
    throw new Error("A piece must have at least one cell.");
  }
  const minX = Math.min(...cells.map((c) => c.x));
  const minY = Math.min(...cells.map((c) => c.y));
  return cells
    .map((c) => ({ x: c.x - minX, y: c.y - minY }))
    .sort((a, b) => a.y - b.y || a.x - b.x);
}

/** 90도 시계 방향 회전 (화면 y축이 아래로 향하는 좌표계) */
export function rotate90(cells: Cell[]): Cell[] {
  return normalizeCells(cells.map(({ x, y }) => ({ x: -y, y: x })));
}

export function rotateCells(cells: Cell[], rotation: Rotation): Cell[] {
  let result = normalizeCells(cells);
  for (let i = 0; i < rotation; i++) result = rotate90(result);
  return result;
}

/** 회전 후 서로 다른 모양만 (rotation 번호 포함) */
export function getDistinctOrientations(
  cells: Cell[],
): { rotation: Rotation; cells: Cell[] }[] {
  const seen = new Set<string>();
  const result: { rotation: Rotation; cells: Cell[] }[] = [];
  for (const r of [0, 1, 2, 3] as Rotation[]) {
    const rotated = rotateCells(cells, r);
    const key = shapeKey(rotated);
    if (!seen.has(key)) {
      seen.add(key);
      result.push({ rotation: r, cells: rotated });
    }
  }
  return result;
}

export function getBounds(cells: Cell[]): { width: number; height: number } {
  const maxX = Math.max(...cells.map((c) => c.x));
  const maxY = Math.max(...cells.map((c) => c.y));
  return { width: maxX + 1, height: maxY + 1 };
}

/** 로컬 좌표 조각을 보드 좌표로 이동 */
export function getPieceCellsAt(cells: Cell[], x: number, y: number): Cell[] {
  return cells.map((c) => ({ x: c.x + x, y: c.y + y }));
}

export function isConnected(cells: Cell[]): boolean {
  if (cells.length === 0) return false;
  const set = new Set(cells.map(cellKey));
  const stack = [cells[0]];
  const seen = new Set<string>([cellKey(cells[0])]);
  while (stack.length) {
    const c = stack.pop()!;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const n = { x: c.x + dx, y: c.y + dy };
      const k = cellKey(n);
      if (set.has(k) && !seen.has(k)) {
        seen.add(k);
        stack.push(n);
      }
    }
  }
  return seen.size === set.size;
}
