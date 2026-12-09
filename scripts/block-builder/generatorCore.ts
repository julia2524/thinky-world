import type {
  BlockBuilderPuzzle,
  Cell,
  LevelConfig,
  PieceId,
  PiecePlacement,
  Rotation,
} from "../../src/features/block-builder/types/blockBuilder.types";
import {
  cellKey,
  getBounds,
  getDistinctOrientations,
  getPieceCellsAt,
  normalizeCells,
  rotateCells,
  shapeKey,
} from "../../src/features/block-builder/logic/cells";
import {
  adjacentPiecePairs,
  hasHoles,
  placementToBoardCells,
  shapeComplexity,
} from "../../src/features/block-builder/logic/metrics";
import { solvePuzzle } from "../../src/features/block-builder/logic/solver";
import {
  enabledPieces,
  getPiece,
} from "../../src/features/block-builder/data/pieceLibrary";

export const MAX_COUNTED_SOLUTIONS = 50;

export type Rng = () => number;

/** 재현 가능한 난수 (같은 seed → 같은 퍼즐) */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(rng: Rng, arr: T[]): T => arr[Math.floor(rng() * arr.length)];

function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** 조각들을 서로 붙여 가며 목표 영역을 만든다 (겹침 없음, 연결 보장) */
function packPieces(
  rng: Rng,
  pieceIds: PieceId[],
  cfg: LevelConfig["difficultyProfile"],
  contactPower: number,
): PiecePlacement[] | null {
  const occ = new Set<string>();
  const result: PiecePlacement[] = [];

  for (let i = 0; i < pieceIds.length; i++) {
    const piece = getPiece(pieceIds[i]);
    const options: { p: PiecePlacement; cells: Cell[]; w: number }[] = [];

    for (const o of getDistinctOrientations(piece.cells)) {
      if (i === 0) {
        options.push({
          p: { pieceId: piece.id, rotation: o.rotation, x: 0, y: 0 },
          cells: o.cells,
          w: 1,
        });
        continue;
      }
      // 이미 놓인 셀 주변에서만 후보를 찾는다
      const seen = new Set<string>();
      for (const k of occ) {
        const [ox, oy] = k.split(",").map(Number);
        for (const [dx, dy] of DIRS) {
          const nx = ox + dx;
          const ny = oy + dy;
          if (occ.has(`${nx},${ny}`)) continue;
          // o.cells 중 하나가 (nx, ny)에 놓이도록
          for (const c of o.cells) {
            const px = nx - c.x;
            const py = ny - c.y;
            const key = `${px},${py}`;
            if (seen.has(key)) continue;
            seen.add(key);
            const cells = getPieceCellsAt(o.cells, px, py);
            if (cells.some((cc) => occ.has(cellKey(cc)))) continue;
            let contacts = 0;
            for (const cc of cells)
              for (const [ddx, ddy] of DIRS)
                if (occ.has(`${cc.x + ddx},${cc.y + ddy}`)) contacts++;
            options.push({
              p: { pieceId: piece.id, rotation: o.rotation, x: px, y: py },
              cells,
              w: contactPower === 0 ? 1 : Math.pow(contacts, contactPower),
            });
          }
        }
      }
    }
    if (options.length === 0) return null;

    // 가중치 추첨
    const total = options.reduce((s, o) => s + o.w, 0);
    let r = rng() * total;
    let chosen = options[options.length - 1];
    for (const o of options) {
      r -= o.w;
      if (r <= 0) {
        chosen = o;
        break;
      }
    }
    result.push(chosen.p);
    chosen.cells.forEach((c) => occ.add(cellKey(c)));
  }

  // 보드 크기 제한
  const all = [...occ].map((k) => {
    const [x, y] = k.split(",").map(Number);
    return { x, y };
  });
  const minX = Math.min(...all.map((c) => c.x));
  const minY = Math.min(...all.map((c) => c.y));
  const { width, height } = getBounds(all.map((c) => ({ x: c.x - minX, y: c.y - minY })));
  // 가로가 더 길게 보이는 편이 화면(가로 모드)에 유리하지만, 회전은 허용
  const fits =
    (width <= cfg.maxBoardCols && height <= cfg.maxBoardRows) ||
    (height <= cfg.maxBoardCols && width <= cfg.maxBoardRows && false);
  if (!fits) return null;
  if (hasHoles(all)) return null;

  // 좌표 정규화
  return result.map((p) => ({ ...p, x: p.x - minX, y: p.y - minY }));
}

