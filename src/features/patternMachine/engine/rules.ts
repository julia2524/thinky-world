import type { Attr, Piece } from "../types/patternMachine.types";
import { ATTRS, samePiece } from "./piece";

/**
 * 규칙 찾기 — 아이가 보는 것과 같은 정보(빈칸을 뺀 칸들)만으로 빈칸을 추론한다.
 * 문제를 만들 때마다 이 추론 결과가 엔진의 정답과 같아야 하고, 오답과는 달라야 한다.
 * (규칙이 덜 보이거나 두 가지로 읽히면 추론이 실패 → 그 문제는 버린다)
 */

type Cells = (Piece | null)[];
type Val = number | boolean;

/**
 * 줄·원 규칙: 속성마다 따로 "가장 짧은 반복"을 찾는다.
 * - 반복은 적어도 두 바퀴 보여야 한다 (n ≥ 2p)
 * - 원(cyclic)이면 반복 길이가 칸 수를 나눠야 한다
 * 성공하면 빈칸마다 예측한 조각, 실패하면 null
 */
export function inferSequence(cells: Cells, cyclic: boolean, pmax?: number): Record<number, Piece> | null {
  const n = cells.length;
  const blanks = cells.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  const known = cells.find((c) => c) as Piece | undefined;
  if (!known) return null;
  const out: Record<number, Piece> = {};
  blanks.forEach((b) => (out[b] = { ...known }));
  const maxP = Math.min(pmax ?? Math.floor(n / 2), Math.floor(n / 2));

  for (const a of ATTRS) {
    let found = false;
    for (let p = 1; p <= maxP && !found; p++) {
      if (cyclic && n % p !== 0) continue;
      const byRes = new Map<number, Val>();
      let ok = true;
      for (let i = 0; i < n && ok; i++) {
        const c = cells[i];
        if (!c) continue;
        const r = i % p;
        if (byRes.has(r) && byRes.get(r) !== c[a]) ok = false;
        else byRes.set(r, c[a]);
      }
      if (!ok) continue;
      if (blanks.some((b) => !byRes.has(b % p))) continue;
      blanks.forEach((b) => ((out[b] as Record<Attr, Val>)[a] = byRes.get(b % p) as Val));
      found = true;
    }
    if (!found) return null;
  }
  return out;
}

/**
 * 가로·세로 규칙 (개수 규칙 포함): 속성마다 "줄마다 같음" 또는 "열마다 같음" (또는 전부 같음).
 */
export function inferGrid(cells: Cells, rows: number, cols: number): Record<number, Piece> | null {
  const blanks = cells.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  const known = cells.find((c) => c) as Piece | undefined;
  if (!known) return null;
  const out: Record<number, Piece> = {};
  blanks.forEach((b) => (out[b] = { ...known }));

  const constantBy = (a: Attr, key: (i: number) => number) => {
    const m = new Map<number, Val>();
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      if (!c) continue;
      const k = key(i);
      if (m.has(k) && m.get(k) !== c[a]) return null;
      m.set(k, c[a]);
    }
    return m;
  };

  const keys: ((i: number) => number)[] = [
    (i) => Math.floor(i / cols), // 줄마다 같음
    (i) => i % cols, // 열마다 같음
    ...(rows === cols
      ? [
          (i: number) => (Math.floor(i / cols) + (i % cols)) % cols, // 대각선(↙)마다 같음
          (i: number) => (Math.floor(i / cols) - (i % cols) + cols) % cols, // 대각선(↘)마다 같음
        ]
      : []),
  ];
  for (const a of ATTRS) {
    const all = constantBy(a, () => 0);
    let rule: { m: Map<number, Val>; key: (i: number) => number } | null = null;
    if (all) rule = { m: all, key: () => 0 };
    else {
      const fits = keys.map((key) => ({ m: constantBy(a, key), key })).filter((f) => f.m);
      if (fits.length !== 1) return null; // 규칙이 안 보이거나 두 가지로 읽힘
      rule = fits[0] as { m: Map<number, Val>; key: (i: number) => number };
    }
    for (const b of blanks) {
      const v = rule.m.get(rule.key(b));
      if (v === undefined) return null;
      (out[b] as Record<Attr, Val>)[a] = v;
    }
  }
  return out;
}

/** 밀기: 줄 r = 줄 r-1 을 shifts[r] 칸 민 것 (+1 오른쪽). 빈칸은 위·아래 줄에서 채운다 */
export function inferShift(cells: Cells, rows: number, cols: number, shifts: number[], turn = 0): Record<number, Piece> | null {
  const g = [...cells];
  /** 한 줄 내려갈 때 보석이 turn × 90° 돈다 (회전 + 밀기) */
  const rot = (p: Piece, k: number): Piece => ({ ...p, dir: (((p.dir + k * turn) % 4) + 4) % 4 });
  const at = (r: number, c: number) => g[r * cols + ((c % cols) + cols) % cols];
  // 먼저 알려진 칸끼리 규칙이 맞는지
  for (let r = 1; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const cur = at(r, c);
      const src = at(r - 1, c - shifts[r]);
      if (cur && src && !samePiece(cur, rot(src, 1))) return null;
    }
  let changed = true;
  while (changed) {
    changed = false;
    for (let r = 1; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const j = (r - 1) * cols + ((c - shifts[r]) % cols + cols) % cols;
        if (!g[i] && g[j]) (g[i] = rot(g[j] as Piece, 1)), (changed = true);
        if (g[i] && !g[j]) (g[j] = rot(g[i] as Piece, -1)), (changed = true);
      }
  }
  const out: Record<number, Piece> = {};
  for (let i = 0; i < cells.length; i++) {
    if (cells[i]) continue;
    if (!g[i]) return null;
    out[i] = g[i] as Piece;
  }
  return out;
}

