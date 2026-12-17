import { useCallback, useEffect, useRef, useState } from "react";

import type { RoundConfig, Scramble, SlideMove } from "../types/slidingPuzzle.types";
import {
  applyMove,
  canMove,
  createSolved,
  emptyPos,
  isSolved,
} from "../engine/board";
import { createScramble, pushTrail, trailFromWalk } from "../engine/scramble";
import { findHintMove } from "../engine/hint";
import { timing } from "../theme/secretArchitectTheme";
import { haptic } from "../../../utils/haptics";
import { playSfx } from "../../../services/sfx";

/**
 * 한 Round 의 게임 상태.
 *
 *  preview  : 완성 그림을 보여 주며 START 레버를 기다림 (빈칸 없음)
 *  shuffling: 레버를 당긴 뒤 조각이 빠르게 섞이는 중 (조작 막힘)
 *  playing  : 아이가 조각을 미는 중
 *  solved   : 완성! (빈칸 조각이 다시 나타남)
 */
export type PuzzlePhase = "preview" | "shuffling" | "playing" | "solved";

export type HintState = { pos: number; level: number };

export function useSlidingPuzzle(config: RoundConfig) {
  const { size } = config;

  const [phase, setPhase] = useState<PuzzlePhase>("preview");
  const [tiles, setTiles] = useState<number[]>(() => createSolved(size));
  // 되돌리기 기록은 ref 에 두고, 화면 갱신용으로 개수만 state 로 둔다
  const historyRef = useRef<SlideMove[]>([]);
  const [historyLength, setHistoryLength] = useState(0);
  const [hint, setHint] = useState<HintState | null>(null);
  const [stepMs, setStepMs] = useState<number>(timing.moveMs);

  const trailRef = useRef<number[][]>([createSolved(size)]);
  const scrambleRef = useRef<Scramble | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // 최신 값 (콜백 안에서 사용)
  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // 섞을 배치를 미리 만들어 둔다 (4×4 는 계산이 조금 걸릴 수 있어 화면이 뜬 뒤에)
  useEffect(() => {
    const t = setTimeout(() => {
      if (!scrambleRef.current) scrambleRef.current = createScramble(config);
    }, 60);
    timers.current.push(t);
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, [config]);

  /** START 레버 → 섞기 연출 → 플레이 시작 */
  const startShuffle = useCallback(() => {
    if (phaseRef.current !== "preview") return;
    const scramble = scrambleRef.current ?? createScramble(config);
    scrambleRef.current = scramble;

    const { walk } = scramble;
    const total = timing.shuffleTotalMs[size] ?? 1200;
    const step = Math.min(
      timing.shuffleMaxStepMs,
      Math.max(timing.shuffleMinStepMs, Math.round(total / Math.max(1, walk.length))),
    );

    setHint(null);
    setStepMs(Math.round(step * 0.95));
    setPhase("shuffling");

    // 빈칸 조각이 먼저 쏙 빠진 뒤 섞이기 시작
    const lead = 150;
    walk.forEach((pos, i) => {
      const t = setTimeout(() => {
        setTiles((prev) => applyMove(prev, size, pos));
      }, lead + i * step);
      timers.current.push(t);
    });

    const done = setTimeout(() => {
      setTiles(scramble.state.slice()); // 최종 배치 확정
      trailRef.current = trailFromWalk(size, walk);
      historyRef.current = [];
      setHistoryLength(0);
      setStepMs(timing.moveMs);
      setPhase("playing");
    }, lead + walk.length * step + 40);
    timers.current.push(done);
  }, [config, size]);

  const commit = useCallback(
    (next: number[]) => {
      setTiles(next);
      trailRef.current = pushTrail(trailRef.current, next);
      setHint(null);
      if (isSolved(next)) {
        setPhase("solved");
        haptic.correct();
        playSfx("correct");
      }
    },
    [],
  );

  /** pos 의 조각을 민다. 움직일 수 없는 조각이면 아무 일도 없음 (false) */
  const tryMove = useCallback(
    (pos: number): boolean => {
      if (phaseRef.current !== "playing") return false;
      const cur = tilesRef.current;
      if (!canMove(cur, size, pos)) return false;
      const to = emptyPos(cur, size);
      const next = applyMove(cur, size, pos);
      tilesRef.current = next;
      historyRef.current.push({ from: pos, to });
      setHistoryLength(historyRef.current.length);
      haptic.tap();
      playSfx("slide");
      commit(next);
      return true;
    },
    [size, commit],
  );

  /** 마지막 이동 되돌리기 */
  const undo = useCallback(() => {
    if (phaseRef.current !== "playing") return;
    const last = historyRef.current.pop();
    if (!last) return;
    setHistoryLength(historyRef.current.length);
    // 방금 빈칸(last.to)으로 들어간 조각을 원래 자리(last.from, 지금 빈칸)로 되돌림
    const next = applyMove(tilesRef.current, size, last.to);
    tilesRef.current = next;
    commit(next);
  }, [size, commit]);

  /**
   * 힌트 (level 은 1부터, 쓸 때마다 커짐).
   * 반환값 true = 퍼즐 힌트를 보여 줌(별 감소) / false = 힌트로 세지 않음
   * 미리보기 중에는 START 레버만 반짝여 안내하고 false 를 돌려준다.
   */
  const showHint = useCallback(
    (level: number): boolean => {
      if (phaseRef.current === "preview") {
        setHint({ pos: -1, level });
        return false;
      }
      if (phaseRef.current !== "playing") return false;
      const pos = findHintMove(tilesRef.current, size, trailRef.current);
      if (pos === null) return false;
      setHint({ pos, level });
      return true;
    },
    [size],
  );

  return {
    phase,
    tiles,
    hint,
    stepMs,
    canUndo: phase === "playing" && historyLength > 0,
    startShuffle,
    tryMove,
    undo,
    showHint,
  };
}
