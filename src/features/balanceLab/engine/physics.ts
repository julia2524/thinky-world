import type { Piece } from "../types/balanceLab.types";

/** 칸 수 (한쪽 4칸) */
export const SLOTS = 8;
export const SIDE_SLOTS = 4;

/** 칸 번호 → 거리 1~4 */
export const distOf = (slot: number) => (slot < SIDE_SLOTS ? SIDE_SLOTS - slot : slot - SIDE_SLOTS + 1);
/** 칸 번호 → -1 왼쪽 / +1 오른쪽 */
export const sideOf = (slot: number): -1 | 1 => (slot < SIDE_SLOTS ? -1 : 1);
/** 거리·쪽 → 칸 번호 */
export const slotOf = (side: -1 | 1, dist: number) => (side < 0 ? SIDE_SLOTS - dist : SIDE_SLOTS - 1 + dist);
/** 같은 거리의 맞은편 칸 */
export const mirror = (slot: number) => SLOTS - 1 - slot;

/**
 * 시소의 기울기 값 = 오른쪽 힘 - 왼쪽 힘.
 * 0 이면 균형, + 면 오른쪽이 내려감, - 면 왼쪽이 내려감.
 */
export function torque(board: Map<number, Piece> | [number, Piece][]): number {
  let t = 0;
  for (const [slot, p] of board instanceof Map ? board.entries() : board) t += sideOf(slot) * distOf(slot) * p.weight;
  return t;
}

/** 시소가 가장 많이 기울 때 (도) */
export const MAX_TILT = 10;

/** 기울기 값 → 화면 각도(도). 차이에 비례하되 최대 각도에서 멈춘다 */
export function tiltDegrees(t: number, perUnit = 1.8, max = MAX_TILT): number {
  return Math.max(-max, Math.min(max, t * perUnit));
}
