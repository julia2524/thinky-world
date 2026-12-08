// import type { GameId } from "../design-system";

// /** StageMapScreen의 값과 동일하게 유지하세요. */
// export const TOTAL_STAGES = 25;
// export const STAGES_PER_CHAPTER = 5;

// export const MAX_STARS = 3;

// export type GameGuide = {
//   /** 스테이지 라벨에 쓰는 지역 이름 (예: 푸른 숲 · 1-1) */
//   areaName: string;

//   /** 게임 시작 시 여우가 하는 말 */
//   intro: string;

//   /** 힌트 단계별 여우의 말. 정답을 알려주지 않고 생각의 방향만 안내한다. */
//   hints: string[];

//   /** 도움말(?) 팝업에 보여줄 설명 */
//   howTo: string;

//   /** 여우가 서는 쪽 */
//   foxSide: "left" | "right";

//   /** 실행 취소 지원 여부 (false면 버튼이 비활성으로 표시됨) */
//   supportsUndo: boolean;
// };

// export const gameGuides: Record<GameId, GameGuide> = {
//   blockBuilder: {
//     areaName: "푸른 숲",
//     intro: "블록을 조합해서\n빈 공간을 채워보자!",
//     hints: [
//       "가장 큰 조각부터 놓아 보면 어떨까?",
//       "모서리 빈칸에 딱 맞는 조각이 있을 거야!",
//       "조각을 돌려 보면 모양이 맞을지도 몰라!",
//     ],
//     howTo:
//       "조각을 끌어서 보드 위에 놓고, 돌려서 빈 공간을 빈틈없이 채워 보세요. 모든 조각을 알맞게 넣으면 성공!",
//     foxSide: "left",
//     supportsUndo: true,
//   },

//   rotateLab: {
//     areaName: "하늘 정원",
//     intro: "머릿속으로 도형을 돌려서\n똑같은 모양을 찾아봐!",
//     hints: [
//       "도형의 뾰족한 부분 하나에 표시를 해 보자!",
//       "그 부분이 어느 쪽으로 움직였는지 따라가 봐!",
//       "크기가 아니라 모양을 비교해야 해!",
//     ],
//     howTo:
//       "기준 도형을 머릿속으로 돌리거나 옮겨 보세요. 방향이 달라져도 모양이 같은 도형을 찾으면 성공!",
//     foxSide: "left",
//     supportsUndo: false,
//   },

//   secretArchitect: {
//     areaName: "바람 언덕",
//     intro: "타일을 밀어서\n끊어진 길을 이어보자!",
//     hints: [
//       "출발점부터 길이 이어지는 타일을 찾아봐!",
//       "빈칸 옆의 타일만 움직일 수 있어!",
//       "도착점에서 거꾸로 길을 따라가 보면 어때?",
//     ],
//     howTo:
//       "빈칸 옆에 있는 타일을 밀어서 위치를 바꿔요. 출발점에서 도착점까지 길이 끊김 없이 이어지면 성공!",
//     foxSide: "left",
//     supportsUndo: true,
//   },

//   patternMachine: {
//     areaName: "별빛 연구소",
//     intro: "무엇이 어떻게 바뀌는지\n규칙을 찾아보자!",
//     hints: [
//       "모양, 색깔, 위치 중에 무엇이 변했는지 하나씩 살펴봐!",
//       "변하기 전과 변한 후를 나란히 비교해 봐!",
//       "찾은 규칙을 물음표에도 똑같이 적용해 보자!",
//     ],
//     howTo:
//       "여러 요소가 어떤 규칙으로 함께 바뀌는지 관찰하세요. 규칙을 찾아 물음표에 들어갈 결과를 고르면 성공!",
//     foxSide: "left",
//     supportsUndo: true,
//   },

//   balanceLab: {
//     areaName: "무지개 계곡",
//     intro: "무게와 위치를 생각해서\n시소를 평평하게 만들어보자!",
//     hints: [
//       "무거운 물체는 받침점에 가까이 놓으면 어떨까?",
//       "가벼운 물체는 받침점에서 멀수록 힘이 세져!",
//       "한쪽씩 놓아 보며 시소가 어떻게 기우는지 봐!",
//     ],
//     howTo:
//       "물체를 시소 위에 올려 보세요. 무게와 받침점까지의 거리를 함께 생각해서 양쪽이 평평해지면 성공!",
//     foxSide: "left",
//     supportsUndo: true,
//   },
// };

// /** 스테이지 번호(1~25) → "1-1" 형태의 챕터 라벨 */
// export function getChapterLabel(stageNumber: number): string {
//   const index = Math.max(1, stageNumber) - 1;
//   const chapter = Math.floor(index / STAGES_PER_CHAPTER) + 1;
//   const slot = (index % STAGES_PER_CHAPTER) + 1;
//   return `${chapter}-${slot}`;
// }

// /** 힌트를 쓴 횟수에 따라 획득 가능한 별 개수 (0회 3개 / 1회 2개 / 2회 이상 1개) */
// export function calcStars(hintsUsed: number): number {
//   return Math.max(1, MAX_STARS - hintsUsed);
// }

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
    intro: "머릿속으로 도형을 돌려서\n똑같은 모양을 찾아봐!",
    hints: [
      "도형의 뾰족한 부분 하나에 표시를 해 보자!",
      "그 부분이 어느 쪽으로 움직였는지 따라가 봐!",
      "크기가 아니라 모양을 비교해야 해!",
    ],
    howTo:
      "기준 도형을 머릿속으로 돌리거나 옮겨 보세요. 방향이 달라져도 모양이 같은 도형을 찾으면 성공!",
    supportsUndo: false,
  },

  secretArchitect: {
    areaName: "바람 언덕",
    intro: "타일을 밀어서\n끊어진 길을 이어보자!",
    hints: [
      "출발점부터 길이 이어지는 타일을 찾아봐!",
      "빈칸 옆의 타일만 움직일 수 있어!",
      "도착점에서 거꾸로 길을 따라가 보면 어때?",
    ],
    howTo:
      "빈칸 옆에 있는 타일을 밀어서 위치를 바꿔요. 출발점에서 도착점까지 길이 끊김 없이 이어지면 성공!",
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
  return `${chapter}-${slot}`;
}

/** 힌트를 쓴 횟수에 따라 획득 가능한 별 개수 (0회 3개 / 1회 2개 / 2회 이상 1개) */
export function calcStars(hintsUsed: number): number {
  return Math.max(1, MAX_STARS - hintsUsed);
}
