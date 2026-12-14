import type {
  DistractorKind,
  LevelConfig,
  PolygonChoice,
  Quarter,
  RotatePolygonPuzzle,
} from "../types/rotateLab.types";
import { finalRotation } from "./shape";
import { makeRotationSequence, type Rng } from "./generator";
import {
  area,
  axisEdgeRatio,
  bbox,
  concaveCount,
  hasFriendlyEdges,
  isChiral,
  isSameByRotation,
  isSimple,
  minInteriorAngle,
  mirrorPoly,
  normalize,
  overlapSimilarity,
  polyKey,
  rotatePoly,
  rotationalSymmetry,
  type Poly,
  type Pt,
} from "./polygon";

/**
 * 평면도형 퍼즐 생성기 (교과서 "평면도형의 돌리기").
 *
 * 1) 모눈 위에 꼭짓점을 골라 기준 도형을 만든다 (뒤집으면 다른 모양이 되고, 돌려서 같아지는 방향이 없는 도형만)
 * 2) 오답: 뒤집은 모양 / 꼭짓점 하나를 한 칸 옮긴 모양 / 뒤집고 꼭짓점 하나를 옮긴 모양
 * 3) 정답 = 기준 도형을 돌린 모양. 판정은 isSameByRotation 으로 다시 확인한다.
 */

const pick = <T>(rng: Rng, arr: T[]): T => arr[Math.floor(rng() * arr.length)];
const randInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const CHOICE_IDS = ["A", "B", "C", "D"];

/** 아이 눈에 잘 보이는 도형인가 (너무 뾰족하거나 홀쭉하지 않음) */
function looksGood(p: Poly, grid: number, minAngle: number): boolean {
  if (!hasFriendlyEdges(p)) return false;
  if (!isSimple(p)) return false;
  if (minInteriorAngle(p) < minAngle) return false;
  const b = bbox(p);
  if (Math.max(b.width, b.height) > grid) return false;
  if (Math.min(b.width, b.height) < 2) return false;
  return area(p) >= grid * grid * 0.28;
}

/** 기준 도형 하나 만들기 (모눈점 k 개를 골라 가운데를 중심으로 빙 둘러 이음) */
export function makeTargetPolygon(cfg: NonNullable<LevelConfig["polygon"]>, rng: Rng): Poly | null {
  for (let attempt = 0; attempt < 30000; attempt++) {
    const grid = randInt(rng, cfg.grid[0], cfg.grid[1]);
    const k = randInt(rng, cfg.vertices[0], cfg.vertices[1]);
    const seen = new Set<string>();
    const pts: Pt[] = [];
    while (pts.length < k) {
      const p = { x: randInt(rng, 0, grid), y: randInt(rng, 0, grid) };
      const key = `${p.x},${p.y}`;
      if (seen.has(key)) continue;
      seen.add(key);
      pts.push(p);
    }
    const cx = pts.reduce((s, p) => s + p.x, 0) / k + (rng() - 0.5) * 0.3;
    const cy = pts.reduce((s, p) => s + p.y, 0) / k + (rng() - 0.5) * 0.3;
    const sorted = pts
      .map((p) => ({ p, a: Math.atan2(p.y - cy, p.x - cx) }))
      .sort((a, b) => a.a - b.a)
      .map((o) => o.p);
    const poly = normalize(sorted);
    if (poly.length !== k) continue;
    if (!looksGood(poly, grid, cfg.minAngle)) continue;
    const b = bbox(poly);
    if (Math.max(b.width, b.height) < grid) continue; // 모눈을 넉넉히 쓰는 도형만
    if (axisEdgeRatio(poly) < 0.4) continue; // 가로·세로 변이 어느 정도 있어야 교과서 도형처럼 보임
    const cc = concaveCount(poly);
    if (cc < cfg.concave[0] || cc > cfg.concave[1]) continue;
    if (!isChiral(poly) || rotationalSymmetry(poly) !== 1) continue;
    return poly;
  }
  return null;
}

