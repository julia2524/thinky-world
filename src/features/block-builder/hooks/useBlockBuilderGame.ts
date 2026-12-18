// export type BlockBuilderGame = ReturnType<typeof useBlockBuilderGame>;

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type {
  BlockBuilderPuzzle,
  Cell,
  PieceId,
  Rotation,
} from "../types/blockBuilder.types";
import { getPiece } from "../data/pieceLibrary";
import { getBounds, getPieceCellsAt, rotateCells } from "../logic/cells";
import {
  buildOccupancyMap,
  checkSolved,
  makeTargetSet,
  validatePlacement,
  type BoardPlacedPiece,
  type OccupancyMap,
} from "../logic/placement";
import { addRotation, type PieceState } from "../logic/interaction";
import { haptic } from "../../../utils/haptics";
import { playSfx } from "../../../services/sfx";

type Options = {
  puzzle: BlockBuilderPuzzle;
  onUndoAvailableChange?: (canUndo: boolean) => void;
};

const samePieces = (a: PieceState[], b: PieceState[]) =>
  a.length === b.length &&
  a.every(
    (p, i) =>
      p.id === b[i].id &&
      p.rotation === b[i].rotation &&
      p.placement?.x === b[i].placement?.x &&
      p.placement?.y === b[i].placement?.y,
  );

/**
 * 게임 상태 계층 (제스처/렌더링과 분리).
 * - 조각별 회전/배치 상태, 되돌리기(undo) 기록, 성공 판정만 담당한다.
 * - 판정은 "손가락을 놓아 배치가 확정된 시점"에만 한다. (드래그 중에는 하지 않음)
 */
