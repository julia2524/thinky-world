import type { Cell } from "../types/blockBuilder.types";
import { getBounds } from "./cells";

/**
 * 격자 좌표 ↔ 화면 좌표 변환을 한 곳에서 관리합니다. (설계서 §5.2, §12.4)
 * 모든 픽셀 값은 "퍼즐 영역 루트 View" 기준입니다.
 */

export type Rect = { x: number; y: number; w: number; h: number };

export type BoardLayout = {
  width: number;
  height: number;
  boardPanel: Rect;
  trayPanel: Rect;
  /** 보드 한 칸의 화면 크기(px) */
  cellSize: number;
  /** 목표 영역 (0,0) 칸의 왼쪽 위 */
  gridOrigin: { x: number; y: number };
  /** 트레이에서 조각 한 칸의 화면 크기(px) */
  trayCell: number;
  /** 제시 조각(availablePieces 순서)별 트레이 슬롯 */
  slots: Rect[];
};

export type LayoutInput = {
  width: number;
  height: number;
  /** useGameScale() 값 */
  scale: number;
  targetCells: Cell[];
  /** 조각별 max(가로, 세로) 셀 수 — 회전해도 슬롯 크기가 변하지 않도록 */
  pieceMaxDims: number[];
};

export const MAX_CELL_SIZE = 44;
export const MIN_CELL_SIZE = 14;

export function computeLayout(input: LayoutInput): BoardLayout {
  const { width, height, scale: s, targetCells, pieceMaxDims } = input;
  const gap = 8 * s;

  // 트레이는 전체 높이의 약 30%
  const trayH = Math.round(Math.min(Math.max(height * 0.3, 70 * s), 112 * s));
  const boardH = height - trayH - gap;
  const boardPanel: Rect = { x: 0, y: 0, w: width, h: boardH };
  const trayPanel: Rect = { x: 0, y: boardH + gap, w: width, h: trayH };

  // 보드 셀 크기: 목표 영역이 보드 패널 안에 꽉 차게 (너무 커지지 않게 상한)
  const { width: cols, height: rows } = getBounds(targetCells);
  const padding = 14 * s;
  const gridW = width - padding * 2;
  const gridH = boardH - padding * 2;
  const cellSize = Math.max(
    MIN_CELL_SIZE,
    Math.floor(Math.min(gridW / cols, gridH / rows, MAX_CELL_SIZE * s)),
  );
  const gridOrigin = {
    x: Math.round((width - cols * cellSize) / 2),
    y: Math.round((boardH - rows * cellSize) / 2),
  };

  // 트레이 조각 크기: 보드 셀보다 작게, 트레이 높이/너비 안에 전부 들어가게
  const trayPad = 8 * s;
  const slotGap = 10 * s;
  const n = pieceMaxDims.length;
  const sumDims = pieceMaxDims.reduce((a, b) => a + b, 0);
  const maxDim = Math.max(...pieceMaxDims);
  const trayCell = Math.max(
    8,
    Math.floor(
      Math.min(
        cellSize * 0.85,
        (trayH - trayPad * 2) / maxDim,
        (width - trayPad * 2 - slotGap * (n - 1)) / sumDims,
      ),
    ),
  );

  const totalW = sumDims * trayCell + slotGap * (n - 1);
  let cursor = Math.round((width - totalW) / 2);
  const slots: Rect[] = pieceMaxDims.map((d) => {
    const w = d * trayCell;
    const rect = {
      x: cursor,
      y: trayPanel.y + trayPad,
      w,
      h: trayH - trayPad * 2,
    };
    cursor += w + slotGap;
    return rect;
  });

  return {
    width,
    height,
    boardPanel,
    trayPanel,
    cellSize,
    gridOrigin,
    trayCell,
    slots,
  };
}

/** 트레이 슬롯에서 조각(현재 방향의 bbox)이 놓이는 왼쪽 위 px */
export function trayPieceTopLeft(
  layout: BoardLayout,
  slotIndex: number,
  bbox: { width: number; height: number },
): { x: number; y: number } {
  const slot = layout.slots[slotIndex];
  return {
    x: slot.x + (slot.w - bbox.width * layout.trayCell) / 2,
    y: slot.y + (slot.h - bbox.height * layout.trayCell) / 2,
  };
}

/** 보드에 놓인 조각의 왼쪽 위 px */
export function boardPieceTopLeft(
  layout: BoardLayout,
  gx: number,
  gy: number,
): { x: number; y: number } {
  return {
    x: layout.gridOrigin.x + gx * layout.cellSize,
    y: layout.gridOrigin.y + gy * layout.cellSize,
  };
}

/** px → 보드 격자 좌표(소수) */
export function pxToGrid(layout: BoardLayout, px: number, py: number) {
  return {
    gx: (px - layout.gridOrigin.x) / layout.cellSize,
    gy: (py - layout.gridOrigin.y) / layout.cellSize,
  };
}
