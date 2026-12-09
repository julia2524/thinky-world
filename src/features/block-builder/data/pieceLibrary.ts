import type { PieceDefinition, PieceId } from "../types/blockBuilder.types";
import {
  getDistinctOrientations,
  normalizeCells,
  shapeKey,
} from "../logic/cells";

/**
 * Piece Library (Level과 독립적으로 관리)
 *
 * - 모양은 ASCII 도안(# = 셀)으로 적고, 로드할 때 셀 좌표로 변환/정규화합니다.
 * - 회전은 허용하지만 좌우 반전은 허용하지 않으므로 L↔J, S↔Z 같은 거울 짝은 별개 조각입니다.
 * - `enabled: false` 는 "후보로 확보했지만 아직 게임에서 쓰지 않는" 조각입니다.
 *   (헥소미노는 어린이가 실루엣을 구별하기 어려울 수 있어 일단 비활성)
 * - 색상은 여기서 정하지 않습니다. 퍼즐 안에서 트레이 순서대로 배정합니다.
 */

type Spec = {
  id: PieceId;
  name: string;
  art: string[];
  /** 거울 짝의 id (둘 중 정의가 뒤에 오는 쪽에 적어도 양쪽에 자동 연결됨) */
  mirrorOf?: PieceId;
  enabled?: boolean;
};

function parse(art: string[]) {
  const cells: { x: number; y: number }[] = [];
  art.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === "#") cells.push({ x, y });
    }),
  );
  return normalizeCells(cells);
}

const specs: Spec[] = [
  /* ── Monomino / Domino ── */
  { id: "mono", name: "점", art: ["#"] },
  { id: "domino", name: "막대 2", art: ["##"] },

  /* ── Tromino ── */
  { id: "tromino-i", name: "막대 3", art: ["###"] },
  { id: "tromino-l", name: "작은 ㄴ", art: ["#.", "##"] },

  /* ── Tetromino (한쪽면: 7종) ── */
  { id: "tetro-i", name: "막대 4", art: ["####"] },
  { id: "tetro-o", name: "네모", art: ["##", "##"] },
  { id: "tetro-t", name: "티", art: ["###", ".#."] },
  { id: "tetro-s", name: "에스", art: [".##", "##."], mirrorOf: "tetro-z" },
  { id: "tetro-z", name: "지", art: ["##.", ".##"], mirrorOf: "tetro-s" },
  { id: "tetro-l", name: "엘", art: ["#.", "#.", "##"], mirrorOf: "tetro-j" },
  { id: "tetro-j", name: "제이", art: [".#", ".#", "##"], mirrorOf: "tetro-l" },

  /* ── Pentomino (한쪽면: 18종) ── */
  { id: "pento-i", name: "막대 5", art: ["#####"] },
  { id: "pento-l", name: "긴 엘", art: ["#.", "#.", "#.", "##"], mirrorOf: "pento-l2" },
  { id: "pento-l2", name: "긴 제이", art: [".#", ".#", ".#", "##"], mirrorOf: "pento-l" },
  { id: "pento-y", name: "와이", art: [".#", "##", ".#", ".#"], mirrorOf: "pento-y2" },
  { id: "pento-y2", name: "역 와이", art: ["#.", "##", "#.", "#."], mirrorOf: "pento-y" },
  { id: "pento-n", name: "엔", art: [".#", ".#", "##", "#."], mirrorOf: "pento-n2" },
  { id: "pento-n2", name: "역 엔", art: ["#.", "#.", "##", ".#"], mirrorOf: "pento-n" },
  { id: "pento-p", name: "피", art: ["##", "##", "#."], mirrorOf: "pento-p2" },
  { id: "pento-p2", name: "역 피", art: ["##", "##", ".#"], mirrorOf: "pento-p" },
  { id: "pento-u", name: "유", art: ["#.#", "###"] },
  { id: "pento-v", name: "브이", art: ["#..", "#..", "###"] },
  { id: "pento-t", name: "큰 티", art: ["###", ".#.", ".#."] },
  { id: "pento-w", name: "계단", art: ["#..", "##.", ".##"] },
  { id: "pento-x", name: "십자", art: [".#.", "###", ".#."] },
  { id: "pento-z", name: "큰 지", art: ["##.", ".#.", ".##"], mirrorOf: "pento-z2" },
  { id: "pento-z2", name: "큰 에스", art: [".##", ".#.", "##."], mirrorOf: "pento-z" },
  { id: "pento-f", name: "에프", art: [".##", "##.", ".#."], mirrorOf: "pento-f2" },
  { id: "pento-f2", name: "역 에프", art: ["##.", ".##", ".#."], mirrorOf: "pento-f" },

  /* ── Hexomino 후보 (비활성: 초기 게임에서는 쓰지 않음) ── */
  { id: "hexo-rect", name: "직사각형 6", art: ["###", "###"], enabled: false },
  { id: "hexo-stair", name: "큰 계단", art: ["#..", "##.", "###"], enabled: false },
  { id: "hexo-l", name: "아주 긴 엘", art: ["#.", "#.", "#.", "#.", "##"], enabled: false, mirrorOf: "hexo-j" },
  { id: "hexo-j", name: "아주 긴 제이", art: [".#", ".#", ".#", ".#", "##"], enabled: false, mirrorOf: "hexo-l" },
];

export const pieceLibrary: PieceDefinition[] = specs.map((s) => {
  const cells = parse(s.art);
  const distinct = getDistinctOrientations(cells).length as 1 | 2 | 4;
  return {
    id: s.id,
    name: s.name,
    cells,
    size: cells.length,
    distinctRotations: distinct,
    mirrorOf: s.mirrorOf,
    enabled: s.enabled ?? true,
  };
});

const byId = new Map(pieceLibrary.map((p) => [p.id, p]));

export function getPiece(id: PieceId): PieceDefinition {
  const p = byId.get(id);
  if (!p) throw new Error(`Unknown piece id: ${id}`);
  return p;
}

/** 게임에서 실제로 쓰는 조각 */
export const enabledPieces: PieceDefinition[] = pieceLibrary.filter(
  (p) => p.enabled,
);

/** 라이브러리 자체 검증 (회전 후 중복 등록 방지, 거울 짝 일치) — 개발용 스크립트에서 호출 */
export function validatePieceLibrary(): string[] {
  const errors: string[] = [];
  const shapes = new Map<string, string>();
  for (const p of pieceLibrary) {
    // 회전하면 같아지는 중복 조각이 없어야 함
    for (const o of getDistinctOrientations(p.cells)) {
      const key = shapeKey(o.cells);
      const owner = shapes.get(key);
      if (owner && owner !== p.id) {
        errors.push(`${p.id} duplicates ${owner} (same shape after rotation)`);
      }
      shapes.set(key, p.id);
    }
  }
  for (const p of pieceLibrary) {
    if (p.mirrorOf) {
      const twin = byId.get(p.mirrorOf);
      if (!twin) errors.push(`${p.id}: mirror ${p.mirrorOf} not found`);
      else if (twin.mirrorOf !== p.id)
        errors.push(`${p.id}: mirror link is not symmetric`);
      else if (twin.size !== p.size) errors.push(`${p.id}: mirror size differs`);
      else {
        const mirrored = p.cells.map((c) => ({ x: -c.x, y: c.y }));
        const same = getDistinctOrientations(twin.cells).some(
          (o) => shapeKey(o.cells) === shapeKey(mirrored),
        );
        if (!same) errors.push(`${p.id}: ${twin.id} is not its mirror image`);
      }
    }
  }
  return errors;
}
