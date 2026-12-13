import type { ImageSourcePropType } from "react-native";

/**
 * Level 별 퍼즐 그림 (지침서 §8).
 *
 * - 그림 1장을 Round 에 따라 2×2 / 3×3 / 4×4 로 나눠서 씁니다. 조각별 이미지 파일은 만들지 않습니다.
 * - 정사각형 1200×1200 을 권장합니다 (2·3·4 로 모두 나누어떨어져 조각 경계가 정확함).
 *   정사각형이 아니면 가운데를 기준으로 정사각형만큼 잘라서 씁니다 (비율 왜곡 없음).
 * - 배열 길이가 25보다 짧으면 처음부터 다시 돌려 씁니다. (예: 8장 → Level 9 는 1번 그림)
 *
 * ▶ 그림이 준비되면 assets/secretArchitect/ 에 넣고 아래 임시 그림 줄을 교체하세요.
 *   require("../../../../assets/secretArchitect/level-01.webp"),
 */
export const LEVEL_PICTURES: ImageSourcePropType[] = [
  // 임시 그림 (스테이지맵 배경). 실제 그림으로 교체하세요.
  require("../../../../assets/secretArchitect/level1-bg.png"),
];

export function getLevelPicture(level: number): ImageSourcePropType {
  const i = (Math.max(1, Math.round(level)) - 1) % LEVEL_PICTURES.length;
  return LEVEL_PICTURES[i];
}
