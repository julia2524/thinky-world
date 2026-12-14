/**
 * Rotate Lab 타입.
 *
 * 도형 = 정사각형 블록 좌표의 집합. 색상·회전 각도는 도형의 정체성과 분리한다.
 * 화면 좌표계와 같게 x 는 오른쪽, y 는 아래쪽으로 커진다.
 */

export type Cell = { x: number; y: number };

/** 블록 좌표 배열 (순서는 의미 없음) */
export type Shape = Cell[];

/** 90도 단위 회전 (시계 방향 1칸 = 1) */
export type Quarter = 0 | 1 | 2 | 3;

/** 회전 한 번: +1 = 시계 방향 90°, -1 = 반시계 방향 90°, 2 = 180° */
export type RotationStep = 1 | -1 | 2;

/** 오답 종류 (쉬운 것 → 어려운 것) */
export type DistractorKind =
  /** 확연히 다른 도형 (블록 수도 다를 수 있음) */
  | "different"
  /** 블록 하나만 옮긴 도형 */
  | "similar"
  /** 블록 하나만 옮겼고, 전체 외곽(가로×세로 크기)까지 같은 도형 */
  | "nearOutline"
  /** 블록 하나만 옮겼고, 외곽 크기 · 튀어나온 끝 수 · 오목한 홈 수까지 같은 도형 (거의 쌍둥이) */
  | "twin"
  /** 거울에 비친(좌우 반전) 도형 — 회전만으로는 절대 같아지지 않음 */
  | "mirror"
  /** 거울상에서 블록 하나를 옮긴 쌍둥이 도형 (거울 오답과 헷갈리게) */
  | "mirrorTwin";

/** 블록 색칠 방식 */
export type ColorMode =
  /** 블록마다 다른 색이 블록을 따라 돈다 (어느 끝이 어디로 갔는지 따라가기 쉬움: 초반 도움) */
  | "tracked"
  /** 카드마다 한 가지 색 (모양만 보고 판단) */
  | "solid";

/** 레벨 난이도 설정 (엔진은 이 값만 보고 퍼즐을 만든다) */
export type LevelConfig = {
  level: number;
  /** 기준 도형 블록 수 [최소, 최대] */
  blocks: [number, number];
  /** 오답 3개의 종류 */
  distractors: [DistractorKind, DistractorKind, DistractorKind];
  /** "different" 오답이 기준 도형과 겹칠 수 있는 최대 비율 (0~1, 작을수록 확연히 다름) */
  differentMaxSimilarity: number;
  /** "different" 오답 블록 수가 기준과 달라도 되는 범위 */
  differentSizeDelta: number;
  /** 회전 횟수 [최소, 최대] — Round 마다 이 범위에서 고름 (Round 난이도 동일) */
  rotationSteps: [number, number];
  /** 반시계·180° 회전도 섞을지 */
  mixedDirections: boolean;
  colorMode: ColorMode;
  /** 기준 도형의 "특징"(튀어나온 끝 + 오목한 홈) 개수 [최소, 최대] */
  features: [number, number];
  /** 정답 카드가 기준 도형의 마지막 방향과 같아도 되는지 (가장 쉬운 단계만 true) */
  allowSameOrientation: boolean;
  difficultyTags: string[];
  /**
   * 사물 이미지 이름 (assets/rotateLab/objects/<이름>/). 이 사물이 검수를 통과해 있으면 이미지 퍼즐,
   * 없거나 아직 통과하지 못했으면 블록 도형 퍼즐로 대신한다.
   */
  object?: string;
  /** (이미지 퍼즐) 카드에 보여 줄 수 있는 방향(도). 예: [0, 90] 은 쉬움, [0, 90, 180, 270] 은 다양 */
  cardRotations: number[];
  /** 평면도형 퍼즐 설정. 있으면 이 레벨은 평면도형(모눈 위 다각형)으로 낸다 */
  polygon?: PolygonLevel;
};

