import type { Quarter } from "../types/rotateLab.types";

/**
 * 모눈 위 평면도형 (교과서 "평면도형의 이동"처럼 꼭짓점이 모눈점에 있는 다각형).
 *
 * 좌표는 화면과 같게 x 는 오른쪽, y 는 아래쪽으로 커지는 정수.
 * 90° 단위로 돌려도 꼭짓점이 늘 모눈점 위에 있으므로, 같은 모양인지 정확하게(오차 없이) 비교할 수 있다.
 */

export type Pt = { x: number; y: number };
/** 꼭짓점을 둘레 순서대로 나열한 다각형 */
export type Poly = Pt[];

const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

/** 부호 있는 넓이 × 2 (화면 좌표에서 시계 방향이면 양수) */
export function signedArea2(p: Poly): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}

export const area = (p: Poly) => Math.abs(signedArea2(p)) / 2;

export function bbox(p: Poly) {
  const xs = p.map((v) => v.x);
  const ys = p.map((v) => v.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  return { minX, minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY };
}

/** 한 직선 위에 있는 꼭짓점(꺾이지 않는 점)을 빼고, 왼쪽 위를 (0,0) 에 맞춘다 */
export function normalize(p: Poly): Poly {
  let pts = p.slice();
  let changed = true;
  while (changed && pts.length > 3) {
    changed = false;
    for (let i = 0; i < pts.length; i++) {
      const prev = pts[(i - 1 + pts.length) % pts.length];
      const next = pts[(i + 1) % pts.length];
      if (cross(prev, pts[i], next) === 0) {
        pts.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  const { minX, minY } = bbox(pts);
  return pts.map((v) => ({ x: v.x - minX, y: v.y - minY }));
}

/** 시계 방향으로 q × 90° 돌린 도형 (왼쪽 위 (0,0) 기준으로 다시 맞춤) */
export function rotatePoly(p: Poly, q: Quarter | number): Poly {
  const n = ((q % 4) + 4) % 4;
  let pts = p;
  for (let i = 0; i < n; i++) pts = pts.map((v) => ({ x: -v.y, y: v.x }));
  return normalize(pts);
}

/** 좌우로 뒤집은 도형 (거울에 비친 모양) */
export function mirrorPoly(p: Poly): Poly {
  return normalize(p.map((v) => ({ x: -v.x, y: v.y })).reverse());
}

/** 모양이 같으면 같은 문자열 (위치·시작 꼭짓점·둘레 방향과 무관). 회전은 구별한다 */
export function polyKey(p: Poly): string {
  let pts = normalize(p);
  if (signedArea2(pts) < 0) pts = pts.slice().reverse();
  let start = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[start];
    if (a.y < b.y || (a.y === b.y && a.x < b.x)) start = i;
  }
  const ordered = pts.slice(start).concat(pts.slice(0, start));
  return ordered.map((v) => `${v.x},${v.y}`).join(" ");
}

/** 돌리기만 해서 같은 모양이 되는가 */
export function isSameByRotation(a: Poly, b: Poly): boolean {
  const kb = polyKey(b);
  for (let q = 0; q < 4; q++) if (polyKey(rotatePoly(a, q)) === kb) return true;
  return false;
}

/** 회전으로 겹치지 않는 4가지 방향 중 같은 모양이 몇 번 나오는가 (1 = 회전 대칭 없음) */
export function rotationalSymmetry(p: Poly): number {
  const k0 = polyKey(p);
  let n = 0;
  for (let q = 0; q < 4; q++) if (polyKey(rotatePoly(p, q)) === k0) n++;
  return n;
}

/** 뒤집은 모양이 돌려서는 같아지지 않는가 (= 뒤집기 오답을 만들 수 있음) */
export const isChiral = (p: Poly) => !isSameByRotation(p, mirrorPoly(p));

/** 오목한 꼭짓점 수 */
export function concaveCount(p: Poly): number {
  const sign = Math.sign(signedArea2(p));
  let n = 0;
  for (let i = 0; i < p.length; i++) {
    const prev = p[(i - 1 + p.length) % p.length];
    const next = p[(i + 1) % p.length];
    if (Math.sign(cross(prev, p[i], next)) === -sign) n++;
  }
  return n;
}

/** 가장 뾰족한 안쪽 각(도) — 너무 뾰족한 모양은 아이에게 잘 안 보여서 거른다 */
export function minInteriorAngle(p: Poly): number {
  const sign = Math.sign(signedArea2(p));
  let min = 360;
  for (let i = 0; i < p.length; i++) {
    const prev = p[(i - 1 + p.length) % p.length];
    const cur = p[i];
    const next = p[(i + 1) % p.length];
    const ax = prev.x - cur.x;
    const ay = prev.y - cur.y;
    const bx = next.x - cur.x;
    const by = next.y - cur.y;
    let ang = (Math.acos((ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by))) * 180) / Math.PI;
    // 오목한 꼭짓점의 안쪽 각은 180° 보다 크다
    if (Math.sign(cross(prev, cur, next)) === -sign) ang = 360 - ang;
    min = Math.min(min, ang);
  }
  return min;
}

function onSegment(p: Pt, a: Pt, b: Pt): boolean {
  return (
    cross(a, b, p) === 0 &&
    Math.min(a.x, b.x) <= p.x &&
    p.x <= Math.max(a.x, b.x) &&
    Math.min(a.y, b.y) <= p.y &&
    p.y <= Math.max(a.y, b.y)
  );
}

function segmentsTouch(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const d1 = Math.sign(cross(c, d, a));
  const d2 = Math.sign(cross(c, d, b));
  const d3 = Math.sign(cross(a, b, c));
  const d4 = Math.sign(cross(a, b, d));
  if (d1 * d2 < 0 && d3 * d4 < 0) return true;
  return onSegment(a, c, d) || onSegment(b, c, d) || onSegment(c, a, b) || onSegment(d, a, b);
}

/** 변끼리 엇갈리거나 닿지 않는 (한 바퀴로 닫힌) 다각형인가 */
export function isSimple(p: Poly): boolean {
  const n = p.length;
  if (n < 3) return false;
  const keys = new Set(p.map((v) => `${v.x},${v.y}`));
  if (keys.size !== n) return false;
  for (let i = 0; i < n; i++) {
    const a = p[i];
    const b = p[(i + 1) % n];
    for (let j = i + 1; j < n; j++) {
      // 이웃한 변은 꼭짓점 하나를 나눠 갖는 게 정상
      if (j === i || (j + 1) % n === i || (i + 1) % n === j) continue;
      if (segmentsTouch(a, b, p[j], p[(j + 1) % n])) return false;
    }
  }
  return signedArea2(p) !== 0;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/**
 * 변이 교과서처럼 "읽기 쉬운" 방향인가: 가로·세로, 또는 대각선이 (1칸,1칸)·(1칸,2칸) 비율.
 * (1칸, 3칸) 처럼 비스듬한 변은 모눈을 세기 어려워서 쓰지 않는다.
 */
export function hasFriendlyEdges(p: Poly): boolean {
  for (let i = 0; i < p.length; i++) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    const dx = Math.abs(b.x - a.x);
    const dy = Math.abs(b.y - a.y);
    const g = gcd(dx, dy);
    if (Math.max(dx, dy) / g > 2) return false;
  }
  return true;
}

/** 가로·세로 변의 비율 (0~1) */
export function axisEdgeRatio(p: Poly): number {
  let n = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    if (a.x === b.x || a.y === b.y) n++;
  }
  return n / p.length;
}

/** 두 도형이 얼마나 겹치는지 (0~1). 힌트에서 덜 닮은 오답부터 치울 때 쓴다 (모눈 반 칸 간격으로 표본 조사) */
export function overlapSimilarity(a: Poly, b: Poly): number {
  let best = 0;
  for (let q = 0; q < 4; q++) {
    const r = rotatePoly(b, q);
    best = Math.max(best, rasterIoU(normalize(a), r));
  }
  return best;
}

function inside(p: Poly, x: number, y: number): boolean {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i];
    const b = p[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}

function rasterIoU(a: Poly, b: Poly): number {
  const A = bbox(a);
  const B = bbox(b);
  const w = Math.max(A.width, B.width);
  const h = Math.max(A.height, B.height);
  const step = 0.25;
  let inter = 0;
  let uni = 0;
  for (let y = step / 2; y < h; y += step)
    for (let x = step / 2; x < w; x += step) {
      const ia = inside(a, x, y);
      const ib = inside(b, x, y);
      if (ia && ib) inter++;
      if (ia || ib) uni++;
    }
  return uni ? inter / uni : 0;
}
