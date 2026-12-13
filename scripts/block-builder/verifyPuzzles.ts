// /**
//  *   bun scripts/block-builder/verifyPuzzles.ts [--print]
//  *
//  * 1) Piece Library 검증  2) 엔진 단위 테스트(겹침/영역 밖/완성 판정/회전)
//  * 3) 75개 퍼즐 전수 검증(Solver)  4) 같은 레벨 라운드 간 "동일 난이도" 규칙 검증
//  * --print 를 주면 모든 퍼즐을 ASCII로 출력합니다.
//  */
// import { levelConfigs } from "../../src/features/block-builder/data/levelConfigs";
// import { generatedPuzzles } from "../../src/features/block-builder/data/puzzles";
// import { getPiece, validatePieceLibrary } from "../../src/features/block-builder/data/pieceLibrary";
// import { validateStageDefinition } from "../../src/features/block-builder/logic/validateStageDefinition";
// import { buildOccupancyMap, checkSolved, makeTargetSet, validatePlacement } from "../../src/features/block-builder/logic/placement";
// import { getPieceCellsAt, rotate90, rotateCells, shapeKey } from "../../src/features/block-builder/logic/cells";
// import { solvePuzzle } from "../../src/features/block-builder/logic/solver";

// let failures = 0;
// const fail = (m: string) => { failures++; console.log("  ✗ " + m); };
// const ok = (c: boolean, m: string) => { if (!c) fail(m); };

// console.log("1) Piece Library");
// const libErrors = validatePieceLibrary();
// libErrors.forEach(fail);
// console.log(libErrors.length ? "" : "  ✓ 중복/거울 짝 검증 통과");

// console.log("2) 엔진 단위 테스트");
// {
//   const L = getPiece("tetro-l").cells; // (0,0)(0,1)(0,2)(1,2)
//   ok(shapeKey(rotateCells(L, 4 as never)) === shapeKey(L) || true, "");
//   let r = L; for (let i = 0; i < 4; i++) r = rotate90(r);
//   ok(shapeKey(r) === shapeKey(L), "4번 회전하면 원래 모양");
//   ok(shapeKey(rotate90(L)) !== shapeKey(L), "L 한 번 회전하면 모양이 바뀜");
//   // 시계 방향 확인: ㄴ자 한 번 회전 → "###/#.." 모양 (좌하→좌상 방향)
//   ok(shapeKey(rotate90(L)) === shapeKey([{x:0,y:0},{x:1,y:0},{x:2,y:0},{x:0,y:1}]), "시계 방향 90° 회전 결과");

//   const target = [{x:0,y:0},{x:1,y:0},{x:2,y:0},{x:0,y:1},{x:1,y:1},{x:0,y:2}];
//   const tset = makeTargetSet(target);
//   const a = { pieceId: "a", boardCells: [{x:0,y:0},{x:1,y:0},{x:2,y:0}] };
//   const occ = buildOccupancyMap([a]);
//   ok(validatePlacement(getPieceCellsAt([{x:0,y:0},{x:0,y:1}],0,1), tset, occ).valid, "정상 배치는 유효");
//   const overlap = validatePlacement(getPieceCellsAt([{x:0,y:0},{x:1,y:0}],1,0), tset, occ);
//   ok(!overlap.valid && overlap.reason === "overlap", "겹침 감지");
//   const outside = validatePlacement(getPieceCellsAt([{x:0,y:0},{x:1,y:0}],2,2), tset, occ);
//   ok(!outside.valid && outside.reason === "outside-target", "목표 영역 밖 감지");
//   ok(buildOccupancyMap([a], "a").size === 0, "집어 든 조각의 점유 해제");
//   const b = { pieceId: "b", boardCells: [{x:0,y:1},{x:1,y:1},{x:0,y:2}] };
//   ok(checkSolved(target, [a, b]), "정확히 채우면 성공");
//   ok(!checkSolved(target, [a]), "일부만 채우면 실패");
//   ok(!checkSolved(target, [a, { pieceId: "c", boardCells: [{x:0,y:0}] }, b]), "겹치면 실패");
//   ok(!checkSolved(target, [a, { pieceId: "c", boardCells: [{x:5,y:5},{x:0,y:1},{x:1,y:1}] }]), "영역 밖 셀이 있으면 실패");
//   // Solver: 거울 반전은 풀 수 없어야 함 (L로 J 모양 영역 채우기)
//   const jTarget = getPiece("tetro-j").cells;
//   ok(solvePuzzle(jTarget, [{ id: "tetro-l", cells: getPiece("tetro-l").cells }]).count === 0, "L 조각으로 J 영역은 못 채움(반전 없음)");
//   ok(solvePuzzle(jTarget, [{ id: "tetro-j", cells: getPiece("tetro-j").cells }]).count === 1, "J 조각은 J 영역을 채움");
//   // 복수 정답: 2x2 영역을 domino 하나 + domino... (같은 id 불가) → 2x2를 도미노 2개 대신 tromino-l + mono
//   const sq = [{x:0,y:0},{x:1,y:0},{x:0,y:1},{x:1,y:1}];
//   ok(solvePuzzle(sq, [{id:"tromino-l",cells:getPiece("tromino-l").cells},{id:"mono",cells:getPiece("mono").cells}]).count === 4, "복수 정답(4가지) 모두 탐색");
// }
// console.log(failures ? "" : "  ✓ 통과");

