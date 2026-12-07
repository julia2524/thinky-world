import { GameId } from "../design-system";

export type Game = {
  id: GameId;
  name: string;
  stars: number;
  total: number;
  pos: { x: number; y: number }; // 배경 기준 비율. 이미지+명패 덩어리의 중심
};

export const games: Game[] = [
  {
    id: "blockBuilder",
    name: "Block Builder",
    stars: 3,
    total: 25,
    pos: { x: 0.43, y: 0.3 },
  },
  {
    id: "rotateLab",
    name: "Rotate Lab",
    stars: 1,
    total: 25,
    pos: { x: 0.74, y: 0.25 },
  },
  {
    id: "secretArchitect",
    name: "Secret Architect",
    stars: 0,
    total: 25,
    pos: { x: 0.33, y: 0.55 },
  },
  {
    id: "patternMachine",
    name: "Pattern Machine",
    stars: 0,
    total: 25,
    pos: { x: 0.61, y: 0.71 },
  },
  {
    id: "balanceLab",
    name: "Balance Lab",
    stars: 0,
    total: 25,
    pos: { x: 0.645, y: 0.43 },
  },
];
