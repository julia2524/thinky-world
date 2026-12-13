/**
 * Secret Architect (슬라이딩 퍼즐) 타입.
 *
 * 보드 상태 표현
 *  - tiles[pos] = tileId  (pos 는 왼쪽 위부터 오른쪽으로 0, 1, 2 …)
 *  - tileId 는 "완성 그림에서 원래 있던 칸 번호". 완성 상태는 tiles[i] === i
 *  - 빈칸도 하나의 tileId 를 가진다: EMPTY = size * size - 1 (완성 그림의 오른쪽 아래 조각)
 */

export type PuzzleSize = 2 | 3 | 4;

export type BoardState = readonly number[];

export type Direction = "up" | "down" | "left" | "right";

/** 한 번의 이동: from 칸의 조각이 빈칸(to)으로 미끄러짐 */
export type SlideMove = { from: number; to: number };

/** 한 Round 의 난이도 설정 */
export type RoundConfig = {
  size: PuzzleSize;
  /** 섞인 상태에서 완성까지 필요한 "최소 이동 수"의 범위 (실제 난이도) */
  minMoves: number;
  maxMoves: number;
};

export type LevelConfig = {
  level: number;
  rounds: RoundConfig[];
};

/** 섞기 결과 */
export type Scramble = {
  size: PuzzleSize;
  /** 섞인 뒤의 보드 */
  state: number[];
  /**
   * 완성 상태에서 섞인 상태까지 실제로 움직인 순서 (조각이 있던 칸 번호들).
   * START 애니메이션은 이 순서를 그대로 재생합니다.
   */
  walk: number[];
  /** 최소 이동 수 (Solver 확인값). 확인하지 못했으면 null */
  distance: number | null;
};