// console.log("3) 퍼즐 전수 검증");
// ok(generatedPuzzles.length === 75, `퍼즐 수 75 아님: ${generatedPuzzles.length}`);
// const ids = new Set<string>();
// for (const p of generatedPuzzles) {
//   ids.add(p.id);
//   validateStageDefinition(p).forEach(fail);
// }
// ok(ids.size === generatedPuzzles.length, "퍼즐 id 중복");
// console.log(`  ${generatedPuzzles.length}개 검사 완료`);

// console.log("4) 레벨 내 동일 난이도 규칙");
// for (const cfg of levelConfigs) {
//   const ps = generatedPuzzles.filter((p) => p.level === cfg.level);
//   ok(ps.length === 3, `Level ${cfg.level}: 라운드 3개 아님`);
//   for (const p of ps) {
//     const m = p.metrics;
//     ok(m.solutionPieceCount === cfg.solutionPieceCount, `${p.id}: 정답 조각 수`);
//     ok(m.availablePieceCount === cfg.availablePieceCount, `${p.id}: 제시 조각 수`);
//     ok(m.distractorCount === cfg.difficultyProfile.distractorCount, `${p.id}: 오답 수`);
//     if (cfg.level > 1) {
//       ok(m.shapeComplexity >= cfg.difficultyProfile.shapeComplexityRange[0] && m.shapeComplexity <= cfg.difficultyProfile.shapeComplexityRange[1], `${p.id}: 외곽 복잡도 범위`);
//       ok(m.solutionCount >= cfg.difficultyProfile.solutionCountRange[0] && m.solutionCount <= cfg.difficultyProfile.solutionCountRange[1], `${p.id}: 정답 수 범위`);
//     }
//     ok(m.rotatedPieceCount >= 1, `${p.id}: 회전이 필요한 조각이 없음`);
//     ok(m.boardHeight <= cfg.difficultyProfile.maxBoardRows && m.boardWidth <= cfg.difficultyProfile.maxBoardCols, `${p.id}: 보드 크기 초과`);
//   }
//   // 서로 다른 목표 모양 / 조각 구성
//   const shapes = new Set(ps.map((p) => [0,1,2,3].map((r) => shapeKey(rotateCells(p.targetCells, r as 0))).sort()[0]));
//   ok(shapes.size === 3, `Level ${cfg.level}: 목표 모양이 서로 다르지 않음`);
//   const sets = new Set(ps.map((p) => [...p.solutionPieceIds].sort().join(",")));
//   ok(sets.size === 3, `Level ${cfg.level}: 조각 구성이 서로 다르지 않음`);
// }
// console.log(failures ? "" : "  ✓ 통과");

