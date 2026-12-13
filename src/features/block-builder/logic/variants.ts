import type {
  BlockBuilderPuzzle,
  Cell,
  PieceId,
  PiecePlacement,
  Rotation,
} from "../types/blockBuilder.types";
import { pieceLibrary, getPiece } from "../data/pieceLibrary";
import { getBounds, normalizeCells, rotateCells, shapeKey } from "./cells";
import { placementToBoardCells } from "./metrics";

/**
 * 퍼즐 변형: 같은 퍼즐을 뒤집어서 "다른 퍼즐처럼" 보이게 한다.
 *  - rot180 : 180° 회전 (조각은 그대로)
 *  - flipX  : 좌우 반전 (조각은 거울 짝으로 교체: L↔J, S↔Z …)
 *  - flipY  : 상하 반전 (조각은 거울 짝으로 교체)
 * 반전해도 보드 크기(가로×세로)·정답 수·난이도 지표는 그대로이고, 정답은 항상 존재한다.
 */
export type PuzzleVariant = "identity" | "rot180" | "flipX" | "flipY";
export const PUZZLE_VARIANTS: PuzzleVariant[] = [
  "identity",
  "rot180",
  "flipX",
  "flipY",
];

const flags = (v: PuzzleVariant) => ({
  fx: v === "flipX" || v === "rot180",
  fy: v === "flipY" || v === "rot180",
  mirrored: v === "flipX" || v === "flipY", // 단일 반전만 거울상이 된다
});

/** 영역(w×h) 안에서 좌우/상하 반전 */
function flipWithin(
  cells: Cell[],
  w: number,
  h: number,
  fx: boolean,
  fy: boolean,
): Cell[] {
  return cells.map((c) => ({
    x: fx ? w - 1 - c.x : c.x,
    y: fy ? h - 1 - c.y : c.y,
  }));
}

const mirrorCache = new Map<PieceId, PieceId>();
/** 거울상 조각 id (대칭인 조각은 자기 자신) */
export function mirrorPieceId(id: PieceId): PieceId {
  const hit = mirrorCache.get(id);
  if (hit) return hit;
  const mirrored = shapeKey(
    getPiece(id).cells.map((c) => ({ x: -c.x, y: c.y })),
  );
  let found: PieceId | null = null;
  for (const p of pieceLibrary) {
    if (!p.enabled) continue;
    for (const r of [0, 1, 2, 3] as Rotation[]) {
      if (shapeKey(rotateCells(p.cells, r)) === mirrored) found = found ?? p.id;
    }
  }
  if (!found) throw new Error(`No mirror piece for ${id}`);
  mirrorCache.set(id, found);
  return found;
}

function findRotation(base: Cell[], target: Cell[]): Rotation {
  const key = shapeKey(target);
  for (const r of [0, 1, 2, 3] as Rotation[])
    if (shapeKey(rotateCells(base, r)) === key) return r;
  throw new Error("Rotation not found");
}

export function transformPuzzle(
  p: BlockBuilderPuzzle,
  variant: PuzzleVariant,
): BlockBuilderPuzzle {
  if (variant === "identity") return p;
  const { fx, fy, mirrored } = flags(variant);
  const { width: W, height: H } = getBounds(p.targetCells);
  const mapId = (id: PieceId) => (mirrored ? mirrorPieceId(id) : id);

  const targetCells = normalizeCells(flipWithin(p.targetCells, W, H, fx, fy));

  const solution: PiecePlacement[] = p.solution.map((s) => {
    const cells = flipWithin(
      placementToBoardCells(getPiece(s.pieceId).cells, s),
      W,
      H,
      fx,
      fy,
    );
    const nid = mapId(s.pieceId);
    const rotation = findRotation(getPiece(nid).cells, normalizeCells(cells));
    return {
      pieceId: nid,
      rotation,
      x: Math.min(...cells.map((c) => c.x)),
      y: Math.min(...cells.map((c) => c.y)),
    };
  });

  const initialRotations: Record<PieceId, Rotation> = {};
  for (const id of p.availablePieces) {
    const oriented = rotateCells(getPiece(id).cells, p.initialRotations[id]);
    const b = getBounds(oriented);
    const flipped = normalizeCells(
      flipWithin(oriented, b.width, b.height, fx, fy),
    );
    const nid = mapId(id);
    initialRotations[nid] = findRotation(getPiece(nid).cells, flipped);
  }

  return {
    ...p,
    id: `${p.id}~${variant}`,
    targetCells,
    availablePieces: p.availablePieces.map(mapId),
    solutionPieceIds: p.solutionPieceIds.map(mapId),
    initialRotations,
    solution,
  };
}
