import type { ImageSourcePropType } from "react-native";

import type { ThemeId } from "./catalog";
import { themeOn, usePlayer } from "./playerStore";

/**
 * 퍼즐 테마 그림 (게임 조각 꾸미기)
 *
 *  - colorBlocks (알록달록 블록) → 뚝딱 블록의 블록 칸 8색
 *  - animalBeans (동물 콩)       → 영차 저울의 콩 3가지 (무게 1 · 2 · 3)
 *  - sparkleGems (반짝 보석)     → 척척 규칙 기계의 보석 16개 (색 4 × 모양 4) + 방향 세모
 *
 * 테마를 가지고 있고 컬렉션에서 켜 두면 게임이 이 그림을 쓴다.
 * 그림이 아직 없는 칸은 원래 그림으로 (그래서 그림을 하나씩 넣어도 안전하다).
 * 그림 파일은 assets/themes/<테마>/ 에 두고 아래에 require 로 넣는다.
 */

type Src = ImageSourcePropType;

/** 알록달록 블록: 색 이름 → 한 칸 그림 (정사각형) */
export const COLOR_BLOCK_CELLS: Partial<Record<string, Src>> = {
  blue: require("../../../assets/themes/color-blocks/blue.webp"),
  orange: require("../../../assets/themes/color-blocks/orange.webp"),
  green: require("../../../assets/themes/color-blocks/green.webp"),
  purple: require("../../../assets/themes/color-blocks/purple.webp"),
  pink: require("../../../assets/themes/color-blocks/pink.webp"),
  teal: require("../../../assets/themes/color-blocks/teal.webp"),
  yellow: require("../../../assets/themes/color-blocks/yellow.webp"),
  red: require("../../../assets/themes/color-blocks/red.webp"),
};

/** 동물 콩: 무게 → 콩 한 알 그림 */
export const ANIMAL_BEANS: Partial<Record<1 | 2 | 3, Src>> = {
  1: require("../../../assets/themes/animal-beans/bean-1.webp"), // 개구리 (초록)
  2: require("../../../assets/themes/animal-beans/bean-2.webp"), // 토끼 (파랑)
  3: require("../../../assets/themes/animal-beans/bean-3.webp"), // 곰 (빨강)
};

/** 반짝 보석: [색 0 루비 · 1 호박 · 2 사파이어 · 3 에메랄드][모양 0 원 · 1 세모 · 2 네모 · 3 별] */
export const SPARKLE_GEMS: (Src | undefined)[][] = [
  [
    require("../../../assets/themes/sparkle-gems/ruby-circle.webp"),
    require("../../../assets/themes/sparkle-gems/ruby-triangle.webp"),
    require("../../../assets/themes/sparkle-gems/ruby-square.webp"),
    require("../../../assets/themes/sparkle-gems/ruby-star.webp"),
  ],
  [
    require("../../../assets/themes/sparkle-gems/amber-circle.webp"),
    require("../../../assets/themes/sparkle-gems/amber-triangle.webp"),
    require("../../../assets/themes/sparkle-gems/amber-square.webp"),
    require("../../../assets/themes/sparkle-gems/amber-star.webp"),
  ],
  [
    require("../../../assets/themes/sparkle-gems/sapphire-circle.webp"),
    require("../../../assets/themes/sparkle-gems/sapphire-triangle.webp"),
    require("../../../assets/themes/sparkle-gems/sapphire-square.webp"),
    require("../../../assets/themes/sparkle-gems/sapphire-star.webp"),
  ],
  [
    require("../../../assets/themes/sparkle-gems/emerald-circle.webp"),
    require("../../../assets/themes/sparkle-gems/emerald-triangle.webp"),
    require("../../../assets/themes/sparkle-gems/emerald-square.webp"),
    require("../../../assets/themes/sparkle-gems/emerald-star.webp"),
  ],
];
/** 반짝 보석 방향 세모: [색][0 위 · 1 오른쪽 · 2 아래 · 3 왼쪽] (위쪽은 SPARKLE_GEMS 의 세모) */
export const SPARKLE_TRIANGLES: (Src | undefined)[][] = [
  [
    require("../../../assets/themes/sparkle-gems/ruby-triangle.webp"),
    require("../../../assets/themes/sparkle-gems/ruby-triangle-right.webp"),
    require("../../../assets/themes/sparkle-gems/ruby-triangle-down.webp"),
    require("../../../assets/themes/sparkle-gems/ruby-triangle-left.webp"),
  ],
  [
    require("../../../assets/themes/sparkle-gems/amber-triangle.webp"),
    require("../../../assets/themes/sparkle-gems/amber-triangle-right.webp"),
    require("../../../assets/themes/sparkle-gems/amber-triangle-down.webp"),
    require("../../../assets/themes/sparkle-gems/amber-triangle-left.webp"),
  ],
  [
    require("../../../assets/themes/sparkle-gems/sapphire-triangle.webp"),
    require("../../../assets/themes/sparkle-gems/sapphire-triangle-right.webp"),
    require("../../../assets/themes/sparkle-gems/sapphire-triangle-down.webp"),
    require("../../../assets/themes/sparkle-gems/sapphire-triangle-left.webp"),
  ],
  [
    require("../../../assets/themes/sparkle-gems/emerald-triangle.webp"),
    require("../../../assets/themes/sparkle-gems/emerald-triangle-right.webp"),
    require("../../../assets/themes/sparkle-gems/emerald-triangle-down.webp"),
    require("../../../assets/themes/sparkle-gems/emerald-triangle-left.webp"),
  ],
];

/** 이 테마를 지금 게임에서 쓰는지 (가졌고 + 꺼 두지 않음) */
export function useTheme(id: ThemeId): boolean {
  const p = usePlayer();
  return themeOn(id, p);
}

/** 앱 시작 때 미리 불러올 테마 그림 */
export const themePreload: Src[] = [
  ...Object.values(COLOR_BLOCK_CELLS),
  ...Object.values(ANIMAL_BEANS),
  ...SPARKLE_GEMS.flat(),
  ...SPARKLE_TRIANGLES.flat(),
].filter((x): x is Src => Boolean(x));
