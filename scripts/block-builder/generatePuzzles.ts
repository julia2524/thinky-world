/**
 * 퍼즐 생성기: 25 Levels × 3 Rounds → src/features/block-builder/data/puzzles.generated.ts
 *
 *   bun scripts/block-builder/generatePuzzles.ts   (또는 npx tsx ...)
 *
 * - 같은 seed → 같은 결과 (재현 가능)
 * - 모든 퍼즐은 Solver 검증을 통과한 것만 채택
 * - 같은 레벨의 3개 라운드는 같은 난이도 윈도(레벨 설정) 안에서 고르고,
 *   그중 난이도 지표(탐색량/외곽 복잡도/맞물림/크기)가 서로 가장 가까운 3개를 선택
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { levelConfigs } from "../../src/features/block-builder/data/levelConfigs";
import type { BlockBuilderPuzzle } from "../../src/features/block-builder/types/blockBuilder.types";
import { mulberry32, sampleCandidate, type Candidate } from "./generatorCore";

const POOL_TARGET = 30;
const MAX_ATTEMPTS = 400_000;
const LEVEL_TIME_BUDGET_MS = 25_000;

function passes(c: Candidate, cfgIdx: number): boolean {
  const prof = levelConfigs[cfgIdx].difficultyProfile;
  const m = c.puzzle.metrics;
  return (
    m.shapeComplexity >= prof.shapeComplexityRange[0] &&
    m.shapeComplexity <= prof.shapeComplexityRange[1] &&
    m.solutionCount >= prof.solutionCountRange[0] &&
    m.solutionCount <= prof.solutionCountRange[1]
  );
}

/** 세 퍼즐의 난이도 지표가 얼마나 흩어져 있는가 (작을수록 균일) */
function spread(ps: BlockBuilderPuzzle[]): number {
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

const out: BlockBuilderPuzzle[] = [];
const report: string[] = [];

levelConfigs.forEach((cfg, idx) => {
  const prof = cfg.difficultyProfile;
  const power =
    prof.shapeComplexityRange[1] <= 3
      ? 3
      : prof.shapeComplexityRange[1] <= 6
        ? 1
        : 0;
  const rng = mulberry32(cfg.level * 7919);

  const pool: Candidate[] = [];
  const bySignature = new Set<string>();

  if (cfg.level === 1) {
    // 라운드별로 조각이 고정 → 라운드마다 하나씩
    for (let round = 1; round <= 3; round++) {
      let cand: Candidate | null = null;
      for (let i = 0; i < 2000 && !cand; i++)
        cand = sampleCandidate(cfg, round, rng, power);
      if (!cand) throw new Error(`Level 1 round ${round}: failed`);
      out.push(cand.puzzle);
    }
  } else {
    // 여러 접근(contactPower)을 섞어서 다양한 모양을 확보
    const t0 = Date.now();
    for (let i = 0; i < MAX_ATTEMPTS && pool.length < POOL_TARGET; i++) {
      if (
        i % 200 === 0 &&
        Date.now() - t0 > LEVEL_TIME_BUDGET_MS &&
        pool.length >= 6
      )
        break;
      if (i % 2000 === 0 && Date.now() - t0 > 120_000) break;
      const cand = sampleCandidate(cfg, 1, rng, power);
      if (!cand || !passes(cand, idx)) continue;
      if (bySignature.has(cand.signature)) continue;
      bySignature.add(cand.signature);
      pool.push(cand);
    }
    console.log(`  L${cfg.level}: pool ${pool.length} in ${Date.now() - t0}ms`);
    if (pool.length < 3)
      throw new Error(`Level ${cfg.level}: only ${pool.length} candidates`);

    // 서로 다른 목표 모양 + 서로 다른 조각 구성인 triple 중 난이도가 가장 균일한 조합
    let best: Candidate[] | null = null;
    let bestScore = Infinity;
    const shapeOf = (c: Candidate) => c.signature.split("#")[0];
    const setOf = (c: Candidate) => c.signature.split("#")[1];
    for (let a = 0; a < pool.length; a++)
      for (let b = a + 1; b < pool.length; b++)
        for (let c = b + 1; c < pool.length; c++) {
          const t = [pool[a], pool[b], pool[c]];
          if (new Set(t.map(shapeOf)).size < 3) continue;
          if (new Set(t.map(setOf)).size < 3) continue;
          const s = spread(t.map((x) => x.puzzle));
          if (s < bestScore) {
            bestScore = s;
            best = t;
          }
        }
    if (!best) throw new Error(`Level ${cfg.level}: no valid triple`);
    best.forEach((c, i) => {
      const p = c.puzzle;
      out.push({
        ...p,
        round: i + 1,
        id: `bb-${String(cfg.level).padStart(2, "0")}-${i + 1}`,
      });
    });
  }

  const ps = out.slice(-3);
  report.push(
    `L${String(cfg.level).padStart(2)} k${cfg.solutionPieceCount}/n${cfg.availablePieceCount} ` +
      ps
        .map(
          (p) =>
            `[${p.metrics.targetCellCount}c ${p.metrics.boardWidth}x${p.metrics.boardHeight} shp${p.metrics.shapeComplexity} adj${p.metrics.placementComplexity} rot${p.metrics.rotatedPieceCount}/${p.metrics.totalRotationSteps} sol${p.metrics.solutionCount} eff${p.metrics.searchEffort}]`,
        )
        .join(" "),
  );
});

console.log(report.join("\n"));

const header = `/* eslint-disable */
// ⚠️ 자동 생성 파일입니다. 직접 수정하지 마세요.
//    bun scripts/block-builder/generatePuzzles.ts
// 25 Levels × 3 Rounds = ${out.length} puzzles (모두 Solver 검증 통과)

import type { BlockBuilderPuzzle } from "../types/blockBuilder.types";

export const generatedPuzzles: BlockBuilderPuzzle[] = `;

const path = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../src/features/block-builder/data/puzzles.generated.ts",
);
writeFileSync(path, header + JSON.stringify(out) + ";\n");
console.log(`\nwrote ${out.length} puzzles → ${path}`);
