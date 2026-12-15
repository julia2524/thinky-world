import type { Attr, PatternPuzzle, Piece, PuzzleType, SceneKind, TrayItem } from "../types/patternMachine.types";
import {
  distinct,
  likeness,
  nearMisses,
  pick,
  piece,
  pieceKey,
  randInt,
  samePiece,
  shuffle,
  type Rng,
} from "./piece";
import { rotateScene } from "./rules";

/**
 * 유형별 문제 생성기.
 * 생성기는 규칙대로 판을 만들고, 검사(validate.ts)는 아이가 보는 칸만으로 다시 추론해 확인한다.
 */

export type Draft = Omit<PatternPuzzle, "levelId" | "round" | "difficultyTags" | "scene" | "type">;
type Gen = (rng: Rng, variant: number) => Draft;

const IDS = "abcdefgh".split("");

/** 색과 모양이 모두 서로 다른 조각 k개 (색·모양이 함께 바뀌는 기호) */
function symbols(rng: Rng, k: number, extra: Partial<Piece> = {}): Piece[] {
  const cs = distinct(rng, 4, k);
  const ss = distinct(rng, 4, k);
  return cs.map((c, i) => piece({ ...extra, color: c, shape: ss[i] }));
}

/** 트레이: 쓸모 있는 조각 + 오답, 섞어서. 힌트 2 는 정답과 덜 닮은 오답부터 치운다 */
function makeTray(rng: Rng, useful: Piece[], wrong: Piece[]): { tray: TrayItem[]; eliminationOrder: string[] } {
  const items = shuffle(rng, [
    ...useful.map((p) => ({ piece: p, useful: true })),
    ...wrong.map((p) => ({ piece: p, useful: false })),
  ]).map((t, i) => ({ ...t, id: IDS[i] }));
  const sim = (t: TrayItem) => Math.max(...useful.map((u) => likeness(u, t.piece as Piece)));
  const eliminationOrder = items
    .filter((t) => !t.useful)
    .sort((a, b) => sim(a) - sim(b))
    .map((t) => t.id);
  return { tray: items, eliminationOrder };
}

const valuesOf = (ps: Piece[], a: Attr) => [...new Set(ps.map((p) => p[a]))];

const fillDraft = (
  rng: Rng,
  layout: Draft["layout"],
  full: Piece[],
  blanks: number[],
  wrongCount: number,
  vary: Attr[],
  hintCells: number[],
  extra: Partial<Draft> = {},
): Draft => {
  const answers: Record<number, Piece> = {};
  blanks.forEach((b) => (answers[b] = full[b]));
  const useful = blanks.map((b) => full[b]);
  const prefer = Object.fromEntries(vary.map((a) => [a, valuesOf(full, a)]));
  // 오답은 정답(들)을 돌아가며 조금씩 바꿔 만든다
  const wrong: Piece[] = [];
  for (let k = 0; wrong.length < wrongCount && k < 6; k++) {
    const base = useful[k % useful.length];
    const more = nearMisses(rng, base, 1, shuffle(rng, vary), [...useful, ...wrong], prefer);
    wrong.push(...more);
  }
  const { tray, eliminationOrder } = makeTray(rng, useful, wrong);
  return {
    mode: "fill",
    layout,
    cells: full.map((p, i) => (blanks.includes(i) ? null : p)),
    answers,
    showDir: false,
    tray,
    hintCells: hintCells.filter((h) => !blanks.includes(h)),
    eliminationOrder,
    ...extra,
  };
};

