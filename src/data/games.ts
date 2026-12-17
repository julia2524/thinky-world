import { GameId } from "../design-system";
import { t, type TranslationKey } from "../i18n";

export type Game = {
  id: GameId;
  name: string;
  stars: number;
  total: number;
  pos: { x: number; y: number }; // 배경 기준 비율. 이미지+명패 덩어리의 중심
  // 새 배경(main-world-bg.webp)의 섬 위치에 맞춘 값. 오른쪽 위 버튼·로고·여우·하단 메뉴·미션 카드와 겹치지 않고
  // iPad 에서도 화면 안에 들어오게 확인함. (가운데 섬은 다른 랜드마크와 겹쳐서 비워 둠)
};

const GAMES: Game[] = [
  {
    id: "blockBuilder",
    name: "Block Builder",
    stars: 3,
    total: 25,
    pos: { x: 0.375, y: 0.31 },
  },
  {
    id: "rotateLab",

    name: "Rotate Lab",
    stars: 1,
    total: 25,
    pos: { x: 0.625, y: 0.27 },
  },
  {
    id: "secretArchitect",
    name: "Secret Architect",
    stars: 0,
    total: 25,
    pos: { x: 0.3, y: 0.605 },
  },
  {
    id: "patternMachine",
    name: "Pattern Machine",
    stars: 0,
    total: 25,
    pos: { x: 0.71, y: 0.585 },
  },
  {
    id: "balanceLab",
    name: "Balance Lab",
    stars: 0,
    total: 25,
    pos: { x: 0.504, y: 0.65 },
  },
];

/**
 * 게임 이름은 언어마다 다르다 (번역 파일의 game.<id>.name, 예: 한국어 "뚝딱 블록").
 * 위의 name 은 영어 이름(번역이 없을 때 대신 쓰는 값)이고, 읽을 때마다 지금 언어로 바뀐다.
 */
export const games: Game[] = GAMES.map((g) => ({
  ...g,
  get name() {
    const key = `game.${g.id}.name` as TranslationKey;
    const v = t(key);
    return v === key ? g.name : v;
  },
}));
