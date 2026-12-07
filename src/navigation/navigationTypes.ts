import { GameId } from "../design-system";

export type RootStackParamList = {
  MainWorld: undefined;

  StageMap: {
    gameId: GameId;
  };

  Game: {
    gameId: GameId;
    stageNumber: number;
  };
};
