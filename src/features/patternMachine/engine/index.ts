import type { LevelSpec, PatternPuzzle } from "../types/patternMachine.types";
import { GENERATORS } from "./generators";
import type { Rng } from "./piece";
import { validatePuzzle } from "./validate";

export { canPlace, openSlots, isDropSlot, suggestion, type Placed } from "./judge";
export { validatePuzzle } from "./validate";

/** 한 라운드 문제. 검사를 통과할 때까지 다시 만든다 */
export function createRoundPuzzle(spec: LevelSpec, round: number, rng: Rng = Math.random): PatternPuzzle {
  const r = spec.rounds?.[round - 1];
  const type = r?.type ?? spec.type;
  const variant = r?.variant ?? spec.variant;
  const scene = r?.scene ?? spec.scene;
  let lastErrs: string[] = [];
  for (let attempt = 0; attempt < 300; attempt++) {
    const draft = GENERATORS[type](rng, variant);
    const puzzle: PatternPuzzle = { ...draft, levelId: spec.level, round, type, scene, difficultyTags: spec.tags };
    lastErrs = validatePuzzle(puzzle);
    if (lastErrs.length === 0) return puzzle;
  }
  throw new Error(`[Pattern Machine] Level ${spec.level} Round ${round}: 문제를 만들지 못함 — ${lastErrs.join(", ")}`);
}

/** 한 레벨의 라운드 문제들 (앞 라운드와 똑같은 판은 피함) */
export function createLevelPuzzles(spec: LevelSpec, rounds: number, rng: Rng = Math.random): PatternPuzzle[] {
  const out: PatternPuzzle[] = [];
  const seen = new Set<string>();
  for (let r = 1; r <= rounds; r++) {
    let p = createRoundPuzzle(spec, r, rng);
    for (let i = 0; i < 20 && seen.has(JSON.stringify(p.cells) + JSON.stringify(p.gardenFrames ?? [])); i++)
      p = createRoundPuzzle(spec, r, rng);
    seen.add(JSON.stringify(p.cells) + JSON.stringify(p.gardenFrames ?? []));
    out.push(p);
  }
  return out;
}
