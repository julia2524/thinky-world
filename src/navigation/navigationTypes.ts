import type { ItemId } from "../features/player/catalog";
import { GameId } from "../design-system";

export type RootStackParamList = {
  MainWorld: undefined;

  Settings: undefined;

  Achievements: undefined;
  Collection: { tryOn?: ItemId } | undefined;
  Encyclopedia: undefined;
  Shop: undefined;

  StageMap: {
    gameId: GameId;
  };

  Game: {
    gameId: GameId;
    levelNumber: number;
    stageNumber: number;
  };
};
