import { mulberry32, sampleCandidate } from "./generatorCore";
import type { LevelConfig } from "../../src/features/block-builder/types/blockBuilder.types";

function mk(k: number, n: number, sizes: [number, number], rows: number, cols: number): LevelConfig {
  return {
    level: 0, title: "", goal: "", solutionPieceCount: k, availablePieceCount: n, roundCount: 3,
    difficultyProfile: {
      distractorCount: n - k, pieceSizeRange: sizes, rotationNeedRatio: 1,
      shapeComplexityRange: [0, 99], solutionCountRange: [1, 99],
      maxBoardRows: rows, maxBoardCols: cols, allowMirrorTwins: false, distractorMustFit: true,
    },
  };
}
const q = (a: number[], p: number) => a.sort((x, y) => x - y)[Math.floor((a.length - 1) * p)];

for (const [k, n, sizes, r, c] of [
  [2, 2, [3, 4], 4, 5], [2, 2, [4, 5], 5, 6], [3, 3, [3, 4], 5, 6], [3, 3, [4, 5], 5, 7],
  [4, 4, [3, 4], 5, 7], [4, 4, [4, 5], 6, 7], [5, 5, [3, 5], 6, 8], [6, 6, [3, 5], 6, 8], [7, 7, [3, 5], 6, 8],
] as [number, number, [number, number], number, number][]) {
  for (const power of [3, 1, 0]) {
    const cfg = mk(k, n, sizes, r, c);
    const rng = mulberry32(k * 1000 + power);
    const sh: number[] = [], sc: number[] = [], ef: number[] = [];
    let ok = 0;
    const t0 = Date.now();
    for (let i = 0; i < 600; i++) {
      const cand = sampleCandidate(cfg, 1, rng, power);
      if (!cand) continue;
      ok++;
      sh.push(cand.puzzle.metrics.shapeComplexity);
      sc.push(cand.puzzle.metrics.solutionCount);
      ef.push(cand.puzzle.metrics.searchEffort);
    }
    console.log(`k${k} n${n} sz${sizes} pow${power}: ok ${ok}/600 ${Date.now() - t0}ms | shape p10/50/90 ${q(sh,.1)}/${q(sh,.5)}/${q(sh,.9)} | sols ${q(sc,.1)}/${q(sc,.5)}/${q(sc,.9)} | effort ${q(ef,.1)}/${q(ef,.5)}/${q(ef,.9)}`);
  }
}