const DIRS: Pt[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
  { x: 1, y: 1 },
  { x: -1, y: -1 },
  { x: 1, y: -1 },
  { x: -1, y: 1 },
];

/** 꼭짓점 하나를 한 칸 옮긴 도형들 */
function nudges(p: Poly, grid: number, minAngle: number): Poly[] {
  const out: Poly[] = [];
  for (let i = 0; i < p.length; i++)
    for (const d of DIRS) {
      const q = p.map((v, j) => (j === i ? { x: v.x + d.x, y: v.y + d.y } : v));
      const n = normalize(q);
      if (n.length !== p.length) continue; // 꼭짓점이 사라지거나(일직선) 모양이 망가지면 제외
      if (!looksGood(n, grid, minAngle)) continue;
      out.push(n);
    }
  return out;
}

const sameBox = (a: Poly, b: Poly) => {
  const A = bbox(a);
  const B = bbox(b);
  return (A.width === B.width && A.height === B.height) || (A.width === B.height && A.height === B.width);
};

function makeDistractor(
  kind: DistractorKind,
  target: Poly,
  grid: number,
  minAngle: number,
  taken: Poly[],
  rng: Rng,
): Poly | null {
  const fresh = (c: Poly) => !taken.some((t) => isSameByRotation(t, c));
  const mirror = mirrorPoly(target);

  if (kind === "mirror") return fresh(mirror) ? mirror : null;

  const base = kind === "mirrorTwin" ? mirror : target;
  let pool = nudges(base, grid, minAngle).filter(
    (c) => !isSameByRotation(c, target) && !isSameByRotation(c, mirror) && fresh(c),
  );
  if (kind === "nearOutline" || kind === "twin" || kind === "mirrorTwin") pool = pool.filter((c) => sameBox(c, base));
  if (kind === "twin" || kind === "mirrorTwin") {
    pool = pool.filter((c) => concaveCount(c) === concaveCount(base) && Math.abs(area(c) - area(base)) <= 1);
  }
  return pool.length ? pick(rng, pool) : null;
}

/** 한 Round 퍼즐 */
export function createPolygonRoundPuzzle(
  cfg: LevelConfig,
  round: number,
  rng: Rng = Math.random,
  rotationDuration = 700,
): RotatePolygonPuzzle {
  const P = cfg.polygon;
  if (!P) throw new Error(`[Rotate Lab] Level ${cfg.level}: 평면도형 설정이 없음`);

  for (let attempt = 0; attempt < 200; attempt++) {
    const target = makeTargetPolygon(P, rng);
    if (!target) break;
    const grid = Math.max(bbox(target).width, bbox(target).height);

    const taken: Poly[] = [target];
    const wrongs: { poly: Poly; kind: DistractorKind }[] = [];
    for (const kind of P.distractors) {
      const d = makeDistractor(kind, target, grid, P.minAngle, taken, rng);
      if (!d) break;
      taken.push(d);
      wrongs.push({ poly: d, kind });
    }
    if (wrongs.length !== 3) continue;

    const targetStartRotation = randInt(rng, 0, 3) as Quarter;
    const seq = makeRotationSequence(cfg, rng);
    const finalQ = finalRotation(targetStartRotation, seq);

    const quarters: Quarter[] = [0, 1, 2, 3];
    const correctRot = cfg.allowSameOrientation
      ? pick(rng, quarters)
      : pick(rng, quarters.filter((q) => q !== finalQ));

    const ids = shuffle(rng, CHOICE_IDS);
    const choices: PolygonChoice[] = [
      { choiceId: ids[0], poly: target, rotation: correctRot, kind: "correct" as const },
      ...wrongs.map((w, i): PolygonChoice => ({
        choiceId: ids[i + 1],
        poly: w.poly,
        rotation: pick(rng, quarters),
        kind: w.kind,
      })),
    ].sort((a, b) => a.choiceId.localeCompare(b.choiceId));

    const puzzle: RotatePolygonPuzzle = {
      kind: "polygon",
      levelId: cfg.level,
      round,
      grid,
      showGrid: P.showGrid,
      targetPoly: target,
      targetStartRotation,
      targetRotationSequence: seq,
      rotationDuration,
      choices,
      correctChoiceId: ids[0],
      difficultyTags: cfg.difficultyTags,
    };
    if (validatePolygonPuzzle(puzzle).length === 0) return puzzle;
  }
  throw new Error(`[Rotate Lab] Level ${cfg.level}: 평면도형 퍼즐을 만들지 못함 (설정을 확인하세요)`);
}

