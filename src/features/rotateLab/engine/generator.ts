import type {
  Choice,
  DistractorKind,
  LevelConfig,
  Quarter,
  RotatePuzzle,
  RotationStep,
  Shape,
} from "../types/rotateLab.types";
import { oneMoveVariants, shapesOfSize } from "./library";
import {
  canonicalKey,
  featureCount,
  finalRotation,
  isChiral,
  isSameByRotation,
  sameOutline,
  similarity,
  symmetryOrder,
  transformKeepOrder,
} from "./shape";
import { validatePuzzle } from "./validate";
import { CELL_PALETTE, SOLID_PALETTE } from "./palette";

/**
 * 퍼즐 생성기.
 *
 * Level 설정(블록 수 · 오답 종류 · 회전 횟수 · 특징 수 …)만 보고 Round 퍼즐을 만든다.
 * 입장할 때마다 새 도형이 나오지만, 같은 Level 은 같은 규칙이라 난이도가 일정하다.
 * 만든 퍼즐은 반드시 validatePuzzle 을 통과해야 쓰인다.
 */

export type Rng = () => number;

const pick = <T>(rng: Rng, arr: T[]): T => arr[Math.floor(rng() * arr.length)];
const randInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const CHOICE_IDS = ["A", "B", "C", "D"];

/** 튀어나온 끝 수와 오목한 홈 수가 같은가 (겉보기 인상이 거의 같음) */
function sameFeatures(a: Shape, b: Shape): boolean {
  const fa = featureCount(a);
  const fb = featureCount(b);
  return fa.tips === fb.tips && fa.notches === fb.notches;
}

/** 오답 종류별로 "이 도형에서 몇 개나 만들 수 있는지" (방향과 무관하므로 도형마다 한 번만 계산) */
const variantCountCache = new Map<string, Record<DistractorKind, number>>();

function variantCounts(shape: Shape): Record<DistractorKind, number> {
  const key = canonicalKey(shape);
  const hit = variantCountCache.get(key);
  if (hit) return hit;
  const v = oneMoveVariants(shape);
  const outline = v.filter((s) => sameOutline(s, shape));
  const chiral = isChiral(shape);
  const mirrorTwins = chiral
    ? oneMoveVariants(transformKeepOrder(shape, 0, true)).filter(
        (s) => !isSameByRotation(s, shape) && sameOutline(s, shape) && sameFeatures(s, shape),
      ).length
    : 0;
  const counts: Record<DistractorKind, number> = {
    different: Infinity,
    similar: v.length,
    nearOutline: outline.length,
    twin: outline.filter((s) => sameFeatures(s, shape)).length,
    mirror: chiral ? 1 : 0,
    mirrorTwin: mirrorTwins,
  };
  variantCountCache.set(key, counts);
  return counts;
}

/** 이 도형으로 Level 의 오답 3개를 모두 만들 수 있는가 (넉넉하게: 종류별 필요한 개수 이상) */
function canMakeDistractors(shape: Shape, kinds: DistractorKind[]): boolean {
  const c = variantCounts(shape);
  const need: Partial<Record<DistractorKind, number>> = {};
  for (const k of kinds) need[k] = (need[k] ?? 0) + 1;
  // similar 는 nearOutline·twin 과 같은 후보에서 나오므로 합쳐서 확인
  const oneMove = (need.similar ?? 0) + (need.nearOutline ?? 0) + (need.twin ?? 0);
  const outline = (need.nearOutline ?? 0) + (need.twin ?? 0);
  return (
    c.similar >= oneMove &&
    c.nearOutline >= outline &&
    c.twin >= (need.twin ?? 0) &&
    c.mirror >= (need.mirror ?? 0) &&
    c.mirrorTwin >= (need.mirrorTwin ?? 0)
  );
}

/**
 * 기준 도형 후보: 회전 대칭이 없고(돌면 모양이 확실히 바뀜), 특징 수가 범위 안이고,
 * 이 Level 의 오답을 모두 만들 수 있는 도형. (Level·블록 수별로 한 번만 계산)
 */
const candidateCache = new Map<string, Shape[]>();

function targetCandidates(cfg: LevelConfig, n: number): Shape[] {
  const key = `${n}|${cfg.features.join("-")}|${cfg.distractors.join(",")}`;
  const hit = candidateCache.get(key);
  if (hit) return hit;
  const list = shapesOfSize(n).filter((s) => {
    if (symmetryOrder(s) !== 1) return false;
    const f = featureCount(s);
    const total = f.tips + f.notches;
    if (total < cfg.features[0] || total > cfg.features[1]) return false;
    return canMakeDistractors(s, cfg.distractors);
  });
  candidateCache.set(key, list);
  return list;
}

