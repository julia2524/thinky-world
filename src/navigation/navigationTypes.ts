import { GameId } from "../design-system";

export type RootStackParamList = {
  MainWorld: undefined;

  Settings: undefined;

  StageMap: {
    gameId: GameId;
  };

  Game: {
    gameId: GameId;
    levelNumber: number;
    stageNumber: number;
  };
};
