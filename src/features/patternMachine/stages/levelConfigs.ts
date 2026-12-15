import type { LevelSpec, PuzzleType, SceneKind } from "../types/patternMachine.types";

/**
 * Pattern Machine 25레벨 난이도 표 (기획서 "25레벨 난이도 표"와 같게 유지).
 *
 * - 같은 장면 안에서도 레벨마다 한 단계씩 어려워진다 (variant).
 * - 한 레벨의 3라운드는 같은 유형·같은 난이도이고, 색·모양·배치만 매번 새로 만든다.
 * - 플레이 테스트 후에는 이 표의 type / variant 만 바꿔 조절한다.
 */
const L = (type: PuzzleType, variant: number, scene: SceneKind, tags: string[]) => ({ type, variant, scene, tags });

const TABLE = [
  L("row", 1, "stones", ["2개 반복", "색만 바뀜"]),
  L("row", 2, "stones", ["3개 반복", "색과 모양 함께"]),
  L("row", 3, "stones", ["두 규칙이 따로", "빈칸 가운데"]),
  L("grid", 1, "house", ["가로 = 색", "세로 = 모양"]),
  L("grid", 2, "house", ["맡는 속성이 바뀜", "빈칸 2"]),
  L("count", 1, "house", ["개수 규칙"]),
  L("ring", 1, "flower", ["마주 보는 꽃잎"]),
  L("ring", 2, "flower", ["돌 때마다 바뀜"]),
  L("turn", 1, "window", ["90° 회전"]),
  L("turn", 2, "window", ["회전 + 색"]),
  L("pairs", 1, "pairs", ["짝", "바뀌는 속성 1"]),
  L("pairs", 2, "pairs", ["짝", "바뀌는 속성 2"]),
  L("shift", 1, "wall", ["밀기", "한 방향"]),
  L("shift", 2, "wall", ["밀기", "반대 방향 섞임", "빈칸 2"]),
  L("combine", 1, "gate", ["합치기"]),
  L("garden", 1, "garden", ["자리 바꾸기", "다음 장면 고르기"]),
  L("latin", 1, "tiles", ["한 줄에 하나씩", "빈칸 2"]),
  L("latin", 2, "tiles", ["색과 모양 따로", "빈칸 2"]),
  L("grid", 3, "tiles", ["세 규칙 격자", "줄 = 색 · 열 = 모양 · 대각선 = 개수"]),
  L("fix", 1, "stones", ["틀린 조각", "줄"]),
  L("fix", 2, "house", ["틀린 조각", "격자"]),
  L("build", 1, "stones", ["규칙 옮기기", "1속성"]),
  L("build", 2, "stones", ["규칙 옮기기", "2속성"]),
  L("build", 3, "gate", ["규칙 옮기기", "격자"]),
  L("shift", 3, "wall", ["종합"]),
];

export const levelConfigs: LevelSpec[] = TABLE.map((t, i) => ({ level: i + 1, ...t }));

// 25레벨 종합: 세 라운드가 서로 다른 장치 — 셋을 다 풀면 고대 신전의 문이 열린다
levelConfigs[24].rounds = [
  { type: "shift", variant: 3, scene: "wall" }, // 회전 + 밀기
  { type: "fix", variant: 2, scene: "house" },
  { type: "build", variant: 3, scene: "gate" },
];

export const TOTAL_LEVELS = levelConfigs.length;
export const ROUNDS_PER_LEVEL = 3;

export function getLevelSpec(level: number): LevelSpec {
  const l = Math.min(Math.max(1, Math.round(level)), TOTAL_LEVELS);
  return levelConfigs[l - 1];
}
