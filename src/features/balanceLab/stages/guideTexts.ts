import type { BalancePuzzle, BalanceType } from "../types/balanceLab.types";

/**
 * 라운드마다 여우가 하는 말 — "이번에 할 일"만 알려 준다.
 * 무게 × 거리 같은 규칙은 말하지 않는다 (아이가 시소를 보며 직접 발견하는 것).
 */
const INTRO: Record<BalanceType, string> = {
  predict: "받침을 빼면\n어느 쪽이 내려갈까?",
  match: "반짝이는 홈에 알맞은 콩을 올려서\n시소를 평평하게 만들어 줘!",
  spot: "콩을 어느 홈에 놓아야\n시소가 평평해질까?",
  move: "콩 하나만 옮겨서\n시소를 평평하게 만들어 줘!",
  all: "아래 콩을 모두 올려서\n시소를 평평하게 만들어 줘!",
  box: "비밀 상자는 얼마나 무거울까?\n콩을 올려 시소를 평평하게 만들어 줘!",
};

export const introFor = (p: BalancePuzzle) => INTRO[p.type];