/* ───────── 1 줄 규칙 (징검다리) ───────── */
const row: Gen = (rng, v) => {
  const n = 7;
  if (v === 1) {
    // AB AB AB ? — 색만 바뀜
    const cs = distinct(rng, 4, 2);
    const shape = randInt(rng, 0, 3);
    const full = [...Array(n).keys()].map((i) => piece({ color: cs[i % 2], shape }));
    const b = n - 1;
    return fillDraft(rng, { kind: "row", n }, full, [b], 2, ["color", "shape"], full.map((_, i) => i).filter((i) => i % 2 === b % 2));
  }
  if (v === 2) {
    // ABC ABC ? — 색과 모양이 함께
    const sy = symbols(rng, 3);
    const full = [...Array(n).keys()].map((i) => sy[i % 3]);
    const b = n - 1;
    return fillDraft(rng, { kind: "row", n }, full, [b], 3, ["color", "shape"], full.map((_, i) => i).filter((i) => i % 3 === b % 3));
  }
  // 두 규칙이 따로: 색은 3개, 모양은 2개마다 반복. 빈칸은 가운데
  const cs = distinct(rng, 4, 3);
  const ss = distinct(rng, 4, 2);
  const full = [...Array(n).keys()].map((i) => piece({ color: cs[i % 3], shape: ss[i % 2] }));
  const b = randInt(rng, 2, 5);
  return fillDraft(rng, { kind: "row", n }, full, [b], 3, ["color", "shape"], full.map((_, i) => i).filter((i) => i % 3 === b % 3 || i % 2 === b % 2));
};

/* ───────── 2 가로·세로 (벽돌집) ───────── */
const gridRule: Gen = (rng, v) => {
  if (v === 3) {
    // 세 규칙 격자: 줄마다 색, 열마다 모양, 대각선마다 보석 개수
    const rv = distinct(rng, 4, 3);
    const cv = distinct(rng, 4, 3);
    const flip = rng() < 0.5; // 대각선 방향
    const full: Piece[] = [];
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) full.push(piece({ color: rv[r], shape: cv[c], count: ((flip ? r - c + 3 : r + c) % 3) + 1 }));
    const b = randInt(rng, 0, 8);
    const br = Math.floor(b / 3);
    const bc = b % 3;
    const hint = full
      .map((_, i) => i)
      .filter((i) => {
        const r = Math.floor(i / 3);
        const c = i % 3;
        return r === br || c === bc || (flip ? (r - c + 3) % 3 === (br - bc + 3) % 3 : (r + c) % 3 === (br + bc) % 3);
      });
    return fillDraft(rng, { kind: "grid", rows: 3, cols: 3 }, full, [b], 3, ["count", "color", "shape"], hint);
  }
  const [ra, ca, fixedAttr] =
    v === 1 ? (["shape", "color", "pattern"] as Attr[]) : (shuffle(rng, ["color", "shape", "pattern"]) as Attr[]);
  const rv = distinct(rng, 4, 3);
  const cv = distinct(rng, 4, 3);
  const fixed = v === 1 ? 0 : randInt(rng, 0, 3);
  const full: Piece[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) full.push(piece({ [ra]: rv[r], [ca]: cv[c], [fixedAttr]: fixed }));
  const blanks = v === 1 ? [8] : distinct(rng, 9, 2);
  const b0 = blanks[0];
  const hint = full.map((_, i) => i).filter((i) => Math.floor(i / 3) === Math.floor(b0 / 3) || i % 3 === b0 % 3);
  return fillDraft(rng, { kind: "grid", rows: 3, cols: 3 }, full, blanks, v === 1 ? 3 : 2, [ra, ca], hint);
};

/* ───────── 11 개수 규칙 (벽돌집) ───────── */
const countRule: Gen = (rng) => {
  const alongCols = rng() < 0.5; // 열마다 개수가 1·2·3
  const sy = symbols(rng, 3);
  const full: Piece[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      const s = alongCols ? sy[r] : sy[c];
      full.push({ ...s, count: (alongCols ? c : r) + 1 });
    }
  const b = randInt(rng, 0, 8);
  const hint = full.map((_, i) => i).filter((i) => Math.floor(i / 3) === Math.floor(b / 3) || i % 3 === b % 3);
  return fillDraft(rng, { kind: "grid", rows: 3, cols: 3 }, full, [b], 3, ["count", "color", "shape"], hint);
};

/* ───────── 3 둥근 규칙 (꽃) ───────── */
const ring: Gen = (rng, v) => {
  if (v === 1) {
    // 꽃잎 8장, 마주 보는 꽃잎이 같음
    const n = 8;
    const sy = symbols(rng, 4);
    const full = [...Array(n).keys()].map((i) => sy[i % 4]);
    const b = randInt(rng, 0, n - 1);
    return fillDraft(rng, { kind: "ring", n }, full, [b], 3, ["color", "shape"], [(b + 4) % n]);
  }
  // 꽃잎 6장: 색은 3장마다, 모양은 2장마다 돌아감 (마주 보기로는 안 풀림)
  const n = 6;
  const cs = distinct(rng, 4, 3);
  const ss = distinct(rng, 4, 2);
  const full = [...Array(n).keys()].map((i) => piece({ color: cs[i % 3], shape: ss[i % 2] }));
  const b = randInt(rng, 0, n - 1);
  return fillDraft(rng, { kind: "ring", n }, full, [b], 3, ["color", "shape"], [(b + 1) % n, (b + n - 1) % n]);
};

