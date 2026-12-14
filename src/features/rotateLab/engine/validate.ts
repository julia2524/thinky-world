import type { Choice, RotatePuzzle } from "../types/rotateLab.types";
import {
  canonicalKey,
  isConnected,
  isMirrorOf,
  isSameByRotation,
} from "./shape";

/**
 * 정답 판정 — 엔진이 직접 한다 (카드의 kind 값은 믿지 않음).
 * 회전만으로 기준 도형과 같아지면 정답. 거울 반전·색은 판단에 쓰지 않는다.
 */
export function isCorrectChoice(puzzle: RotatePuzzle, choice: Choice): boolean {
  return isSameByRotation(puzzle.targetShape, choice.shape);
}

/**
 * 레벨 데이터 검증 (지침서 §4). 문제가 없으면 빈 배열.
 * 직접 만든 레벨 데이터도 이 함수로 똑같이 검사한다.
 */
export function validatePuzzle(p: RotatePuzzle): string[] {
  const where = `[Rotate Lab L${p.levelId}-R${p.round}]`;
  const errors: string[] = [];
  const err = (m: string) => errors.push(`${where} ${m}`);

  // 1. 선택지 4개
  if (p.choices.length !== 4) err(`선택지가 4개가 아님 (${p.choices.length}개)`);

  const ids = new Set(p.choices.map((c) => c.choiceId));
  if (ids.size !== p.choices.length) err("choiceId 가 중복됨");

  if (!isConnected(p.targetShape)) err("기준 도형의 블록이 이어져 있지 않음");
  if (p.targetColors.length !== p.targetShape.length) err("기준 도형 색 개수 ≠ 블록 수");
  if (p.targetRotationSequence.length === 0) err("회전 시퀀스가 비어 있음");

  // 2~3. 회전만으로 같은 선택지가 정확히 하나
  const correct = p.choices.filter((c) => isCorrectChoice(p, c));
  if (correct.length === 0) err("기준 도형과 같은 선택지가 없음");
  if (correct.length > 1)
    err(`정답이 ${correct.length}개 (${correct.map((c) => c.choiceId).join(", ")})`);
  if (correct.length === 1 && correct[0].choiceId !== p.correctChoiceId)
    err(`correctChoiceId(${p.correctChoiceId}) 와 실제 정답(${correct[0].choiceId}) 이 다름`);

  for (const c of p.choices) {
    if (!isConnected(c.shape)) err(`${c.choiceId}: 블록이 이어져 있지 않음`);
    if (c.colors.length !== c.shape.length) err(`${c.choiceId}: 색 개수 ≠ 블록 수`);
    // 4. 오답이 정답의 회전형이면 안 됨 (위 2~3 에서 함께 걸림) + 표시용 kind 와 실제 판정이 맞는지
    const judged = isCorrectChoice(p, c);
    if (c.kind === "correct" && !judged) err(`${c.choiceId}: 정답으로 표시됐지만 회전형이 아님`);
    if (c.kind !== "correct" && judged) err(`${c.choiceId}: 오답(${c.kind})인데 회전하면 같아짐`);
    // 5. 거울 오답은 정답으로 판정되면 안 됨
    if (c.kind === "mirror") {
      if (!isMirrorOf(p.targetShape, c.shape)) err(`${c.choiceId}: 거울 오답이 실제 거울상이 아님`);
      if (judged) err(`${c.choiceId}: 거울 반전 도형이 정답으로 판정됨`);
    }
  }

  // 오답끼리 같은 모양이면 선택지가 사실상 3개가 됨
  const wrongKeys = p.choices
    .filter((c) => !isCorrectChoice(p, c))
    .map((c) => canonicalKey(c.shape));
  if (new Set(wrongKeys).size !== wrongKeys.length) err("오답 중 같은 모양이 있음");

  return errors;
}
