// /**
//  * 퍼즐 생성기: 25 Levels × 3 Rounds → src/features/block-builder/data/puzzles.generated.ts
//  *
//  *   bun scripts/block-builder/generatePuzzles.ts   (또는 npx tsx ...)
//  *
//  * - 같은 seed → 같은 결과 (재현 가능)
//  * - 모든 퍼즐은 Solver 검증을 통과한 것만 채택
//  * - 같은 레벨의 3개 라운드는 같은 난이도 윈도(레벨 설정) 안에서 고르고,
//  *   그중 난이도 지표(탐색량/외곽 복잡도/맞물림/크기)가 서로 가장 가까운 3개를 선택
//  */
// import { writeFileSync } from "node:fs";
// import { dirname, join } from "node:path";
// import { fileURLToPath } from "node:url";
// import { levelConfigs } from "../../src/features/block-builder/data/levelConfigs";
// import type { BlockBuilderPuzzle } from "../../src/features/block-builder/types/blockBuilder.types";
// import { mulberry32, sampleCandidate, type Candidate } from "./generatorCore";

// const POOL_TARGET = 30;
// const MAX_ATTEMPTS = 400_000;
// const LEVEL_TIME_BUDGET_MS = 25_000;

// function passes(c: Candidate, cfgIdx: number): boolean {
//   const prof = levelConfigs[cfgIdx].difficultyProfile;
//   const m = c.puzzle.metrics;
//   return (
//     m.shapeComplexity >= prof.shapeComplexityRange[0] &&
//     m.shapeComplexity <= prof.shapeComplexityRange[1] &&
//     m.solutionCount >= prof.solutionCountRange[0] &&
//     m.solutionCount <= prof.solutionCountRange[1]
//   );
// }

// /** 세 퍼즐의 난이도 지표가 얼마나 흩어져 있는가 (작을수록 균일) */
// function spread(ps: BlockBuilderPuzzle[]): number {
//   const feats = ps.map((p) => [
//     Math.log2(p.metrics.searchEffort + 1) / 2,
//     p.metrics.shapeComplexity / 2,
//     p.metrics.placementComplexity / 2,
//     p.metrics.targetCellCount / 4,
//     p.metrics.rotatedPieceCount,
//   ]);
//   let total = 0;
//   for (let f = 0; f < feats[0].length; f++) {
//     const vals = feats.map((v) => v[f]);
//     total += Math.max(...vals) - Math.min(...vals);
//   }
//   return total;
// }

// const out: BlockBuilderPuzzle[] = [];
// const report: string[] = [];

// levelConfigs.forEach((cfg, idx) => {
//   const prof = cfg.difficultyProfile;
//   const power =
//     prof.shapeComplexityRange[1] <= 3
//       ? 3
//       : prof.shapeComplexityRange[1] <= 6
//         ? 1
//         : 0;
//   const rng = mulberry32(cfg.level * 7919);

//   const pool: Candidate[] = [];
//   const bySignature = new Set<string>();

//   if (cfg.level === 1) {
//     // 라운드별로 조각이 고정 → 라운드마다 하나씩
//     for (let round = 1; round <= 3; round++) {
//       let cand: Candidate | null = null;
//       for (let i = 0; i < 2000 && !cand; i++)
//         cand = sampleCandidate(cfg, round, rng, power);
//       if (!cand) throw new Error(`Level 1 round ${round}: failed`);
//       out.push(cand.puzzle);
//     }
//   } else {
//     // 여러 접근(contactPower)을 섞어서 다양한 모양을 확보
//     const t0 = Date.now();
//     for (let i = 0; i < MAX_ATTEMPTS && pool.length < POOL_TARGET; i++) {
//       if (
//         i % 200 === 0 &&
//         Date.now() - t0 > LEVEL_TIME_BUDGET_MS &&
//         pool.length >= 6
//       )
//         break;
//       if (i % 2000 === 0 && Date.now() - t0 > 120_000) break;
//       const cand = sampleCandidate(cfg, 1, rng, power);
//       if (!cand || !passes(cand, idx)) continue;
//       if (bySignature.has(cand.signature)) continue;
//       bySignature.add(cand.signature);
//       pool.push(cand);
//     }
//     console.log(`  L${cfg.level}: pool ${pool.length} in ${Date.now() - t0}ms`);
//     if (pool.length < 3)
//       throw new Error(`Level ${cfg.level}: only ${pool.length} candidates`);

