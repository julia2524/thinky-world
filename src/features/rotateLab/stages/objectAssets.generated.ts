/* 자동 생성 파일 — 직접 고치지 마세요. node scripts/rotate-lab/checkImages.mjs 로 다시 만듭니다. */
import type { ImageSourcePropType } from "react-native";

export type ObjectAsset = {
  target: ImageSourcePropType;
  wrong: [ImageSourcePropType, ImageSourcePropType, ImageSourcePropType];
  /** 오답별로 기준 그림(회전)과 겹치는 정도 0~1 — 힌트에서 덜 닮은 오답부터 치울 때 사용 */
  similarity: [number, number, number];
};

/** 검수를 통과한 사물만 들어 있음 */
export const OBJECT_ASSETS: Record<string, ObjectAsset> = {

};
