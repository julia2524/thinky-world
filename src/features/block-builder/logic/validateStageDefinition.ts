import type { BlockBuilderPuzzle } from "../types/blockBuilder.types";
import { getPiece } from "../data/pieceLibrary";
import { cellKey, isConnected, rotateCells, shapeKey } from "./cells";
import { placementToBoardCells } from "./metrics";
import { checkSolved } from "./placement";
import { solvePuzzle } from "./solver";

/**
 * 설계서 §9 필수 검증. 문제 목록(빈 배열 = 통과)을 돌려줍니다.
 * 개발용 스크립트(scripts/block-builder/verifyPuzzles.ts)에서 호출합니다.
 */
export function validateStageDefinition(puzzle: BlockBuilderPuzzle): string[] {
  const errors: string[] = [];
  const tag = puzzle.id;

  // 0. 데이터 기본 정합성
  const keys = puzzle.targetCells.map(cellKey);
  if (new Set(keys).size !== keys.length) errors.push(`${tag}: 목표 영역에 중복 셀`);
  if (!isConnected(puzzle.targetCells)) errors.push(`${tag}: 목표 영역이 연결되어 있지 않음`);
  if (Math.min(...puzzle.targetCells.map((c) => c.x)) !== 0 || Math.min(...puzzle.targetCells.map((c) => c.y)) !== 0)
    errors.push(`${tag}: 목표 영역이 (0,0)으로 정규화되지 않음`);
  for (const id of puzzle.availablePieces) {
    const p = getPiece(id);
    if (!isConnected(p.cells)) errors.push(`${tag}: 조각 ${id}가 연결되어 있지 않음`);
  }
  if (new Set(puzzle.availablePieces).size !== puzzle.availablePieces.length)
    errors.push(`${tag}: 같은 조각이 중복 제시됨`);
  for (const id of puzzle.solutionPieceIds)
    if (!puzzle.availablePieces.includes(id)) errors.push(`${tag}: 정답 조각 ${id}가 제시 조각에 없음`);

  // 1. 면적 일치 (정답 조각 기준)
  const area = puzzle.solutionPieceIds.reduce((s, id) => s + getPiece(id).size, 0);
  if (area !== puzzle.targetCells.length)
    errors.push(`${tag}: 면적 불일치 (정답 조각 ${area} ≠ 목표 ${puzzle.targetCells.length})`);

  // 2~5. 저장된 정답 배치가 실제로 유효한가 (겹침 없음, 영역 안, 정확히 채움)
  const placed = puzzle.solution.map((s) => ({
    pieceId: s.pieceId,
    boardCells: placementToBoardCells(getPiece(s.pieceId).cells, s),
  }));
  if (!checkSolved(puzzle.targetCells, placed)) errors.push(`${tag}: 저장된 정답 배치가 목표를 정확히 채우지 못함`);

  // 6~7. Solver: 정답 존재 / 모든 정답이 정답 조각만 사용 / 정답 수 기록과 일치
  const result = solvePuzzle(
    puzzle.targetCells,
    puzzle.availablePieces.map((id) => ({ id, cells: getPiece(id).cells })),
    { limit: 50 },
  );
  if (result.count === 0) errors.push(`${tag}: Solver가 정답을 찾지 못함`);
  for (const used of result.usedPieceIds)
    if (!puzzle.solutionPieceIds.includes(used)) errors.push(`${tag}: 오답 조각 ${used}로도 풀림`);
  if (result.count !== puzzle.metrics.solutionCount)
    errors.push(`${tag}: 기록된 solutionCount(${puzzle.metrics.solutionCount}) ≠ Solver(${result.count})`);

  // 회전 필요성: 비대칭 정답 조각은 처음 방향이 정답 방향과 달라야 한다 (비율은 레벨 설정)
  const needRot = puzzle.solution.filter(
    (s) =>
      shapeKey(rotateCells(getPiece(s.pieceId).cells, puzzle.initialRotations[s.pieceId])) !==
      shapeKey(rotateCells(getPiece(s.pieceId).cells, s.rotation)),
  ).length;
  if (needRot !== puzzle.metrics.rotatedPieceCount) errors.push(`${tag}: rotatedPieceCount 불일치`);
  return errors;
}