/* ───────── 4 회전 (유리창) ───────── */
const turn: Gen = (rng, v) => {
  const d0 = randInt(rng, 0, 3);
  const cs = v === 1 ? [randInt(rng, 0, 3)] : distinct(rng, 4, 3);
  const full = [...Array(9).keys()].map((k) => piece({ shape: 1, dir: (d0 + k) % 4, color: cs[k % cs.length] }));
  const b = v === 1 ? randInt(rng, 6, 8) : randInt(rng, 4, 8);
  return fillDraft(rng, { kind: "grid", rows: 3, cols: 3 }, full, [b], 3, ["dir", "color"], [b - 1, b - 2], { showDir: true });
};

/* ───────── 5 짝 (짝 징검다리) ───────── */
const pairs: Gen = (rng, v) => {
  const X = randInt(rng, 0, 3);
  const ss = distinct(rng, 4, 3);
  const changes = shuffle(rng, ["color", "size", "pattern"] as Attr[]).slice(0, v === 1 ? 1 : 2);
  const Y = pick(rng, [0, 1, 2, 3].filter((c) => c !== X));
  const P = randInt(rng, 1, 3);
  const apply = (p: Piece): Piece => ({
    ...p,
    ...(changes.includes("color") ? { color: Y } : {}),
    ...(changes.includes("size") ? { size: 1 } : {}),
    ...(changes.includes("pattern") ? { pattern: P } : {}),
  });
  const A = ss.map((s) => piece({ color: X, shape: s }));
  const full = A.flatMap((a) => [a, apply(a)]);
  return fillDraft(rng, { kind: "pairs", pairs: 3 }, full, [5], 3, [...changes, "shape"], [0, 1, 2, 3]);
};

/* ───────── 6 밀기 (성벽) ───────── */
const shift: Gen = (rng, v) => {
  // v3 회전 + 밀기: 한 줄 내려갈 때마다 오른쪽으로 한 칸 밀리고, 보석(세모)도 90°씩 돈다
  const turn = v === 3 ? 1 : 0;
  const sy = v === 3 ? distinct(rng, 4, 4).map((c) => piece({ color: c, shape: 1, dir: randInt(rng, 0, 3) })) : symbols(rng, 4);
  const s = rng() < 0.5 ? 1 : -1;
  const shifts = v === 2 ? [0, s, -s] : [0, 1, 1];
  const full: Piece[] = [...sy];
  for (let r = 1; r < 3; r++)
    for (let c = 0; c < 4; c++) {
      const src = full[(r - 1) * 4 + (((c - shifts[r]) % 4) + 4) % 4];
      full.push({ ...src, dir: (src.dir + turn) % 4 });
    }
  const blanks =
    v === 1 ? [randInt(rng, 4, 11)] : [randInt(rng, 4, 7), randInt(rng, 8, 11)];
  const useful = blanks.map((b) => full[b]);
  let wrong: Piece[];
  if (v === 3) {
    // 밀기만 하고 안 돈 조각, 색만 다른 조각 … (둘 중 하나만 따라가면 고르게 되는 오답)
    wrong = [];
    for (let k = 0; wrong.length < 2 && k < 6; k++)
      wrong.push(...nearMisses(rng, useful[k % useful.length], 1, shuffle(rng, ["dir", "color"] as Attr[]), [...useful, ...wrong], { color: valuesOf(full, "color") }));
  } else {
    const others = shuffle(rng, sy.filter((p) => !useful.some((u) => samePiece(u, p))));
    wrong = others.slice(0, 4 - useful.length);
  }
  const { tray, eliminationOrder } = makeTray(rng, useful, wrong);
  const answers: Record<number, Piece> = {};
  blanks.forEach((b) => (answers[b] = full[b]));
  const src = (b: number) => (Math.floor(b / 4) - 1) * 4 + ((((b % 4) - shifts[Math.floor(b / 4)]) % 4) + 4) % 4;
  return {
    mode: "fill",
    layout: { kind: "grid", rows: 3, cols: 4 },
    cells: full.map((p, i) => (blanks.includes(i) ? null : p)),
    answers,
    rowShifts: shifts,
    rowTurn: turn,
    showDir: v === 3,
    tray,
    hintCells: blanks.map(src).filter((i) => !blanks.includes(i)),
    eliminationOrder,
  };
};

