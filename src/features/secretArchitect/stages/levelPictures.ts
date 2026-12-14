import type { ImageSourcePropType } from "react-native";

/**
 * Level 별 퍼즐 그림 (지침서 §8).
 *
 * - 그림 1장을 Round 에 따라 2×2 / 3×3 / 4×4 로 나눠서 씁니다. 조각별 이미지 파일은 만들지 않습니다.
 * - 정사각형 1200×1200 을 권장합니다 (2·3·4 로 모두 나누어떨어져 조각 경계가 정확함).
 *   정사각형이 아니면 가운데를 기준으로 정사각형만큼 잘라서 씁니다 (비율 왜곡 없음).
 * - 배열 길이가 25보다 짧으면 처음부터 다시 돌려 씁니다. (예: 8장 → Level 9 는 1번 그림)
 *
 * 현재: assets/secretArchitect/pictures/level-01~25.webp (원본 levelN-bg.png 1024×1024 를 WebP 로 변환, 51.7MB → 2.5MB)
 * 그림을 바꾸면 원본 PNG 를 바꾼 뒤 WebP 로 다시 변환해 주세요.
 */
export const LEVEL_PICTURES: ImageSourcePropType[] = [
  require("../../../../assets/secretArchitect/pictures/level-01.webp"),
  require("../../../../assets/secretArchitect/pictures/level-02.webp"),
  require("../../../../assets/secretArchitect/pictures/level-03.webp"),
  require("../../../../assets/secretArchitect/pictures/level-04.webp"),
  require("../../../../assets/secretArchitect/pictures/level-05.webp"),
  require("../../../../assets/secretArchitect/pictures/level-06.webp"),
  require("../../../../assets/secretArchitect/pictures/level-07.webp"),
  require("../../../../assets/secretArchitect/pictures/level-08.webp"),
  require("../../../../assets/secretArchitect/pictures/level-09.webp"),
  require("../../../../assets/secretArchitect/pictures/level-10.webp"),
  require("../../../../assets/secretArchitect/pictures/level-11.webp"),
  require("../../../../assets/secretArchitect/pictures/level-12.webp"),
  require("../../../../assets/secretArchitect/pictures/level-13.webp"),
  require("../../../../assets/secretArchitect/pictures/level-14.webp"),
  require("../../../../assets/secretArchitect/pictures/level-15.webp"),
  require("../../../../assets/secretArchitect/pictures/level-16.webp"),
  require("../../../../assets/secretArchitect/pictures/level-17.webp"),
  require("../../../../assets/secretArchitect/pictures/level-18.webp"),
  require("../../../../assets/secretArchitect/pictures/level-19.webp"),
  require("../../../../assets/secretArchitect/pictures/level-20.webp"),
  require("../../../../assets/secretArchitect/pictures/level-21.webp"),
  require("../../../../assets/secretArchitect/pictures/level-22.webp"),
  require("../../../../assets/secretArchitect/pictures/level-23.webp"),
  require("../../../../assets/secretArchitect/pictures/level-24.webp"),
  require("../../../../assets/secretArchitect/pictures/level-25.webp"),
];

export function getLevelPicture(level: number): ImageSourcePropType {
  const i = (Math.max(1, Math.round(level)) - 1) % LEVEL_PICTURES.length;
  return LEVEL_PICTURES[i];
}
