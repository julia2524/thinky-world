import type { BlockBuilderPuzzle, Cell, PiecePlacement } from "../types/blockBuilder.types";
import { getPiece } from "../data/pieceLibrary";
import type { PieceState } from "./interaction";
import { placementToBoardCells } from "./metrics";
import { cellKey, rotateCells, shapeKey } from "./cells";

export type HintTarget = {
  pieceId: string;
  slotIndex: number;
  /** 정답에서 이 조각이 차지하는 칸 */
  cells: Cell[];
  placement: PiecePlacement;
};

/**
 * 다음에 놓으면 좋은 조각 하나를 고른다. (생성기가 저장해 둔 정답 하나를 기준으로)
 * - 큰 조각부터 (가이드 힌트: "가장 큰 조각부터 놓아 보면 어떨까?")
 * - 이미 정답 위치에 놓은 조각은 건너뜀
 */
export function pickHintTarget(
  puzzle: BlockBuilderPuzzle,
  pieces: PieceState[],
): HintTarget | null {
  const sorted = [...puzzle.solution].sort(
    (a, b) => getPiece(b.pieceId).size - getPiece(a.pieceId).size,
  );
  for (const s of sorted) {
    const idx = pieces.findIndex((p) => p.id === s.pieceId);
    if (idx < 0) continue;
    const cells = placementToBoardCells(getPiece(s.pieceId).cells, s);
    const cur = pieces[idx];
    if (cur.placement) {
      const curCells = placementToBoardCells(getPiece(cur.id).cells, {
        rotation: cur.rotation,
        x: cur.placement.x,
        y: cur.placement.y,
      });
      const a = new Set(cells.map(cellKey));
      if (curCells.length === cells.length && curCells.every((c) => a.has(cellKey(c)))) continue;
    }
    return { pieceId: s.pieceId, slotIndex: idx, cells, placement: s };
  }
  return null;
}

/** 정답 방향의 정규화된 셀 (힌트 3단계 외곽선) */
export function hintOrientationCells(target: HintTarget): Cell[] {
  return rotateCells(getPiece(target.pieceId).cells, target.placement.rotation);
}

export const sameShape = (a: Cell[], b: Cell[]) => shapeKey(a) === shapeKey(b);
