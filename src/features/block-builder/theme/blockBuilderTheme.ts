import type { ImageSourcePropType } from "react-native";

/**
 * Block Builder 비주얼 테마. (설계서 §11: 퍼즐 엔진과 테마 분리)
 *
 * 지금은 전부 "코드로 그린 임시 비주얼"입니다.
 * 이미지 에셋이 준비되면 아래 blockBuilderAssets 의 null 을 require(...) 로 바꾸기만 하면
 * 해당 부분이 자동으로 이미지로 바뀝니다. (게임 로직은 건드리지 않음)
 * 필요한 에셋 목록과 권장 규격은 BLOCK_BUILDER_ASSET_GUIDE.md 참고.
 */

export type PieceColorKey =
  | "blue"
  | "orange"
  | "green"
  | "purple"
  | "pink"
  | "teal"
  | "yellow"
  | "red";

/** 트레이 순서대로 배정되는 색 (조각 모양과 색은 분리 — 퍼즐 안에서만 연결) */
export const PIECE_COLOR_ORDER: PieceColorKey[] = [
  "blue",
  "orange",
  "green",
  "purple",
  "pink",
  "teal",
  "yellow",
  "red",
];

export type PieceColor = { main: string; light: string; edge: string };

export const pieceColors: Record<PieceColorKey, PieceColor> = {
  blue: { main: "#4FA8F2", light: "#9AD2FA", edge: "#2C7BC4" },
  orange: { main: "#FFA535", light: "#FFCF8A", edge: "#DD7A0C" },
  green: { main: "#7ACB4A", light: "#B5E68F", edge: "#4E9A2A" },
  purple: { main: "#A184E0", light: "#CDBBF3", edge: "#7253B8" },
  pink: { main: "#F78FB3", light: "#FBC1D6", edge: "#D2638B" },
  teal: { main: "#3FC5B5", light: "#8FE3D8", edge: "#1E9487" },
  yellow: { main: "#FFD23F", light: "#FFE88F", edge: "#D9A50F" },
  red: { main: "#F2675B", light: "#F9A39B", edge: "#C23E33" },
};

export const boardTheme = {
  /** 보드 판 (나무 테두리 + 크림색 안쪽) */
  plateFill: "#FFF3DC",
  plateBorder: "#E3B97E",
  plateBorderDeep: "#C98F55",
  /** 채워야 하는 목표 칸 (움푹 들어간 베이지) */
  targetFill: "#E8CC9E",
  targetEdge: "#D2AE78",
  targetInner: "#F3DDB6",
  /** 트레이 (나무판) */
  trayFill: "#E9B47A",
  trayBorder: "#B87843",
  trayBorderDeep: "#8E5A31",
  traySlotEmpty: "rgba(112, 67, 41, 0.14)",
  /** 놓을 수 있는 자리 미리보기 */
  ghostFill: "rgba(118, 214, 98, 0.55)",
  ghostEdge: "rgba(62, 160, 52, 0.95)",
  /** 힌트 */
  hintGlow: "#FFE066",
  hintEdge: "#FFB400",
} as const;

/**
 * 이미지 에셋 슬롯. null 이면 코드로 그린 비주얼을 사용합니다.
 *
 * 예) pieceCells.blue: require("../../../../assets/block-builder/piece-cell-blue.png")
 */
export type BlockBuilderAssets = {
  /** 보드 판 (9-slice 느낌의 가로로 늘어나는 이미지) */
  boardPlate: ImageSourcePropType | null;
  /** 목표 칸 한 개 (정사각형 타일) */
  targetCell: ImageSourcePropType | null;
  /** 트레이 판 */
  trayPlate: ImageSourcePropType | null;
  /** 색별 블록 한 칸 (정사각형). 같은 이미지가 조각의 모든 칸에 쓰입니다 */
  pieceCells: Partial<Record<PieceColorKey, ImageSourcePropType>>;
};

export const blockBuilderAssets: BlockBuilderAssets = {
  boardPlate: null,
  targetCell: require("../../../../assets/pieceCells/wood-block1.webp"),
  trayPlate: null,
  pieceCells: {
    blue: require("../../../../assets/pieceCells/wood-blue.webp"),
    orange: require("../../../../assets/pieceCells/wood-orange.webp"),
    green: require("../../../../assets/pieceCells/wood-green.webp"),
    purple: require("../../../../assets/pieceCells/wood-purple.webp"),
    pink: require("../../../../assets/pieceCells/wood-pink.webp"),
    teal: require("../../../../assets/pieceCells/wood-teal.webp"),
    yellow: require("../../../../assets/pieceCells/wood-yellow.webp"),
    red: require("../../../../assets/pieceCells/wood-red.webp"),
  },
};

/** 손가락에 조각이 가려지지 않도록 드래그 중 위로 띄우는 높이 (보드 셀 크기 배수) */
export const DRAG_LIFT_CELLS = 0.9;
