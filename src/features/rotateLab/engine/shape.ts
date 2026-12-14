import type { Cell, Quarter, RotationStep, Shape } from "../types/rotateLab.types";

/**
 * 도형 기본 연산 (순수 함수, UI 의존 없음).
 *
 * 회전 방향은 화면 기준 시계 방향 (x 오른쪽, y 아래):  (x, y) → (-y, x)
 * React Native 의 transform rotate("90deg") 와 같은 방향이다.
 */

/** 왼쪽 위가 (0,0) 이 되도록 옮기고, y → x 순으로 정렬 */
export function normalize(shape: Shape): Shape {
  if (shape.length === 0) return [];
  let minX = Infinity;
  let minY = Infinity;
  for (const c of shape) {
    if (c.x < minX) minX = c.x;
    if (c.y < minY) minY = c.y;
  }
  return shape
    .map((c) => ({ x: c.x - minX, y: c.y - minY }))
    .sort((a, b) => a.y - b.y || a.x - b.x);
}

/**
 * 블록 순서를 그대로 둔 채 회전·반전 (색이 블록을 따라가야 할 때 사용).
 * 결과는 왼쪽 위가 (0,0) 이 되도록 옮기기만 하고 정렬하지 않는다.
 */
export function transformKeepOrder(shape: Shape, q: number, mirrored = false): Shape {
  let cells = shape.map((c) => ({ x: mirrored ? -c.x : c.x, y: c.y }));
  const turns = ((q % 4) + 4) % 4;
  for (let i = 0; i < turns; i++) cells = cells.map((c) => ({ x: -c.y, y: c.x }));
  let minX = Infinity;
  let minY = Infinity;
  for (const c of cells) {
    if (c.x < minX) minX = c.x;
    if (c.y < minY) minY = c.y;
  }
  return cells.map((c) => ({ x: c.x - minX, y: c.y - minY }));
}

/** 시계 방향 90° 한 번 (정규화 포함) */
export function rotateCW(shape: Shape): Shape {
  return normalize(shape.map((c) => ({ x: -c.y, y: c.x })));
}

/** 시계 방향으로 q 번 회전 */
export function rotate(shape: Shape, q: number): Shape {
  let s = normalize(shape);
  const turns = ((q % 4) + 4) % 4;
  for (let i = 0; i < turns; i++) s = rotateCW(s);
  return s;
}

/** 좌우 반전 (거울) */
export function mirror(shape: Shape): Shape {
  return normalize(shape.map((c) => ({ x: -c.x, y: c.y })));
}

export const shapeKey = (shape: Shape) =>
  normalize(shape)
    .map((c) => `${c.x},${c.y}`)
    .join(";");

/**
 * 회전 정규형 키: 네 방향 중 사전순으로 가장 작은 키.
 * 두 도형이 "회전만으로" 같아지면 같은 값. (거울 반전은 다른 값)
 */
export function canonicalKey(shape: Shape): string {
  let best = "";
  for (let q = 0; q < 4; q++) {
    const k = shapeKey(rotate(shape, q));
    if (best === "" || k < best) best = k;
  }
  return best;
}

/** 회전만으로 같은 도형인가? (위치·시작점 무관, 거울 반전은 false) */
export function isSameByRotation(a: Shape, b: Shape): boolean {
  if (a.length !== b.length) return false;
  return canonicalKey(a) === canonicalKey(b);
}

/** b 가 a 의 거울상인가? (회전으로도 같다면 false — 대칭 도형) */
export function isMirrorOf(a: Shape, b: Shape): boolean {
  if (isSameByRotation(a, b)) return false;
  return isSameByRotation(mirror(a), b);
}

/** 거울에 비춰도 회전으로 같아지지 않는 도형인가? (거울 오답을 만들 수 있음) */
export function isChiral(shape: Shape): boolean {
  return !isSameByRotation(shape, mirror(shape));
}

