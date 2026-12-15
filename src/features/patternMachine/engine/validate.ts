import type { PatternPuzzle, Piece } from "../types/patternMachine.types";
import { pieceKey, samePiece } from "./piece";
import {
  inferCombine,
  inferGarden,
  inferGrid,
  inferPairs,
  inferSequence,
  inferShift,
  isLatin,
  latinCompletions,
  sameScene,
} from "./rules";
import { buildFeasible, canPlace, openSlots, type Placed } from "./judge";

/**
 * 문제 검사 — 하나라도 어기면 그 문제는 버리고 다시 만든다.
 *  1. 아이가 보는 칸만으로 규칙을 다시 찾았을 때 빈칸 답이 엔진의 정답과 같다 (규칙이 보이고, 한 가지로만 읽힘)
 *  2. 오답 조각은 어떤 빈칸에도 맞지 않는다
 *  3. 맞는 조각만으로 끝까지 완성할 수 있다
 */
export function validatePuzzle(p: PatternPuzzle): string[] {
  const errs: string[] = [];
  const err = (m: string) => errs.push(m);

  // 트레이 id 중복·빈 트레이
  if (new Set(p.tray.map((t) => t.id)).size !== p.tray.length) err("트레이 id 중복");
  if (p.tray.length < 2) err("트레이가 너무 작음");

  if (p.mode === "fill") {
    const inferred = infer(p, p.cells);
    if (!inferred) err("규칙을 다시 찾지 못함");
    else
      for (const [k, ans] of Object.entries(p.answers))
        if (!samePiece(inferred[Number(k)], ans)) err(`빈칸 ${k}: 추론한 답이 정답과 다름`);
    if (p.type === "latin") {
      const n = p.layout.kind === "grid" ? p.layout.rows : 0;
      for (const a of ["color", "shape"] as const) {
        const vals = p.cells.map((c) => (c ? (c[a] as number) : null));
        const map = [...new Set(Object.values(p.answers).map((x) => x[a]).concat(vals.filter((v) => v !== null) as number[]))];
        const idx = vals.map((v) => (v === null ? null : map.indexOf(v)));
        if (map.length === n && latinCompletions(idx, n) !== 1) err(`한 줄에 하나씩: ${a} 답이 하나가 아님`);
        const full = p.cells.map((c, i) => (c ?? p.answers[i])[a] as number);
        if (!isLatin(full.map((v) => map.indexOf(v)), n)) err("한 줄에 하나씩이 깨짐");
      }
    }
    // 오답은 어느 빈칸에도 맞지 않음
    for (const t of p.tray)
      if (!t.useful && Object.values(p.answers).some((a) => samePiece(a, t.piece))) err(`오답 ${t.id} 이 정답과 같음`);
    // 쓸모 있는 조각 수 = 빈칸 수
    if (p.tray.filter((t) => t.useful).length !== Object.keys(p.answers).length) err("정답 조각 수가 빈칸 수와 다름");
  }

  if (p.mode === "fix") {
    const w = p.wrongIndex ?? -1;
    if (w < 0 || !p.fixPiece) err("틀린 칸 정보 없음");
    let suspects = 0;
    for (let j = 0; j < p.cells.length; j++) {
      const cells = p.cells.map((c, i) => (i === j ? null : c));
      const inf = infer(p, cells);
      if (inf && !samePiece(inf[j], p.cells[j])) {
        suspects++;
        if (j !== w) err(`칸 ${j} 도 틀린 조각처럼 보임`);
        else if (!samePiece(inf[j], p.fixPiece)) err("고친 조각이 규칙과 다름");
      }
    }
    if (suspects !== 1) err(`틀린 칸 후보가 ${suspects}개`);
    if (p.tray.filter((t) => samePiece(t.piece, p.fixPiece)).length !== 1) err("바른 조각이 트레이에 하나가 아님");
  }

  if (p.mode === "scene") {
    if (!p.gardenFrames || !p.sceneAnswer) err("정원 장면 없음");
    else {
      const next = inferGarden(p.gardenFrames);
      if (!next || !sameScene(next, p.sceneAnswer)) err("정원: 다음 장면 추론이 정답과 다름");
      const keys = p.tray.map((t) => (t.scene ?? []).map(pieceKey).join("/"));
      if (new Set(keys).size !== keys.length) err("정원: 같은 장면 카드가 있음");
      if (p.tray.filter((t) => t.scene && sameScene(t.scene, p.sceneAnswer as Piece[])).length !== 1) err("정원: 정답 카드가 하나가 아님");
    }
  }

  if (p.mode === "build") {
    if (!buildFeasible(p, {})) err("새 다리를 완성할 수 없음");
    // 오답 조각은 어느 칸에 놓아도 완성할 수 없어야 함
    for (const t of p.tray.filter((x) => !x.useful))
      for (const slot of openSlots(p, {}))
        if (canPlace(p, {}, slot, t.id)) err(`오답 ${t.id} 로도 완성할 수 있음 (칸 ${slot})`);
  }

  // 정답 조각만으로 끝까지 채워 보기
  if (p.mode !== "build") {
    const placed: Placed = {};
    for (const slot of openSlots(p, placed)) {
      const t = p.tray.find((x) => !Object.values(placed).includes(x.id) && canPlace(p, placed, slot, x.id));
      if (!t) {
        err(`칸 ${slot} 을 채울 조각이 없음`);
        break;
      }
      placed[slot] = t.id;
    }
  }
  return errs;
}

