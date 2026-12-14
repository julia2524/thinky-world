import type { ImageSourcePropType } from "react-native";

import type { GameId } from "../design-system";
import { A } from "./assets";

/**
 * 게임 플레이 화면 전용 에셋 모음.
 *
 * 지금은 이미 있는 에셋으로 대체해 두었기 때문에 바로 실행됩니다.
 * 새 이미지를 준비하면 아래 주석의 require 한 줄로 교체하세요.
 * (교체 후 App.tsx의 criticalAssets에 추가하면 미리 로딩됩니다)
 */

/** 게임별 플레이 배경 (가로형 16:9, 퍼즐 영역이 되는 중앙은 너무 복잡하지 않게) */
export const gameBackgrounds: Record<GameId, ImageSourcePropType> = {
  blockBuilder: A.gameScreen.blockBuilder,
  rotateLab: A.gameScreen.rotateLab,
  secretArchitect: A.gameScreen.secretArchitect,
  patternMachine: A.stagemap.stagemap4,
  balanceLab: A.stagemap.stagemap5,
  // blockBuilder: require("../../assets/game/bg-block-builder.jpg"),
  // rotateLab: require("../../assets/game/bg-rotate-lab.jpg"),
  // secretArchitect: require("../../assets/game/bg-secret-architect.jpg"),
  // patternMachine: require("../../assets/game/bg-pattern-machine.jpg"),
  // balanceLab: require("../../assets/game/bg-balance-lab.jpg"),
};

/** 여우 포즈. 포즈 이미지가 준비되면 각 줄만 교체하세요. */
export const foxPoses = {
  /** 안내/힌트용 (손가락으로 가리키는 포즈) */
  guide: A.fox,
  /** 성공 축하용 (두 팔을 번쩍 든 포즈) */
  cheer: A.foxSuccess,
  // guide: require("../../assets/characters/fox-guide-point.png"),
  // cheer: require("../../assets/characters/fox-cheer.png"),
} as const;

export const starIcon: ImageSourcePropType = A.icons.star;
export const sparkleIcon: ImageSourcePropType = A.deco.sparkle;
