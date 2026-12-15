/**
 * Balance Lab 타입.
 *
 * 시소는 좌우 4칸씩 모두 8칸이다. 칸 번호는 왼쪽 끝부터 0~7:
 *   0 1 2 3 ▲ 4 5 6 7
 *   거리 4 3 2 1   1 2 3 4
 * 한쪽의 힘 = 그쪽 조각마다 (무게 × 거리)의 합. 양쪽이 같으면 균형.
 */

/** 무게 = 보석 콩 개수 */
export type Weight = 1 | 2 | 3;

/** 퍼즐 유형 6가지 (기획서 표 번호) */
export type BalanceType =
  | "predict" // 1 예측: 어느 쪽이 내려갈까
  | "match" // 2 짝 맞추기: 표시된 칸에 알맞은 콩 고르기
  | "spot" // 3 자리 찾기: 콩 하나의 알맞은 칸 찾기
  | "move" // 4 한 개 옮기기
  | "all" // 5 다 올리기 (Balance Beans)
  | "box"; // 6 비밀 상자

/** 실험실 (배경) */
export type LabKind = "forest" | "cliff" | "workshop" | "observatory" | "vault";

export type Piece = {
  id: string;
  weight: Weight;
  /** 비밀 상자: 무게를 보여 주지 않는다 */
  box?: boolean;
};

/** 시소 위에 처음부터 놓인 조각 */
export type Placed = { slot: number; piece: Piece; locked: boolean };

export type BalancePuzzle = {
  levelId: number;
  round: number;
  type: BalanceType;
  lab: LabKind;
  /** 처음부터 시소에 놓인 조각 (locked = 자물쇠 · 상자, 아니면 옮길 수 있음) */
  placed: Placed[];
  /** 돌로 막힌 칸 */
  blocked: number[];
  /** 트레이의 조각 */
  tray: Piece[];
  /** match: 조각을 놓을 수 있는 (금빛) 칸. 없으면 빈칸 어디든 */
  targets?: number[];
  /** predict: 내려가는 쪽 (-1 왼쪽, +1 오른쪽) */
  predictAnswer?: -1 | 1;
  /** 정답 배치 하나 (힌트 3 용): 조각 id → 칸 */
  solution: Record<string, number>;
  /** 정답 배치 수 (검증·난이도 확인용) */
  solutionCount: number;
  difficultyTags: string[];
};

/** 레벨 설정 — 엔진은 이것만 보고 문제를 만든다 */
export type LevelSpec = {
  level: number;
  type: BalanceType;
  /** 같은 유형 안의 난이도 단계 */
  variant: number;
  lab: LabKind;
  tags: string[];
  /** 라운드마다 유형이 다른 레벨 (25레벨 종합) */
  rounds?: { type: BalanceType; variant: number; lab: LabKind }[];
};
