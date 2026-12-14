import type { Shape } from "../types/rotateLab.types";
import { canonicalKey, isConnected, NEIGHBORS, normalize, transformKeepOrder } from "./shape";

/**
 * 블록형 도형 라이브러리.
 *
 * 블록 n 개로 만들 수 있는 모든 연결 도형을 "회전만 같은 것"끼리 묶어 한 번씩만 모은다.
 * (거울상은 서로 다른 도형으로 따로 들어간다: n=4 → 7개, 5 → 18개, 6 → 60개, 7 → 196개)
 * 처음 요청될 때 한 번만 계산해서 기억해 둔다.
 */
const cache = new Map<number, Shape[]>();

export function shapesOfSize(n: number): Shape[] {
  if (n < 1) return [];
  const hit = cache.get(n);
  if (hit) return hit;

  let result: Shape[];
  if (n === 1) {
    result = [[{ x: 0, y: 0 }]];
  } else {
    const seen = new Set<string>();
    result = [];
    for (const base of shapesOfSize(n - 1)) {
      const occupied = new Set(base.map((c) => `${c.x},${c.y}`));
      for (const c of base)
        for (const [dx, dy] of NEIGHBORS) {
          const nx = c.x + dx;
          const ny = c.y + dy;
          if (occupied.has(`${nx},${ny}`)) continue;
          const grown = normalize([...base, { x: nx, y: ny }]);
          const key = canonicalKey(grown);
          if (seen.has(key)) continue;
          seen.add(key);
          result.push(grown);
        }
    }
  }
  cache.set(n, result);
  return result;
}

/**
 * 블록 하나만 옮긴 도형들 (원래 도형의 블록 순서를 유지 → 색이 그대로 따라감).
 * 옮긴 결과가 원래 도형의 회전형이거나 거울상인 것은 뺀다.
 */
export function oneMoveVariants(shape: Shape): Shape[] {
  const out: Shape[] = [];
  const seen = new Set<string>([canonicalKey(shape)]);
  const mirrorKey = canonicalKey(transformKeepOrder(shape, 0, true));
  seen.add(mirrorKey);

  for (let i = 0; i < shape.length; i++) {
    const rest = shape.filter((_, j) => j !== i);
    if (!isConnected(rest)) continue;
    const occupied = new Set(rest.map((c) => `${c.x},${c.y}`));
    for (const c of rest)
      for (const [dx, dy] of NEIGHBORS) {
        const nx = c.x + dx;
        const ny = c.y + dy;
        const k = `${nx},${ny}`;
        if (occupied.has(k)) continue;
        if (nx === shape[i].x && ny === shape[i].y) continue;
        const cells = shape.map((cell, j) => (j === i ? { x: nx, y: ny } : cell));
        const variant = transformKeepOrder(cells, 0);
        const key = canonicalKey(variant);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(variant);
      }
  }
  return out;
}