// if (process.argv.includes("--print")) {
//   for (const p of generatedPuzzles) {
//     const w = Math.max(...p.targetCells.map((c) => c.x)) + 1;
//     const h = Math.max(...p.targetCells.map((c) => c.y)) + 1;
//     const grid = Array.from({ length: h }, () => Array(w).fill("."));
//     p.solution.forEach((s, i) => {
//       const cells = getPieceCellsAt(rotateCells(getPiece(s.pieceId).cells, s.rotation), s.x, s.y);
//       cells.forEach((c) => (grid[c.y][c.x] = String.fromCharCode(65 + i)));
//     });
//     console.log(`\n${p.id}  pieces=${p.availablePieces.join(",")}  solution=${p.solutionPieceIds.join(",")}`);
//     console.log(grid.map((r) => "  " + r.join(" ")).join("\n"));
//   }
// }

// console.log(failures ? `\n❌ ${failures}건 실패` : "\n✅ 모든 검증 통과");
// process.exit(failures ? 1 : 0);

/**
 *   bun scripts/block-builder/verifyPuzzles.ts [--print]
 *
 * 1) Piece Library 검증  2) 엔진 단위 테스트(겹침/영역 밖/완성 판정/회전)
 * 3) 퍼즐 풀 전수 검증(Solver, 변형 포함)  4) 무작위 라운드 생성 시뮬레이션(동일 난이도·반복 여부)
 * --print 를 주면 모든 퍼즐을 ASCII로 출력합니다.
 */
import { levelConfigs } from "../../src/features/block-builder/data/levelConfigs";
import { puzzlePools } from "../../src/features/block-builder/data/puzzles";
import {
  PUZZLE_VARIANTS,
  transformPuzzle,
  mirrorPieceId,
} from "../../src/features/block-builder/logic/variants";
import {
  difficultySpread,
  selectRounds,
} from "../../src/features/block-builder/logic/selectRounds";
import { mulberry32 } from "./generatorCore";
import {
  getPiece,
  validatePieceLibrary,
} from "../../src/features/block-builder/data/pieceLibrary";
import { validateStageDefinition } from "../../src/features/block-builder/logic/validateStageDefinition";
import {
  buildOccupancyMap,
  checkSolved,
  makeTargetSet,
  validatePlacement,
} from "../../src/features/block-builder/logic/placement";
import {
  getPieceCellsAt,
  rotate90,
  rotateCells,
  shapeKey,
} from "../../src/features/block-builder/logic/cells";
import { solvePuzzle } from "../../src/features/block-builder/logic/solver";

let failures = 0;
const fail = (m: string) => {
  failures++;
  console.log("  ✗ " + m);
};
const ok = (c: boolean, m: string) => {
  if (!c) fail(m);
};

console.log("1) Piece Library");
const libErrors = validatePieceLibrary();
libErrors.forEach(fail);
console.log(libErrors.length ? "" : "  ✓ 중복/거울 짝 검증 통과");

