import { t, type TranslationKey } from "../../../i18n";
import type { BalancePuzzle, BalanceType } from "../types/balanceLab.types";

/**
 * 라운드마다 여우가 하는 말 — "이번에 할 일"만 알려 준다.
 * 무게 × 거리 같은 규칙은 말하지 않는다 (아이가 시소를 보며 직접 발견하는 것).
 */
const INTRO: Record<BalanceType, TranslationKey> = {
  predict: "bl.predict",
  match: "bl.match",
  spot: "bl.spot",
  move: "bl.move",
  all: "bl.all",
  box: "bl.box",
};

export const introFor = (p: BalancePuzzle) => t(INTRO[p.type]);