/** 아이가 보는 칸만으로 빈칸 추론 */
function infer(p: PatternPuzzle, cells: (Piece | null)[]): Record<number, Piece> | null {
  const L = p.layout;
  switch (p.type) {
    case "row":
      return inferSequence(cells, false, 3);
    case "ring":
      return inferSequence(cells, true);
    case "turn":
      return inferSequence(cells, false, 4);
    case "grid":
    case "count":
      return L.kind === "grid" ? inferGrid(cells, L.rows, L.cols) : null;
    case "pairs":
      return inferPairs(cells);
    case "shift":
      return L.kind === "grid" && p.rowShifts ? inferShift(cells, L.rows, L.cols, p.rowShifts, p.rowTurn ?? 0) : null;
    case "combine":
      return inferCombine(cells);
    case "latin":
      return latinInfer(p, cells);
    case "fix":
      return L.kind === "row" ? inferSequence(cells, false, 3) : L.kind === "grid" ? inferGrid(cells, L.rows, L.cols) : null;
    default:
      return null;
  }
}

/** 한 줄에 하나씩: 속성마다 빈칸을 유일하게 채울 수 있으면 그 값 */
function latinInfer(p: PatternPuzzle, cells: (Piece | null)[]): Record<number, Piece> | null {
  if (p.layout.kind !== "grid") return null;
  const n = p.layout.rows;
  const known = cells.find((c) => c) as Piece;
  const out: Record<number, Piece> = {};
  const blanks = cells.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  blanks.forEach((b) => (out[b] = { ...known }));
  for (const a of ["color", "shape"] as const) {
    const values = [...new Set(cells.filter((c) => c).map((c) => (c as Piece)[a]))];
    if (values.length !== n) return null;
    const idx = cells.map((c) => (c ? values.indexOf(c[a]) : null));
    if (latinCompletions(idx, n) !== 1) return null;
    // 하나뿐인 답을 찾아 넣기
    const g = [...idx];
    const solve = (i: number): boolean => {
      if (i === g.length) return true;
      if (g[i] !== null) return solve(i + 1);
      const r = Math.floor(i / n);
      const c = i % n;
      for (let v = 0; v < n; v++) {
        let ok = true;
        for (let k = 0; k < n && ok; k++) if (g[r * n + k] === v || g[k * n + c] === v) ok = false;
        if (!ok) continue;
        g[i] = v;
        if (solve(i + 1)) return true;
        g[i] = null;
      }
      return false;
    };
    solve(0);
    blanks.forEach((b) => ((out[b] as unknown as Record<string, number>)[a] = values[g[b] as number] as number));
  }
  return out;
}
