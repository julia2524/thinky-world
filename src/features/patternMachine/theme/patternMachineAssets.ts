import type { ImageSourcePropType } from "react-native";

import type { SceneKind } from "../types/patternMachine.types";

/**
 * Pattern Machine 이미지 (assets/patternMachine/).
 * 원본은 assets/patternMachine/raw/ — 흰 배경을 지우고 잘라서 WebP 로 저장한 것을 쓴다.
 */

/** 보석: [색 0 루비 · 1 호박 · 2 사파이어 · 3 에메랄드][모양 0 원 · 1 세모 · 2 네모 · 3 별] */
export const GEM_IMAGES: ImageSourcePropType[][] = [
  [
    require("../../../../assets/patternMachine/gem-ruby-circle.webp"),
    require("../../../../assets/patternMachine/gem-ruby-triangle.webp"),
    require("../../../../assets/patternMachine/gem-ruby-square.webp"),
    require("../../../../assets/patternMachine/gem-ruby-star.webp"),
  ],
  [
    require("../../../../assets/patternMachine/gem-amber-circle.webp"),
    require("../../../../assets/patternMachine/gem-amber-triangle.webp"),
    require("../../../../assets/patternMachine/gem-amber-square.webp"),
    require("../../../../assets/patternMachine/gem-amber-star.webp"),
  ],
  [
    require("../../../../assets/patternMachine/gem-sapphire-circle.webp"),
    require("../../../../assets/patternMachine/gem-sapphire-triangle.webp"),
    require("../../../../assets/patternMachine/gem-sapphire-square.webp"),
    require("../../../../assets/patternMachine/gem-sapphire-star.webp"),
  ],
  [
    require("../../../../assets/patternMachine/gem-emerald-circle.webp"),
    require("../../../../assets/patternMachine/gem-emerald-triangle.webp"),
    require("../../../../assets/patternMachine/gem-emerald-square.webp"),
    require("../../../../assets/patternMachine/gem-emerald-star.webp"),
  ],
];

/**
 * 방향이 있는 세모 보석 (회전 규칙): [색][방향 0 위 · 1 오른쪽 · 2 아래 · 3 왼쪽].
 * 화면에서 돌리지 않고 미리 정확히 90°씩 돌려 둔 그림을 쓴다 (화면 회전은 기기에 따라 비스듬해 보일 수 있음).
 */
export const TRIANGLE_DIR_IMAGES: ImageSourcePropType[][] = [
  [
    GEM_IMAGES[0][1],
    require("../../../../assets/patternMachine/gem-ruby-triangle-right.webp"),
    require("../../../../assets/patternMachine/gem-ruby-triangle-down.webp"),
    require("../../../../assets/patternMachine/gem-ruby-triangle-left.webp"),
  ],
  [
    GEM_IMAGES[1][1],
    require("../../../../assets/patternMachine/gem-amber-triangle-right.webp"),
    require("../../../../assets/patternMachine/gem-amber-triangle-down.webp"),
    require("../../../../assets/patternMachine/gem-amber-triangle-left.webp"),
  ],
  [
    GEM_IMAGES[2][1],
    require("../../../../assets/patternMachine/gem-sapphire-triangle-right.webp"),
    require("../../../../assets/patternMachine/gem-sapphire-triangle-down.webp"),
    require("../../../../assets/patternMachine/gem-sapphire-triangle-left.webp"),
  ],
  [
    GEM_IMAGES[3][1],
    require("../../../../assets/patternMachine/gem-emerald-triangle-right.webp"),
    require("../../../../assets/patternMachine/gem-emerald-triangle-down.webp"),
    require("../../../../assets/patternMachine/gem-emerald-triangle-left.webp"),
  ],
];

