/**
 * Rotate Lab 엔진 검증 (지침서 PHASE 2).
 *
 *   npx tsx scripts/rotate-lab/verifyEngine.ts            # 레벨·라운드당 30번 생성
 *   npx tsx scripts/rotate-lab/verifyEngine.ts --n=100
 *   npx tsx scripts/rotate-lab/verifyEngine.ts --samples=out.json   # 레벨별 예시 퍼즐을 JSON 으로 저장 (시각 검토용)
 */
import { writeFileSync } from "node:fs";

import { shapesOfSize } from "../../src/features/rotateLab/engine/library";
import {
  canonicalKey,
  featureCount,
  finalRotation,
  isChiral,
  isMirrorOf,
  isSameByRotation,
  mirror,
  normalize,
  rotate,
  similarity,
} from "../../src/features/rotateLab/engine/shape";
import { createLevelPuzzles } from "../../src/features/rotateLab/engine/generator";
import { isCorrectChoice, validatePuzzle } from "../../src/features/rotateLab/engine/validate";
import {
  createImageLevelPuzzles,
  imageEliminationOrder,
  validateImagePuzzle,
} from "../../src/features/rotateLab/engine/imagePuzzle";
import { levelConfigs, ROUNDS_PER_LEVEL } from "../../src/features/rotateLab/stages/levelConfigs";
import {
  createPolygonLevelPuzzles,
  isCorrectPolygonChoice,
  polygonEliminationOrder,
  validatePolygonPuzzle,
} from "../../src/features/rotateLab/engine/polygonGenerator";
import {
  isChiral as polyIsChiral,
  isSameByRotation as polySame,
  mirrorPoly,
  rotatePoly,
} from "../../src/features/rotateLab/engine/polygon";
import type { RotatePuzzle, Shape } from "../../src/features/rotateLab/types/rotateLab.types";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }),
) as Record<string, string>;
const N = Number(args.n ?? 30);

let failures = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) {
    failures++;
    console.error("  ✗", msg);
  }
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const S = (s: string): Shape =>
  s
    .trim()
    .split("\n")
    .flatMap((line, y) => [...line.trim()].flatMap((ch, x) => (ch === "#" ? [{ x, y }] : [])));

/* 1. 회전한 동일 도형 */
console.log("1) 회전한 동일 도형");
const L = S(`
#.
#.
##`);
for (let q = 0; q < 4; q++) check(isSameByRotation(L, rotate(L, q)), `L 을 ${q * 90}° 돌린 도형이 같지 않다고 판정`);
check(rotate(L, 4).map((c) => `${c.x},${c.y}`).join() === normalize(L).map((c) => `${c.x},${c.y}`).join(), "네 번 돌리면 원래대로");

/* 2. 좌표 시작점이 다른 동일 도형 */
console.log("2) 좌표 시작점이 다른 동일 도형");
const shifted = L.map((c) => ({ x: c.x + 7, y: c.y - 3 }));
check(isSameByRotation(L, shifted), "옮긴 도형이 같지 않다고 판정");
check(isSameByRotation(L, [...L].reverse()), "블록 순서가 달라도 같은 도형");

/* 3. 거울 반전 도형 */
console.log("3) 거울 반전 도형");
const J = mirror(L);
check(!isSameByRotation(L, J), "L 과 J(거울상)를 같다고 판정 — 거울 반전 허용 오류");
check(isMirrorOf(L, J), "J 를 L 의 거울상으로 인식하지 못함");
const T = S(`
###
.#.`);
check(!isChiral(T) && !isMirrorOf(T, mirror(T)), "대칭 도형 T 의 거울상은 그냥 같은 도형");
const Sz = S(`
.##
##.`);
check(!isSameByRotation(Sz, mirror(Sz)), "S 와 Z 는 다른 도형");

/* 4. 서로 다른 도형 */
console.log("4) 서로 다른 도형");
check(!isSameByRotation(L, T), "L 과 T 를 같다고 판정");
check(!isSameByRotation(L, S(`####`)), "L 과 I 를 같다고 판정");
check(!isSameByRotation(L, S(`##\n##`)), "블록 수가 같아도 다른 모양");
const counts = [4, 5, 6, 7].map((n) => shapesOfSize(n).length).join(", ");
check(counts === "7, 18, 60, 196", `도형 라이브러리 개수가 이론값과 다름 (${counts})`);
console.log(`  라이브러리: 4블록 7 · 5블록 18 · 6블록 60 · 7블록 196 → 실제 ${counts}`);