/* ───────── 12 합치기 (고대 문) ───────── */
const combine: Gen = (rng) => {
  const os = distinct(rng, 4, 3);
  const cs = distinct(rng, 4, 3);
  const outlineOnly = (o: number) => piece({ outline: o, gem: false });
  const gemOnly = (c: number) => piece({ color: c });
  const both = (o: number, c: number) => piece({ outline: o, color: c });
  const full: Piece[] = [];
  for (let r = 0; r < 3; r++) full.push(outlineOnly(os[r]), gemOnly(cs[r]), both(os[r], cs[r]));
  const r = randInt(rng, 0, 2);
  const col = rng() < 0.6 ? 2 : randInt(rng, 0, 1);
  const b = r * 3 + col;
  const o = os[r];
  const c = cs[r];
  const otherO = shuffle(rng, [0, 1, 2, 3].filter((x) => x !== o));
  const otherC = shuffle(rng, [0, 1, 2, 3].filter((x) => x !== c));
  const wrong =
    col === 2
      ? [both(o, otherC[0]), both(otherO[0], c), outlineOnly(o)]
      : col === 1
        ? [gemOnly(otherC[0]), gemOnly(otherC[1]), both(o, c)]
        : [outlineOnly(otherO[0]), outlineOnly(otherO[1]), both(o, c)];
  const { tray, eliminationOrder } = makeTray(rng, [full[b]], wrong);
  return {
    mode: "fill",
    layout: { kind: "grid", rows: 3, cols: 3 },
    cells: full.map((p, i) => (i === b ? null : p)),
    answers: { [b]: full[b] },
    showDir: false,
    tray,
    hintCells: [r * 3, r * 3 + 1, r * 3 + 2].filter((i) => i !== b),
    eliminationOrder,
  };
};

/* ───────── 7 자리 바꾸기 (정원) ───────── */
const garden: Gen = (rng) => {
  const items = symbols(rng, 4);
  const d = rng() < 0.5 ? 1 : -1;
  const f0 = shuffle(rng, items);
  const frames = [f0, rotateScene(f0, d), rotateScene(f0, 2 * d)];
  const answer = rotateScene(f0, 3 * d);
  const swap = (s: Piece[], i: number, j: number) => {
    const t = [...s];
    [t[i], t[j]] = [t[j], t[i]];
    return t;
  };
  const candidates = [
    rotateScene(frames[2], -d), // 반대로 돈 장면
    rotateScene(frames[2], 2), // 두 칸 돈 장면
    swap(answer, 0, 1), // 둘만 바뀐 장면
    swap(answer, 1, 2),
    swap(answer, 0, 2),
  ];
  const key = (s: Piece[]) => s.map(pieceKey).join("/");
  const seen = new Set([key(answer)]);
  const wrong: Piece[][] = [];
  for (const c of candidates) {
    if (wrong.length >= 3 || seen.has(key(c))) continue;
    seen.add(key(c));
    wrong.push(c);
  }
  const items2 = shuffle(rng, [
    { scene: answer, useful: true },
    ...wrong.map((s) => ({ scene: s, useful: false })),
  ]).map((t, i) => ({ ...t, id: IDS[i] }));
  const sim = (s: Piece[]) => s.filter((p, i) => samePiece(p, answer[i])).length;
  return {
    mode: "scene",
    layout: { kind: "row", n: 4 },
    cells: [],
    answers: {},
    gardenFrames: frames,
    sceneAnswer: answer,
    showDir: false,
    tray: items2,
    hintCells: [0, 1, 2],
    eliminationOrder: items2
      .filter((t) => !t.useful)
      .sort((a, b) => sim(a.scene) - sim(b.scene))
      .map((t) => t.id),
  };
};

