/**
 * Pattern Machine 타입.
 *
 * 모든 조각은 "돌판에 박힌 보석 문양 타일"이고, 아래 속성의 조합이다.
 * 엔진은 속성 숫자만 다루고, 그림은 components/GemTile 이 그린다.
 */

/** 0 루비(빨강) · 1 호박(노랑) · 2 사파이어(파랑) · 3 에메랄드(초록) */
export type GemColor = 0 | 1 | 2 | 3;
/** 0 원 · 1 세모 · 2 네모 · 3 별 */
export type GemShape = 0 | 1 | 2 | 3;
/** 0 민무늬 · 1 줄무늬 · 2 점무늬 · 3 물결무늬 */
export type GemPattern = 0 | 1 | 2 | 3;
/** 0 위 · 1 오른쪽 · 2 아래 · 3 왼쪽 (시계 방향 90°씩) */
export type GemDir = 0 | 1 | 2 | 3;

export type Piece = {
  color: number;
  shape: number;
  pattern: number;
  dir: number;
  /** 보석 개수 1~3 (개수 규칙) */
  count: number;
  /** 0 큰 보석 · 1 작은 보석 (짝 규칙) */
  size: number;
  /** 금빛 테두리 문양의 모양 (-1 = 없음) — 합치기 규칙 */
  outline: number;
  /** 보석이 박혀 있는가 (합치기 규칙에서 테두리만 있는 타일은 false) */
  gem: boolean;
};

/** 규칙이 다루는 속성 */
export type Attr = "color" | "shape" | "pattern" | "dir" | "count" | "size" | "outline" | "gem";

/** 퍼즐 유형 12가지 (기획서 표 번호) */
export type PuzzleType =
  | "row" // 1 줄 규칙
  | "grid" // 2 가로·세로
  | "ring" // 3 둥근 규칙
  | "turn" // 4 회전
  | "pairs" // 5 짝
  | "shift" // 6 밀기
  | "garden" // 7 자리 바꾸기
  | "latin" // 8 한 줄에 하나씩
  | "fix" // 9 틀린 조각 고치기
  | "build" // 10 규칙 옮겨 만들기
  | "count" // 11 개수 규칙
  | "combine"; // 12 합치기

/** 장면 (배경과 칸 놓는 방식) */
export type SceneKind = "stones" | "house" | "flower" | "window" | "pairs" | "wall" | "gate" | "garden" | "tiles";

/** 판의 칸 배치 */
export type BoardLayout =
  | { kind: "row"; n: number }
  | { kind: "grid"; rows: number; cols: number }
  | { kind: "ring"; n: number }
  | { kind: "pairs"; pairs: number };

/** 조작 방식 */
export type PlayMode =
  /** 빈칸에 알맞은 조각 끌어 넣기 (빈칸 1~3개) */
  | "fill"
  /** 틀린 조각을 찾아 바른 조각으로 바꾸기 */
  | "fix"
  /** 견본 규칙으로 새 다리·문을 직접 만들기 (여러 정답 허용) */
  | "build"
  /** 다음 장면(2×2 정원)을 통째로 고르기 */
  | "scene";

export type TrayItem = {
  id: string;
  /** 조각 하나 (fill · fix · build) */
  piece?: Piece;
  /** 정원 장면 하나: 시계 방향 순서 [왼위, 오위, 오아래, 왼아래] (scene) */
  scene?: Piece[];
  /** 정답(에 쓰이는) 조각인가 — 힌트·검증용 */
  useful: boolean;
};

export type PatternPuzzle = {
  levelId: number;
  round: number;
  type: PuzzleType;
  scene: SceneKind;
  mode: PlayMode;
  layout: BoardLayout;
  /** 판의 칸 (null = 빈칸). scene 모드에서는 비어 있음 */
  cells: (Piece | null)[];
  /** fill: 빈칸 번호 → 정답 조각 */
  answers: Record<number, Piece>;
  /** fix: 틀린 조각이 있는 칸과 그 자리의 바른 조각 */
  wrongIndex?: number;
  fixPiece?: Piece;
  /** build: 견본 (배치와 조각) */
  sample?: { layout: BoardLayout; cells: Piece[] };
  /** scene: 보여 주는 정원 장면들 (시계 방향 순서), 정답 장면 */
  gardenFrames?: Piece[][];
  sceneAnswer?: Piece[];
  /** shift: 줄마다 미는 방향 (+1 오른쪽, -1 왼쪽, 0 = 첫 줄) */
  rowShifts?: number[];
  /** shift: 한 줄 내려갈 때마다 보석이 도는 양 (90° 단위, 회전 + 밀기) */
  rowTurn?: number;
  /** 방향 속성을 그릴지 (회전 규칙) */
  showDir: boolean;
  tray: TrayItem[];
  /** 힌트 1: 규칙이 드러나는 칸 (판 번호. build 는 견본 칸, scene 은 장면 번호) */
  hintCells: number[];
  /** 힌트 2: 치울 오답 순서 (덜 닮은 것부터) */
  eliminationOrder: string[];
  difficultyTags: string[];
};

/** 레벨 설정 — 엔진은 이것만 보고 문제를 만든다 */
export type LevelSpec = {
  level: number;
  type: PuzzleType;
  /** 같은 유형 안의 난이도 단계 (레벨표 참고) */
  variant: number;
  scene: SceneKind;
  tags: string[];
  /** 라운드마다 유형이 다른 레벨 (25레벨 종합) */
  rounds?: { type: PuzzleType; variant: number; scene: SceneKind }[];
};
