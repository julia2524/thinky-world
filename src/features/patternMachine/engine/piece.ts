import type { Attr, Piece } from "../types/patternMachine.types";

export type Rng = () => number;

export const randInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
export const pick = <T>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
export function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** 0..n-1 중 k개를 섞어서 */
export const distinct = (rng: Rng, n: number, k: number) => shuffle(rng, [...Array(n).keys()]).slice(0, k);

export const ATTRS: Attr[] = ["color", "shape", "pattern", "dir", "count", "size", "outline", "gem"];

/** 속성이 가질 수 있는 값 */
export const DOMAIN: Record<Attr, readonly (number | boolean)[]> = {
  color: [0, 1, 2, 3],
  shape: [0, 1, 2, 3],
  pattern: [0, 1, 2, 3],
  dir: [0, 1, 2, 3],
  count: [1, 2, 3],
  size: [0, 1],
  outline: [-1, 0, 1, 2, 3],
  gem: [true, false],
};

export const BASE: Piece = { color: 0, shape: 0, pattern: 0, dir: 0, count: 1, size: 0, outline: -1, gem: true };

export const piece = (p: Partial<Piece>): Piece => ({ ...BASE, ...p });

export const samePiece = (a: Piece | null | undefined, b: Piece | null | undefined) =>
  !!a && !!b && ATTRS.every((k) => a[k] === b[k]);

export const pieceKey = (p: Piece) => ATTRS.map((k) => String(p[k])).join(".");

export const withAttr = (p: Piece, a: Attr, v: number | boolean): Piece => ({ ...p, [a]: v });

/** 두 조각이 같은 속성 수 (닮은 정도) */
export const likeness = (a: Piece, b: Piece) => ATTRS.filter((k) => a[k] === b[k]).length;

/**
 * "아깝다" 오답 만들기: 정답에서 속성 1개(부족하면 2개)만 바꾼 조각.
 * - vary 의 속성을 먼저 바꾸고, 값은 prefer(판에 나온 값)를 먼저 쓴다 → 그럴듯한 오답
 * - exclude(정답들)와 같은 조각은 만들지 않는다
 */
export function nearMisses(
  rng: Rng,
  answer: Piece,
  n: number,
  vary: Attr[],
  exclude: Piece[],
  prefer: Partial<Record<Attr, (number | boolean)[]>> = {},
): Piece[] {
  const taken = new Set([...exclude, answer].map(pieceKey));
  const out: Piece[] = [];
  const push = (p: Piece) => {
    const k = pieceKey(p);
    if (taken.has(k) || out.length >= n) return;
    taken.add(k);
    out.push(p);
  };
  const valuesFor = (a: Attr) => {
    const pref = shuffle(rng, (prefer[a] ?? []).filter((v) => v !== answer[a]));
    const rest = shuffle(rng, DOMAIN[a].filter((v) => v !== answer[a] && !pref.includes(v)));
    // 합치기 전용 속성은 다른 유형에서 쓰지 않는다
    return [...pref, ...rest];
  };
  // 1개만 바꾼 것: 속성을 돌아가며 하나씩 (한 속성에 몰리지 않게)
  const singles = vary.map((a) => valuesFor(a).map((v) => withAttr(answer, a, v)));
  for (let round = 0; out.length < n && singles.some((s) => s.length > round); round++) {
    for (const s of shuffle(rng, singles)) if (s[round]) push(s[round]);
  }
  // 그래도 모자라면 2개 바꾼 것
  for (let i = 0; i < vary.length && out.length < n; i++)
    for (let j = i + 1; j < vary.length && out.length < n; j++)
      for (const v of valuesFor(vary[i]))
        for (const w of valuesFor(vary[j])) push(withAttr(withAttr(answer, vary[i], v), vary[j], w));
  return out;
}

/** 오답을 덜 닮은 것부터 (힌트로 하나씩 치울 순서) */
export function eliminationOrderFor<T extends { id: string; useful: boolean }>(
  items: T[],
  similarity: (item: T) => number,
): string[] {
  return items
    .filter((t) => !t.useful)
    .sort((a, b) => similarity(a) - similarity(b))
    .map((t) => t.id);
}