/* ───────── 8 한 줄에 하나씩 (마법 타일) ───────── */
function latinSquare(rng: Rng, n: number): number[] {
  const rows = shuffle(rng, [...Array(n).keys()]);
  const cols = shuffle(rng, [...Array(n).keys()]);
  const sym = shuffle(rng, [...Array(n).keys()]);
  const out: number[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out.push(sym[(rows[r] + cols[c]) % n]);
  return out;
}

const latin: Gen = (rng, v) => {
  const n = v === 3 ? 4 : 3;
  const blanksN = v === 3 ? 3 : 2;
  let full: Piece[];
  if (v === 2) {
    // 색과 모양이 따로따로 한 줄에 하나씩
    const cs = distinct(rng, 4, 3);
    const ss = distinct(rng, 4, 3);
    const C = latinSquare(rng, 3);
    let S = latinSquare(rng, 3);
    // 색과 모양이 늘 붙어 다니면 "따로"가 아니므로, 조합이 충분히 섞일 때까지 다시
    for (let k = 0; k < 50 && new Set(C.map((c, i) => `${c}${S[i]}`)).size < 6; k++) S = latinSquare(rng, 3);
    full = C.map((c, i) => piece({ color: cs[c], shape: ss[S[i]] }));
  } else {
    const sy = symbols(rng, n);
    full = latinSquare(rng, n).map((k) => sy[k]);
  }
  // 빈칸마다 다른 빈칸이 없는 줄(가로 또는 세로)이 하나는 있게 — 그 줄만 보면 바로 알 수 있도록 (스도쿠식 소거 추론 없이)
  let blanks = distinct(rng, n * n, blanksN).sort((a, b) => a - b);
  const clean = (bs: number[]) =>
    bs.every((b) => {
      const others = bs.filter((x) => x !== b);
      const rowFree = others.every((x) => Math.floor(x / n) !== Math.floor(b / n));
      const colFree = others.every((x) => x % n !== b % n);
      return rowFree || colFree;
    });
  for (let k = 0; k < 50 && !clean(blanks); k++) blanks = distinct(rng, n * n, blanksN).sort((a, b) => a - b);
  const useful = blanks.map((b) => full[b]);
  const wrong: Piece[] = [];
  const pool = shuffle(rng, full).filter((p) => !useful.some((u) => samePiece(u, p)));
  for (const p of pool) if (wrong.length < (v === 1 ? 1 : 0) && !wrong.some((w) => samePiece(w, p))) wrong.push(p);
  for (let k = 0; wrong.length < (v === 3 ? 1 : 2) && k < 6; k++)
    wrong.push(...nearMisses(rng, useful[k % useful.length], 1, shuffle(rng, ["color", "shape"] as Attr[]), [...useful, ...wrong], {
      color: valuesOf(full, "color"),
      shape: valuesOf(full, "shape"),
    }));
  const { tray, eliminationOrder } = makeTray(rng, useful, wrong);
  const answers: Record<number, Piece> = {};
  blanks.forEach((b) => (answers[b] = full[b]));
  const b0 = blanks[0];
  return {
    mode: "fill",
    layout: { kind: "grid", rows: n, cols: n },
    cells: full.map((p, i) => (blanks.includes(i) ? null : p)),
    answers,
    showDir: false,
    tray,
    hintCells: full
      .map((_, i) => i)
      .filter((i) => !blanks.includes(i) && (Math.floor(i / n) === Math.floor(b0 / n) || i % n === b0 % n)),
    eliminationOrder,
  };
};

/* ───────── 9 틀린 조각 고치기 ───────── */
const fix: Gen = (rng, v) => {
  let full: Piece[];
  let layout: Draft["layout"];
  let mates: (i: number) => number[];
  if (v === 1) {
    const sy = symbols(rng, 3);
    full = [...Array(9).keys()].map((i) => sy[i % 3]);
    layout = { kind: "row", n: 9 };
    mates = (w) => full.map((_, i) => i).filter((i) => i !== w && i % 3 === w % 3);
  } else {
    const [ra, ca] = shuffle(rng, ["color", "shape"] as Attr[]);
    const rv = distinct(rng, 4, 3);
    const cv = distinct(rng, 4, 3);
    full = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) full.push(piece({ [ra]: rv[r], [ca]: cv[c] }));
    layout = { kind: "grid", rows: 3, cols: 3 };
    mates = (w) => full.map((_, i) => i).filter((i) => i !== w && (Math.floor(i / 3) === Math.floor(w / 3) || i % 3 === w % 3));
  }
  const w = randInt(rng, 0, full.length - 1);
  const right = full[w];
  const prefer = { color: valuesOf(full, "color"), shape: valuesOf(full, "shape") };
  const [bad] = nearMisses(rng, right, 1, shuffle(rng, ["color", "shape"] as Attr[]), [], prefer);
  const wrong = nearMisses(rng, right, 3, ["color", "shape"], [bad], prefer);
  const { tray, eliminationOrder } = makeTray(rng, [right], wrong);
  const cells = [...full];
  cells[w] = bad;
  return {
    mode: "fix",
    layout,
    cells,
    answers: {},
    wrongIndex: w,
    fixPiece: right,
    showDir: false,
    tray,
    hintCells: mates(w),
    eliminationOrder,
  };
};

