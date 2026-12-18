import type { Cell, PieceId, Rotation } from "../types/blockBuilder.types";
import { getBounds, getPieceCellsAt, rotateCells } from "./cells";
import {
  type BoardLayout,
  boardPieceTopLeft,
  pxToGrid,
} from "./layout";
import {
  type OccupancyMap,
  validatePlacement,
} from "./placement";

/** 플레이 중 조각 하나의 상태 (스테이지 원본 데이터와 분리, 설계서 §6) */
export type PieceState = {
  id: PieceId;
  rotation: Rotation;
  /** null = 트레이에 있음 */
  placement: { x: number; y: number } | null;
};

export type HitResult = {
  pieceId: PieceId;
  slotIndex: number;
  source: "board" | "tray";
};

/**
 * 터치 지점에서 집을 수 있는 조각 찾기.
 * 보드에 놓인 조각은 "칸"을 정확히 눌러야 하고, 트레이 조각은 슬롯 전체가 터치 영역이다.
 */
export function hitTestPieces(
  layout: BoardLayout,
  pieces: PieceState[],
  getCells: (p: PieceState) => Cell[],
  px: number,
  py: number,
): HitResult | null {
  // 1) 보드 위의 조각 (보드 판 안을 눌렀을 때만)
  const { gx, gy } = pxToGrid(layout, px, py);
  const cx = Math.floor(gx);
  const cy = Math.floor(gy);
  const inBoard = py < layout.boardPanel.y + layout.boardPanel.h;
  for (let i = 0; inBoard && i < pieces.length; i++) {
    const p = pieces[i];
    if (!p.placement) continue;
    const cells = getPieceCellsAt(getCells(p), p.placement.x, p.placement.y);
    if (cells.some((c) => c.x === cx && c.y === cy)) {
      return { pieceId: p.id, slotIndex: i, source: "board" };
    }
  }
  // 2) 트레이 조각 (슬롯 사이 간격도 반씩 포함해 누르기 쉽게)
  if (py >= layout.trayPanel.y) {
    for (let i = 0; i < pieces.length; i++) {
      if (pieces[i].placement) continue;
      const r = layout.slots[i];
      const pad = Math.max(layout.trayCell * 0.5, 14);
      if (px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y && py <= r.y + r.h) {
        return { pieceId: pieces[i].id, slotIndex: i, source: "tray" };
      }
    }
  }
  return null;
}

export type SnapResult = {
  x: number;
  y: number;
  cells: Cell[];
  valid: boolean;
};

/**
 * 조각의 "화면상 중심"으로부터 가장 가까운 격자 위치로 스냅하고 유효성을 검사한다.
 * (최종 판정은 정수 격자 좌표로, 설계서 §7.1)
 */
export function computeSnap(
  layout: BoardLayout,
  rotatedCells: Cell[],
  centerPx: { x: number; y: number },
  targetSet: Set<string>,
  occupancy: OccupancyMap,
): SnapResult {
  const { width, height } = getBounds(rotatedCells);
  const leftPx = centerPx.x - (width * layout.cellSize) / 2;
  const topPx = centerPx.y - (height * layout.cellSize) / 2;
  const { gx, gy } = pxToGrid(layout, leftPx, topPx);
  const x = Math.round(gx);
  const y = Math.round(gy);
  const cells = getPieceCellsAt(rotatedCells, x, y);
  const check = validatePlacement(cells, targetSet, occupancy);
  return { x, y, cells, valid: check.valid };
}

/** 보드에 놓인 조각의 화면상 중심 px */
export function placedPieceCenter(
  layout: BoardLayout,
  rotatedCells: Cell[],
  x: number,
  y: number,
) {
  const { width, height } = getBounds(rotatedCells);
  const tl = boardPieceTopLeft(layout, x, y);
  return {
    x: tl.x + (width * layout.cellSize) / 2,
    y: tl.y + (height * layout.cellSize) / 2,
  };
}

/** 각도 차이를 (-π, π] 로 */
export function normalizeAngleDelta(d: number): number {
  let a = d;
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a <= -Math.PI) a += 2 * Math.PI;
  return a;
}

/** 두 손가락 비틀기: 누적 각도가 임계값을 넘을 때마다 90° 한 단계 */
export const ROTATE_STEP_THRESHOLD = (Math.PI / 2) * 0.55; // 약 50°

export function consumeRotationSteps(accum: number): { steps: number; rest: number } {
  let steps = 0;
  let rest = accum;
  while (rest >= ROTATE_STEP_THRESHOLD) {
    steps += 1;
    rest -= Math.PI / 2;
  }
  while (rest <= -ROTATE_STEP_THRESHOLD) {
    steps -= 1;
    rest += Math.PI / 2;
  }
  return { steps, rest };
}

export const addRotation = (r: Rotation, steps: number): Rotation =>
  ((((r + steps) % 4) + 4) % 4) as Rotation;

export function rotatedCellsOf(baseCells: Cell[], rotation: Rotation): Cell[] {
  return rotateCells(baseCells, rotation);
}