/** 회전 대칭 차수: 1 (대칭 없음), 2 (180° 대칭), 4 (90° 대칭) */
export function symmetryOrder(shape: Shape): 1 | 2 | 4 {
  const k0 = shapeKey(shape);
  if (shapeKey(rotate(shape, 1)) === k0) return 4;
  if (shapeKey(rotate(shape, 2)) === k0) return 2;
  return 1;
}

export function bounds(shape: Shape): { width: number; height: number } {
  let w = 0;
  let h = 0;
  for (const c of shape) {
    if (c.x + 1 > w) w = c.x + 1;
    if (c.y + 1 > h) h = c.y + 1;
  }
  return { width: w, height: h };
}

/** 회전해도 같은 외곽 크기인지 (가로·세로 순서 무시) */
export function sameOutline(a: Shape, b: Shape): boolean {
  const A = bounds(a);
  const B = bounds(b);
  return (
    (A.width === B.width && A.height === B.height) ||
    (A.width === B.height && A.height === B.width)
  );
}

export function isConnected(shape: Shape): boolean {
  if (shape.length === 0) return false;
  const set = new Set(shape.map((c) => `${c.x},${c.y}`));
  const seen = new Set<string>();
  const stack: Cell[] = [shape[0]];
  seen.add(`${shape[0].x},${shape[0].y}`);
  while (stack.length) {
    const c = stack.pop()!;
    for (const [dx, dy] of NEIGHBORS) {
      const k = `${c.x + dx},${c.y + dy}`;
      if (set.has(k) && !seen.has(k)) {
        seen.add(k);
        stack.push({ x: c.x + dx, y: c.y + dy });
      }
    }
  }
  return seen.size === shape.length;
}

export const NEIGHBORS: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

/**
 * 도형의 "특징" 수: 튀어나온 끝(이웃이 하나뿐인 블록) + 오목한 홈(외곽 안의 빈칸 중
 * 두 면 이상이 블록에 닿은 칸). 블록 수보다 이 값이 "알아보기 어려움"에 더 가깝다.
 */
export function featureCount(shape: Shape): { tips: number; notches: number } {
  const set = new Set(shape.map((c) => `${c.x},${c.y}`));
  let tips = 0;
  for (const c of shape) {
    let n = 0;
    for (const [dx, dy] of NEIGHBORS) if (set.has(`${c.x + dx},${c.y + dy}`)) n++;
    if (n === 1) tips++;
  }
  const { width, height } = bounds(shape);
  let notches = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (set.has(`${x},${y}`)) continue;
      let n = 0;
      for (const [dx, dy] of NEIGHBORS) if (set.has(`${x + dx},${y + dy}`)) n++;
      if (n >= 2) notches++;
    }
  return { tips, notches };
}

/**
 * 두 도형이 가장 많이 겹치는 블록 수 (b 를 회전·이동해서 맞춰 봄, 거울 반전은 하지 않음).
 * 1 에 가까울수록 비슷하다: similarity = 겹친 수 / 큰 도형의 블록 수
 */
export function similarity(a: Shape, b: Shape): number {
  const A = new Set(normalize(a).map((c) => `${c.x},${c.y}`));
  const aB = bounds(a);
  let best = 0;
  for (let q = 0; q < 4; q++) {
    const r = rotate(b, q);
    const rB = bounds(r);
    for (let dx = -rB.width + 1; dx < aB.width; dx++)
      for (let dy = -rB.height + 1; dy < aB.height; dy++) {
        let n = 0;
        for (const c of r) if (A.has(`${c.x + dx},${c.y + dy}`)) n++;
        if (n > best) best = n;
      }
  }
  return best / Math.max(a.length, b.length);
}

/** 회전 시퀀스를 모두 적용한 뒤의 방향 */
export function finalRotation(start: Quarter, steps: RotationStep[]): Quarter {
  const total = steps.reduce<number>((acc, s) => acc + s, start);
  return (((total % 4) + 4) % 4) as Quarter;
}
