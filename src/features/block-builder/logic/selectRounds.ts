import type {
  BlockBuilderPuzzle,
  LevelConfig,
} from "../types/blockBuilder.types";
import { getPiece } from "../data/pieceLibrary";
import { rotateCells, shapeKey } from "./cells";
import { PUZZLE_VARIANTS, transformPuzzle } from "./variants";

export type Rng = () => number;

const pick = <T>(rng: Rng, arr: T[]): T => arr[Math.floor(rng() * arr.length)];

export function shuffled<T>(rng: Rng, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 목표 모양(회전해서 같으면 같은 모양) */
const shapeSig = (p: BlockBuilderPuzzle) =>
  ([0, 1, 2, 3] as const)
    .map((r) => shapeKey(rotateCells(p.targetCells, r)))
    .sort()[0];
const setSig = (p: BlockBuilderPuzzle) =>
  [...p.solutionPieceIds].sort().join(",");

/** Level 1용: 필요한 회전 방향(시계 90° / 180° / 반시계 90°)을 라운드마다 다르게 */
const rotationKind = (p: BlockBuilderPuzzle) => {
  const s = p.solution[0];
  return (((s.rotation - p.initialRotations[s.pieceId]) % 4) + 4) % 4;
};

/** 세 퍼즐의 난이도 지표가 얼마나 흩어져 있는가 (작을수록 균일) */
export function difficultySpread(ps: BlockBuilderPuzzle[]): number {
  const feats = ps.map((p) => [
    Math.log2(p.metrics.searchEffort + 1) / 2,
    p.metrics.shapeComplexity / 2,
    p.metrics.placementComplexity / 2,
    p.metrics.targetCellCount / 4,
    p.metrics.rotatedPieceCount,
  ]);
  let total = 0;
  for (let f = 0; f < feats[0].length; f++) {
    const vals = feats.map((v) => v[f]);
    total += Math.max(...vals) - Math.min(...vals);
  }
  return total;
}

const CANDIDATES = 12; // 후보로 뽑아 볼 풀 항목 수
const TRIPLE_TRIES = 60; // 라운드 3개 조합 시도 횟수

/**
 * 한 Level 의 Round 3개를 "무작위로" 만든다.
 *  1) 풀에서 (최근에 안 나온 것 우선) 후보를 뽑고
 *  2) 후보마다 무작위 변형(회전/반전)을 적용한 뒤
 *  3) "목표 모양·조각 구성이 서로 다른" 3개 조합 중 난이도 지표가 가장 균일한 조합을 선택
 *  4) 조각 순서(= 색)를 섞는다.
 * 모든 풀 항목이 같은 레벨 난이도 윈도를 만족하므로 세 라운드는 항상 같은 난이도 수준이다.
 */
export function selectRounds(
  pool: BlockBuilderPuzzle[],
  config: LevelConfig,
  rng: Rng,
  recentIds: Set<string>,
  rounds = 3,
): BlockBuilderPuzzle[] {
  const fresh = pool.filter((p) => !recentIds.has(p.id));
  const source = fresh.length >= rounds * 2 ? fresh : pool;
  const needDistinctRotation = !!config.difficultyProfile.fixedRotationSteps; // Level 1

  const valid = (t: BlockBuilderPuzzle[]) =>
    new Set(t.map(shapeSig)).size === rounds &&
    new Set(t.map(setSig)).size === rounds &&
    (!needDistinctRotation || new Set(t.map(rotationKind)).size === rounds);

  let best: BlockBuilderPuzzle[] | null = null;
  let bestScore = Infinity;
  let fallback: BlockBuilderPuzzle[] = [];

  // 조건을 만족하는 조합이 없으면 후보(와 변형)를 새로 뽑아 다시 시도한다
  for (let attempt = 0; attempt < 8 && !best; attempt++) {
    const candidates = shuffled(rng, attempt < 4 ? source : pool)
      .slice(0, CANDIDATES)
      .map((p) => transformPuzzle(p, pick(rng, PUZZLE_VARIANTS)));
    if (attempt === 0) fallback = candidates.slice(0, rounds);
    for (let i = 0; i < TRIPLE_TRIES; i++) {
      const t = shuffled(rng, candidates).slice(0, rounds);
      if (t.length < rounds || !valid(t)) continue;
      const s = difficultySpread(t);
      if (s < bestScore) {
        bestScore = s;
        best = t;
      }
    }
  }
  const chosen = best ?? fallback;

  return chosen.map((p, i) => ({
    ...p,
    round: i + 1,
    availablePieces: shuffled(rng, p.availablePieces),
  }));
}

export const pieceCellTotal = (p: BlockBuilderPuzzle) =>
  p.solutionPieceIds.reduce((s, id) => s + getPiece(id).size, 0);