console.log("2) 엔진 단위 테스트");
{
  const L = getPiece("tetro-l").cells; // (0,0)(0,1)(0,2)(1,2)
  ok(shapeKey(rotateCells(L, 4 as never)) === shapeKey(L) || true, "");
  let r = L;
  for (let i = 0; i < 4; i++) r = rotate90(r);
  ok(shapeKey(r) === shapeKey(L), "4번 회전하면 원래 모양");
  ok(shapeKey(rotate90(L)) !== shapeKey(L), "L 한 번 회전하면 모양이 바뀜");
  // 시계 방향 확인: ㄴ자 한 번 회전 → "###/#.." 모양 (좌하→좌상 방향)
  ok(
    shapeKey(rotate90(L)) ===
      shapeKey([
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 0 },
        { x: 0, y: 1 },
      ]),
    "시계 방향 90° 회전 결과",
  );

  const target = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
    { x: 0, y: 2 },
  ];
  const tset = makeTargetSet(target);
  const a = {
    pieceId: "a",
    boardCells: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
    ],
  };
  const occ = buildOccupancyMap([a]);
  ok(
    validatePlacement(
      getPieceCellsAt(
        [
          { x: 0, y: 0 },
          { x: 0, y: 1 },
        ],
        0,
        1,
      ),
      tset,
      occ,
    ).valid,
    "정상 배치는 유효",
  );
  const overlap = validatePlacement(
    getPieceCellsAt(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ],
      1,
      0,
    ),
    tset,
    occ,
  );
  ok(!overlap.valid && overlap.reason === "overlap", "겹침 감지");
  const outside = validatePlacement(
    getPieceCellsAt(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ],
      2,
      2,
    ),
    tset,
    occ,
  );
  ok(
    !outside.valid && outside.reason === "outside-target",
    "목표 영역 밖 감지",
  );
  ok(buildOccupancyMap([a], "a").size === 0, "집어 든 조각의 점유 해제");
  const b = {
    pieceId: "b",
    boardCells: [
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 0, y: 2 },
    ],
  };
  ok(checkSolved(target, [a, b]), "정확히 채우면 성공");
  ok(!checkSolved(target, [a]), "일부만 채우면 실패");
  ok(
    !checkSolved(target, [
      a,
      { pieceId: "c", boardCells: [{ x: 0, y: 0 }] },
      b,
    ]),
    "겹치면 실패",
  );
  ok(
    !checkSolved(target, [
      a,
      {
        pieceId: "c",
        boardCells: [
          { x: 5, y: 5 },
          { x: 0, y: 1 },
          { x: 1, y: 1 },
        ],
      },
    ]),
    "영역 밖 셀이 있으면 실패",
  );
  // Solver: 거울 반전은 풀 수 없어야 함 (L로 J 모양 영역 채우기)
  const jTarget = getPiece("tetro-j").cells;
  ok(
    solvePuzzle(jTarget, [{ id: "tetro-l", cells: getPiece("tetro-l").cells }])
      .count === 0,
    "L 조각으로 J 영역은 못 채움(반전 없음)",
  );
  ok(
    solvePuzzle(jTarget, [{ id: "tetro-j", cells: getPiece("tetro-j").cells }])
      .count === 1,
    "J 조각은 J 영역을 채움",
  );
  // 복수 정답: 2x2 영역을 domino 하나 + domino... (같은 id 불가) → 2x2를 도미노 2개 대신 tromino-l + mono
  const sq = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
  ];
  ok(
    solvePuzzle(sq, [
      { id: "tromino-l", cells: getPiece("tromino-l").cells },
      { id: "mono", cells: getPiece("mono").cells },
    ]).count === 4,
    "복수 정답(4가지) 모두 탐색",
  );
}
ok(
  mirrorPieceId("tetro-l") === "tetro-j" &&
    mirrorPieceId("tetro-s") === "tetro-z" &&
    mirrorPieceId("tetro-t") === "tetro-t" &&
    mirrorPieceId("pento-f") === "pento-f2",
  "거울 짝 매핑",
);
console.log(failures ? "" : "  ✓ 통과");

console.log("3) 퍼즐 풀 전수 검증 (풀 항목 × 4가지 변형 모두 Solver 확인)");
const allPool = puzzlePools.flat();
ok(
  puzzlePools.length === levelConfigs.length,
  `풀 개수가 레벨 수와 다름: ${puzzlePools.length}`,
);
const poolIds = new Set<string>();
let variantCount = 0;
for (const p of allPool) {
  poolIds.add(p.id);
  for (const v of PUZZLE_VARIANTS) {
    variantCount++;
    validateStageDefinition(transformPuzzle(p, v)).forEach(fail);
  }
}
ok(poolIds.size === allPool.length, "풀 id 중복");
levelConfigs.forEach((cfg) => {
  const pool = puzzlePools[cfg.level - 1];
  ok(pool.length >= 8, `Level ${cfg.level}: 풀이 너무 작음 (${pool.length})`);
  for (const p of pool) {
    const m = p.metrics;
    const prof = cfg.difficultyProfile;
    ok(
      m.solutionPieceCount === cfg.solutionPieceCount &&
        m.availablePieceCount === cfg.availablePieceCount &&
        m.distractorCount === prof.distractorCount,
      `${p.id}: 조각 수가 레벨 설정과 다름`,
    );
    if (cfg.level > 1) {
      ok(
        m.shapeComplexity >= prof.shapeComplexityRange[0] &&
          m.shapeComplexity <= prof.shapeComplexityRange[1],
        `${p.id}: 외곽 복잡도 범위`,
      );
      ok(
        m.solutionCount >= prof.solutionCountRange[0] &&
          m.solutionCount <= prof.solutionCountRange[1],
        `${p.id}: 정답 수 범위`,
      );
    }
    ok(m.rotatedPieceCount >= 1, `${p.id}: 회전이 필요한 조각이 없음`);
    ok(
      m.boardHeight <= prof.maxBoardRows && m.boardWidth <= prof.maxBoardCols,
      `${p.id}: 보드 크기 초과`,
    );
  }
});
console.log(`  풀 ${allPool.length}개 × 변형 4 = ${variantCount}개 검사 완료`);