/**
 * 회전 시퀀스. 한 Level 의 Round 들은 난이도가 같다 → 회전 횟수는 Round 와 상관없이 같은 범위에서 고른다.
 * 처음 방향으로 되돌아오는 시퀀스는 피한다.
 */
export function makeRotationSequence(cfg: LevelConfig, rng: Rng): RotationStep[] {
  const [lo, hi] = cfg.rotationSteps;
  const count = randInt(rng, lo, hi);
  for (let attempt = 0; attempt < 50; attempt++) {
    const seq: RotationStep[] = [];
    for (let i = 0; i < count; i++) {
      if (!cfg.mixedDirections) seq.push(1);
      else seq.push(pick<RotationStep>(rng, [1, 1, -1, -1, 2]));
    }
    // 연속으로 정반대 회전(1 다음 -1)이나 180° 두 번(한 바퀴)은 제자리로 돌아오는 느낌이라 피함
    const bounce = seq.some(
      (s, i) => i > 0 && (s + seq[i - 1] === 0 || (s === 2 && seq[i - 1] === 2)),
    );
    if (finalRotation(0, seq) !== 0 && !bounce) return seq;
  }
  // 안전장치: 시계 방향만, 한 바퀴(4번)가 되면 마지막을 180°로
  const fallback: RotationStep[] = Array.from({ length: count }, () => 1);
  if (count % 4 === 0) fallback[count - 1] = 2;
  return fallback;
}

function makeDistractor(
  kind: DistractorKind,
  target: Shape,
  cfg: LevelConfig,
  used: Set<string>,
  rng: Rng,
): Shape | null {
  const fresh = (s: Shape) => !used.has(canonicalKey(s));

  if (kind === "mirror") {
    if (!isChiral(target)) return null;
    const m = transformKeepOrder(target, 0, true);
    return fresh(m) ? m : null;
  }

  if (kind === "similar" || kind === "nearOutline" || kind === "twin") {
    let pool = oneMoveVariants(target).filter(fresh);
    if (kind !== "similar") pool = pool.filter((s) => sameOutline(s, target));
    if (kind === "twin") pool = pool.filter((s) => sameFeatures(s, target));
    return pool.length ? pick(rng, pool) : null;
  }

  if (kind === "mirrorTwin") {
    if (!isChiral(target)) return null;
    const m = transformKeepOrder(target, 0, true);
    const pool = oneMoveVariants(m).filter(
      (s) => fresh(s) && !isSameByRotation(s, target) && sameOutline(s, target) && sameFeatures(s, target),
    );
    return pool.length ? pick(rng, pool) : null;
  }

  // different: 블록 수가 조금 달라도 되고, 기준과 많이 겹치지 않는 도형
  const n = target.length;
  const pool: Shape[] = [];
  for (let size = n - cfg.differentSizeDelta; size <= n + cfg.differentSizeDelta; size++) {
    if (size < 2) continue;
    for (const s of shapesOfSize(size)) {
      if (!fresh(s)) continue;
      if (isSameByRotation(s, target)) continue;
      if (similarity(target, s) > cfg.differentMaxSimilarity) continue;
      pool.push(s);
    }
  }
  return pool.length ? pick(rng, pool) : null;
}

function colorsFor(cfg: LevelConfig, n: number, solid: string): string[] {
  if (cfg.colorMode === "solid") return Array(n).fill(solid);
  return Array.from({ length: n }, (_, i) => CELL_PALETTE[i % CELL_PALETTE.length]);
}

function difficultyScore(cfg: LevelConfig, target: Shape, seq: RotationStep[]): number {
  const f = featureCount(target);
  const weights: Record<DistractorKind, number> = {
    different: 0,
    similar: 1.5,
    nearOutline: 2.5,
    twin: 3,
    mirror: 3.5,
    mirrorTwin: 4,
  };
  const d = cfg.distractors.reduce((a, k) => a + weights[k], 0);
  const turns = seq.reduce((a, s) => a + Math.abs(s), 0);
  return Math.round((target.length + f.tips + f.notches + d + turns + (cfg.colorMode === "solid" ? 2 : 0)) * 10) / 10;
}

