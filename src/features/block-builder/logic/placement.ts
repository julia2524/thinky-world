import type { Cell } from "../types/blockBuilder.types";
import { cellKey } from "./cells";

/** 설계서 §7.3: 점유 맵 ("x,y" → pieceId) */
export type OccupancyMap = Map<string, string>;

export type BoardPlacedPiece = {
  pieceId: string;
  /** 이미 "보드 좌표"로 변환된 셀 */
  boardCells: Cell[];
};

/** excludePieceId: 지금 집어 든 조각의 기존 점유 셀을 임시로 해제할 때 사용 */
export function buildOccupancyMap(
  placed: BoardPlacedPiece[],
  excludePieceId?: string,
): OccupancyMap {
  const map: OccupancyMap = new Map();
  for (const p of placed) {
    if (p.pieceId === excludePieceId) continue;
    for (const c of p.boardCells) map.set(cellKey(c), p.pieceId);
  }
  return map;
}

export function makeTargetSet(targetCells: Cell[]): Set<string> {
  return new Set(targetCells.map(cellKey));
}

export type PlacementCheck =
  | { valid: true }
  | { valid: false; reason: "outside-target" | "overlap" | "duplicate-cell" };

/** 설계서 §7.2: 목표 영역 포함 / 다른 조각과 겹침 / 조각 내부 중복 */
export function validatePlacement(
  candidateBoardCells: Cell[],
  targetSet: Set<string>,
  occupancy: OccupancyMap,
): PlacementCheck {
  const own = new Set<string>();
  for (const c of candidateBoardCells) {
    const k = cellKey(c);
    if (own.has(k)) return { valid: false, reason: "duplicate-cell" };
    own.add(k);
    if (!targetSet.has(k)) return { valid: false, reason: "outside-target" };
    if (occupancy.has(k)) return { valid: false, reason: "overlap" };
  }
  return { valid: true };
}

/**
 * 설계서 §8.1: 목표 영역의 모든 셀이 정확히 한 번씩 덮였는가.
 * (조각을 전부 올렸는지가 아니라 "정확히 채웠는지"만 검사 → 오답 조각이 남아 있어도,
 *  정답이 여러 개여도 올바르게 판정된다.)
 */
export function checkSolved(
  targetCells: Cell[],
  placed: BoardPlacedPiece[],
): boolean {
  const occupied = new Set<string>();
  for (const piece of placed) {
    for (const cell of piece.boardCells) {
      const key = cellKey(cell);
      if (occupied.has(key)) return false;
      occupied.add(key);
    }
  }
  if (occupied.size !== targetCells.length) return false;
  return targetCells.every((c) => occupied.has(cellKey(c)));
}
