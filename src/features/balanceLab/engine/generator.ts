import type { BalancePuzzle, BalanceType, LabKind, LevelSpec, Piece, Placed, Weight } from "../types/balanceLab.types";
import { distOf, mirror, SLOTS, sideOf, slotOf, torque } from "./physics";

export type Rng = () => number;
const randInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = <T>(rng: Rng, a: readonly T[]): T => a[Math.floor(rng() * a.length)];
function shuffle<T>(rng: Rng, a: readonly T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
const W = (n: number) => n as Weight;
const ALL_SLOTS = [...Array(SLOTS).keys()];

/* ───────── 정답 세기 ───────── */

/** 지금 시소 위 조각 (칸 → 조각) */
export const boardOf = (placed: Placed[]) => new Map(placed.map((p) => [p.slot, p.piece]));

/**
 * 트레이 조각을 빈칸(open)에 모두 놓는 방법 중 균형이 맞는 것.
 * 같은 무게 조각끼리 자리만 바꾼 배치는 하나로 센다.
 */
export function solveAll(base: Map<number, Piece>, tray: Piece[], open: number[]) {
  let count = 0;
  let total = 0;
  let first: Record<string, number> | null = null;
  const used = new Set<number>();
  const seen = new Set<string>();
  const assign: Record<string, number> = {};
  const go = (k: number, t: number) => {
    if (k === tray.length) {
      // 같은 무게끼리 바뀐 배치는 같은 배치
      const key = tray
        .map((p) => `${assign[p.id]}:${p.weight}`)
        .sort()
        .join(",");
      if (seen.has(key)) return;
      seen.add(key);
      total++;
      if (t === 0) {
        count++;
        if (!first) first = { ...assign };
      }
      return;
    }
    const p = tray[k];
    for (const s of open) {
      if (used.has(s)) continue;
      used.add(s);
      assign[p.id] = s;
      go(k + 1, t + sideOf(s) * distOf(s) * p.weight);
      used.delete(s);
    }
  };
  go(0, torque(base));
  return { count, total, first: first as Record<string, number> | null };
}

/** 짝 맞추기: 표시된 칸을 모두 채우는 트레이 조각 고르기 (무게 조합 기준으로 센다) */
export function solveMatch(base: Map<number, Piece>, tray: Piece[], targets: number[]) {
  let first: Record<string, number> | null = null;
  const combos = new Set<string>();
  const used = new Set<string>();
  const assign: Record<string, number> = {};
  const go = (k: number, t: number, ws: number[]) => {
    if (k === targets.length) {
      if (t === 0) {
        combos.add(ws.join(","));
        if (!first) first = { ...assign };
      }
      return;
    }
    const s = targets[k];
    for (const p of tray) {
      if (used.has(p.id)) continue;
      used.add(p.id);
      assign[p.id] = s;
      go(k + 1, t + sideOf(s) * distOf(s) * p.weight, [...ws, p.weight]);
      delete assign[p.id];
      used.delete(p.id);
    }
  };
  go(0, torque(base), []);
  return { count: combos.size, first: first as Record<string, number> | null };
}

/** 한 개 옮기기: 옮길 수 있는 조각 하나를 다른 빈칸으로 옮겨 균형이 되는 수 */
export function solveMove(placed: Placed[], blocked: number[]) {
  const occupied = new Set(placed.map((p) => p.slot));
  const empty = ALL_SLOTS.filter((s) => !occupied.has(s) && !blocked.includes(s));
  let count = 0;
  let first: Record<string, number> | null = null;
  const t0 = torque(boardOf(placed));
  for (const p of placed) {
    if (p.locked) continue;
    for (const s of empty) {
      const t = t0 - sideOf(p.slot) * distOf(p.slot) * p.piece.weight + sideOf(s) * distOf(s) * p.piece.weight;
      if (t === 0) {
        count++;
        if (!first) first = { [p.piece.id]: s };
      }
    }
  }
  return { count, first };
}

/* ───────── 유형별 생성기 ───────── */

type Draft = Omit<BalancePuzzle, "levelId" | "round" | "lab" | "difficultyTags" | "type">;
type Gen = (rng: Rng, v: number) => Draft | null;

let uid = 0;
const piece = (weight: number, box = false): Piece => ({ id: `p${uid++}`, weight: W(weight), box: box || undefined });
const put = (slot: number, weight: number, locked = true, box = false): Placed => ({ slot, piece: piece(weight, box), locked });
const randSlots = (rng: Rng, k: number, from: number[] = ALL_SLOTS) => shuffle(rng, from).slice(0, k);

/** 1 예측 */
const predict: Gen = (rng, v) => {
  let placed: Placed[] = [];
  if (v === 1) {
    // 같은 거리, 무게 차이 큼 (1 대 3)
    const d = randInt(rng, 1, 4);
    const [a, b] = shuffle(rng, [1, 3]);
    placed = [put(slotOf(-1, d), a), put(slotOf(1, d), b)];
  } else if (v === 2) {
    // 거울 배치, 2개 대 2개 — 무게 합으로 맞힐 수 있게 (기울기 = 합의 차이와 같은 쪽)
    const [d1, d2] = randSlots(rng, 2, [1, 2, 3, 4]);
    const ws = [0, 0, 0, 0].map(() => randInt(rng, 1, 3));
    placed = [put(slotOf(-1, d1), ws[0]), put(slotOf(-1, d2), ws[1]), put(slotOf(1, d1), ws[2]), put(slotOf(1, d2), ws[3])];
    const sumDiff = ws[2] + ws[3] - ws[0] - ws[1];
    if (sumDiff === 0 || Math.sign(sumDiff) !== Math.sign(torque(boardOf(placed)))) return null;
  } else if (v === 3) {
    // 같은 무게, 거리만 다름
    const w = randInt(rng, 1, 3);
    const [dl, dr] = randSlots(rng, 2, [1, 2, 3, 4]);
    placed = [put(slotOf(-1, dl), w), put(slotOf(1, dr), w)];
  } else if (v === 4) {
    // 무게도 거리도 다름 — 무거운 콩이 가까이. 힘 차이 1~2
    const [wl, wr] = randSlots(rng, 2, [1, 2, 3]);
    const [dl, dr] = randSlots(rng, 2, [1, 2, 3, 4]);
    placed = [put(slotOf(-1, dl), wl), put(slotOf(1, dr), wr)];
    const t = Math.abs(torque(boardOf(placed)));
    if (t < 1 || t > 2 || (wl - wr) * (dl - dr) >= 0) return null;
  } else {
    // 콩 3~4개, 힘 차이 1 (아주 비슷)
    const n = randInt(rng, 3, 4);
    const slots = randSlots(rng, n);
    if (!slots.some((s) => s < 4) || !slots.some((s) => s >= 4)) return null;
    placed = slots.map((s) => put(s, randInt(rng, 1, 3)));
    if (Math.abs(torque(boardOf(placed))) !== 1) return null;
  }
  const t = torque(boardOf(placed));
  if (t === 0) return null;
  return { placed, blocked: [], tray: [], predictAnswer: t > 0 ? 1 : -1, solution: {}, solutionCount: 1 };
};

/** 2 짝 맞추기 */
const match: Gen = (rng, v) => {
  let placed: Placed[];
  let targets: number[];
  let need: number[];
  if (v === 1) {
    const d = randInt(rng, 1, 4);
    const w = randInt(rng, 1, 3);
    placed = [put(slotOf(-1, d), w)];
    targets = [slotOf(1, d)];
    need = [w];
  } else if (v === 2) {
    const [d1, d2] = randSlots(rng, 2, [1, 2, 3, 4]).sort();
    const ws = [randInt(rng, 1, 3), randInt(rng, 1, 3)];
    placed = [put(slotOf(-1, d1), ws[0]), put(slotOf(-1, d2), ws[1])];
    targets = [slotOf(1, d1), slotOf(1, d2)];
    need = ws;
  } else {
    // 표시된 칸 2개, 거리가 다름 (거울 아님)
    const fixedSlots = randSlots(rng, randInt(rng, 1, 2), [0, 1, 2, 3]);
    placed = fixedSlots.map((s) => put(s, randInt(rng, 1, 3)));
    targets = randSlots(rng, 2, [4, 5, 6, 7]).sort();
    if (targets.every((t) => placed.some((p) => mirror(p.slot) === t))) return null;
    need = [randInt(rng, 1, 3), randInt(rng, 1, 3)];
    // need 를 맞춰 넣으면 균형이 되도록 왼쪽 마지막 조각 무게를 정한다
    const right = targets.reduce((a, s, i) => a + distOf(s) * need[i], 0);
    const others = placed.slice(1).reduce((a, p) => a + distOf(p.slot) * p.piece.weight, 0);
    const rest = right - others;
    const d0 = distOf(placed[0].slot);
    if (rest <= 0 || rest % d0 !== 0 || rest / d0 > 3) return null;
    placed[0] = put(placed[0].slot, rest / d0);
  }
  const extra = v === 1 ? [1, 2, 3].filter((w) => w !== need[0]) : [randInt(rng, 1, 3), randInt(rng, 1, 3)];
  const tray = shuffle(rng, [...need, ...extra].map((w) => piece(w)));
  const r = solveMatch(boardOf(placed), tray, targets);
  if (r.count !== 1 || !r.first) return null;
  return { placed, blocked: [], tray, targets, solution: r.first, solutionCount: 1 };
};

/** 무거운 콩 가까이 = 가벼운 콩 멀리 (w1·d1 = w2·d2, w2 < w1) */
const LEVER_PAIRS: [number, number, number, number][] = [];
for (let w1 = 1; w1 <= 3; w1++)
  for (let d1 = 1; d1 <= 4; d1++)
    for (let w2 = 1; w2 < w1; w2++) {
      const d2 = (w1 * d1) / w2;
      if (Number.isInteger(d2) && d2 <= 4 && d2 !== d1) LEVER_PAIRS.push([w1, d1, w2, d2]);
    }

/** 3 자리 찾기 */
const spot: Gen = (rng, v) => {
  let placed: Placed[];
  let w2: number;
  if (v === 1) {
    const d = randInt(rng, 1, 4);
    const w = randInt(rng, 1, 3);
    placed = [put(slotOf(-1, d), w)];
    w2 = w;
  } else if (v === 2) {
    const [w1, d1, ww] = pick(rng, LEVER_PAIRS);
    const side = rng() < 0.5 ? -1 : 1;
    placed = [put(slotOf(side, d1), w1)];
    w2 = ww;
  } else {
    // 고정 콩 2~3개 + 콩 1개: 그 콩이 들어갈 자리가 딱 하나
    const n = v === 3 ? 2 : 3;
    placed = randSlots(rng, n).map((s) => put(s, randInt(rng, 1, 3)));
    w2 = randInt(rng, 1, 3);
    const t = torque(boardOf(placed));
    if (t === 0) return null;
  }
  const tray = [piece(w2)];
  const open = ALL_SLOTS.filter((s) => !placed.some((p) => p.slot === s));
  const r = solveAll(boardOf(placed), tray, open);
  if (r.count !== 1 || !r.first) return null;
  return { placed, blocked: [], tray, solution: r.first, solutionCount: 1 };
};

/** 4 한 개 옮기기 */
const move: Gen = (rng, v) => {
  const n = v === 1 ? 3 : v === 2 ? 4 : 5;
  const lockedN = v === 1 ? 0 : v === 2 ? randInt(rng, 1, 2) : 2;
  const slots = randSlots(rng, n);
  const placed = slots.map((s, i) => put(s, randInt(rng, 1, 3), i < lockedN));
  if (torque(boardOf(placed)) !== 0) return null; // 먼저 균형인 판을 만들고
  const movable = placed.filter((p) => !p.locked);
  const p = pick(rng, movable);
  const empty = ALL_SLOTS.filter((s) => !placed.some((q) => q.slot === s));
  p.slot = pick(rng, empty); // 하나를 옮겨 흐트러뜨린다
  if (torque(boardOf(placed)) === 0) return null;
  const r = solveMove(placed, []);
  if (r.count < 1 || r.count > 2 || !r.first) return null;
  return { placed, blocked: [], tray: [], solution: r.first, solutionCount: r.count };
};

/** 5 다 올리기 · 6 비밀 상자 — 정답 배치를 먼저 만들고 거꾸로 문제를 만든다 */
function design(
  rng: Rng,
  o: { fixed: number; boxes?: number; tray: number; blocked: number; dists?: number[]; maxRatio: number },
): Draft | null {
  const openAll = o.dists ? ALL_SLOTS.filter((s) => o.dists!.includes(distOf(s))) : ALL_SLOTS;
  const blockedFromDists = o.dists ? ALL_SLOTS.filter((s) => !openAll.includes(s)) : [];
  const slots = randSlots(rng, (o.boxes ?? 0) + o.fixed + o.tray + o.blocked, openAll);
  const boxSlots = slots.slice(0, o.boxes ?? 0);
  const fixedSlots = slots.slice(boxSlots.length, boxSlots.length + o.fixed);
  const traySlots = slots.slice(boxSlots.length + o.fixed, boxSlots.length + o.fixed + o.tray);
  const blocked = [...slots.slice(boxSlots.length + o.fixed + o.tray), ...blockedFromDists];
  const placed: Placed[] = [
    ...boxSlots.map((s) => put(s, randInt(rng, 1, 3), true, true)),
    ...fixedSlots.map((s) => put(s, randInt(rng, 1, 3), true)),
  ];
  // 트레이 조각: 마지막 하나는 균형이 되도록 무게를 맞춘다
  const ws = traySlots.slice(0, -1).map(() => randInt(rng, 1, 3));
  const partial = torque([
    ...placed.map((p) => [p.slot, p.piece] as [number, Piece]),
    ...traySlots.slice(0, -1).map((s, i) => [s, piece(ws[i])] as [number, Piece]),
  ]);
  const last = traySlots[traySlots.length - 1];
  const need = -partial / (sideOf(last) * distOf(last));
  if (!Number.isInteger(need) || need < 1 || need > 3) return null;
  const tray = shuffle(rng, [...ws, need].map((w) => piece(w)));
  const base = boardOf(placed);
  if (placed.length > 0 && torque(base) === 0) return null; // 처음부터 균형인 판은 없음
  const open = ALL_SLOTS.filter((s) => !base.has(s) && !blocked.includes(s));
  const r = solveAll(base, tray, open);
  if (r.count < 1 || !r.first || r.count / r.total > o.maxRatio) return null;
  return { placed, blocked, tray, solution: r.first, solutionCount: r.count };
}

const all: Gen = (rng, v) => {
  const T: Record<number, Parameters<typeof design>[1]> = {
    1: { fixed: 1, tray: 2, blocked: 0, dists: pickDists(rng), maxRatio: 0.5 },
    2: { fixed: 0, tray: 2, blocked: 0, maxRatio: 0.3 },
    3: { fixed: 1, tray: 2, blocked: 0, maxRatio: 0.25 },
    4: { fixed: 1, tray: 3, blocked: 0, maxRatio: 0.2 },
    5: { fixed: 2, tray: 3, blocked: 2, maxRatio: 0.2 },
    6: { fixed: 1, tray: 4, blocked: 0, maxRatio: 0.15 },
    7: { fixed: 2, tray: 4, blocked: 3, maxRatio: 0.15 },
    8: { fixed: 2, tray: 5, blocked: 2, maxRatio: 0.12 },
    9: { fixed: 2, tray: 2, blocked: 0, dists: pickDists(rng), maxRatio: 0.5 },
    10: { fixed: 3, tray: 5, blocked: 0, maxRatio: 0.12 },
  };
  return design(rng, T[v] ?? T[2]);
};
function pickDists(rng: Rng) {
  return randSlots(rng, 2, [1, 2, 3, 4]);
}

const box: Gen = (rng, v) => {
  if (v === 1) {
    // 상자 1 + 콩 1개의 자리 찾기
    const [w1, d1, w2] = rng() < 0.4 ? (() => { const w = randInt(rng, 1, 3); return [w, randInt(rng, 1, 4), w]; })() : pick(rng, LEVER_PAIRS);
    const placed = [put(slotOf(-1, d1), w1, true, true)];
    const tray = [piece(w2)];
    const open = ALL_SLOTS.filter((s) => s !== placed[0].slot);
    const r = solveAll(boardOf(placed), tray, open);
    if (r.count !== 1 || !r.first) return null;
    return { placed, blocked: [], tray, solution: r.first, solutionCount: 1 };
  }
  const T: Record<number, Parameters<typeof design>[1]> = {
    2: { fixed: 0, boxes: 1, tray: 2, blocked: 0, maxRatio: 0.3 },
    3: { fixed: 1, boxes: 1, tray: 3, blocked: 0, maxRatio: 0.2 },
    4: { fixed: 0, boxes: 2, tray: 3, blocked: 0, maxRatio: 0.2 },
  };
  return design(rng, T[v] ?? T[2]);
};

export const GENERATORS: Record<BalanceType, Gen> = { predict, match, spot, move, all, box };

/* ───────── 문제 만들기 ───────── */

export function createRoundPuzzle(spec: LevelSpec, round: number, rng: Rng = Math.random): BalancePuzzle {
  const r = spec.rounds?.[round - 1];
  const type = r?.type ?? spec.type;
  const variant = r?.variant ?? spec.variant;
  const lab: LabKind = r?.lab ?? spec.lab;
  for (let attempt = 0; attempt < 4000; attempt++) {
    const d = GENERATORS[type](rng, variant);
    if (!d) continue;
    const p: BalancePuzzle = { ...d, levelId: spec.level, round, type, lab, difficultyTags: spec.tags };
    if (validatePuzzle(p).length === 0) return p;
  }
  throw new Error(`[Balance Lab] Level ${spec.level} Round ${round}: 문제를 만들지 못함`);
}

export function createLevelPuzzles(spec: LevelSpec, rounds: number, rng: Rng = Math.random): BalancePuzzle[] {
  const out: BalancePuzzle[] = [];
  const key = (p: BalancePuzzle) => JSON.stringify([p.placed.map((q) => [q.slot, q.piece.weight]), p.tray.map((t) => t.weight).sort(), p.blocked]);
  const seen = new Set<string>();
  for (let r = 1; r <= rounds; r++) {
    let p = createRoundPuzzle(spec, r, rng);
    for (let i = 0; i < 30 && seen.has(key(p)); i++) p = createRoundPuzzle(spec, r, rng);
    seen.add(key(p));
    out.push(p);
  }
  return out;
}

/* ───────── 검사 ───────── */

/** 문제 검사 — 하나라도 어기면 버리고 다시 만든다 */
export function validatePuzzle(p: BalancePuzzle): string[] {
  const errs: string[] = [];
  const base = boardOf(p.placed);
  const slots = p.placed.map((q) => q.slot);
  if (new Set(slots).size !== slots.length) errs.push("한 칸에 조각이 둘");
  if (p.blocked.some((b) => base.has(b))) errs.push("막힌 칸에 조각");
  const t0 = torque(base);
  switch (p.type) {
    case "predict":
      if (t0 === 0) errs.push("예측: 처음부터 균형");
      if (p.predictAnswer !== (t0 > 0 ? 1 : -1)) errs.push("예측: 정답 쪽이 다름");
      break;
    case "match": {
      if (!p.targets?.length) errs.push("짝 맞추기: 표시된 칸 없음");
      else if (solveMatch(base, p.tray, p.targets).count !== 1) errs.push("짝 맞추기: 답이 하나가 아님");
      break;
    }
    case "move": {
      if (t0 === 0) errs.push("옮기기: 처음부터 균형");
      if (solveMove(p.placed, p.blocked).count < 1) errs.push("옮기기: 한 번에 균형을 만들 수 없음");
      break;
    }
    default: {
      if (p.placed.length > 0 && t0 === 0) errs.push("처음부터 균형");
      const open = [...Array(SLOTS).keys()].filter((s) => !base.has(s) && !p.blocked.includes(s));
      const r = solveAll(base, p.tray, open);
      if (r.count < 1) errs.push("트레이 조각으로 균형을 만들 수 없음");
      if (p.type === "spot" && r.count !== 1) errs.push("자리 찾기: 맞는 칸이 하나가 아님");
      if (open.length < p.tray.length) errs.push("빈칸이 모자람");
    }
  }
  // 힌트 3 의 정답 배치가 정말 균형인지
  if (p.type !== "predict") {
    const b = new Map(base);
    for (const [id, s] of Object.entries(p.solution)) {
      const fromTray = p.tray.find((t) => t.id === id);
      const fromBoard = p.placed.find((q) => q.piece.id === id);
      if (fromBoard) b.delete(fromBoard.slot);
      const pc = fromTray ?? fromBoard?.piece;
      if (!pc) errs.push("정답 배치에 없는 조각");
      else b.set(s, pc);
    }
    if (torque(b) !== 0) errs.push("정답 배치가 균형이 아님");
  }
  return errs;
}
