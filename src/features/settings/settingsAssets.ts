import type { ImageSourcePropType } from "react-native";

/** 설정 화면 그림 (원본은 assets/settings/raw/, 여기는 배경을 뺀 webp) */
export const stImages = {
  bg: require("../../../assets/settings/st-bg.webp"),
  board: require("../../../assets/settings/st-board.webp"),
  row: require("../../../assets/settings/st-row.webp"),
  toggleOn: require("../../../assets/settings/st-toggle-on.webp"),
  toggleOff: require("../../../assets/settings/st-toggle-off.webp"),
  toggleKnob: require("../../../assets/settings/st-toggle-knob.webp"),
  langPlaque: require("../../../assets/settings/st-lang-plaque.webp"),
  parentPanel: require("../../../assets/settings/st-parent-panel.webp"),
  parentRow: require("../../../assets/settings/st-parent-row.webp"),
  arrowButton: require("../../../assets/settings/st-arrow-button.webp"),
  popupFrame: require("../../../assets/settings/st-popup-frame.webp"),
  closeButton: require("../../../assets/settings/st-close-button.webp"),
  tile: require("../../../assets/settings/st-tile.webp"),
  tileSelected: require("../../../assets/settings/st-tile-selected.webp"),
  foxWrench: require("../../../assets/settings/st-fox-wrench.webp"),
} satisfies Record<string, ImageSourcePropType>;

export const stBadges = {
  music: require("../../../assets/settings/st-badge-music.webp"),
  sound: require("../../../assets/settings/st-badge-sound.webp"),
  vibrate: require("../../../assets/settings/st-badge-vibrate.webp"),
  language: require("../../../assets/settings/st-badge-language.webp"),
  clock: require("../../../assets/settings/st-badge-clock.webp"),
  report: require("../../../assets/settings/st-badge-report.webp"),
  reset: require("../../../assets/settings/st-badge-reset.webp"),
} satisfies Record<string, ImageSourcePropType>;

export type BadgeName = keyof typeof stBadges;

/** 그림 비율 · 안쪽 자리 (그림 크기에 대한 비율, 실제 파일을 재서 맞춘 값) */
export const ST = {
  board: {
    aspect: 1018 / 647,
    content: { x0: 0.09, x1: 0.91, y0: 0.235, y1: 0.875 },
    title: { cx: 0.515, cy: 0.112, w: 0.38, h: 0.12 },
  },
  row: { aspect: 1100 / 181, slot: { x0: 0.065, x1: 0.66 } },
  toggle: { aspect: 400 / 140 },
  knob: { aspect: 234 / 254 },
  parentPanel: {
    aspect: 561 / 700,
    header: { x0: 0.2, x1: 0.8, cy: 0.095 },
    inner: { x0: 0.07, x1: 0.93, y0: 0.21, y1: 0.93 },
  },
  parentRow: { aspect: 794 / 166 },
  popup: {
    aspect: 1004 / 684,
    content: { x0: 0.12, x1: 0.88, y0: 0.25, y1: 0.845 },
    title: { cx: 0.505, cy: 0.082, w: 0.36, h: 0.11 },
  },
  fox: { aspect: 502 / 560 },
} as const;

export const settingsAssets: ImageSourcePropType[] = [
  ...Object.values(stImages),
  ...Object.values(stBadges),
];
