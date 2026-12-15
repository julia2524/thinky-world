import type { PatternPuzzle, PuzzleType } from "../types/patternMachine.types";

/**
 * 라운드마다 여우가 하는 말 — 이번 판에서 "무엇을 하면 되는지"만 알려 준다.
 * 규칙은 절대 말하지 않는다 (규칙은 아이가 직접 찾는 것 — Pattern Machine 의 핵심).
 */
const INTRO: Record<PuzzleType, string> = {
  row: "숨은 규칙을 찾아\n빈 돌에 알맞은 타일을 올려 줘!",
  grid: "숨은 규칙을 찾아\n빈칸에 알맞은 타일을 넣어 줘!",
  count: "숨은 규칙을 찾아\n빈칸에 알맞은 타일을 넣어 줘!",
  ring: "숨은 규칙을 찾아\n빈 꽃잎을 채워 줘!",
  turn: "숨은 규칙을 찾아\n빈 창문을 채워 줘!",
  pairs: "짝들을 잘 비교해 보고\n마지막 짝을 완성해 줘!",
  shift: "숨은 규칙을 찾아\n성벽의 빈칸을 채워 줘!",
  combine: "숨은 규칙을 찾아\n고대 문의 빈칸을 채워 줘!",
  garden: "화단이 어떻게 바뀌는지 보고\n다음 화단을 골라 줘!",
  latin: "숨은 규칙을 찾아\n빈칸에 알맞은 타일을 넣어 줘!",
  fix: "규칙에 안 맞는 타일이 하나 숨어 있어!\n찾아서 바른 타일로 바꿔 줘!",
  build: "위에 있는 돌판을 잘 보고\n똑같은 규칙으로 새 다리를 만들어 줘!",
};

export function introFor(p: PatternPuzzle): string {
  if (p.type === "build" && p.layout.kind === "grid") return "왼쪽의 작은 문을 잘 보고\n똑같은 규칙으로 큰 문을 채워 줘!";
  return INTRO[p.type];
}