/* 5. 잘못된 레벨 데이터 */
console.log("5) 잘못된 레벨 데이터 검출");
const good = createLevelPuzzles(levelConfigs[20], 1, mulberry32(1))[0];
check(validatePuzzle(good).length === 0, "정상 퍼즐이 검증에서 실패");
const broken = (mut: (p: RotatePuzzle) => void, expect: string) => {
  const p: RotatePuzzle = JSON.parse(JSON.stringify(good));
  mut(p);
  const errs = validatePuzzle(p);
  check(errs.some((e) => e.includes(expect)), `"${expect}" 오류를 잡지 못함 (받은 오류: ${errs.join(" / ") || "없음"})`);
};
broken((p) => p.choices.pop(), "4개가 아님");
broken((p) => {
  const w = p.choices.find((c) => c.choiceId !== p.correctChoiceId)!;
  w.shape = rotate(p.targetShape, 1);
  w.colors = p.targetColors.slice();
}, "정답이 2개");
broken((p) => {
  const c = p.choices.find((c) => c.choiceId === p.correctChoiceId)!;
  c.shape = mirror(p.targetShape);
}, "같은 선택지가 없음");
broken((p) => {
  p.correctChoiceId = p.choices.find((c) => c.choiceId !== p.correctChoiceId)!.choiceId;
}, "correctChoiceId");
broken((p) => {
  // 거울 오답을 하나 만든 뒤, 그 자리에 기준 도형의 회전형을 넣어 "거울 오답이 정답으로 판정"되는 상황을 만든다
  const m = p.choices.find((c) => c.choiceId !== p.correctChoiceId)!;
  m.kind = "mirror";
  m.shape = rotate(p.targetShape, 2);
  m.colors = p.targetColors.slice();
}, "거울 반전 도형이 정답으로 판정");
broken((p) => (p.targetRotationSequence = []), "회전 시퀀스가 비어 있음");

/* 6. 25 레벨 × 3 라운드 생성 */
console.log(`6) 25 레벨 × ${ROUNDS_PER_LEVEL} 라운드 생성 (레벨당 ${N}번)`);
const rng = mulberry32(20261214);
const samples: RotatePuzzle[][] = [];
let maxMs = 0;
for (const cfg of levelConfigs) {
  const diffs: number[] = [];
  const blocks = new Set<number>();
  const feats: number[] = [];
  const sims: number[] = [];
  for (let i = 0; i < N; i++) {
    const t0 = performance.now();
    const ps = createLevelPuzzles(cfg, ROUNDS_PER_LEVEL, rng);
    maxMs = Math.max(maxMs, performance.now() - t0);
    if (i === 0) samples.push(ps);
    check(new Set(ps.map((p) => p.targetShapeId)).size === ps.length, `L${cfg.level}: 라운드끼리 같은 기준 도형`);
    for (const p of ps) {
      for (const e of validatePuzzle(p)) check(false, e);
      check(p.choices.filter((c) => isCorrectChoice(p, c)).length === 1, `L${cfg.level}: 정답 개수 오류`);
      if (!cfg.allowSameOrientation) {
        const end = finalRotation(p.targetStartRotation, p.targetRotationSequence);
        const correct = p.choices.find((c) => c.choiceId === p.correctChoiceId)!;
        check(correct.rotation !== end, `L${cfg.level}: 정답 카드가 기준 도형 마지막 방향과 같음`);
      }
      check(finalRotation(p.targetStartRotation, p.targetRotationSequence) !== p.targetStartRotation, `L${cfg.level}: 회전 후 처음 방향으로 돌아옴`);
      if (cfg.colorMode === "solid") {
        const all = [p.targetColors[0], ...p.choices.map((c) => c.colors[0])];
        check(new Set(all).size === 5, `L${cfg.level}: solid 색이 겹침 (색으로 답을 알 수 있음)`);
      }
      const f = featureCount(p.targetShape);
      feats.push(f.tips + f.notches);
      blocks.add(p.targetShape.length);
      diffs.push(p.difficulty);
      for (const c of p.choices)
        if (c.choiceId !== p.correctChoiceId) sims.push(similarity(p.targetShape, c.shape));
    }
  }
  const avg = (a: number[]) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  console.log(
    `  L${String(cfg.level).padStart(2)} 블록 ${[...blocks].sort().join("/")} · 특징 ${avg(feats)} · 오답 닮음 ${avg(sims.map((s) => s * 100))}% · 난이도 ${avg(diffs)} · ${cfg.distractors.join(",")}`,
  );
}
console.log(`  레벨 1개(3라운드) 생성 최대 ${maxMs.toFixed(1)}ms`);