/** 합치기: 줄마다 [테두리만, 보석만, 테두리+보석] */
export function inferCombine(cells: Cells): Record<number, Piece> | null {
  const out: Record<number, Piece> = {};
  for (let r = 0; r < cells.length / 3; r++) {
    const [a, b, c] = [cells[r * 3], cells[r * 3 + 1], cells[r * 3 + 2]];
    const blanks = [a, b, c].filter((x) => !x).length;
    if (blanks > 1) return null;
    if (a && b && c) {
      if (a.gem || a.outline < 0 || b.outline >= 0 || !b.gem) return null;
      if (c.outline !== a.outline || !c.gem || c.color !== b.color) return null;
      continue;
    }
    if (!c && a && b) out[r * 3 + 2] = { ...b, outline: a.outline, gem: true };
    else if (!a && b && c) out[r * 3] = { ...c, gem: false, color: 0 };
    else if (!b && a && c) out[r * 3 + 1] = { ...c, outline: -1, gem: true };
  }
  return out;
}

/** 짝: [A1, B1, A2, B2, A3, ?] — A→B 로 바뀐 속성을 A3 에도 똑같이 */
export function inferPairs(cells: Cells): Record<number, Piece> | null {
  const pairs = cells.length / 2;
  const blankPair = [...Array(pairs).keys()].find((k) => !cells[k * 2 + 1]);
  if (blankPair === undefined || !cells[blankPair * 2]) return null;
  const changesOf = (A: Piece, B: Piece) =>
    ATTRS.filter((a) => A[a] !== B[a]).map((a) => `${a}:${A[a]}>${B[a]}`).join("|");
  let rule: string | null = null;
  let example: [Piece, Piece] | null = null;
  let shown = 0;
  for (let k = 0; k < pairs; k++) {
    if (k === blankPair) continue;
    const A = cells[k * 2];
    const B = cells[k * 2 + 1];
    if (!A || !B) return null;
    const ch = changesOf(A, B);
    if (rule !== null && ch !== rule) return null;
    rule = ch;
    example = [A, B];
    shown++;
  }
  if (shown < 2 || !example || !rule) return null;
  const A3 = cells[blankPair * 2] as Piece;
  const res = { ...A3 } as Record<Attr, Val>;
  for (const a of ATTRS) {
    if (example[0][a] === example[1][a]) continue;
    if (A3[a] !== example[0][a]) return null;
    res[a] = example[1][a];
  }
  return { [blankPair * 2 + 1]: res as Piece };
}

/** 정원: 장면 사이 물건이 같은 방향으로 한 칸씩 돈다 (시계 방향 순서 배열) */
export function rotateScene(s: Piece[], d: number): Piece[] {
  const n = s.length;
  const out = new Array<Piece>(n);
  s.forEach((p, i) => (out[(((i + d) % n) + n) % n] = p));
  return out;
}

export const sameScene = (a: Piece[], b: Piece[]) => a.length === b.length && a.every((p, i) => samePiece(p, b[i]));

export function inferGarden(frames: Piece[][]): Piece[] | null {
  let found: Piece[] | null = null;
  for (const d of [1, -1, 2]) {
    const ok = frames.every((f, i) => i === 0 || sameScene(rotateScene(frames[i - 1], d), f));
    if (!ok) continue;
    const next = rotateScene(frames[frames.length - 1], d);
    if (found && !sameScene(found, next)) return null;
    found = next;
  }
  return found;
}

/** 한 줄에 하나씩: 빈칸을 채우는 방법 수 (2 이상이면 2) */
export function latinCompletions(values: (number | null)[], n: number): number {
  const g = [...values];
  let count = 0;
  const solve = (i: number): void => {
    if (count >= 2) return;
    if (i === g.length) {
      count++;
      return;
    }
    if (g[i] !== null) return solve(i + 1);
    const r = Math.floor(i / n);
    const c = i % n;
    for (let v = 0; v < n; v++) {
      let ok = true;
      for (let k = 0; k < n && ok; k++) if (g[r * n + k] === v || g[k * n + c] === v) ok = false;
      if (!ok) continue;
      g[i] = v;
      solve(i + 1);
      g[i] = null;
    }
  };
  solve(0);
  return count;
}

/** 한 줄에 하나씩이 지켜졌는가 (값이 다 찼을 때) */
export function isLatin(values: number[], n: number): boolean {
  for (let r = 0; r < n; r++) if (new Set(values.slice(r * n, r * n + n)).size !== n) return false;
  for (let c = 0; c < n; c++) if (new Set([...Array(n).keys()].map((r) => values[r * n + c])).size !== n) return false;
  return true;
}

/**
 * 규칙 옮기기: 견본에서 "같은 것끼리 같고, 다른 것끼리 다른" 관계가
 * 새 다리에서도 모든 속성마다 그대로 지켜졌는가. (조각이 비어 있는 칸은 건너뜀)
 */
export function structureHolds(sample: Piece[], target: (Piece | null)[]): boolean {
  for (const a of ATTRS)
    for (let i = 0; i < sample.length; i++) {
      const ti = target[i];
      if (!ti) continue;
      for (let j = i + 1; j < sample.length; j++) {
        const tj = target[j];
        if (!tj) continue;
        if ((sample[i][a] === sample[j][a]) !== (ti[a] === tj[a])) return false;
      }
    }
  return true;
}