export function useBlockBuilderGame({
  puzzle,
  onUndoAvailableChange,
}: Options) {
  const initial = useMemo<PieceState[]>(
    () =>
      puzzle.availablePieces.map((id) => ({
        id,
        rotation: (puzzle.initialRotations[id] ?? 0) as Rotation,
        placement: null,
      })),
    [puzzle],
  );

  const [pieces, setPieces] = useState<PieceState[]>(initial);
  const piecesRef = useRef(pieces);
  const historyRef = useRef<PieceState[][]>([]);
  const [historyLength, setHistoryLength] = useState(0);
  const [selectedId, setSelectedId] = useState<PieceId | null>(null);
  /** 톡 눌러 돌린 조각 (빙글 애니메이션용, key 가 바뀔 때마다 한 번 돈다) */
  const [spin, setSpin] = useState<{ id: PieceId; key: number } | null>(null);
  const [solved, setSolved] = useState(false);

  const targetSet = useMemo(() => makeTargetSet(puzzle.targetCells), [puzzle]);

  const getCells = useCallback(
    (p: PieceState): Cell[] => rotateCells(getPiece(p.id).cells, p.rotation),
    [],
  );

  const placedBoardPieces = useCallback(
    (list: PieceState[]): BoardPlacedPiece[] =>
      list
        .filter((p) => p.placement)
        .map((p) => ({
          pieceId: p.id,
          boardCells: getPieceCellsAt(
            getCells(p),
            p.placement!.x,
            p.placement!.y,
          ),
        })),
    [getCells],
  );

  /** 지정한 조각을 제외한 점유 맵 (집어 든 조각의 기존 점유 해제, 설계서 §7.3) */
  const occupancyExcluding = useCallback(
    (pieceId?: PieceId): OccupancyMap =>
      buildOccupancyMap(placedBoardPieces(piecesRef.current), pieceId),
    [placedBoardPieces],
  );

  const commit = useCallback((next: PieceState[]) => {
    piecesRef.current = next;
    setPieces(next);
  }, []);

  /** 배치 확정: 바뀐 게 있으면 되돌리기 기록에 쌓고, 성공 여부를 검사한다 */
  const commitMove = useCallback(
    (
      snapshot: PieceState[],
      pieceId: PieceId,
      next: { rotation: Rotation; placement: { x: number; y: number } | null },
      /** 회전 버튼으로 돌린 것인지 (진동 종류가 다름) */
      opts?: { rotate?: boolean },
    ) => {
      const list = piecesRef.current.map((p) =>
        p.id === pieceId
          ? { ...p, rotation: next.rotation, placement: next.placement }
          : p,
      );
      const changed = !samePieces(list, snapshot);
      if (changed) {
        historyRef.current.push(snapshot);
        setHistoryLength(historyRef.current.length);
      }
      commit(list);
      if (checkSolved(puzzle.targetCells, placedBoardPieces(list))) {
        setSolved(true);
        haptic.correct();
        playSfx("correct");
      } else if (changed && opts?.rotate) {
        haptic.tap(); // 돌리기: 판 위든 트레이든 가장 가벼운 "똑"
        playSfx("rotate");
      } else if (changed && next.placement) {
        haptic.place(); // 블록을 판에 놓음: 조금 더 또렷한 "톡"
        playSfx("place");
      }
    },
    [commit, placedBoardPieces, puzzle],
  );

  const undo = useCallback(() => {
    if (solved) return;
    const prev = historyRef.current.pop();
    if (!prev) return;
    setHistoryLength(historyRef.current.length);
    commit(prev);
  }, [commit, solved]);

  /**
   * 조각을 톡 누르면: 시계 방향 90°.
   * 판 위에서는 제자리(또는 한 칸 옆)에 들어가면 그대로, 안 들어가면 돌린 채로 트레이로 돌아간다.
   * (아이가 눌렀는데 "아무 일도 안 일어나는" 일이 없도록)
   */
  const rotatePiece = useCallback((id: PieceId): boolean => {
    if (solved) return false;
    const cur = piecesRef.current.find((p) => p.id === id);
    if (!cur) return false;
    setSelectedId(id);
    setSpin({ id, key: Date.now() });
    const snapshot = piecesRef.current;
    const newRotation = addRotation(cur.rotation, 1);
    const newCells = rotateCells(getPiece(cur.id).cells, newRotation);

    if (!cur.placement) {
      commitMove(snapshot, cur.id, { rotation: newRotation, placement: null }, { rotate: true });
      return true;
    }
    const oldB = getBounds(getCells(cur));
    const newB = getBounds(newCells);
    const cx = cur.placement.x + oldB.width / 2;
    const cy = cur.placement.y + oldB.height / 2;
    const bx = Math.round(cx - newB.width / 2);
    const by = Math.round(cy - newB.height / 2);
    const occ = occupancyExcluding(cur.id);
    const offsets = [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dx, dy] of offsets) {
      const cells = getPieceCellsAt(newCells, bx + dx, by + dy);
      if (validatePlacement(cells, targetSet, occ).valid) {
        commitMove(
          snapshot,
          cur.id,
          { rotation: newRotation, placement: { x: bx + dx, y: by + dy } },
          { rotate: true },
        );
        return true;
      }
    }
    // 돌리면 판에 들어갈 자리가 없음 → 돌린 채로 트레이로
    commitMove(snapshot, cur.id, { rotation: newRotation, placement: null }, { rotate: true });
    return true;
  }, [commitMove, getCells, occupancyExcluding, solved, targetSet]);

  /** 선택된 조각 돌리기 (예전 회전 버튼용) */
  const rotateSelected = useCallback(
    (): boolean => (selectedId ? rotatePiece(selectedId) : false),
    [rotatePiece, selectedId],
  );

  useEffect(() => {
    onUndoAvailableChange?.(historyLength > 0 && !solved);
  }, [historyLength, solved, onUndoAvailableChange]);

  return {
    pieces,
    piecesRef,
    initialPieces: initial,
    selectedId,
    setSelectedId,
    spin,
    rotatePiece,
    solved,
    targetSet,
    getCells,
    occupancyExcluding,
    commitMove,
    undo,
    rotateSelected,
  };
}

export type BlockBuilderGame = ReturnType<typeof useBlockBuilderGame>;