/** 평면도형(모눈 위 다각형) 레벨 설정 */
export type PolygonLevel = {
  /** 모눈 크기(칸) [최소, 최대] — 도형이 차지하는 가로·세로 중 긴 쪽 */
  grid: [number, number];
  /** 꼭짓점 수 [최소, 최대] */
  vertices: [number, number];
  /** 오목한 꼭짓점 수 [최소, 최대] */
  concave: [number, number];
  /** 가장 뾰족한 각의 최솟값(도) — 너무 뾰족한 모양 거르기 */
  minAngle: number;
  /** 카드·장치에 모눈을 보여 줄지 (모눈이 있으면 칸을 세며 비교할 수 있어 쉬움) */
  showGrid: boolean;
  /** 오답 3개의 종류 */
  distractors: [DistractorKind, DistractorKind, DistractorKind];
};

/** 선택지 카드 하나 */
export type Choice = {
  choiceId: string;
  /** 정규화된 도형 (회전 0 상태) */
  shape: Shape;
  /** 카드에 보여 줄 방향 */
  rotation: Quarter;
  /** shape 의 블록 순서와 같은 순서의 색 키 */
  colors: string[];
  /** 개발·검증용 정보 (정답 판정에는 쓰지 않음) */
  kind: "correct" | DistractorKind;
};

/** 한 Round 의 블록 도형 퍼즐 (지침서 §4 레벨 데이터) */
export type RotatePuzzle = {
  kind: "blocks";
  levelId: number;
  round: number;
  /** 회전 정규형 키 (같은 모양이면 같은 값) */
  targetShapeId: string;
  targetShape: Shape;
  targetColors: string[];
  /** 처음 보여 주는 방향 */
  targetStartRotation: Quarter;
  targetRotationSequence: RotationStep[];
  /** 회전 한 번에 걸리는 시간(ms) — 난이도와 무관, 플레이 테스트로 조정 */
  rotationDuration: number;
  choices: Choice[];
  correctChoiceId: string;
  difficulty: number;
  difficultyTags: string[];
};

/* ───────── 사물 이미지 퍼즐 ───────── */

/** 사물 폴더 안의 그림: 기준 그림 + 오답 3장 */
export type ImageKey = "target" | "wrong1" | "wrong2" | "wrong3";

export type ImageChoice = {
  choiceId: string;
  /** 정답 카드는 항상 "target" (기준 그림을 코드로 돌려서 보여 줌) */
  image: ImageKey;
  /** 카드에 보여 줄 방향(도, 시계 방향) */
  rotation: number;
};

/**
 * 한 Round 의 사물 이미지 퍼즐.
 * 정답 = 기준 그림 파일 그 자체이므로 정답이 틀릴 수 없고,
 * 오답이 "돌리면 같아지는지·거울상인지"는 이미지를 넣을 때 scripts/rotate-lab/checkImages.mjs 가 검사한다.
 */
export type RotateImagePuzzle = {
  kind: "image";
  levelId: number;
  round: number;
  objectId: string;
  /** 처음 보여 주는 방향(도) */
  targetStartRotation: number;
  targetRotationSequence: RotationStep[];
  rotationDuration: number;
  choices: ImageChoice[];
  correctChoiceId: string;
  difficultyTags: string[];
};

/* ───────── 평면도형 퍼즐 ───────── */

export type PolygonChoice = {
  choiceId: string;
  /** 꼭짓점(모눈점) 목록, 회전 0 상태 */
  poly: Cell[];
  /** 카드에 보여 줄 방향 */
  rotation: Quarter;
  /** 개발·검증용 (정답 판정에는 쓰지 않음) */
  kind: "correct" | DistractorKind;
};

/** 한 Round 의 평면도형 퍼즐 (교과서 "평면도형의 돌리기") */
export type RotatePolygonPuzzle = {
  kind: "polygon";
  levelId: number;
  round: number;
  /** 모눈 크기(칸) — 카드와 장치에 그리는 모눈 한 변 */
  grid: number;
  showGrid: boolean;
  targetPoly: Cell[];
  targetStartRotation: Quarter;
  targetRotationSequence: RotationStep[];
  rotationDuration: number;
  choices: PolygonChoice[];
  correctChoiceId: string;
  difficultyTags: string[];
};

export type AnyRotatePuzzle = RotatePuzzle | RotateImagePuzzle | RotatePolygonPuzzle;
