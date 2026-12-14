import type {
  ImageChoice,
  ImageKey,
  LevelConfig,
  RotateImagePuzzle,
} from "../types/rotateLab.types";
import { makeRotationSequence, type Rng } from "./generator";

/**
 * 사물 이미지 퍼즐 생성 (순수 로직, 이미지 파일에는 접근하지 않음).
 *
 * - 보기 4장 = 정답 1장(기준 그림을 돌린 것) + 오답 3장. 세 Round 모두 같은 그림을 쓰고
 *   기준 그림의 회전 순서 · 카드 방향 · 카드 위치만 매번 바꾼다. (Round 난이도 동일)
 * - 정답은 기준 그림 파일 그 자체라 틀릴 수 없다. 오답의 안전성(회전형·거울상 아님)은
 *   이미지를 넣을 때 scripts/rotate-lab/checkImages.mjs 가 보장한다.
 */

const CHOICE_IDS = ["A", "B", "C", "D"];
const IMAGES: ImageKey[] = ["target", "wrong1", "wrong2", "wrong3"];

const pick = <T>(rng: Rng, arr: T[]): T => arr[Math.floor(rng() * arr.length)];

function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createImageRoundPuzzle(
  cfg: LevelConfig,
  objectId: string,
  round: number,
  rng: Rng = Math.random,
  rotationDuration = 700,
): RotateImagePuzzle {
  const angles = cfg.cardRotations.length ? cfg.cardRotations : [0, 90, 180, 270];
  const start = pick(rng, [0, 90, 180, 270]);
  const seq = makeRotationSequence(cfg, rng);

  // 카드 방향: 정답 카드는 기준 그림이 처음 보이는 방향과 다르게 (가능하면)
  const correctOptions = angles.filter((a) => a % 360 !== start % 360);
  const choices: Omit<ImageChoice, "choiceId">[] = IMAGES.map((image) => ({
    image,
    rotation: image === "target" ? pick(rng, correctOptions.length ? correctOptions : angles) : pick(rng, angles),
  }));
  const placed: ImageChoice[] = shuffle(rng, choices).map((c, i) => ({ ...c, choiceId: CHOICE_IDS[i] }));

  return {
    kind: "image",
    levelId: cfg.level,
    round,
    objectId,
    targetStartRotation: start,
    targetRotationSequence: seq,
    rotationDuration,
    choices: placed,
    correctChoiceId: placed.find((c) => c.image === "target")!.choiceId,
    difficultyTags: cfg.difficultyTags,
  };
}

export function createImageLevelPuzzles(
  cfg: LevelConfig,
  objectId: string,
  rounds: number,
  rng: Rng = Math.random,
  rotationDuration?: number,
): RotateImagePuzzle[] {
  return Array.from({ length: rounds }, (_, i) =>
    createImageRoundPuzzle(cfg, objectId, i + 1, rng, rotationDuration),
  );
}

/** 이미지 퍼즐 데이터 검증 (그림 자체의 검사는 checkImages.mjs 담당) */
export function validateImagePuzzle(p: RotateImagePuzzle): string[] {
  const where = `[Rotate Lab L${p.levelId}-R${p.round} ${p.objectId}]`;
  const errors: string[] = [];
  if (p.choices.length !== 4) errors.push(`${where} 선택지가 4개가 아님`);
  const targets = p.choices.filter((c) => c.image === "target");
  if (targets.length !== 1) errors.push(`${where} 정답(기준 그림) 카드가 ${targets.length}개`);
  if (targets[0] && targets[0].choiceId !== p.correctChoiceId) errors.push(`${where} correctChoiceId 가 정답 카드와 다름`);
  const wrongs = p.choices.filter((c) => c.image !== "target").map((c) => c.image);
  if (new Set(wrongs).size !== wrongs.length) errors.push(`${where} 같은 오답 그림이 두 번 나옴`);
  if (p.targetRotationSequence.length === 0) errors.push(`${where} 회전 시퀀스가 비어 있음`);
  return errors;
}

/** 힌트용: 기준 그림과 덜 닮은 오답부터 (similarity: wrong1~3 의 닮음 점수) */
export function imageEliminationOrder(p: RotateImagePuzzle, similarity: readonly number[]): string[] {
  const score = (k: ImageKey) => (k === "wrong1" ? similarity[0] : k === "wrong2" ? similarity[1] : similarity[2]) ?? 0;
  return p.choices
    .filter((c) => c.image !== "target")
    .sort((a, b) => score(a.image) - score(b.image))
    .map((c) => c.choiceId);
}
