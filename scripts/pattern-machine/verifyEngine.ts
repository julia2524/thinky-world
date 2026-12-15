/**
 * Pattern Machine 엔진 검증.
 *   25레벨 × 3라운드를 여러 번 만들어
 *   - 모든 문제가 검사(정답 유일성·오답·완성 가능)를 통과하는지
 *   - 생성 시간이 짧은지
 *   - 문제가 매번 다르게 나오는지
 * 를 확인한다.
 *
 * 실행: npx esbuild scripts/pattern-machine/verifyEngine.ts --bundle --platform=node --outfile=/tmp/pm.js && node /tmp/pm.js
 */
import { createLevelPuzzles, validatePuzzle } from "../../src/features/patternMachine/engine";
import { canPlace, openSlots, suggestion } from "../../src/features/patternMachine/engine/judge";
import { levelConfigs, ROUNDS_PER_LEVEL } from "../../src/features/patternMachine/stages/levelConfigs";

const RUNS = Number(process.argv[2] ?? 60);
let fail = 0;
const ok = (cond: boolean, msg: string) => {
  if (!cond) {
    fail++;
    if (fail < 30) console.log("❌", msg);
  }
};

for (const spec of levelConfigs) {
  let worst = 0;
  const boards = new Set<string>();
  for (let run = 0; run < RUNS; run++) {
    const t0 = Date.now();
    let puzzles;
    try {
      puzzles = createLevelPuzzles(spec, ROUNDS_PER_LEVEL);
    } catch (e) {
      ok(false, `L${spec.level}: ${(e as Error).message}`);
      continue;
    }
    worst = Math.max(worst, Date.now() - t0);
    for (const p of puzzles) {
      boards.add(JSON.stringify([p.cells, p.gardenFrames, p.sample?.cells]));
      const errs = validatePuzzle(p);
      ok(errs.length === 0, `L${spec.level} R${p.round}: ${errs.join(", ")}`);
      // 힌트 3 이 늘 다음 수를 알려 줄 수 있는지, 오답은 어디에도 안 들어가는지
      ok(!!suggestion(p, {}), `L${spec.level} R${p.round}: 힌트로 알려 줄 조각이 없음`);
      for (const t of p.tray.filter((x) => !x.useful))
        for (const s of p.mode === "fix" ? [p.wrongIndex ?? 0] : openSlots(p, {}))
          ok(!canPlace(p, {}, s, t.id), `L${spec.level} R${p.round}: 오답 ${t.id} 가 칸 ${s} 에 들어감`);
      ok(p.eliminationOrder.length === p.tray.filter((t) => !t.useful).length, `L${spec.level}: 힌트 치우기 순서 수가 다름`);
    }
  }
  const variety = boards.size / (RUNS * ROUNDS_PER_LEVEL);
  // 쉬운 레벨은 경우의 수가 원래 적다 (예: L9 방향 4 × 색 4 × 빈칸 3 = 48) — 40가지 이상이면 충분
  ok(variety > 0.3 || boards.size >= 40, `L${spec.level}: 문제가 너무 자주 겹침 (${(variety * 100).toFixed(0)}%)`);
  console.log(
    `L${String(spec.level).padStart(2)} ${spec.type.padEnd(7)} v${spec.variant}  최대 ${String(worst).padStart(3)}ms  서로 다른 판 ${boards.size}/${RUNS * ROUNDS_PER_LEVEL}`,
  );
}

console.log(fail === 0 ? "✅ 모든 검증 통과" : `❌ 실패 ${fail}건`);
process.exit(fail === 0 ? 0 : 1);
