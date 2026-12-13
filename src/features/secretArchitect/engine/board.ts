import type { BoardState, Direction } from "../types/slidingPuzzle.types";

/**
 * 슬라이딩 퍼즐 보드의 순수 함수 모음 (UI·애니메이션 의존 없음).
 */

/** 빈칸의 tileId (= 완성 그림 오른쪽 아래 조각) */
export const emptyTileId = (size: number) => size * size - 1;

/** 완성 상태 */
export function createSolved(size: number): number[] {
  return Array.from({ length: size * size }, (_, i) => i);
}

export function isSolved(tiles: BoardState): boolean {
  for (let i = 0; i < tiles.length; i++) if (tiles[i] !== i) return false;
  return true;
}

export function emptyPos(tiles: BoardState, size: number): number {
  return tiles.indexOf(emptyTileId(size));
}

export const rowOf = (pos: number, size: number) => Math.floor(pos / size);
export const colOf = (pos: number, size: number) => pos % size;

/** pos 와 상하좌우로 맞닿은 칸 (대각선 제외) */
export function neighbors(pos: number, size: number): number[] {
  const r = rowOf(pos, size);
  const c = colOf(pos, size);
  const out: number[] = [];
  if (r > 0) out.push(pos - size);
  if (r < size - 1) out.push(pos + size);
  if (c > 0) out.push(pos - 1);
  if (c < size - 1) out.push(pos + 1);
  return out;
}

export function isAdjacent(a: number, b: number, size: number): boolean {
  const dr = Math.abs(rowOf(a, size) - rowOf(b, size));
  const dc = Math.abs(colOf(a, size) - colOf(b, size));
  return dr + dc === 1;
}

/** 지금 움직일 수 있는 조각인가? (빈칸과 맞닿아 있어야 함) */
export function canMove(tiles: BoardState, size: number, pos: number): boolean {
  if (pos < 0 || pos >= tiles.length) return false;
  if (tiles[pos] === emptyTileId(size)) return false;
  return isAdjacent(pos, emptyPos(tiles, size), size);
}

/** 빈칸과 맞닿은 조각들의 칸 번호 */
export function movablePositions(tiles: BoardState, size: number): number[] {
  return neighbors(emptyPos(tiles, size), size);
}

/** pos 의 조각을 빈칸으로 한 칸 민다. 새 배열을 돌려준다. (움직일 수 없으면 원본 그대로) */
export function applyMove(tiles: BoardState, size: number, pos: number): number[] {
  const e = emptyPos(tiles, size);
  if (!isAdjacent(pos, e, size)) return tiles.slice();
  const next = tiles.slice();
  next[e] = next[pos];
  next[pos] = emptyTileId(size);
  return next;
}

/** from 칸의 조각이 to 칸으로 갈 때의 방향 */
export function directionOf(from: number, to: number, size: number): Direction {
  const dr = rowOf(to, size) - rowOf(from, size);
  const dc = colOf(to, size) - colOf(from, size);
  if (dr < 0) return "up";
  if (dr > 0) return "down";
  if (dc < 0) return "left";
  return "right";
}

export const stateKey = (tiles: BoardState) => tiles.join(",");

/**
 * 해결 가능 여부 (홀짝성 검사). 엔진은 항상 "실제 이동"으로만 섞기 때문에
 * 게임 중에는 필요 없지만, 검증 스크립트와 안전장치용으로 둔다.
 */
export function isSolvable(tiles: BoardState, size: number): boolean {
  const E = emptyTileId(size);
  const seq = tiles.filter((t) => t !== E);
  let inversions = 0;
  for (let i = 0; i < seq.length; i++)
    for (let j = i + 1; j < seq.length; j++) if (seq[i] > seq[j]) inversions++;
  if (size % 2 === 1) return inversions % 2 === 0;
  // 짝수 크기: 빈칸이 목표 행(맨 아래)에서 몇 행 떨어져 있는지 함께 본다
  const emptyRowFromBottom = size - 1 - rowOf(emptyPos(tiles, size), size);
  return (inversions + emptyRowFromBottom) % 2 === 0;
}
