import type { ImageSourcePropType } from "react-native";

import type { LabKind } from "../types/balanceLab.types";

/** Balance Lab 그림 (원본은 assets/balanceLab/raw/, 여기는 배경을 뺀 webp) */
export const blImages = {
  plank: require("../../../../assets/balanceLab/bl-plank.webp"),
  pivot: require("../../../../assets/balanceLab/bl-pivot.webp"),
  holder: require("../../../../assets/balanceLab/bl-holder.webp"),
  lock: require("../../../../assets/balanceLab/bl-lock.webp"),
  stone: require("../../../../assets/balanceLab/bl-stone.webp"),
  boxClosed: require("../../../../assets/balanceLab/bl-box-closed.webp"),
  boxOpen: require("../../../../assets/balanceLab/bl-box-open.webp"),
  button: require("../../../../assets/balanceLab/bl-button.webp"),
} satisfies Record<string, ImageSourcePropType>;

/** 보석 콩: 1 초록 · 2 파랑 · 3 빨강 */
export const BEAN_IMAGES: Record<1 | 2 | 3, ImageSourcePropType> = {
  1: require("../../../../assets/balanceLab/bl-bean-green.webp"),
  2: require("../../../../assets/balanceLab/bl-bean-blue.webp"),
  3: require("../../../../assets/balanceLab/bl-bean-red.webp"),
};

export const LAB_BACKGROUNDS: Record<LabKind, ImageSourcePropType> = {
  forest: require("../../../../assets/balanceLab/bl-bg-forest.webp"),
  cliff: require("../../../../assets/balanceLab/bl-bg-cliff.webp"),
  workshop: require("../../../../assets/balanceLab/bl-bg-workshop.webp"),
  observatory: require("../../../../assets/balanceLab/bl-bg-observatory.webp"),
  vault: require("../../../../assets/balanceLab/bl-bg-vault.webp"),
};

/** 앱 시작 때 미리 불러올 목록 */
export const balanceLabAssets: ImageSourcePropType[] = [
  ...Object.values(blImages),
  ...Object.values(BEAN_IMAGES),
  ...Object.values(LAB_BACKGROUNDS),
];
