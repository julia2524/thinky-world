import type { ImageSourcePropType } from "react-native";

import { colors } from "../../../design-system";

/**
 * Secret Architect 비주얼 테마. (퍼즐 엔진과 분리)
 *
 * 에셋이 null 이면 코드로 그린 임시 비주얼을 사용합니다.
 * 이미지가 준비되면 null 을 require(...) 로 바꾸기만 하면 됩니다. (게임 로직은 건드리지 않음)
 */
export type SecretArchitectAssets = {
  /**
   * 퍼즐판 틀 (정사각형). 가운데 "조각이 들어가는 창"은 FRAME_INNER_INSET 비율만큼 안쪽에 있어야 합니다.
   * 창 안쪽은 빈칸 바닥으로 그대로 보이므로 어두운 홈(움푹 파인 바닥)으로 그려 주세요.
   */
  boardFrame: ImageSourcePropType | null;
  /** START 레버 레일 (세로로 긴 이미지, 퍼즐판 오른쪽에 붙음) */
  leverTrack: ImageSourcePropType | null;
  /** START 레버 손잡이 (정사각형, 글씨·기호 없이). ▶ 기호는 코드가 위에 그림 (다국어 대응) */
  leverKnob: ImageSourcePropType | null;
};

export const secretArchitectAssets: SecretArchitectAssets = {
  boardFrame: require("../../../../assets/secretArchitect/puzzle-frame-clean.webp"),

  leverTrack: require("../../../../assets/secretArchitect/lever-track-clean.webp"),

  leverKnob: require("../../../../assets/secretArchitect/lever-knob-clean.webp"),
};

/**
 * 틀 이미지 안에서 "실제 틀이 그려진 영역" (투명 여백 제외, 이미지 가로·세로 대비 비율).
 * 투명 여백만큼 이미지를 크게 그려서, 보이는 틀이 판 크기에 꼭 맞게 한다.
 * 현재 값: puzzle-frame-clean.webp (흰 배경 제거 + 틀 끝에 맞춰 자름 → 여백 없음)
 * 틀 이미지를 바꾸면 다시 재 주세요. 여백 없는 이미지라면 { left: 0, top: 0, width: 1, height: 1 }.
 */
export const FRAME_IMAGE_CONTENT = {
  left: 0,
  top: 0,
  width: 1,
  height: 1,
} as const;

/**
 * 틀 두께 = 판(보이는 틀) 한 변 × 이 비율. 조각은 그 안쪽 창에만 놓입니다.
 * 현재 값: puzzle-frame-clean.webp 의 안쪽 창이 틀 가장자리에서 약 7.4%(왼쪽·위) ~ 8.8%(오른쪽·아래)
 */
export const FRAME_INNER_INSET = 0.085;

/** 조각 사이 틈 = 조각 한 변 × 이 비율 (양쪽 합) */
export const TILE_GAP_RATIO = 0.035;

/**
 * 레버 손잡이 위에 코드로 그리는 표시.
 *  - "play": ▶ 기호 (글을 못 읽는 아이도, 어느 언어권에서도 "시작"으로 이해)
 *  - "none": 아무것도 그리지 않음 (손잡이 이미지에 이미 표시가 있을 때)
 */
export const LEVER_KNOB_MARK: "play" | "none" = "play";

/**
 * 레버 레일 이미지 정보 (이미지 크기 대비 비율). 레일 이미지를 바꾸면 다시 재 주세요.
 * 현재 값: lever-track-clean.webp (424×1024, 왼쪽 받침대 + 오른쪽 레일, 홈은 x 316~357 · y 90~925)
 */
export const LEVER_TRACK_IMAGE = {
  /** 가로 ÷ 세로 */
  aspect: 424 / 1024,
  /** 홈 가운데의 가로 위치 */
  slotCenterX: 0.794,
  /** 손잡이가 움직이는 홈의 위·아래 끝 */
  slotTop: 0.088,
  slotBottom: 0.903,
} as const;

/** 레버 크기·위치 (퍼즐판 한 변 대비 비율) */
export const LEVER_LAYOUT = {
  /** 레일 높이 */
  heightRatio: 0.8,
  /** 손잡이 지름 */
  knobRatio: 0.15,
  /** 받침대 왼쪽 끝이 판 테두리 위로 겹쳐 들어가는 길이 */
  attachOverlap: 0.05,
} as const;

/** (레일 이미지가 없을 때) 코드로 그린 레버 폭 = 퍼즐판 한 변 × 이 비율 */
export const LEVER_WIDTH_RATIO = 0.17;

export const timing = {
  /** 아이가 조각 하나를 밀 때 */
  moveMs: 140,
  /** START 후 섞는 연출 전체 길이 (퍼즐 크기별, 지침서 §5: 0.6~1.8초) */
  shuffleTotalMs: { 2: 650, 3: 1200, 4: 1700 } as Record<number, number>,
  shuffleMinStepMs: 30,
  shuffleMaxStepMs: 110,
  /** 완성 후 다음 Round 로 넘어가기 전 완성 그림을 보여 주는 시간 */
  solvedHoldMs: 1300,
} as const;

export const saTheme = {
  frameWood: colors.wood,
  frameWoodLight: colors.woodLight,
  frameWoodDeep: colors.woodDeep,
  /** 빈칸 바닥 */
  slotFloor: "#3E2817",
  slotFloorEdge: "#2A190D",
  tileHighlight: "rgba(255,255,255,0.45)",
  tileShade: "rgba(60,32,14,0.35)",
  hintGlow: colors.goldLight,
  hintEdge: colors.goldDeep,
  leverKnobLight: "#FF9B6B",
  leverKnobMain: "#F26A3D",
  leverKnobEdge: "#C2461F",
  leverTrack: "#5B3A22",
  leverTrackGroove: "#2F1D10",
  roundDotDone: colors.gold,
  roundDotNow: colors.woodLight,
  roundDotEdge: colors.woodDeep,
} as const;
