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
  /** START 레버 받침 (나무 판 + 황동 고정쇠). 왼쪽 곧은 면이 퍼즐판 오른쪽 옆면에 붙음 */
  leverMount: ImageSourcePropType | null;
  /** START 레버 손잡이 (발바닥 빨간 구슬 + 황동 막대 + 아래 고리). 똑바로 선 모습, 고리 가운데가 회전축 */
  leverArm: ImageSourcePropType | null;
  /** 회전축 덮개 (동그란 황동 캡). 손잡이 고리 위에 덮임 */
  leverHub: ImageSourcePropType | null;
};

export const secretArchitectAssets: SecretArchitectAssets = {
  boardFrame: require("../../../../assets/secretArchitect/puzzle-frame-clean.webp"),

  leverMount: require("../../../../assets/secretArchitect/lever-mount-clean.webp"),
  leverArm: require("../../../../assets/secretArchitect/lever-arm-clean.webp"),
  leverHub: require("../../../../assets/secretArchitect/lever-hub-clean.webp"),
};

/**
 * 틀 이미지 안에서 "실제 틀이 그려진 영역" (투명 여백 제외, 이미지 가로·세로 대비 비율).
 * 투명 여백만큼 이미지를 크게 그려서, 보이는 틀이 판 크기에 꼭 맞게 한다.
 * 현재 값: puzzle-frame-clean.webp (1024×1024, 크림색 틀 · 틀은 37~987px, 사방 37px 투명 여백)
 * 틀 이미지를 바꾸면 다시 재 주세요. 여백 없는 이미지라면 { left: 0, top: 0, width: 1, height: 1 }.
 */
export const FRAME_IMAGE_CONTENT = {
  left: 37 / 1024,
  top: 37 / 1024,
  width: 950 / 1024,
  height: 950 / 1024,
} as const;

/**
 * 틀 두께 = 판(보이는 틀) 한 변 × 이 비율. 조각은 그 안쪽 창에만 놓입니다.
 * 현재 값: puzzle-frame-clean.webp 의 나무 바닥 창이 틀 가장자리에서 약 7.7% 안쪽에서 시작
 *         (창 안쪽 그림자 위에 조각이 올라가지 않도록 조금 더 안쪽으로)
 */
export const FRAME_INNER_INSET = 0.083;

/** 조각 사이 틈 = 조각 한 변 × 이 비율 (양쪽 합) */
export const TILE_GAP_RATIO = 0.035;

/**
 * 레버 받침 이미지 정보 (이미지 크기 대비 비율). 받침 이미지를 바꾸면 다시 재 주세요.
 * 현재 값: lever-mount-clean.webp (556×657, 가운데 둥근 홈의 중심 = 회전축 자리)
 */
export const LEVER_MOUNT_IMAGE = {
  /** 가로 ÷ 세로 */
  aspect: 556 / 657,
  /** 회전축(둥근 홈 가운데) 위치 */
  pivotX: 0.537,
  pivotY: 0.485,
} as const;

/**
 * 레버 손잡이 이미지 정보. 고리 가운데(pivot)를 축으로 화면 안에서 회전한다.
 * 현재 값: lever-arm-clean.webp (220×742, 똑바로 선 손잡이, 아래 고리 가운데가 세로 92.8% 지점)
 */
export const LEVER_ARM_IMAGE = {
  aspect: 220 / 742,
  pivotX: 0.5,
  pivotY: 0.928,
} as const;

/** 레버 크기·위치·각도 (길이는 퍼즐판 한 변 대비 비율) */
export const LEVER_LAYOUT = {
  /** 받침 높이 */
  mountHeightRatio: 0.26,
  /** 받침 가운데의 세로 위치 (0 = 판 맨 위, 1 = 판 맨 아래) */
  mountCenterY: 0.52,
  /** 받침 왼쪽 끝이 판 테두리 위로 겹쳐 들어가는 길이 */
  attachOverlap: 0.03,
  /** 손잡이 길이: 회전축 ~ 구슬 꼭대기 */
  armLengthRatio: 0.3,
  /** 축 덮개 지름 */
  hubRatio: 0.068,
  /** 쉬고 있을 때 손잡이 각도 (0° = 똑바로 위, 시계 방향 +). 바깥쪽으로 살짝 기울어 있음 */
  restAngle: 18,
  /** 끝까지 당겼을 때 각도 (바깥쪽으로 돌아 아래를 향함) */
  pulledAngle: 160,
} as const;

/**
 * 처음 몇 Level 에서 레버 옆에 보여 주는 "아래로 당겨!" 곡선 화살표.
 * 손잡이가 지나가는 길 바깥쪽을 따라 위 → 아래로 휘어진다. (손잡이 각도와 같은 기준: 0° = 위, 시계 방향 +)
 */
export const LEVER_GUIDE_ARROW = {
  /** 이 Level 까지만 보여 줌 (한 번 당기면 그 판에서는 사라짐). 0 = 끄기 / 다시 켜려면 3 */
  untilLevel: 0,
  /** 화살표가 시작·끝나는 각도 */
  startAngle: 40,
  endAngle: 140,
  /** 구슬 바깥으로 떨어진 거리 (구슬 지름 대비) */
  gapRatio: 0.12,
  /** 선 굵기 (손잡이 길이 대비) */
  thicknessRatio: 0.09,
  /** 위(노랑) → 아래(빨강) 그라데이션 + 갈색 테두리 */
  colorStart: [246, 207, 94] as const,
  colorEnd: [217, 80, 60] as const,
  outline: "#7A3A1E",
} as const;

/** 라운드 점(● ○ ○)의 세로 위치: 틀 두께 대비 비율 (0 = 틀 맨 위, 1 = 조각 창 시작). 크림색 띠 가운데쯤 */
export const ROUND_DOTS_Y = 0.6;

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
