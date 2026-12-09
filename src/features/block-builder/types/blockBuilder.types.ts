/**
 * Block Builder 공통 타입.
 * 게임 로직은 모두 "정수 격자 좌표"만 사용합니다. (화면 픽셀 좌표는 렌더링/제스처 계층에서만 사용)
 */

export type Cell = { x: number; y: number };

/** 90도(시계 방향) 회전 횟수. 0 = 라이브러리 기본 방향 */
export type Rotation = 0 | 1 | 2 | 3;

export type PieceId = string;

/** Piece Library에 등록되는 조각 정의 (모양만 정의, 색상은 퍼즐 안에서 배정) */
export type PieceDefinition = {
  id: PieceId;
  name: string;
  /** 정규화된 셀 좌표 (min x = min y = 0) */
  cells: Cell[];
  /** 셀 개수 (1 = Monomino … 6 = Hexomino) */
  size: number;
  /** 회전했을 때 서로 다른 모양의 개수 (1 / 2 / 4) */
  distinctRotations: 1 | 2 | 4;
  /** 좌우 반전하면 같아지는 짝 조각 (반전은 허용하지 않으므로 별개 조각) */
  mirrorOf?: PieceId;
  /** 실제 게임에 사용할지 여부 (후보 → 선별) */
  enabled: boolean;
};

/** 목표 영역에 놓인 조각 하나의 배치 (정답/플레이 공통) */
export type PiecePlacement = {
  pieceId: PieceId;
  rotation: Rotation;
  /** 회전된 조각의 (0,0)이 놓이는 보드 좌표 */
  x: number;
  y: number;
};

/** 난이도 검증용 기록 (설계서 §7) */
export type PuzzleMetrics = {
  solutionPieceCount: number;
  availablePieceCount: number;
  distractorCount: number;
  pieceCellCounts: number[];
  targetCellCount: number;
  boardWidth: number;
  boardHeight: number;
  /** 초기 방향에서 회전이 필요한 조각 수 / 필요한 최소 회전 횟수 합 */
  rotatedPieceCount: number;
  totalRotationSteps: number;
  /** 목표 영역 외곽이 직사각형에서 얼마나 벗어나는지 (둘레 초과분) */
  shapeComplexity: number;
  /** 정답 조각들이 서로 맞닿는 쌍의 수 */
  placementComplexity: number;
  /** 유효한 정답 배치 수 (상한 MAX_COUNTED_SOLUTIONS) */
  solutionCount: number;
  /** Solver가 모든 정답을 찾는 데 방문한 노드 수 (탐색량 지표) */
  searchEffort: number;
};

/** 설계서 §8: 개별 퍼즐 데이터 (레벨 규칙과 분리) */
export type BlockBuilderPuzzle = {
  id: string;
  level: number;
  round: number;

  /** 목표 영역 (min x = min y = 0 으로 정규화) */
  targetCells: Cell[];

  /** 화면에 제시되는 전체 조각 (트레이 순서) */
  availablePieces: PieceId[];

  /** 정답을 구성하는 조각 */
  solutionPieceIds: PieceId[];

  /** 트레이에 처음 놓이는 방향 (회전이 필요한 퍼즐이 되도록 정답 방향과 다르게 설정) */
  initialRotations: Record<PieceId, Rotation>;

  /** 생성기가 만든 정답 하나 (힌트 표시용. 판정에는 사용하지 않음 — 판정은 "정확히 채웠는가"만 검사) */
  solution: PiecePlacement[];

  metrics: PuzzleMetrics;
};

/** 설계서 §8: 레벨 공통 설정 (수치 기반) */
export type LevelConfig = {
  level: number;
  title: string;
  /** 핵심 학습 목표 */
  goal: string;

  solutionPieceCount: number;
  availablePieceCount: number;
  roundCount: 3;

  difficultyProfile: {
    distractorCount: number;
    /** 정답 조각 한 개의 셀 수 허용 범위 */
    pieceSizeRange: [number, number];
    /** 정답 조각 중 "처음부터 방향이 다른" 조각의 비율 (0~1) */
    rotationNeedRatio: number;
    /** 목표 영역 외곽 복잡도(둘레 초과분) 허용 범위 */
    shapeComplexityRange: [number, number];
    /** 유효한 정답 배치 수 허용 범위 */
    solutionCountRange: [number, number];
    /** 목표 영역 최대 크기 */
    maxBoardRows: number;
    maxBoardCols: number;
    /** 좌우 반전 짝 조각(L↔J 등)을 한 퍼즐에 함께 넣을 수 있는가 */
    allowMirrorTwins: boolean;
    /** 오답 조각이 목표 영역 어딘가에는 들어가야 하는가 (헷갈리는 오답) */
    distractorMustFit: boolean;
    /** 정답 조각을 반드시 이 ID들에서만 고른다 (Level 1처럼 조각을 직접 지정할 때) */
    fixedPieceIds?: string[][];
    /** 라운드별 필요 회전 횟수 (Level 1처럼 회전 종류를 다르게 만들 때) */
    fixedRotationSteps?: Rotation[];
  };
};