//     // 서로 다른 목표 모양 + 서로 다른 조각 구성인 triple 중 난이도가 가장 균일한 조합
//     let best: Candidate[] | null = null;
//     let bestScore = Infinity;
//     const shapeOf = (c: Candidate) => c.signature.split("#")[0];
//     const setOf = (c: Candidate) => c.signature.split("#")[1];
//     for (let a = 0; a < pool.length; a++)
//       for (let b = a + 1; b < pool.length; b++)
//         for (let c = b + 1; c < pool.length; c++) {
//           const t = [pool[a], pool[b], pool[c]];
//           if (new Set(t.map(shapeOf)).size < 3) continue;
//           if (new Set(t.map(setOf)).size < 3) continue;
//           const s = spread(t.map((x) => x.puzzle));
//           if (s < bestScore) {
//             bestScore = s;
//             best = t;
//           }
//         }
//     if (!best) throw new Error(`Level ${cfg.level}: no valid triple`);
//     best.forEach((c, i) => {
//       const p = c.puzzle;
//       out.push({
//         ...p,
//         round: i + 1,
//         id: `bb-${String(cfg.level).padStart(2, "0")}-${i + 1}`,
//       });
//     });
//   }

//   const ps = out.slice(-3);
//   report.push(
//     `L${String(cfg.level).padStart(2)} k${cfg.solutionPieceCount}/n${cfg.availablePieceCount} ` +
//       ps
//         .map(
//           (p) =>
//             `[${p.metrics.targetCellCount}c ${p.metrics.boardWidth}x${p.metrics.boardHeight} shp${p.metrics.shapeComplexity} adj${p.metrics.placementComplexity} rot${p.metrics.rotatedPieceCount}/${p.metrics.totalRotationSteps} sol${p.metrics.solutionCount} eff${p.metrics.searchEffort}]`,
//         )
//         .join(" "),
//   );
// });

// console.log(report.join("\n"));

// const header = `/* eslint-disable */
// // ⚠️ 자동 생성 파일입니다. 직접 수정하지 마세요.
// //    bun scripts/block-builder/generatePuzzles.ts
// // 25 Levels × 3 Rounds = ${out.length} puzzles (모두 Solver 검증 통과)

// import type { BlockBuilderPuzzle } from "../types/blockBuilder.types";

// export const generatedPuzzles: BlockBuilderPuzzle[] = `;

// const path = join(
//   dirname(fileURLToPath(import.meta.url)),
//   "../../src/features/block-builder/data/puzzles.generated.ts",
// );
// writeFileSync(path, header + JSON.stringify(out) + ";\n");
// console.log(`\nwrote ${out.length} puzzles → ${path}`);

/**
 * 퍼즐 "풀(pool)" 생성기
 *
 *   bun scripts/block-builder/generatePuzzles.ts                 # 전체 레벨 (수~수십 분)
 *   bun scripts/block-builder/generatePuzzles.ts --levels=3,4    # 일부 레벨만 다시 생성
 *   옵션: --budget=60 (레벨당 최대 초)  --pool=30 (레벨당 목표 개수)
 *   병렬: --levels=... --part-out=a.json  (여러 번 실행) → --merge=폴더 로 합치기
 *
 * 레벨마다 "같은 난이도 윈도(levelConfigs)를 만족하고 Solver 검증을 통과한" 퍼즐 후보를 여러 개 모아 둡니다.
 * 게임은 실행할 때마다 이 풀에서 3개를 무작위로 뽑고, 좌우/상하 반전 변형과 조각 순서/색을 섞어서 사용합니다.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { levelConfigs } from "../../src/features/block-builder/data/levelConfigs";
import { enabledPieces } from "../../src/features/block-builder/data/pieceLibrary";
import type {
  BlockBuilderPuzzle,
  LevelConfig,
} from "../../src/features/block-builder/types/blockBuilder.types";
import { mulberry32, sampleCandidate, type Candidate } from "./generatorCore";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }),
) as Record<string, string>;

const BUDGET_MS = Number(args.budget ?? 60) * 1000;
const POOL_TARGET = Number(args.pool ?? 30);
const MIN_POOL = 8;
const MAX_ATTEMPTS = 2_000_000;
const OUT_PATH = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../src/features/block-builder/data/puzzlePools.generated.ts",
);

function passes(c: Candidate, cfg: LevelConfig): boolean {
  const prof = cfg.difficultyProfile;
  const m = c.puzzle.metrics;
  return (
    m.shapeComplexity >= prof.shapeComplexityRange[0] &&
    m.shapeComplexity <= prof.shapeComplexityRange[1] &&
    m.solutionCount >= prof.solutionCountRange[0] &&
    m.solutionCount <= prof.solutionCountRange[1]
  );
}

function buildPool(cfg: LevelConfig): BlockBuilderPuzzle[] {
  const prof = cfg.difficultyProfile;
  const power =
    prof.shapeComplexityRange[1] <= 3
      ? 3
      : prof.shapeComplexityRange[1] <= 6
        ? 1
        : 0;
  const rng = mulberry32(cfg.level * 104729 + 17);
  const pool: Candidate[] = [];

  if (cfg.level === 1) {
    // Level 1: (조각 × 필요한 회전 1/2/3단계) 조합을 전부 후보로 (돌려야 하는 방향 종류를 다양하게)
    const pieces = enabledPieces.filter(
      (p) => p.size >= 4 && p.size <= 5 && p.distinctRotations === 4,
    );
    for (const piece of pieces) {
      for (const steps of [1, 2, 3] as const) {
        const one: LevelConfig = {
          ...cfg,
          difficultyProfile: {
            ...prof,
            fixedPieceIds: [[piece.id]],
            fixedRotationSteps: [steps],
          },
        };
        const cand = sampleCandidate(one, 1, rng, power);
        if (cand) pool.push(cand);
      }
    }
  } else {
    const seen = new Set<string>();
    const t0 = Date.now();
    for (let i = 0; i < MAX_ATTEMPTS && pool.length < POOL_TARGET; i++) {
      if (
        i % 100 === 0 &&
        Date.now() - t0 > BUDGET_MS &&
        pool.length >= MIN_POOL
      )
        break;
      if (i % 1000 === 0 && Date.now() - t0 > BUDGET_MS * 3) break; // 하드 상한
      const cand = sampleCandidate(cfg, 1, rng, power);
      if (!cand || !passes(cand, cfg) || seen.has(cand.signature)) continue;
      seen.add(cand.signature);
      pool.push(cand);
    }
  }
  if (pool.length < 3)
    throw new Error(`Level ${cfg.level}: 후보가 ${pool.length}개뿐`);
  return pool.map((c, i) => ({
    ...c.puzzle,
    round: 0,
    id: `bb-${String(cfg.level).padStart(2, "0")}-p${String(i + 1).padStart(2, "0")}`,
  }));
}

function writeTs(pools: BlockBuilderPuzzle[][]) {
  const total = pools.reduce((s, p) => s + p.length, 0);
  const header = `/* eslint-disable */