function pickSolutionPieces(rng: Rng, cfg: LevelConfig, round: number): PieceId[] {
  const prof = cfg.difficultyProfile;
  if (prof.fixedPieceIds) return prof.fixedPieceIds[round - 1];
  const [minS, maxS] = prof.pieceSizeRange;
  const pool = enabledPieces.filter((p) => p.size >= minS && p.size <= maxS);
  const chosen: PieceId[] = [];
  const bad = new Set<PieceId>();
  let guard = 0;
  while (chosen.length < cfg.solutionPieceCount && guard++ < 200) {
    const p = pick(rng, pool);
    if (chosen.includes(p.id) || bad.has(p.id)) continue;
    chosen.push(p.id);
    if (!prof.allowMirrorTwins && p.mirrorOf) bad.add(p.mirrorOf);
  }
  return chosen.length === cfg.solutionPieceCount ? chosen : [];
}

function pickDistractors(
  rng: Rng,
  cfg: LevelConfig,
  solutionIds: PieceId[],
  targetCells: Cell[],
): PieceId[] | null {
  const prof = cfg.difficultyProfile;
  if (prof.distractorCount === 0) return [];
  const [minS, maxS] = prof.pieceSizeRange;
  const taken = new Set<PieceId>(solutionIds);
  const banned = new Set<PieceId>();
  if (!prof.allowMirrorTwins) {
    solutionIds.forEach((id) => {
      const m = getPiece(id).mirrorOf;
      if (m) banned.add(m);
    });
  }
  const targetSet = new Set(targetCells.map(cellKey));
  const pool = enabledPieces.filter(
    (p) => p.size >= Math.max(2, minS - 1) && p.size <= maxS + 1 && !taken.has(p.id) && !banned.has(p.id),
  );
  const out: PieceId[] = [];
  for (const p of shuffle(rng, pool)) {
    if (out.length >= prof.distractorCount) break;
    if (!prof.allowMirrorTwins && p.mirrorOf && out.includes(p.mirrorOf)) continue;
    if (prof.distractorMustFit && !fitsSomewhere(p.cells, targetSet, targetCells)) continue;
    out.push(p.id);
  }
  return out.length === prof.distractorCount ? out : null;
}

function fitsSomewhere(cells: Cell[], targetSet: Set<string>, target: Cell[]): boolean {
  for (const o of getDistinctOrientations(cells)) {
    for (const t of target) {
      const dx = t.x - o.cells[0].x;
      const dy = t.y - o.cells[0].y;
      if (o.cells.every((c) => targetSet.has(`${c.x + dx},${c.y + dy}`))) return true;
    }
  }
  return false;
}

function assignInitialRotations(
  rng: Rng,
  cfg: LevelConfig,
  round: number,
  solution: PiecePlacement[],
  allIds: PieceId[],
): Record<PieceId, Rotation> {
  const prof = cfg.difficultyProfile;
  const init: Record<PieceId, Rotation> = {};
  const solved = new Map(solution.map((s) => [s.pieceId, s.rotation]));
  const rot = (n: number) => (((n % 4) + 4) % 4) as Rotation;

  const eligible = solution.filter((s) => getPiece(s.pieceId).distinctRotations > 1);
  const needCount = Math.min(eligible.length, Math.ceil(prof.rotationNeedRatio * eligible.length));
  const needSet = new Set(shuffle(rng, eligible).slice(0, needCount).map((s) => s.pieceId));

  for (const id of allIds) {
    const piece = getPiece(id);
    const sr = solved.get(id);
    if (sr === undefined) {
      init[id] = rot(Math.floor(rng() * 4)); // 오답 조각: 임의 방향
      continue;
    }
    if (prof.fixedRotationSteps) {
      init[id] = rot(sr - prof.fixedRotationSteps[round - 1]);
      continue;
    }
    if (needSet.has(id)) {
      const solvedShape = shapeKey(rotateCells(piece.cells, sr));
      const options = ([0, 1, 2, 3] as Rotation[]).filter(
        (r) => shapeKey(rotateCells(piece.cells, r)) !== solvedShape,
      );
      init[id] = pick(rng, options);
    } else {
      init[id] = sr;
    }
  }
  return init;
}