export const pmImages = {
  tile: require("../../../../assets/patternMachine/pm-tile.webp"),
  slot: require("../../../../assets/patternMachine/pm-slot.webp"),
  tray: require("../../../../assets/patternMachine/pm-tray.webp"),
  stoneBase: require("../../../../assets/patternMachine/pm-stone-base.webp"),
  pairBridge: require("../../../../assets/patternMachine/pm-pair-bridge.webp"),
  arrowStone: require("../../../../assets/patternMachine/pm-arrow-stone.webp"),
  petal: require("../../../../assets/patternMachine/pm-petal.webp"),
  flowerCenter: require("../../../../assets/patternMachine/pm-flower-center.webp"),
  gardenBed: require("../../../../assets/patternMachine/pm-garden-bed.webp"),
  gatePanel: require("../../../../assets/patternMachine/pm-gate-panel.webp"),
  runePanel: require("../../../../assets/patternMachine/pm-rune-panel.webp"),
  wallPanel: require("../../../../assets/patternMachine/pm-wall-panel.webp"),
  lockPanel: require("../../../../assets/patternMachine/pm-lock-panel.webp"),
  windowFrame: require("../../../../assets/patternMachine/pm-window.webp"),
  sampleTablet: require("../../../../assets/patternMachine/pm-sample-tablet.webp"),
} as const;

/**
 * 판 이미지: 원본 크기와, 칸이 놓일 안쪽 영역(비율 x0, y0, x1, y1).
 * 이미지를 바꾸면 이 숫자만 맞추면 된다.
 */
export type FrameImage = { source: ImageSourcePropType; w: number; h: number; inner: [number, number, number, number] };

export const FRAMES = {
  gate: { source: pmImages.gatePanel, w: 720, h: 720, inner: [0.15, 0.15, 0.85, 0.85] },
  rune: { source: pmImages.runePanel, w: 720, h: 719, inner: [0.09, 0.1, 0.91, 0.9] },
  wall: { source: pmImages.wallPanel, w: 760, h: 495, inner: [0.08, 0.13, 0.92, 0.87] },
  lock: { source: pmImages.lockPanel, w: 719, h: 720, inner: [0.14, 0.14, 0.86, 0.86] },
  window: { source: pmImages.windowFrame, w: 715, h: 720, inner: [0.12, 0.25, 0.88, 0.92] },
  tablet: { source: pmImages.sampleTablet, w: 900, h: 326, inner: [0.07, 0.18, 0.93, 0.62] },
  bed: { source: pmImages.gardenBed, w: 400, h: 399, inner: [0.08, 0.08, 0.92, 0.92] },
} satisfies Record<string, FrameImage>;

/** 장면마다 칸 뒤에 까는 판 (없으면 코드로 그린 판) */
export const SCENE_FRAME: Partial<Record<SceneKind, keyof typeof FRAMES>> = {
  gate: "gate",
  tiles: "rune",
  wall: "wall",
  house: "lock",
  window: "window",
};

/** 장면 배경 (게임 화면 전체) */
export const SCENE_BACKGROUNDS: Record<SceneKind, ImageSourcePropType> = {
  stones: require("../../../../assets/patternMachine/bg-stones.webp"),
  pairs: require("../../../../assets/patternMachine/bg-stones.webp"),
  house: require("../../../../assets/patternMachine/bg-house.webp"),
  flower: require("../../../../assets/patternMachine/bg-flower.webp"),
  window: require("../../../../assets/patternMachine/bg-window.webp"),
  wall: require("../../../../assets/patternMachine/bg-wall.webp"),
  gate: require("../../../../assets/patternMachine/bg-gate.webp"),
  garden: require("../../../../assets/patternMachine/bg-garden.webp"),
  tiles: require("../../../../assets/patternMachine/bg-tiles.webp"),
};

/** App.tsx 에서 미리 불러올 목록 */
export const patternMachineAssets: ImageSourcePropType[] = [
  ...GEM_IMAGES.flat(),
  ...TRIANGLE_DIR_IMAGES.flat(),
  ...Object.values(pmImages),
  ...Array.from(new Set(Object.values(SCENE_BACKGROUNDS))),
];