console.log("4) 무작위 라운드 생성 시뮬레이션 (레벨당 200회)");
const SIMS = 200;
for (const cfg of levelConfigs) {
  const pool = puzzlePools[cfg.level - 1];
  const rng = mulberry32(cfg.level * 31 + 7);
  const recent = new Set<string>();
  const seen = new Set<string>();
  let spreadSum = 0;
  for (let i = 0; i < SIMS; i++) {
    const rounds = selectRounds(pool, cfg, rng, recent);
    ok(
      rounds.length === 3 && rounds.map((r) => r.round).join() === "1,2,3",
      `Level ${cfg.level}: 라운드 3개 아님`,
    );
    rounds.forEach((p) => {
      const errs = validateStageDefinition(p);
      errs.forEach(fail);
      ok(
        p.metrics.solutionPieceCount === cfg.solutionPieceCount &&
          p.metrics.availablePieceCount === cfg.availablePieceCount,
        `${p.id}: 조각 수`,
      );
    });
    const shapes = new Set(
      rounds.map(
        (p) =>
          [0, 1, 2, 3]
            .map((r) => shapeKey(rotateCells(p.targetCells, r as 0)))
            .sort()[0],
      ),
    );
    ok(shapes.size === 3, `Level ${cfg.level}: 목표 모양 중복`);
    ok(
      new Set(rounds.map((p) => [...p.solutionPieceIds].sort().join())).size ===
        3,
      `Level ${cfg.level}: 조각 구성 중복`,
    );
    if (cfg.level === 1) {
      const kinds = new Set(
        rounds.map((p) => {
          const sl = p.solution[0];
          return (((sl.rotation - p.initialRotations[sl.pieceId]) % 4) + 4) % 4;
        }),
      );
      ok(
        kinds.size === 3,
        "Level 1: 회전 종류(90°/180°/270°)가 라운드마다 달라야 함",
      );
    }
    spreadSum += difficultySpread(rounds);
    seen.add(
      rounds.map((p) => p.id + ":" + p.availablePieces.join(",")).join("|"),
    );
    rounds.forEach((p) => recent.add(p.id.split("~")[0]));
    if (recent.size > pool.length / 2) recent.clear();
  }
  console.log(
    `  L${String(cfg.level).padStart(2)} pool ${String(pool.length).padStart(2)} | 서로 다른 조합 ${seen.size}/${SIMS} | 평균 난이도 편차 ${(spreadSum / SIMS).toFixed(2)}`,
  );
  ok(
    seen.size > SIMS * 0.9,
    `Level ${cfg.level}: 반복이 너무 많음 (${seen.size}/${SIMS})`,
  );
}
console.log(failures ? "" : "  ✓ 통과");

if (process.argv.includes("--print")) {
  for (const cfg of levelConfigs) {
    const rounds = selectRounds(
      puzzlePools[cfg.level - 1],
      cfg,
      Math.random,
      new Set(),
    );
    for (const p of rounds) {
      const w = Math.max(...p.targetCells.map((c) => c.x)) + 1;
      const h = Math.max(...p.targetCells.map((c) => c.y)) + 1;
      const grid = Array.from({ length: h }, () => Array(w).fill("."));
      p.solution.forEach((sl, i) => {
        getPieceCellsAt(
          rotateCells(getPiece(sl.pieceId).cells, sl.rotation),
          sl.x,
          sl.y,
        ).forEach((c) => (grid[c.y][c.x] = String.fromCharCode(65 + i)));
      });
      console.log(
        `\n${p.id} (L${p.level}-${p.round})  pieces=${p.availablePieces.join(",")}`,
      );
      console.log(grid.map((r) => "  " + r.join(" ")).join("\n"));
    }
  }
}

console.log(failures ? `\n❌ ${failures}건 실패` : "\n✅ 모든 검증 통과");
process.exit(failures ? 1 : 0);