export type Candidate = {
  puzzle: BlockBuilderPuzzle;
  signature: string; // 목표 영역 모양(회전 동치) + 정답 조각 구성
};

/** 윈도 필터 없이 후보 퍼즐 하나를 만든다 (calibrate / generate 공용). 실패하면 null */
export function sampleCandidate(
  cfg: LevelConfig,
  round: number,
  rng: Rng,
  contactPower: number,
): Candidate | null {
  const prof = cfg.difficultyProfile;
  const solutionIds = pickSolutionPieces(rng, cfg, round);
  if (solutionIds.length !== cfg.solutionPieceCount) return null;

  const order = shuffle(rng, solutionIds);
  const solution = packPieces(rng, order, prof, contactPower);
  if (!solution) return null;

  const boardPieces = solution.map((p) => placementToBoardCells(getPiece(p.pieceId).cells, p));
  const targetCells = normalizeCells(boardPieces.flat());
  if (targetCells.length !== solutionIds.reduce((s, id) => s + getPiece(id).size, 0)) return null;

  const distractors = pickDistractors(rng, cfg, solutionIds, targetCells);
  if (!distractors) return null;

  const availablePieces = shuffle(rng, [...solutionIds, ...distractors]);
  const solved = solvePuzzle(
    targetCells,
    availablePieces.map((id) => ({ id, cells: getPiece(id).cells })),
    { limit: MAX_COUNTED_SOLUTIONS },
  );
  if (solved.count === 0) return null;

  // 오답 조각은 어떤 정답에서도 쓰이면 안 된다
  for (const used of solved.usedPieceIds) if (!solutionIds.includes(used)) return null;

  const initialRotations = assignInitialRotations(rng, cfg, round, solution, availablePieces);
  const rotated = solution.filter(
    (s) => shapeKey(rotateCells(getPiece(s.pieceId).cells, initialRotations[s.pieceId])) !==
      shapeKey(rotateCells(getPiece(s.pieceId).cells, s.rotation)),
  );
  const steps = rotated.reduce((sum, s) => {
    const d = (((s.rotation - initialRotations[s.pieceId]) % 4) + 4) % 4;
    return sum + Math.min(d, 4 - d);
  }, 0);

  // 정규화된 목표 좌표 기준으로 정답 배치도 이동 (packPieces에서 이미 정규화됨)
  const bounds = getBounds(targetCells);

  const puzzle: BlockBuilderPuzzle = {
    id: `bb-${String(cfg.level).padStart(2, "0")}-${round}`,
    level: cfg.level,
    round,
    targetCells,
    availablePieces,
    solutionPieceIds: [...solutionIds].sort(
      (a, b) => availablePieces.indexOf(a) - availablePieces.indexOf(b),
    ),
    initialRotations,
    solution,
    metrics: {
      solutionPieceCount: solutionIds.length,
      availablePieceCount: availablePieces.length,
      distractorCount: distractors.length,
      pieceCellCounts: availablePieces.map((id) => getPiece(id).size),
      targetCellCount: targetCells.length,
      boardWidth: bounds.width,
      boardHeight: bounds.height,
      rotatedPieceCount: rotated.length,
      totalRotationSteps: steps,
      shapeComplexity: shapeComplexity(targetCells),
      placementComplexity: adjacentPiecePairs(boardPieces),
      solutionCount: solved.count,
      searchEffort: solved.nodes,
    },
  };

  // 목표 모양 서명: 4방향 회전 중 사전순 최소 + 정답 조각 구성
  const shapes = ([0, 1, 2, 3] as Rotation[]).map((r) => shapeKey(rotateCells(targetCells, r))).sort();
  const signature = `${shapes[0]}#${[...solutionIds].sort().join(",")}`;
  return { puzzle, signature };
}
