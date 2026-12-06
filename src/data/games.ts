import { GameId } from "../design-system";
import { ComponentProps } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export type Game = {
  id: GameId;
  name: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  stars: number;
  total: number;
  /** 메인 월드에서의 위치(화면 비율) */
  pos: { x: number; y: number };
};

export const games: Game[] = [
  {
    id: "rotateLab",
    name: "Rotate Lab",
    icon: "rotate-3d-variant",
    stars: 1,
    total: 25,
    pos: { x: 0.72, y: 0.27 },
  },
  {
    id: "blockBuilder",
    name: "Block Builder",
    icon: "view-grid",
    stars: 3,
    total: 25,
    pos: { x: 0.3, y: 0.37 },
  },
  {
    id: "patternMachine",
    name: "Pattern Machine",
    icon: "cog",
    stars: 0,
    total: 25,
    pos: { x: 0.7, y: 0.5 },
  },
  {
    id: "secretArchitect",
    name: "Secret Architect",
    icon: "map-marker-path",
    stars: 0,
    total: 25,
    pos: { x: 0.3, y: 0.62 },
  },
  {
    id: "balanceLab",
    name: "Balance Lab",
    icon: "scale-balance",
    stars: 0,
    total: 25,
    pos: { x: 0.7, y: 0.74 },
  },
];
