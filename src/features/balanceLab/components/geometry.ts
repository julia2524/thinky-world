import { Animated } from "react-native";

import { distOf, MAX_TILT, sideOf } from "../engine/physics";

/** 시소 기울기(도)를 이 범위에서 보간한다 */
export const ANGLES = [-MAX_TILT, -8, -6, -4, -2, 0, 2, 4, 6, 8, MAX_TILT];

export type SeesawGeo = {
  /** 받침점(판자 가운데) */
  cx: number;
  cy: number;
  /** 판자 그림의 너비 · 높이 (그림 아래위를 넉넉히 둬서 View 가운데 = 판자 몸통 가운데) */
  plankW: number;
  plankH: number;
  /** 받침대 그림 아래 끝 (바닥) */
  ground: number;
  /** 칸 사이 간격 */
  u: number;
  /** 조각 한 변 */
  piece: number;
  /** 판자 가운데에서 조각 가운데까지 (위쪽이 -) */
  lift: number;
  pivotW: number;
  pivotH: number;
  /** 트레이 */
  tray: { x: number; y: number; size: number }[];
  trayRect: { x: number; y: number; w: number; h: number };
  /** 예측 버튼 (왼쪽, 오른쪽) */
  buttons: { x: number; y: number; size: number }[];
  dotsY: number;
  dot: number;
};

/** 판자 위에서 칸 가운데까지의 거리 (가운데 = 0, 오른쪽 +) */
export const slotDx = (g: Pick<SeesawGeo, "u">, slot: number) => sideOf(slot) * (distOf(slot) + PLANK.notchOffset) * g.u;

/**
 * bl-plank.webp (1379×150) 를 잰 값, 홈 간격 = 1u (=134px).
 *  - 홈: 가운데에서 (거리 + 0.12)u
 *  - 몸통: 그림 위에서 0.21u ~ 1.03u (가운데 0.62u, 반높이 0.41u)
 */
export const PLANK = {
  widthU: 1379 / 134,
  imageHU: 150 / 134,
  bodyCenterU: 83 / 134,
  bodyHalfU: 55 / 134,
  notchOffset: 0.12,
} as const;
/** bl-pivot.webp (400×363) */
export const PIVOT_ASPECT = 363 / 400;

/** 기울기 deg 일 때 칸 위 조각의 가운데 (화면 좌표) */
export function slotPoint(g: SeesawGeo, slot: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  const dx = slotDx(g, slot);
  const h = g.lift;
  return { x: g.cx + dx * Math.cos(a) - h * Math.sin(a), y: g.cy + dx * Math.sin(a) + h * Math.cos(a) };
}

/** 칸 위 조각의 왼쪽 위 좌표 (Animated, 시소 기울기를 따라감) */
export function slotAnimated(angle: Animated.Value, g: SeesawGeo, slot: number) {
  const pts = ANGLES.map((d) => slotPoint(g, slot, d));
  return {
    x: angle.interpolate({ inputRange: ANGLES, outputRange: pts.map((p) => p.x - g.piece / 2), extrapolate: "clamp" }),
    y: angle.interpolate({ inputRange: ANGLES, outputRange: pts.map((p) => p.y - g.piece / 2), extrapolate: "clamp" }),
  };
}

export function layoutSeesaw(W: number, H: number, s: number, centerShift: number, trayN: number, withButtons: boolean): SeesawGeo {
  const pad = 8 * s;
  const dot = 10 * s;
  const dotsY = pad + dot / 2;
  const traySize = Math.floor(Math.min(H * 0.2, 72 * s, (W - pad * 2) / (Math.max(trayN, 1) * 1.3)));
  const trayY = H - pad - traySize * 1.18;
  const trayRectH = traySize * 1.36;
  const cxRaw = W / 2 + centerShift;
  // 칸 간격 u 를 화면에 맞게: 판자가 가장 많이 기울어도 조각이 위로 넘치지 않고, 받침점이 트레이 위에 오도록
  //   (조각 높이 + 판자 위로 들린 만큼 + 기울어 올라가는 만큼 + 받침점) ≤ 쓸 수 있는 높이
  const top = dotsY + dot;
  const bottom = trayY - traySize * 0.22;
  const swingK = Math.sin((MAX_TILT * Math.PI) / 180) * 4.7; // 판자 끝이 올라가는 양 (u 단위)
  const pieceU = 0.84;
  const sink = 0.2; // 조각이 홈에 살짝 박히는 깊이
  const pivotWU = 1.35;
  const pivotTopU = 0.15; // 받침대 꼭대기는 판자 몸통 뒤에 숨는다
  const aboveU = PLANK.bodyHalfU - sink + pieceU;
  const belowU = pivotWU * PIVOT_ASPECT - pivotTopU;
  const perU = aboveU + swingK + belowU;
  const u = Math.min((W - pad * 2) / (PLANK.widthU + 0.2), (bottom - top) / perU, 72 * s);
  const plankW = u * PLANK.widthU;
  const plankH = u * PLANK.bodyCenterU * 2;
  const cx = Math.min(Math.max(cxRaw, plankW / 2 + pad), W - plankW / 2 - pad);
  const piece = Math.floor(u * pieceU);
  const lift = -(PLANK.bodyHalfU * u - sink * u + piece / 2);
  const pivotW = u * pivotWU;
  const pivotH = pivotW * PIVOT_ASPECT;
  const cy = bottom - belowU * u;
  const ground = cy - pivotTopU * u + pivotH;
  void withButtons; // 예측 버튼은 트레이 자리에 놓인다
  const tray = [...Array(trayN).keys()].map((i) => {
    const total = trayN * traySize + (trayN - 1) * traySize * 0.3;
    return { x: cx - total / 2 + i * traySize * 1.3, y: trayY, size: traySize };
  });
  const trayW = Math.max(trayN, 1) * traySize * 1.3 + traySize * 0.3;
  const btn = traySize * 0.95;
  const buttons = [-1, 1].map((side) => ({
    x: cx + side * (plankW / 2 - u * 1.1) - btn / 2,
    y: H - pad - btn,
    size: btn,
  }));
  return {
    cx,
    cy,
    plankW,
    plankH,
    ground,
    u,
    piece,
    lift,
    pivotW,
    pivotH,
    tray,
    trayRect: { x: cx - trayW / 2, y: trayY - traySize * 0.18, w: trayW, h: trayRectH },
    buttons,
    dotsY,
    dot,
  };
}
