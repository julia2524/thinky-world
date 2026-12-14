import type { DistractorKind, LevelConfig } from "../types/rotateLab.types";

/**
 * Rotate Lab 25 Levels × 3 Rounds 난이도 표 (지침서 §5).
 *
 * 블록 수만 늘리지 않고 여러 요소를 함께 올린다.
 *  - 오답 종류:  similar(블록 하나만 옮김) → nearOutline(외곽까지 같음) → twin(끝·홈 수까지 같음)
 *               → mirror(거울상) → mirrorTwin(거울상의 쌍둥이).  different(확연히 다름)는 엔진에 남아 있지만 쓰지 않음
 *  - 기준 도형의 특징 수(튀어나온 끝 + 오목한 홈), 블록 수
 *  - 회전 횟수 · 반시계/180° 섞기
 *  - 색: tracked(블록마다 색이 따라 돎 = 도움) → solid(모양만 보고 판단)
 *
 * 한 Level 의 Round 3개는 난이도가 같다 (같은 규칙으로 만들고, 회전 횟수도 같은 범위에서 고름).
 * 회전 "속도"로는 난이도를 올리지 않는다. 숫자는 초기 제안이며 플레이 테스트 후 조정하세요.
 *
 * 사물 이미지 퍼즐(object)이 있는 레벨: blocks · distractors · features · color 는 쓰이지 않고,
 * 회전(steps · mixed)과 카드 방향(cardRotations)만 쓰인다. 오답의 닮은 정도는 그림이 정한다.
 * 엔진 코드를 고치지 않고 이 표만 바꾸면 된다.
 */

type Row = {
  blocks: [number, number];
  distractors: [DistractorKind, DistractorKind, DistractorKind];
  steps: [number, number];
  mixed?: boolean;
  color?: "tracked" | "solid";
  features?: [number, number];
  maxSim?: number;
  sizeDelta?: number;
  sameOrientation?: boolean;
  tags: string[];
};

/**
 * 레벨별 사물 (assets/rotateLab/objects/<이름>/). 지침서 후보 순서 그대로이며, 검수 스크립트의
 * "레벨 순서 추천"을 보고 바꿔도 된다. 이미지가 아직 없거나 검수를 통과하지 못한 레벨은 블록 도형으로 대신한다.
 * 21~25 는 아직 미정 (null).
 */
const OBJECTS: (string | null)[] = [
  "feather", // 1 깃털
  "leaf", // 2 나뭇잎
  "key", // 3 열쇠
  "shell", // 4 조개
  "mushroom", // 5 버섯
  "lantern", // 6 랜턴
  "potion", // 7 물약병
  "acorn", // 8 도토리
  "pinecone", // 9 솔방울
  "shovel", // 10 작은 삽
  "amulet", // 11 부적
  "crystal", // 12 수정 장식
  "stone-tablet", // 13 고대 석판
  "flute", // 14 피리
  "magic-bell", // 15 마법 종
  "ancient-key", // 16 고대 열쇠
  "relic", // 17 장식 유물
  "mask", // 18 가면
  "royal-ornament", // 19 왕실 장식
  "magic-wand", // 20 마법 지팡이
  null, // 21
  null, // 22
  null, // 23
  null, // 24
  null, // 25
];

/** (이미지 퍼즐) 카드 방향: 초반은 0°·90° 만, 이후 네 방향 모두 */
const cardRotationsFor = (level: number) => (level <= 5 ? [0, 90] : level <= 10 ? [0, 90, 180] : [0, 90, 180, 270]);

const S = "similar" as const;
const N = "nearOutline" as const;
const T = "twin" as const;
const M = "mirror" as const;
const MT = "mirrorTwin" as const;

/*
 * 모든 레벨의 오답은 기준 도형에서 블록 하나만 옮긴 "닮은 도형"이다. (한눈에 걸러지는 오답 없음)
 * 뒤로 갈수록 닮은 정도가 커진다: similar → nearOutline(외곽 크기도 같음) → twin(끝·홈 수까지 같음)
 * → mirror(거울상) → mirrorTwin(거울상의 쌍둥이)
 */
