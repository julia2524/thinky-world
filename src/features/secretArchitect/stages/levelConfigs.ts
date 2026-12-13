import type { LevelConfig, PuzzleSize } from "../types/slidingPuzzle.types";

/**
 * Secret Architect 25 Levels 진행표.
 *
 * - 모든 Level 은 3 Round: Round 1 = 2×2, Round 2 = 3×3, Round 3 = 4×4 (지침서 §2)
 * - 같은 Level 은 같은 그림을 쓰고, Round 가 올라갈수록 조각이 잘게 나뉜다.
 * - Level 이 올라가면 "섞인 상태에서 완성까지 필요한 최소 이동 수"가 늘어난다.
 *   숫자는 [최소, 최대] 범위이며, 섞을 때마다 Solver 로 실제 최소 이동 수를 재서 이 범위 안의 배치만 씁니다.
 *   (섞는 횟수가 아니라 "실제로 풀어야 하는 수"로 관리하므로 같은 Level 은 항상 비슷한 난이도)
 *
 * 참고: 2×2 는 최대 6수, 3×3 은 최대 31수, 4×4 는 최대 80수짜리 배치까지 있습니다.
 * 이 값들은 초기 제안이며 플레이 테스트 후 조정하세요. (특히 4×4 는 저학년에게 어려울 수 있음)
 */

type Row = {
  level: number;
  r1: [number, number];
  r2: [number, number];
  r3: [number, number];
};

const rows: Row[] = [
  { level: 1, r1: [2, 3], r2: [4, 7], r3: [5, 9] },
  { level: 2, r1: [2, 3], r2: [4, 7], r3: [6, 10] },
  { level: 3, r1: [2, 3], r2: [5, 8], r3: [6, 10] },
  { level: 4, r1: [2, 3], r2: [6, 9], r3: [7, 11] },
  { level: 5, r1: [2, 3], r2: [6, 9], r3: [8, 12] },
  { level: 6, r1: [3, 4], r2: [6, 9], r3: [8, 12] },
  { level: 7, r1: [3, 4], r2: [7, 10], r3: [9, 13] },
  { level: 8, r1: [3, 4], r2: [8, 11], r3: [9, 13] },
  { level: 9, r1: [3, 4], r2: [8, 11], r3: [10, 14] },
  { level: 10, r1: [3, 4], r2: [8, 11], r3: [11, 15] },
  { level: 11, r1: [3, 4], r2: [9, 12], r3: [11, 15] },
  { level: 12, r1: [3, 4], r2: [10, 13], r3: [12, 16] },
  { level: 13, r1: [3, 4], r2: [10, 13], r3: [12, 16] },
  { level: 14, r1: [3, 4], r2: [10, 13], r3: [13, 17] },
  { level: 15, r1: [3, 4], r2: [11, 14], r3: [14, 18] },
  { level: 16, r1: [4, 6], r2: [12, 15], r3: [14, 18] },
  { level: 17, r1: [4, 6], r2: [12, 15], r3: [15, 19] },
  { level: 18, r1: [4, 6], r2: [12, 15], r3: [16, 20] },
  { level: 19, r1: [4, 6], r2: [13, 16], r3: [16, 20] },
  { level: 20, r1: [4, 6], r2: [14, 17], r3: [17, 21] },
  { level: 21, r1: [4, 6], r2: [14, 17], r3: [18, 22] },
  { level: 22, r1: [4, 6], r2: [14, 17], r3: [18, 22] },
  { level: 23, r1: [4, 6], r2: [15, 18], r3: [19, 23] },
  { level: 24, r1: [4, 6], r2: [16, 19], r3: [19, 23] },
  { level: 25, r1: [4, 6], r2: [16, 19], r3: [20, 24] },
];

const ROUND_SIZES: PuzzleSize[] = [2, 3, 4];

export const levelConfigs: LevelConfig[] = rows.map((row) => ({
  level: row.level,
  rounds: [row.r1, row.r2, row.r3].map(([minMoves, maxMoves], i) => ({
    size: ROUND_SIZES[i],
    minMoves,
    maxMoves,
  })),
}));

export const TOTAL_LEVELS = levelConfigs.length;
export const ROUNDS_PER_LEVEL = 3;

export function getLevelConfig(level: number): LevelConfig {
  const l = Math.min(Math.max(1, Math.round(level)), TOTAL_LEVELS);
  return levelConfigs[l - 1];
}
