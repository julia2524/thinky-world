/**
 * Balance Lab 엔진 검증.
 *   25레벨 × 3라운드를 여러 번 만들어 검사(풀 수 있음 · 답의 수 · 처음부터 균형 아님)와 생성 시간을 확인한다.
 * 실행: npx esbuild scripts/balance-lab/verifyEngine.ts --bundle --platform=node --outfile=/tmp/bl.js && node /tmp/bl.js
 */
import { createLevelPuzzles, validatePuzzle } from "../../src/features/balanceLab/engine/generator";
import { levelConfigs, ROUNDS_PER_LEVEL } from "../../src/features/balanceLab/stages/levelConfigs";

const RUNS = Number(process.argv[2] ?? 60);
let fail = 0;
for (const spec of levelConfigs) {
  let worst = 0;
  const boards = new Set<string>();
  let sols = 0;
  for (let run = 0; run < RUNS; run++) {
    const t0 = Date.now();
    let ps;
    try {
      ps = createLevelPuzzles(spec, ROUNDS_PER_LEVEL);
    } catch (e) {
      fail++;
      console.log("❌", (e as Error).message);
      continue;
    }
    worst = Math.max(worst, Date.now() - t0);
    for (const p of ps) {
      const errs = validatePuzzle(p);
      if (errs.length) {
        fail++;
        if (fail < 20) console.log("❌", `L${spec.level} R${p.round}`, errs.join(", "));
      }
      boards.add(JSON.stringify([p.placed.map((q) => [q.slot, q.piece.weight]), p.tray.map((t) => t.weight), p.blocked]));
      sols += p.solutionCount;
    }
  }
  const n = RUNS * ROUNDS_PER_LEVEL;
  console.log(
    `L${String(spec.level).padStart(2)} ${spec.type.padEnd(7)} v${spec.variant}  최대 ${String(worst).padStart(4)}ms  서로 다른 판 ${boards.size}/${n}  평균 정답 수 ${(sols / n).toFixed(1)}`,
  );
}
console.log(fail === 0 ? "✅ 모든 검증 통과" : `❌ 실패 ${fail}건`);
process.exit(fail === 0 ? 0 : 1);
