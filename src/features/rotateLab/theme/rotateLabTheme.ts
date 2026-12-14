import type { ImageSourcePropType } from "react-native";

import { colors } from "../../../design-system";

/**
 * Rotate Lab 비주얼 테마 (엔진과 분리).
 * 시안: 청록색 · 크림색 · 은은한 골드, 신비로운 회전 유물 연구실.
 *
 * 에셋이 null 이면 코드로 그린 임시 비주얼을 쓴다. 이미지가 준비되면 require(...) 로 바꾸기만 하면 된다.
 */
export type RotateLabAssets = {
  /** 기준 도형이 들어가는 원형 장치 (정사각형, 가운데 크림색 원판은 비워 둠) */
  deviceFrame: ImageSourcePropType | null;
  /** 선택지 카드 바탕 (정사각형) */
  choiceCard: ImageSourcePropType | null;
};

export const rotateLabAssets: RotateLabAssets = {
  deviceFrame: null,
  // deviceFrame: require("../../../../assets/rotateLab/device-frame.png"),
  choiceCard: null,
  // choiceCard: require("../../../../assets/rotateLab/choice-card.png"),
};

/** 장치 이미지에서 크림색 원판이 차지하는 비율 (원판 지름 ÷ 이미지 한 변). 이미지를 넣으면 맞춰 주세요 */
export const DEVICE_DISC_RATIO = 0.72;

export const rlTheme = {
  teal: "#3E9C9A",
  tealLight: "#7CC9C3",
  tealDeep: "#2A6F6E",
  gold: colors.gold,
  goldLight: colors.goldLight,
  goldDeep: colors.goldDeep,
  cream: colors.creamLight,
  creamDeep: colors.cream,
  wood: colors.wood,
  woodLight: colors.woodLight,
  woodDeep: colors.woodDeep,
  blockEdge: "rgba(40, 30, 20, 0.28)",
  blockShine: "rgba(255, 255, 255, 0.38)",
  dimmed: "rgba(120, 104, 88, 0.55)",
} as const;

export const rlTiming = {
  /** 회전 시작 전, 처음 방향을 보여 주는 시간 */
  readyMs: 900,
  /** 회전과 회전 사이 멈춤 */
  pauseMs: 450,
  /** 회전 시퀀스를 한 바퀴 끝낸 뒤 다음 반복까지 쉬는 시간 (지금은 회전 사이 멈춤과 같은 박자) */
  loopPauseMs: 450,
  /** 180° 회전은 90° 보다 이만큼 길게 */
  halfTurnFactor: 1.5,
  /** 정답 후 다음 Round 로 넘어가기까지 */
  solvedHoldMs: 1200,
} as const;