/* 7. 사물 이미지 퍼즐 */
console.log("7) 사물 이미지 퍼즐 (그림 파일 없이 데이터만)");
for (const cfg of levelConfigs) {
  for (let i = 0; i < N; i++) {
    const ps = createImageLevelPuzzles(cfg, cfg.object ?? "test", ROUNDS_PER_LEVEL, rng);
    for (const p of ps) {
      for (const e of validateImagePuzzle(p)) check(false, e);
      const correct = p.choices.find((c) => c.choiceId === p.correctChoiceId)!;
      check(correct.image === "target", `L${cfg.level}: 정답 카드가 기준 그림이 아님`);
      for (const c of p.choices)
        check(cfg.cardRotations.includes(c.rotation), `L${cfg.level}: 허용되지 않은 카드 방향 ${c.rotation}°`);
      check(
        p.targetRotationSequence.length >= cfg.rotationSteps[0] && p.targetRotationSequence.length <= cfg.rotationSteps[1],
        `L${cfg.level}: 회전 횟수가 범위 밖`,
      );
      const order = imageEliminationOrder(p, [0.9, 0.5, 0.7]);
      check(order.length === 3 && !order.includes(p.correctChoiceId), `L${cfg.level}: 힌트 순서에 정답이 들어감`);
      const first = p.choices.find((c) => c.choiceId === order[0])!;
      check(first.image === "wrong2", `L${cfg.level}: 힌트가 가장 덜 닮은 오답부터 치우지 않음`);
    }
  }
}
{
  const p = createImageLevelPuzzles(levelConfigs[0], "feather", 1, mulberry32(3))[0];
  const twoTargets = JSON.parse(JSON.stringify(p));
  twoTargets.choices.find((c: { image: string }) => c.image !== "target").image = "target";
  check(validateImagePuzzle(twoTargets).some((e) => e.includes("정답(기준 그림) 카드가 2개")), "정답 카드 2개를 잡지 못함");
}

console.log("\n8) 평면도형 (모눈 위 다각형)");
{
  const L = [
    { x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 },
  ];
  const trap = [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 1 }, { x: 0, y: 3 }];
  check(polySame(trap, rotatePoly(trap, 1)) && polySame(trap, rotatePoly(trap, 3)), "돌린 도형을 같은 모양으로 보지 못함");
  check(!polySame(trap, mirrorPoly(trap)) && polyIsChiral(trap), "뒤집은 사다리꼴을 다른 모양으로 보지 못함");
  check(!polyIsChiral(L), "대각선 대칭인 ㄱ자 도형은 뒤집어도 같은 모양");
  let maxMs = 0;
  for (const cfg of levelConfigs) {
    for (let k = 0; k < 10; k++) {
      const t0 = Date.now();
      const ps = createPolygonLevelPuzzles(cfg, ROUNDS_PER_LEVEL, mulberry32(cfg.level * 100 + k));
      maxMs = Math.max(maxMs, Date.now() - t0);
      for (const p of ps) {
        const errs = validatePolygonPuzzle(p);
        check(errs.length === 0, errs.join(" / "));
        check(p.choices.filter((c) => isCorrectPolygonChoice(p, c)).length === 1, `L${cfg.level}: 정답이 하나가 아님`);
        const order = polygonEliminationOrder(p);
        check(order.length === 3 && !order.includes(p.correctChoiceId), `L${cfg.level}: 힌트 순서에 정답이 들어감`);
      }
    }
  }
  console.log(`  25 레벨 × 3 라운드 × 10번 생성 · 검증 (레벨 1개 최대 ${maxMs}ms)`);
}

if (args.samples) {
  writeFileSync(args.samples, JSON.stringify(samples));
  console.log(`  예시 퍼즐 저장: ${args.samples}`);
}

console.log(failures === 0 ? "\n✅ 모든 검증 통과" : `\n❌ 실패 ${failures}건`);
process.exit(failures === 0 ? 0 : 1);
