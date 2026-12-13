/**
 * Secret Architect 엔진 검증 (UI 없이 순수 로직만).
 *
 *   npx tsx scripts/secret-architect/verifyEngine.ts          # 기본 (레벨·라운드당 20번 섞기)
 *   npx tsx scripts/secret-architect/verifyEngine.ts --n=50   # 더 많이
 *
 * 확인 항목
 *  1. 보드 기본 규칙 (인접 이동만, 대각선·빈칸 없는 이동 불가)
 *  2. 모든 Level·Round 의 섞기 결과가 해결 가능하고, walk 를 재생하면 같은 배치가 되는지
 *  3. 최소 이동 수가 levelConfigs 범위 안에 드는 비율, 섞기 1회 소요 시간
 *  4. 힌트만 따라가도 반드시 완성되는지 (아이가 엉뚱하게 움직인 뒤에도)
 *  5. Solver 가 돌려준 풀이가 실제로 완성되는지
 */
import {
  applyMove,
  canMove,
  createSolved,
  isSolvable,
  isSolved,
  movablePositions,
} from "../../src/features/secretArchitect/engine/board";
import { findHintMove } from "../../src/features/secretArchitect/engine/hint";
import {
  createScramble,
  pushTrail,
  trailFromWalk,
} from "../../src/features/secretArchitect/engine/scramble";
import { solve } from "../../src/features/secretArchitect/engine/solver";
import { levelConfigs } from "../../src/features/secretArchitect/stages/levelConfigs";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }),
) as Record<string, string>;
const N = Number(args.n ?? 20);

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) {
    failures++;
    console.error("  ✗", msg);
  }
};

// 재현 가능한 난수
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* 1. 기본 규칙 */
console.log("1) 보드 기본 규칙");
{
  const s = createSolved(3); // 빈칸 = 8번 칸 (오른쪽 아래)
  check(isSolved(s), "완성 상태 판정");
  check(canMove(s, 3, 5) && canMove(s, 3, 7), "빈칸 위/왼쪽 조각은 이동 가능");
  check(!canMove(s, 3, 4), "대각선 조각은 이동 불가");
  check(!canMove(s, 3, 0), "멀리 있는 조각은 이동 불가");
  check(!canMove(s, 3, 8), "빈칸 자체는 이동 불가");
  const m = applyMove(s, 3, 7);
  check(m[8] === 7 && m[7] === 8, "이동하면 빈칸과 자리 교환");
  check(applyMove(s, 3, 0).join() === s.join(), "불가능한 이동은 상태 변화 없음");
  check(movablePositions(s, 3).sort().join() === "5,7", "움직일 수 있는 조각 목록");
}

/* 2~4. 레벨별 섞기 + 힌트 */
console.log(`2~4) 레벨별 섞기 (Level·Round 당 ${N}번)`);
const rng = mulberry32(20261213);
const stats: Record<number, { times: number[]; out: number }> = {
  2: { times: [], out: 0 },
  3: { times: [], out: 0 },
  4: { times: [], out: 0 },
};
let hintMaxMs = 0;

for (const cfg of levelConfigs) {
  const line: string[] = [];
  for (const round of cfg.rounds) {
    const ds: number[] = [];
    for (let i = 0; i < N; i++) {
      const t0 = performance.now();
      const sc = createScramble(round, rng);
      stats[round.size].times.push(performance.now() - t0);

      check(isSolvable(sc.state, round.size), `L${cfg.level} ${round.size}×${round.size}: 해결 불가 배치`);
      let replay = createSolved(round.size);
      for (const p of sc.walk) {
        check(canMove(replay, round.size, p), `L${cfg.level}: walk 에 불가능한 이동`);
        replay = applyMove(replay, round.size, p);
      }
      check(replay.join() === sc.state.join(), `L${cfg.level}: walk 재생 결과 불일치`);
      check(!isSolved(sc.state), `L${cfg.level}: 섞었는데 이미 완성 상태`);

      const d = sc.distance ?? -1;
      ds.push(d);
      if (d < round.minMoves || d > round.maxMoves) stats[round.size].out++;

      // 4. 힌트 따라가기 — 처음 몇 번은 아이가 엉뚱하게 움직였다고 가정
      let state = sc.state;
      let trail = trailFromWalk(round.size, sc.walk);
      const wander = i % 2 === 0 ? 0 : 6;
      for (let w = 0; w < wander; w++) {
        const opts = movablePositions(state, round.size);
        state = applyMove(state, round.size, opts[Math.floor(rng() * opts.length)]);
        trail = pushTrail(trail, state);
      }
      let steps = 0;
      while (!isSolved(state) && steps < 400) {
        const h0 = performance.now();
        const pos = findHintMove(state, round.size, trail);
        hintMaxMs = Math.max(hintMaxMs, performance.now() - h0);
        if (pos === null || !canMove(state, round.size, pos)) {
          check(false, `L${cfg.level}: 힌트가 불가능한 수를 줌`);
          break;
        }
        state = applyMove(state, round.size, pos);
        trail = pushTrail(trail, state);
        steps++;
      }
      check(isSolved(state), `L${cfg.level} ${round.size}×${round.size}: 힌트만 따라가서 완성 실패`);
      if (wander === 0 && sc.distance !== null && round.size < 4) {
        check(steps === sc.distance, `L${cfg.level}: 힌트 경로가 최단이 아님 (${steps} vs ${sc.distance})`);
      }
    }
    const sorted = ds.slice().sort((a, b) => a - b);
    line.push(`${round.size}×${round.size} [${round.minMoves}-${round.maxMoves}] → ${sorted[0]}~${sorted[sorted.length - 1]}`);
  }
  console.log(`  Level ${String(cfg.level).padStart(2)}: ${line.join(" | ")}`);
}

console.log("섞기 1회 소요 시간 / 범위 밖 비율");
for (const size of [2, 3, 4]) {
  const t = stats[size].times;
  const avg = t.reduce((a, b) => a + b, 0) / t.length;
  console.log(
    `  ${size}×${size}: 평균 ${avg.toFixed(1)}ms, 최대 ${Math.max(...t).toFixed(1)}ms, 범위 밖 ${stats[size].out}/${t.length}`,
  );
  check(stats[size].out === 0, `${size}×${size}: 난이도 범위 밖 배치 ${stats[size].out}개`);
}
console.log(`  힌트 1회 계산 최대 ${hintMaxMs.toFixed(1)}ms`);

/* 5. Solver 풀이 검증 */
console.log("5) Solver 풀이 검증");
for (let i = 0; i < 30; i++) {
  const size = 3;
  const sc = createScramble({ size, minMoves: 18, maxMoves: 24 }, rng);
  const r = solve(sc.state, size);
  check(r !== null, "3×3 Solver 실패");
  if (!r) continue;
  let s = sc.state;
  for (const p of r.path) s = applyMove(s, size, p);
  check(isSolved(s), "Solver 풀이로 완성되지 않음");
}

console.log(failures === 0 ? "\n✅ 모든 검증 통과" : `\n❌ 실패 ${failures}건`);
process.exit(failures === 0 ? 0 : 1);