/* ───────── 10 규칙 옮겨 만들기 ───────── */
const build: Gen = (rng, v) => {
  if (v === 3) {
    // 견본 문: 줄마다 색, 열마다 모양 → 새 문은 첫 열만 주어짐
    const sa = distinct(rng, 4, 3);
    const ss = distinct(rng, 4, 3);
    const sample: Piece[] = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) sample.push(piece({ color: sa[r], shape: ss[c] }));
    const xs = distinct(rng, 4, 3);
    const ts = distinct(rng, 4, 3);
    const target: Piece[] = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) target.push(piece({ color: xs[r], shape: ts[c] }));
    const blanks = [1, 2, 4, 5, 7, 8];
    const useful = blanks.map((b) => target[b]);
    const spare = [0, 1, 2, 3].find((x) => !xs.includes(x)) ?? 0;
    const wrong = [piece({ color: xs[randInt(rng, 0, 2)], shape: ts[0] }), piece({ color: spare, shape: ts[randInt(rng, 1, 2)] })];
    const { tray, eliminationOrder } = makeTray(rng, useful, wrong);
    return {
      mode: "build",
      layout: { kind: "grid", rows: 3, cols: 3 },
      cells: target.map((p, i) => (blanks.includes(i) ? null : p)),
      answers: {},
      sample: { layout: { kind: "grid", rows: 3, cols: 3 }, cells: sample },
      showDir: false,
      tray,
      hintCells: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      eliminationOrder,
    };
  }
  // 견본 다리: AB AB A (v1 색만 / v2 색과 모양 함께)
  const sc = distinct(rng, 4, 2);
  const sshapes = v === 1 ? [randInt(rng, 0, 3)] : distinct(rng, 4, 2);
  const sample = [...Array(5).keys()].map((i) => piece({ color: sc[i % 2], shape: sshapes[i % sshapes.length] }));
  const xc = distinct(rng, 4, 3);
  const xt = v === 1 ? [randInt(rng, 0, 3)] : distinct(rng, 4, 2);
  const len = v === 1 ? 4 : 5;
  const target = [...Array(len).keys()].map((i) => piece({ color: xc[i % 2], shape: xt[i % xt.length] }));
  const blanks = [...Array(len).keys()].slice(1);
  const useful = blanks.map((b) => target[b]);
  const wrong =
    v === 1
      ? [piece({ color: xc[2], shape: xt[0] })]
      : [piece({ color: xc[1], shape: xt[0] })]; // 색만 바뀌고 모양은 그대로 (반쪽 규칙)
  const { tray, eliminationOrder } = makeTray(rng, useful, wrong);
  return {
    mode: "build",
    layout: { kind: "row", n: len },
    cells: target.map((p, i) => (blanks.includes(i) ? null : p)),
    answers: {},
    sample: { layout: { kind: "row", n: 5 }, cells: sample },
    showDir: false,
    tray,
    hintCells: [0, 1, 2, 3, 4],
    eliminationOrder,
  };
};

export const GENERATORS: Record<PuzzleType, Gen> = {
  row,
  grid: gridRule,
  ring,
  turn,
  pairs,
  shift,
  garden,
  latin,
  fix,
  build,
  count: countRule,
  combine,
};

export type { SceneKind };
