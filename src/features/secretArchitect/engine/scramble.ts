import type {
  BoardState,
  RoundConfig,
  Scramble,
} from "../types/slidingPuzzle.types";
import {
  applyMove,
  createSolved,
  emptyPos,
  neighbors,
  stateKey,
} from "./board";
import { solve } from "./solver";

/**
 * 섞기 (지침서 §7).
 *
 * 무작위 순열로 조각을 흩뿌리지 않는다. 완성 상태에서 "실제로 가능한 이동"만 반복하므로
 * 만들어진 퍼즐은 언제나 풀 수 있다.
 *  - 직전 이동을 바로 되돌리지 않는다 (같은 조각 왕복 금지)
 *  - 이미 지나온 배치로 돌아가는 이동은 가능한 한 피한다 (제자리 맴돌기 방지)
 *  - 섞은 뒤 Solver 로 "최소 이동 수"를 재서 Round 설정(minMoves~maxMoves) 안에 들 때만 채택
 *    → 같은 Level·Round 는 매번 다른 배치지만 난이도는 같다
 */

export type Rng = () => number;

const randInt = (rng: Rng, lo: number, hi: number) =>
  lo + Math.floor(rng() * (hi - lo + 1));

/** 완성 상태에서 steps 번 실제로 밀어 본 결과 */
export function randomWalk(size: number, steps: number, rng: Rng) {
  let state = createSolved(size);
  const walk: number[] = [];
  const visited = new Set<string>([stateKey(state)]);
  let prevEmpty = -1;

  for (let i = 0; i < steps; i++) {
    const e = emptyPos(state, size);
    const candidates = neighbors(e, size).filter((p) => p !== prevEmpty);
    const fresh = candidates.filter(
      (p) => !visited.has(stateKey(applyMove(state, size, p))),
    );
    const pool = fresh.length > 0 ? fresh : candidates;
    const pos = pool[Math.floor(rng() * pool.length)];

    state = applyMove(state, size, pos);
    visited.add(stateKey(state));
    walk.push(pos);
    prevEmpty = e;
  }
  return { state, walk };
}

/** Solver 탐색 한도 (섞기 1회당). 4×4 깊은 배치에서 기기가 멈추지 않도록 제한 */
const SCRAMBLE_SOLVE_BUDGET: Record<number, number> = {
  2: 10_000,
  3: 400_000,
  4: 150_000,
};

const MAX_ATTEMPTS = 80;

export function createScramble(config: RoundConfig, rng: Rng = Math.random): Scramble {
  const { size, minMoves, maxMoves } = config;
  // 2×2 는 전체 배치가 12개뿐이라 걸은 횟수 = 최소 이동 수 (최대 6)
  const walkMax = size === 2 ? Math.min(maxMoves, 6) : Math.ceil(maxMoves * 1.8) + 2;
  const walkMin = size === 2 ? Math.min(minMoves, 6) : minMoves;

  let best: Scramble | null = null;
  let bestGap = Infinity;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const { state, walk } = randomWalk(size, randInt(rng, walkMin, walkMax), rng);
    const solved = solve(state, size, { maxNodes: SCRAMBLE_SOLVE_BUDGET[size] });
    const distance = solved ? solved.path.length : null;
    if (distance === 0) continue;

    if (distance !== null && distance >= minMoves && distance <= maxMoves) {
      return { size, state, walk, distance };
    }

    // 범위에 못 들었으면 가장 가까운 후보를 기억해 둔다 (안전장치)
    const gap =
      distance === null
        ? 1000
        : distance < minMoves
          ? minMoves - distance
          : distance - maxMoves;
    if (gap < bestGap) {
      bestGap = gap;
      best = { size, state, walk, distance };
    }
  }

  if (best) return best;
  const { state, walk } = randomWalk(size, Math.max(1, minMoves), rng);
  return { size, state, walk, distance: null };
}

/** 지나온 배치 기록에 새 배치를 붙인다. 예전 배치로 돌아왔으면 그 사이 고리는 잘라 낸다. */
export function pushTrail(trail: number[][], state: BoardState): number[][] {
  const key = stateKey(state);
  const idx = trail.findIndex((s) => stateKey(s) === key);
  if (idx >= 0) return trail.slice(0, idx + 1);
  return [...trail, state.slice()];
}

/** 완성 상태 → 섞인 상태까지의 배치 기록 (고리 제거) */
export function trailFromWalk(size: number, walk: number[]): number[][] {
  let state = createSolved(size);
  let trail: number[][] = [state];
  for (const pos of walk) {
    state = applyMove(state, size, pos);
    trail = pushTrail(trail, state);
  }
  return trail;
}