// ⚠️ 자동 생성 파일입니다. 직접 수정하지 마세요.
//    bun scripts/block-builder/generatePuzzles.ts
// 레벨별 퍼즐 풀 (총 ${total}개, 모두 Solver 검증 통과). 인덱스 = level - 1
// 게임은 이 풀에서 매번 무작위로 3개(라운드)를 뽑아 변형해서 사용합니다.

import type { BlockBuilderPuzzle } from "../types/blockBuilder.types";

export const puzzlePools: BlockBuilderPuzzle[][] = `;
  writeFileSync(OUT_PATH, header + JSON.stringify(pools) + ";\n");
  console.log(
    `\nwrote ${total} puzzles in ${pools.length} pools → ${OUT_PATH}`,
  );
}

function readExisting(): BlockBuilderPuzzle[][] {
  if (!existsSync(OUT_PATH)) return [];
  const m = readFileSync(OUT_PATH, "utf8").match(/= (\[[\s\S]*\]);\s*$/);
  return m ? JSON.parse(m[1]) : [];
}

// ── 합치기 모드 ──
if (args.merge) {
  const pools: BlockBuilderPuzzle[][] = [];
  for (const f of readdirSync(args.merge).filter((n) => n.endsWith(".json"))) {
    const part = JSON.parse(
      readFileSync(join(args.merge, f), "utf8"),
    ) as Record<string, BlockBuilderPuzzle[]>;
    for (const [lv, ps] of Object.entries(part)) pools[Number(lv) - 1] = ps;
  }
  if (pools.length !== levelConfigs.length || pools.some((p) => !p))
    throw new Error("모든 레벨이 있어야 합칠 수 있어요");
  writeTs(pools);
  process.exit(0);
}

// ── 생성 모드 ──
const levels = args.levels
  ? args.levels.split(",").map(Number)
  : levelConfigs.map((c) => c.level);
const result: Record<number, BlockBuilderPuzzle[]> = {};
for (const lv of levels) {
  const t0 = Date.now();
  result[lv] = buildPool(levelConfigs[lv - 1]);
  console.log(
    `L${lv}: pool ${result[lv].length} (${((Date.now() - t0) / 1000).toFixed(1)}s)`,
  );
}

if (args["part-out"]) {
  writeFileSync(args["part-out"], JSON.stringify(result));
  console.log(`wrote partial → ${args["part-out"]}`);
} else {
  const pools = readExisting();
  for (const [lv, ps] of Object.entries(result)) pools[Number(lv) - 1] = ps;
  if (pools.length !== levelConfigs.length || pools.some((p) => !p))
    throw new Error("일부 레벨이 비어 있어요 (전체 생성 필요)");
  writeTs(pools);
}