const rows: Row[] = [
  // 1~5: 4~5블록, 블록마다 색이 따라 돎(도움), 회전 1~2번
  { blocks: [4, 4], distractors: [S, S, N], steps: [1, 1], sameOrientation: true, tags: ["기본 도형", "닮은 오답"] },
  { blocks: [4, 4], distractors: [S, N, N], steps: [1, 1], tags: ["기본 도형", "닮은 오답", "다른 방향"] },
  { blocks: [4, 5], distractors: [S, N, N], steps: [1, 1], tags: ["닮은 오답"] },
  { blocks: [5, 5], distractors: [S, N, N], steps: [1, 2], tags: ["5블록", "닮은 오답"] },
  { blocks: [5, 5], distractors: [N, N, N], steps: [1, 2], tags: ["5블록", "외곽 같은 오답 3"] },
  // 6~10: 비대칭 · 홈과 돌출, 쌍둥이 오답 등장 (쌍둥이 오답은 6블록부터 만들 수 있음)
  { blocks: [5, 5], distractors: [N, N, N], steps: [1, 2], features: [4, 9], tags: ["비대칭", "외곽 같은 오답 3"] },
  { blocks: [6, 6], distractors: [N, N, T], steps: [2, 2], features: [4, 9], tags: ["6블록", "쌍둥이 오답 1"] },
  { blocks: [6, 6], distractors: [N, N, T], steps: [2, 2], mixed: true, features: [4, 9], tags: ["쌍둥이 오답 1", "반대 방향 회전"] },
  { blocks: [6, 6], distractors: [N, T, T], steps: [2, 2], mixed: true, features: [4, 9], tags: ["쌍둥이 오답 2"] },
  { blocks: [6, 6], distractors: [N, T, T], steps: [2, 3], mixed: true, features: [5, 9], tags: ["쌍둥이 오답 2", "회전 3번"] },
  // 11~15: 색 도움 없음, 쌍둥이 오답 위주
  { blocks: [6, 6], distractors: [N, T, T], steps: [2, 2], mixed: true, color: "solid", features: [4, 9], tags: ["한 가지 색", "쌍둥이 오답 2"] },
  { blocks: [6, 7], distractors: [N, T, T], steps: [2, 3], mixed: true, color: "solid", features: [4, 10], tags: ["한 가지 색", "7블록"] },
  { blocks: [7, 7], distractors: [N, T, T], steps: [2, 3], mixed: true, color: "solid", features: [5, 10], tags: ["7블록", "쌍둥이 오답 2"] },
  { blocks: [7, 7], distractors: [T, T, T], steps: [2, 3], mixed: true, color: "solid", features: [5, 10], tags: ["쌍둥이 오답 3"] },
  { blocks: [7, 7], distractors: [T, T, T], steps: [3, 3], mixed: true, color: "solid", features: [6, 10], tags: ["쌍둥이 오답 3", "특징 많음"] },
  // 16~20: 거울 오답 등장 — 회전과 반전 구별
  { blocks: [7, 7], distractors: [M, T, T], steps: [2, 3], mixed: true, color: "solid", features: [5, 10], tags: ["거울 오답 등장"] },
  { blocks: [7, 7], distractors: [M, T, T], steps: [2, 3], mixed: true, color: "solid", features: [5, 10], tags: ["거울 오답"] },
  { blocks: [7, 7], distractors: [M, T, T], steps: [2, 3], mixed: true, color: "solid", features: [5, 10], tags: ["거울 오답", "7블록"] },
  { blocks: [7, 7], distractors: [M, T, T], steps: [3, 3], mixed: true, color: "solid", features: [6, 10], tags: ["거울 오답", "회전 3번"] },
  { blocks: [7, 7], distractors: [M, T, T], steps: [3, 3], mixed: true, color: "solid", features: [7, 10], tags: ["거울 오답", "특징 아주 많음"] },
  // 21~25: 거울상 + 거울상의 쌍둥이까지 — 가장 헷갈리는 오답
  { blocks: [7, 7], distractors: [M, MT, T], steps: [2, 3], mixed: true, color: "solid", features: [6, 10], tags: ["거울 쌍둥이 오답"] },
  { blocks: [7, 7], distractors: [M, MT, T], steps: [3, 3], mixed: true, color: "solid", features: [6, 10], tags: ["거울 쌍둥이 오답"] },
  { blocks: [7, 7], distractors: [M, MT, T], steps: [3, 3], mixed: true, color: "solid", features: [7, 10], tags: ["거울 쌍둥이 오답", "특징 아주 많음"] },
  { blocks: [7, 7], distractors: [M, MT, MT], steps: [3, 4], mixed: true, color: "solid", features: [7, 10], tags: ["거울 쌍둥이 오답 2", "회전 4번"] },
  { blocks: [7, 7], distractors: [M, MT, MT], steps: [4, 4], mixed: true, color: "solid", features: [7, 10], tags: ["거울 쌍둥이 오답 2", "최고 난이도"] },
];

/** 새 지침서(이미지 제작 및 퍼즐 설계): 거울 반사 오답은 쓰지 않는다 → 블록 도형에서도 쌍둥이 오답으로 바꿈 */
const noMirror = (k: DistractorKind): DistractorKind => (k === "mirror" || k === "mirrorTwin" ? "twin" : k);

export const levelConfigs: LevelConfig[] = rows.map((r, i) => ({
  level: i + 1,
  blocks: r.blocks,
  distractors: r.distractors.map(noMirror) as LevelConfig["distractors"],
  differentMaxSimilarity: r.maxSim ?? 0.6,
  differentSizeDelta: r.sizeDelta ?? 0,
  rotationSteps: r.steps,
  mixedDirections: r.mixed ?? false,
  colorMode: r.color ?? "tracked",
  features: r.features ?? [0, 20],
  allowSameOrientation: r.sameOrientation ?? false,
  difficultyTags: r.tags,
  object: OBJECTS[i] ?? undefined,
  cardRotations: cardRotationsFor(i + 1),
}));

export const TOTAL_LEVELS = levelConfigs.length;
export const ROUNDS_PER_LEVEL = 3;

/** 회전 한 번에 걸리는 시간(ms). 난이도와 무관 — 플레이 테스트 후 조정 */
export const ROTATION_DURATION_MS = 700;

export function getLevelConfig(level: number): LevelConfig {
  const l = Math.min(Math.max(1, Math.round(level)), TOTAL_LEVELS);
  return levelConfigs[l - 1];
}
