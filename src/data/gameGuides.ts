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
    intro: "무엇이 어떻게 바뀌는지\n규칙을 찾아보자!",
    hints: [
      "모양, 색깔, 위치 중에 무엇이 변했는지 하나씩 살펴봐!",
      "변하기 전과 변한 후를 나란히 비교해 봐!",
      "찾은 규칙을 물음표에도 똑같이 적용해 보자!",
    ],
    howTo:
      "여러 요소가 어떤 규칙으로 함께 바뀌는지 관찰하세요. 규칙을 찾아 물음표에 들어갈 결과를 고르면 성공!",
    supportsUndo: true,
  },

  balanceLab: {
    areaName: "무지개 계곡",
    intro: "무게와 위치를 생각해서\n시소를 평평하게 만들어보자!",
    hints: [
      "무거운 물체는 받침점에 가까이 놓으면 어떨까?",
      "가벼운 물체는 받침점에서 멀수록 힘이 세져!",
      "한쪽씩 놓아 보며 시소가 어떻게 기우는지 봐!",
    ],
    howTo:
      "물체를 시소 위에 올려 보세요. 무게와 받침점까지의 거리를 함께 생각해서 양쪽이 평평해지면 성공!",
    supportsUndo: true,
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