export function createPolygonLevelPuzzles(
  cfg: LevelConfig,
  rounds: number,
  rng: Rng = Math.random,
  rotationDuration = 700,
): RotatePolygonPuzzle[] {
  const out: RotatePolygonPuzzle[] = [];
  const used = new Set<string>();
  for (let r = 1; r <= rounds; r++) {
    // 한 Level 안에서 같은 기준 도형이 두 번 나오지 않게
    let p = createPolygonRoundPuzzle(cfg, r, rng, rotationDuration);
    for (let i = 0; i < 20 && used.has(polyKey(p.targetPoly)); i++) p = createPolygonRoundPuzzle(cfg, r, rng, rotationDuration);
    used.add(polyKey(p.targetPoly));
    out.push(p);
  }
  return out;
}

/** 정답 판정 — 카드의 kind 값은 믿지 않고 도형으로 직접 확인 */
export function isCorrectPolygonChoice(p: RotatePolygonPuzzle, c: PolygonChoice): boolean {
  return isSameByRotation(p.targetPoly, c.poly);
}

/** 퍼즐 검증. 문제가 없으면 빈 배열 */
export function validatePolygonPuzzle(p: RotatePolygonPuzzle): string[] {
  const where = `[Rotate Lab L${p.levelId}-R${p.round}]`;
  const errors: string[] = [];
  const err = (m: string) => errors.push(`${where} ${m}`);
  if (p.choices.length !== 4) err("선택지가 4개가 아님");
  if (!isSimple(p.targetPoly)) err("기준 도형의 변이 엇갈림");
  if (!isChiral(p.targetPoly)) err("기준 도형을 뒤집어도 같은 모양 (대칭 도형)");
  const correct = p.choices.filter((c) => isCorrectPolygonChoice(p, c));
  if (correct.length !== 1) err(`정답이 ${correct.length}개`);
  else if (correct[0].choiceId !== p.correctChoiceId) err("correctChoiceId 가 실제 정답과 다름");
  for (let i = 0; i < p.choices.length; i++)
    for (let j = i + 1; j < p.choices.length; j++)
      if (isSameByRotation(p.choices[i].poly, p.choices[j].poly))
        err(`${p.choices[i].choiceId} 와 ${p.choices[j].choiceId} 가 같은 모양`);
  for (const c of p.choices) if (!isSimple(c.poly)) err(`${c.choiceId} 의 변이 엇갈림`);
  if (p.targetRotationSequence.length === 0) err("회전 시퀀스가 비어 있음");
  return errors;
}

/** 힌트: 덜 닮은 오답부터 치우는 순서 */
export function polygonEliminationOrder(p: RotatePolygonPuzzle): string[] {
  return p.choices
    .filter((c) => c.choiceId !== p.correctChoiceId)
    .map((c) => ({ id: c.choiceId, sim: overlapSimilarity(p.targetPoly, c.poly) }))
    .sort((a, b) => a.sim - b.sim)
    .map((x) => x.id);
}

/** 카드·장치에 그릴 때: q 만큼 돌린 도형 */
export const polygonAt = (p: Poly, q: Quarter) => rotatePoly(p, q);
