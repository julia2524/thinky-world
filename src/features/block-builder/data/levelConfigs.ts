import type { LevelConfig, Rotation } from "../types/blockBuilder.types";

/**
 * 25 Levels 진행표 (설계서 §5). 같은 Level의 3개 Round는 모두 이 설정을 공유합니다.
 * → "같은 레벨 = 같은 난이도" 규칙을 코드로 강제하는 곳.
 *
 * 난이도 요소(§4)를 숫자로 관리합니다.
 *  - 정답/제시 조각 수, 오답 수
 *  - pieceSizeRange        : 조각 하나의 크기(셀 수)
 *  - rotationNeedRatio     : 처음부터 방향이 다른(=돌려야 하는) 조각의 비율
 *  - shapeComplexityRange  : 목표 영역 외곽 복잡도 (0 = 직사각형에 가까움)
 *  - solutionCountRange    : 유효한 정답 배치 수
 *  - allowMirrorTwins      : L↔J 같은 거울 짝을 같은 퍼즐에 넣을지 (높을수록 어려움)
 *  - distractorMustFit     : 오답 조각이 목표 영역 어딘가에 "들어가 보이는" 헷갈리는 조각인지
 *
 * 이 값들은 초기 제안이며 플레이 테스트 후 조정하세요. 조정 후
 *   bun scripts/block-builder/generatePuzzles.ts
 * 를 다시 실행하면 퍼즐이 Solver 검증과 함께 재생성됩니다.
 */

type Row = {
  level: number;
  title: string;
  goal: string;
  solution: number;
  available: number;
  sizes: [number, number];
  rotation: number;
  shape: [number, number];
  solutions?: [number, number];
  board: [rows: number, cols: number];
  mirror?: boolean;
  fit?: boolean;
};

