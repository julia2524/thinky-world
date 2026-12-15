import type { GameId } from "../design-system";

/** StageMapScreen의 값과 동일하게 유지하세요. */
export const TOTAL_STAGES = 25;
export const STAGES_PER_CHAPTER = 5;

export const MAX_STARS = 3;

export type GameGuide = {
  /** 스테이지 라벨에 쓰는 지역 이름 (예: 푸른 숲 · 1-1) */
  areaName: string;
  /** 게임 시작 시 여우가 하는 말 */
  intro: string;
  /** 힌트 단계별 여우의 말. 정답을 알려주지 않고 생각의 방향만 안내한다. */
  hints: string[];
  /** 도움말(?) 팝업에 보여줄 설명 */
  howTo: string;
  /** 실행 취소 지원 여부 (false면 버튼이 비활성으로 표시됨) */
  supportsUndo: boolean;
};

export const gameGuides: Record<GameId, GameGuide> = {
  blockBuilder: {
    areaName: "푸른 숲",
    intro: "블록을 조합해서\n빈 공간을 채워보자!",
    hints: [
      "가장 큰 조각부터 놓아 보면 어떨까?",
      "모서리 빈칸에 딱 맞는 조각이 있을 거야!",
      "조각을 돌려 보면 모양이 맞을지도 몰라!",
    ],
    howTo:
      "조각을 끌어서 보드 위에 놓고, 돌려서 빈 공간을 빈틈없이 채워 보세요. 모든 조각을 알맞게 넣으면 성공!",
    supportsUndo: true,
  },

  rotateLab: {
    areaName: "하늘 정원",
    intro: "도형이 어떻게 도는지 잘 보고\n같은 모양을 찾아봐!",
    hints: [
      "도형이 어떻게 돌았는지 다시 보여 줄게!",
      "닮지 않은 카드 하나를 치웠어. 남은 카드를 비교해 봐!",
      "카드를 하나 더 치웠어! 비스듬한 변이나 오목한 곳이 어디로 갔는지 따라가 봐!",
    ],
    howTo:
      "가운데 도형이 빙글 도는 모습을 잘 보세요. 아래 카드 중에서 돌리기만 하면 똑같아지는 도형을 찾아, 열쇠를 꽂듯 가운데 장치로 끌어다 놓으면 성공! 뒤집힌(거울에 비친) 모양은 같은 모양이 아니에요.",
    supportsUndo: false,
  },

  secretArchitect: {
    areaName: "바람 언덕",
    intro: "그림을 잘 기억해 두고\nSTART 레버를 당겨 봐!",
    hints: [
      "반짝이는 조각을 빈칸 쪽으로 밀어 봐!",
      "화살표 방향으로 조각을 밀어 보자!",
      "처음 봤던 그림을 떠올리며 한 칸씩 옮겨 봐!",
    ],
    howTo:
      "먼저 완성된 그림을 잘 살펴보세요. START 레버를 당기면 조각이 섞여요. 빈칸 옆 조각을 누르거나 밀어서 옮기고, 처음 그림과 똑같이 맞추면 성공!",
    supportsUndo: true,
  },

  patternMachine: {
    areaName: "별빛 연구소",
    intro: "보석 문양에 숨은 규칙을 찾아\n빈자리를 채워 보자!",
    hints: [
      "반짝이는 칸을 봐! 무엇이 똑같고 무엇이 바뀌었을까?",
      "아닌 조각 하나를 치웠어. 색, 모양, 무늬를 하나씩 비교해 봐!",
      "반짝이는 조각을 반짝이는 자리에 넣어 볼까?",
    ],
    howTo:
      "징검다리, 벽, 꽃, 창문에 박힌 보석 문양을 잘 보세요. 색·모양·무늬·방향·개수가 어떤 규칙으로 바뀌는지 찾아, 아래 조각을 빈자리(보석 홈)에 끌어다 넣으면 성공! 틀린 조각을 찾아 바꾸거나, 위에 있는 돌판과 똑같은 규칙으로 새 다리를 만드는 문제도 있어요.",
    supportsUndo: false,
  },

  balanceLab: {
    areaName: "무지개 계곡",
    intro: "보석 콩을 올려서\n시소를 평평하게 만들어 보자!",
    hints: [
      "반짝이는 콩을 봐! 어느 쪽이 더 무거울까?",
      "홈 아래 점을 세어 봐! 점이 많을수록 가운데에서 멀어!",
      "반짝이는 콩을 반짝이는 홈에 놓아 볼까?",
    ],
    howTo:
      "보석 콩이 많을수록 무거워요. 아래 콩을 시소의 홈에 끌어다 놓으면 시소가 기울어요. 무게와 가운데에서의 거리를 함께 생각해서 시소를 평평하게 만들면 성공! 자물쇠가 달린 콩은 움직일 수 없고, 비밀 상자는 무게를 직접 알아내야 해요.",
    supportsUndo: false,
  },

};

/** 스테이지 번호(1~25) → "1-1" 형태의 챕터 라벨 */
export function getChapterLabel(stageNumber: number): string {
  const index = Math.max(1, stageNumber) - 1;
  const chapter = Math.floor(index / STAGES_PER_CHAPTER) + 1;
  const slot = (index % STAGES_PER_CHAPTER) + 1;
  //   return `${chapter}-${slot}`;
  return `${slot}`;
}

/** 힌트를 쓴 횟수에 따라 획득 가능한 별 개수 (0회 3개 / 1회 2개 / 2회 이상 1개) */
export function calcStars(hintsUsed: number): number {
  return Math.max(1, MAX_STARS - hintsUsed);
}
