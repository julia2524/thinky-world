import { t, type TranslationKey } from "../../../i18n";
import type { PatternPuzzle, PuzzleType } from "../types/patternMachine.types";

/**
 * 라운드마다 여우가 하는 말 — 이번 판에서 "무엇을 하면 되는지"만 알려 준다.
 * 규칙은 절대 말하지 않는다 (규칙은 아이가 직접 찾는 것 — Pattern Machine 의 핵심).
 */
const INTRO: Record<PuzzleType, TranslationKey> = {
  row: "pm.row",
  grid: "pm.grid",
  count: "pm.grid",
  ring: "pm.ring",
  turn: "pm.turn",
  pairs: "pm.pairs",
  shift: "pm.shift",
  combine: "pm.combine",
  garden: "pm.garden",
  latin: "pm.grid",
  fix: "pm.fix",
  build: "pm.build",
};

export function introFor(p: PatternPuzzle): string {
  if (p.type === "build" && p.layout.kind === "grid") return t("pm.buildGrid");
  return t(INTRO[p.type]);
}