const rows: Row[] = [
  { level: 1, title: "One Piece", goal: "회전 + 드래그 기본 조작", solution: 1, available: 1, sizes: [4, 5], rotation: 1, shape: [0, 9], board: [5, 5] },
  { level: 2, title: "Two Pieces", goal: "두 조각의 기본 조합", solution: 2, available: 2, sizes: [3, 4], rotation: 1, shape: [0, 1], board: [4, 5] },
  { level: 3, title: "Two Pieces: Spatial", goal: "두 조각의 복합적인 맞물림", solution: 2, available: 2, sizes: [4, 5], rotation: 1, shape: [2, 4], board: [5, 6] },
  { level: 4, title: "Two + One Distractor", goal: "오답 조각 구분", solution: 2, available: 3, sizes: [3, 4], rotation: 1, shape: [0, 2], board: [4, 5], fit: false },
  { level: 5, title: "Three Pieces", goal: "세 조각의 쉬운 배치", solution: 3, available: 3, sizes: [3, 4], rotation: 1, shape: [1, 2], board: [5, 6] },
  { level: 6, title: "Three Pieces: Spatial", goal: "세 조각의 공간 조합", solution: 3, available: 3, sizes: [4, 5], rotation: 1, shape: [3, 5], board: [5, 7] },
  { level: 7, title: "Three + One Distractor", goal: "오답 조각이 포함된 조합", solution: 3, available: 4, sizes: [3, 5], rotation: 1, shape: [2, 4], board: [5, 6], fit: false },
  { level: 8, title: "Four Pieces", goal: "네 조각의 기본 조합", solution: 4, available: 4, sizes: [3, 4], rotation: 0.75, shape: [1, 3], board: [5, 7], solutions: [1, 3] },
  { level: 9, title: "Four Pieces: Spatial", goal: "네 조각의 복합적인 조합", solution: 4, available: 4, sizes: [4, 5], rotation: 0.75, shape: [4, 6], board: [6, 7], solutions: [1, 3] },
  { level: 10, title: "Four + One Distractor", goal: "네 조각 중 오답 조각 구분", solution: 4, available: 5, sizes: [3, 5], rotation: 0.75, shape: [2, 4], board: [5, 7], solutions: [1, 3], fit: true },
  { level: 11, title: "Four Pieces: Variety", goal: "다양한 형태의 네 조각 조합", solution: 4, available: 4, sizes: [3, 5], rotation: 0.75, shape: [3, 5], board: [6, 7], solutions: [1, 3] },
  { level: 12, title: "Four + One: Complex", goal: "오답 조각이 포함된 복합 배치", solution: 4, available: 5, sizes: [4, 5], rotation: 0.75, shape: [4, 6], board: [6, 7], solutions: [1, 3], fit: true },
  { level: 13, title: "Five Pieces", goal: "다섯 조각의 기본 조합", solution: 5, available: 5, sizes: [3, 4], rotation: 0.75, shape: [2, 4], board: [6, 7], solutions: [1, 3] },
  { level: 14, title: "Five Pieces: Spatial", goal: "다섯 조각의 공간 추론", solution: 5, available: 5, sizes: [3, 5], rotation: 0.75, shape: [4, 7], board: [6, 8], solutions: [1, 3] },
  { level: 15, title: "Five + One Distractor", goal: "오답 조각이 포함된 다섯 조각 퍼즐", solution: 5, available: 6, sizes: [3, 5], rotation: 0.75, shape: [2, 5], board: [6, 7], solutions: [1, 3], fit: true },
  { level: 16, title: "Five Pieces: Complex Target", goal: "복잡한 목표 영역 완성", solution: 5, available: 5, sizes: [3, 5], rotation: 0.75, shape: [6, 9], board: [6, 8], solutions: [1, 3] },
  { level: 17, title: "Five + One: Choose & Place", goal: "복합적인 조각 선택과 배치", solution: 5, available: 6, sizes: [3, 5], rotation: 0.75, shape: [4, 7], board: [6, 8], solutions: [1, 3], fit: true },
  { level: 18, title: "Six Pieces", goal: "여섯 조각의 기본 조합", solution: 6, available: 6, sizes: [3, 4], rotation: 0.6, shape: [2, 4], board: [6, 8], solutions: [1, 3] },
  { level: 19, title: "Six Pieces: Spatial", goal: "여섯 조각의 복합 조합", solution: 6, available: 6, sizes: [3, 5], rotation: 0.6, shape: [3, 6], board: [6, 8], solutions: [1, 3] },
  { level: 20, title: "Six + One Distractor", goal: "오답 조각이 포함된 여섯 조각 퍼즐", solution: 6, available: 7, sizes: [3, 5], rotation: 0.6, shape: [3, 5], board: [6, 8], solutions: [1, 3], fit: true },
  { level: 21, title: "Six Pieces: Complex", goal: "복잡한 형태의 공간 추론", solution: 6, available: 6, sizes: [3, 5], rotation: 0.6, shape: [5, 8], board: [6, 8], solutions: [1, 3] },
  { level: 22, title: "Six + One: Pick the Set", goal: "다양한 조각 중 정답 조합 선택", solution: 6, available: 7, sizes: [3, 5], rotation: 0.6, shape: [4, 7], board: [6, 8], solutions: [1, 3], fit: true, mirror: true },
  { level: 23, title: "Seven Pieces", goal: "다수 조각의 복합 배치", solution: 7, available: 7, sizes: [3, 4], rotation: 0.6, shape: [2, 5], board: [6, 8], solutions: [1, 4] },
  { level: 24, title: "Seven + One: Hard", goal: "오답 조각을 포함한 고난도 퍼즐", solution: 7, available: 8, sizes: [3, 5], rotation: 0.6, shape: [3, 6], board: [6, 8], solutions: [1, 4], fit: true, mirror: true },
  { level: 25, title: "Final: Spatial Reasoning", goal: "종합 공간 추론 퍼즐", solution: 7, available: 8, sizes: [3, 5], rotation: 0.6, shape: [3, 6], board: [6, 8], solutions: [1, 4], fit: true, mirror: true },
];

/** Level 1은 라운드마다 조각과 "필요한 회전 종류"를 직접 지정 (시계 방향 90° / 180° / 270°) */
const LEVEL1_PIECES = [["tetro-l"], ["pento-p"], ["pento-v"]];
const LEVEL1_STEPS: Rotation[] = [1, 2, 3];

export const levelConfigs: LevelConfig[] = rows.map((r) => ({
  level: r.level,
  title: r.title,
  goal: r.goal,
  solutionPieceCount: r.solution,
  availablePieceCount: r.available,
  roundCount: 3,
  difficultyProfile: {
    distractorCount: r.available - r.solution,
    pieceSizeRange: r.sizes,
    rotationNeedRatio: r.rotation,
    shapeComplexityRange: r.shape,
    solutionCountRange: r.solutions ?? [1, 6],
    maxBoardRows: r.board[0],
    maxBoardCols: r.board[1],
    allowMirrorTwins: r.mirror ?? false,
    distractorMustFit: r.fit ?? false,
    ...(r.level === 1
      ? { fixedPieceIds: LEVEL1_PIECES, fixedRotationSteps: LEVEL1_STEPS }
      : {}),
  },
}));

export const ROUNDS_PER_LEVEL = 3;
export const TOTAL_LEVELS = levelConfigs.length;