/** 한 Round 퍼즐 만들기 (avoid: 같은 Level 의 앞 Round 에서 쓴 기준 도형) */
export function createRoundPuzzle(
  cfg: LevelConfig,
  round: number,
  rng: Rng = Math.random,
  avoid: Set<string> = new Set(),
  rotationDuration = 700,
): RotatePuzzle {
  for (let attempt = 0; attempt < 200; attempt++) {
    const n = randInt(rng, cfg.blocks[0], cfg.blocks[1]);
    let candidates = targetCandidates(cfg, n).filter((s) => !avoid.has(canonicalKey(s)));
    if (candidates.length === 0) candidates = targetCandidates(cfg, n);
    if (candidates.length === 0) continue;

    // 라이브러리 도형을 무작위 방향으로 돌려서 기준 도형으로 사용 (블록 순서 유지 → 색이 따라감)
    const target = transformKeepOrder(pick(rng, candidates), randInt(rng, 0, 3));
    const used = new Set<string>([canonicalKey(target)]);

    const distractors: { kind: DistractorKind; shape: Shape }[] = [];
    let ok = true;
    for (const kind of cfg.distractors) {
      const s = makeDistractor(kind, target, cfg, used, rng);
      if (!s) {
        ok = false;
        break;
      }
      used.add(canonicalKey(s));
      distractors.push({ kind, shape: s });
    }
    if (!ok) continue;

    const seq = makeRotationSequence(cfg, rng);
    const start = randInt(rng, 0, 3) as Quarter;
    const end = finalRotation(start, seq);

    // 카드 색: solid 는 카드마다 다른 색, 기준 도형 색과도 겹치지 않게 (색으로 답을 고를 수 없도록)
    const solids = shuffle(rng, SOLID_PALETTE);
    const targetSolid = solids[0];

    const correctRotation = (() => {
      const options = [0, 1, 2, 3].filter((q) => cfg.allowSameOrientation || q !== end);
      return pick(rng, options) as Quarter;
    })();

    const raw: Omit<Choice, "choiceId">[] = [
      {
        shape: target,
        rotation: correctRotation,
        colors: colorsFor(cfg, target.length, solids[1]),
        kind: "correct",
      },
      ...distractors.map((d, i) => ({
        shape: d.shape,
        rotation: randInt(rng, 0, 3) as Quarter,
        colors: colorsFor(cfg, d.shape.length, solids[2 + i]),
        kind: d.kind,
      })),
    ];
    const choices: Choice[] = shuffle(rng, raw).map((c, i) => ({ ...c, choiceId: CHOICE_IDS[i] }));
    const correct = choices.find((c) => c.kind === "correct")!;

    const puzzle: RotatePuzzle = {
      kind: "blocks",
      levelId: cfg.level,
      round,
      targetShapeId: canonicalKey(target),
      targetShape: target,
      targetColors: colorsFor(cfg, target.length, targetSolid),
      targetStartRotation: start,
      targetRotationSequence: seq,
      rotationDuration,
      choices,
      correctChoiceId: correct.choiceId,
      difficulty: difficultyScore(cfg, target, seq),
      difficultyTags: cfg.difficultyTags,
    };

    if (validatePuzzle(puzzle).length === 0) return puzzle;
  }
  throw new Error(`[Rotate Lab] Level ${cfg.level} Round ${round}: 조건에 맞는 퍼즐을 만들지 못함`);
}

/** 한 Level 의 Round 퍼즐들 (Round 마다 다른 기준 도형) */
export function createLevelPuzzles(
  cfg: LevelConfig,
  rounds: number,
  rng: Rng = Math.random,
  rotationDuration?: number,
): RotatePuzzle[] {
  const avoid = new Set<string>();
  const out: RotatePuzzle[] = [];
  for (let r = 1; r <= rounds; r++) {
    const p = createRoundPuzzle(cfg, r, rng, avoid, rotationDuration);
    avoid.add(p.targetShapeId);
    out.push(p);
  }
  return out;
}

/** 힌트용: 오답을 "가장 덜 닮은 것"부터 차례로 */
export function eliminationOrder(puzzle: RotatePuzzle): string[] {
  return puzzle.choices
    .filter((c) => c.choiceId !== puzzle.correctChoiceId)
    .map((c) => ({ id: c.choiceId, sim: similarity(puzzle.targetShape, c.shape) }))
    .sort((a, b) => a.sim - b.sim)
    .map((x) => x.id);
}
