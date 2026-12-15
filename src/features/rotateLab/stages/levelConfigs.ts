import type { DistractorKind, LevelConfig, PolygonLevel } from "../types/rotateLab.types";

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
 * 레벨별 사물 이미지 퍼즐 (assets/rotateLab/objects/<이름>/) — 보류.
 * 사물 그림은 "회전"보다 "같은 그림 찾기"가 되어서, 지금은 모든 레벨을 블록 도형(평면도형의 돌리기)으로 한다.
 * 이미지 퍼즐 엔진은 남겨 두었으니, 다시 쓰려면 여기에 사물 이름을 넣으면 된다.
 */
const OBJECTS: (string | null)[] = Array(25).fill(null);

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
  // 1~5: 4~5블록, 블록마다 색이 따라 돎(도움), 회전 1~2번 (평면도형 1~5레벨은 화면에서 한 바퀴만 돌고 멈춤)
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

/*
 * 평면도형(모눈 위 다각형) 난이도 표 — 지금 Rotate Lab 의 실제 문제는 이 표로 만든다.
 * (위의 블록 도형 표는 평면도형을 만들지 못할 때만 쓰는 안전장치)
 *
 *  - 꼭짓점 수 · 오목한 꼭짓점 수 · 모눈 크기가 점점 늘어난다
 *  - 오답: similar(꼭짓점 하나를 한 칸 옮김) → nearOutline(외곽 크기도 같음) → twin(오목한 곳 수·넓이까지 거의 같음)
 *         mirror(뒤집은 모양) · mirrorTwin(뒤집고 꼭짓점 하나를 옮긴 모양)
 *  - 모눈: 15레벨까지 보여 주고(칸을 세며 비교 가능), 16레벨부터 숨긴다
 */
const P = (
  grid: [number, number],
  vertices: [number, number],
  concave: [number, number],
  distractors: [DistractorKind, DistractorKind, DistractorKind],
  showGrid = true,
  minAngle = 35,
): PolygonLevel => ({ grid, vertices, concave, distractors, showGrid, minAngle });

const POLYGON: PolygonLevel[] = [
  // 1~5: 꼭짓점 4~5개 (교과서 사다리꼴 같은 도형), 뒤집은 모양은 3레벨부터
  P([3, 3], [4, 4], [0, 0], [S, S, N]),
  P([3, 3], [4, 4], [0, 0], [S, N, N]),
  P([3, 4], [4, 5], [0, 1], [S, N, M]),
  P([4, 4], [5, 5], [0, 1], [N, N, M]),
  P([4, 4], [5, 5], [1, 1], [N, T, M]),
  // 6~10: 꼭짓점 5~6개, 오목한 곳 1~2개
  P([4, 4], [5, 6], [1, 1], [N, T, M]),
  P([4, 4], [6, 6], [1, 2], [N, T, M]),
  P([4, 4], [6, 6], [1, 2], [T, T, M]),
  P([4, 5], [6, 6], [1, 2], [T, T, M]),
  P([4, 5], [6, 7], [1, 2], [T, T, M]),
  // 11~15: 뒤집고 꼭짓점을 옮긴 오답 등장
  P([4, 5], [6, 7], [1, 2], [T, M, MT]),
  P([5, 5], [6, 7], [1, 2], [T, M, MT]),
  P([5, 5], [7, 7], [1, 2], [T, M, MT]),
  P([5, 5], [7, 7], [2, 2], [T, M, MT]),
  P([5, 5], [7, 8], [2, 3], [T, M, MT]),
  // 16~20: 모눈 없이 모양만 보고 비교
  P([5, 5], [6, 7], [1, 2], [T, M, MT], false),
  P([5, 5], [7, 7], [1, 2], [T, M, MT], false),
  P([5, 5], [7, 7], [2, 2], [T, M, MT], false),
  P([5, 5], [7, 8], [2, 3], [T, M, MT], false),
  P([5, 5], [8, 8], [2, 3], [T, M, MT], false, 30),
  // 21~25: 뒤집은 모양 오답 2개 이상 · 꼭짓점 8개
  P([5, 5], [7, 8], [2, 3], [M, MT, MT], false, 30),
  P([5, 5], [8, 8], [2, 3], [M, MT, MT], false, 30),
  P([5, 6], [8, 8], [2, 3], [M, MT, MT], false, 30),
  P([5, 6], [8, 9], [2, 3], [M, MT, MT], false, 30),
  P([6, 6], [8, 9], [3, 3], [M, MT, MT], false, 30),
];

export const levelConfigs: LevelConfig[] = rows.map((r, i) => ({
  level: i + 1,
  blocks: r.blocks,
  distractors: r.distractors,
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
  polygon: POLYGON[i],
}));

export const TOTAL_LEVELS = levelConfigs.length;
export const ROUNDS_PER_LEVEL = 3;

/** 회전 한 번에 걸리는 시간(ms). 난이도와 무관 — 플레이 테스트 후 조정 */
export const ROTATION_DURATION_MS = 700;

/**
 * 이 레벨까지는 기준 도형이 시계 방향으로 딱 한 바퀴(90°씩 4번, 360°)만 돌고 멈춘다 (반복 회전 없음).
 * 여러 방향을 한 번씩 다 보여 준 뒤 처음 모습으로 멈춰 있어서, 어린아이가 카드와 차분히 비교할 수 있다
 * — 만 5세 플레이 테스트 결과. 힌트 1회를 누르면 한 바퀴를 다시 보여 준다.
 */
export const PLAY_ONCE_UNTIL_LEVEL = 5;

export function getLevelConfig(level: number): LevelConfig {
  const l = Math.min(Math.max(1, Math.round(level)), TOTAL_LEVELS);
  return levelConfigs[l - 1];
}
