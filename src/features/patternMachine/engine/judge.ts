import type { PatternPuzzle, Piece, TrayItem } from "../types/patternMachine.types";
import { samePiece } from "./piece";
import { sameScene, structureHolds } from "./rules";

/**
 * 놓기 판정. 정답이 아닌 조각은 판에 남지 않으므로, 판에 놓인 조각은 언제나 맞는 조각이다.
 * placed: 이번 라운드에 아이가 채운 칸 (칸 번호 → 트레이 id)
 */
export type Placed = Record<number, string>;

/** 아직 채워야 하는 칸 */
export function openSlots(p: PatternPuzzle, placed: Placed): number[] {
  if (p.mode === "scene") return placed[0] ? [] : [0];
  if (p.mode === "fix") return placed[p.wrongIndex ?? -1] ? [] : [p.wrongIndex ?? -1];
  return p.cells.map((c, i) => (c === null && !placed[i] ? i : -1)).filter((i) => i >= 0);
}

/** 조각을 놓을 수 있는 칸인가 (틀린 조각 고치기는 모든 칸이 놓을 자리) */
export function isDropSlot(p: PatternPuzzle, placed: Placed, slot: number): boolean {
  if (p.mode === "fix") return slot >= 0 && slot < p.cells.length && !placed[slot];
  if (p.mode === "scene") return slot === 0 && !placed[0];
  return p.cells[slot] === null && !placed[slot];
}

const itemById = (p: PatternPuzzle, id: string) => p.tray.find((t) => t.id === id);

/** 이 조각을 이 칸에 놓으면 맞는가 */
export function canPlace(p: PatternPuzzle, placed: Placed, slot: number, itemId: string): boolean {
  const item = itemById(p, itemId);
  if (!item) return false;
  switch (p.mode) {
    case "scene":
      return slot === 0 && !!item.scene && !!p.sceneAnswer && sameScene(item.scene, p.sceneAnswer);
    case "fix":
      return slot === p.wrongIndex && samePiece(item.piece, p.fixPiece);
    case "fill":
      return samePiece(item.piece, p.answers[slot]);
    case "build":
      return buildFeasible(p, { ...placed, [slot]: itemId });
  }
}

/** 새 다리·문: 지금까지 놓은 조각으로 견본 규칙을 지키며 끝까지 완성할 수 있는가 */
export function buildFeasible(p: PatternPuzzle, placed: Placed): boolean {
  if (!p.sample) return false;
  const sample = p.sample.cells;
  const target: (Piece | null)[] = p.cells.map((c, i) => c ?? (placed[i] ? (itemById(p, placed[i])?.piece ?? null) : null));
  if (!structureHolds(sample, target)) return false;
  const used = new Set(Object.values(placed));
  const left = p.tray.filter((t) => !used.has(t.id) && t.piece);
  const open = target.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  const taken = new Set<string>();
  const go = (k: number): boolean => {
    if (k === open.length) return true;
    const slot = open[k];
    const tried = new Set<string>();
    for (const t of left) {
      if (taken.has(t.id)) continue;
      const key = JSON.stringify(t.piece);
      if (tried.has(key)) continue; // 같은 조각은 한 번만 시도
      tried.add(key);
      target[slot] = t.piece as Piece;
      if (structureHolds(sample, target)) {
        taken.add(t.id);
        if (go(k + 1)) return true;
        taken.delete(t.id);
      }
      target[slot] = null;
    }
    return false;
  };
  return go(0);
}

/** 힌트 3: 지금 맞는 조각 하나와 그 칸 (없으면 null) */
export function suggestion(p: PatternPuzzle, placed: Placed, removed: string[] = []): { itemId: string; slot: number } | null {
  const used = new Set(Object.values(placed));
  const items = p.tray.filter((t: TrayItem) => !used.has(t.id) && !removed.includes(t.id));
  for (const slot of openSlots(p, placed))
    for (const t of items) if (canPlace(p, placed, slot, t.id)) return { itemId: t.id, slot };
  return null;
}
