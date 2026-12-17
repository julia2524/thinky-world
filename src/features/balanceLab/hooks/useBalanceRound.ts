import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing } from "react-native";

import type { BalancePuzzle, Piece } from "../types/balanceLab.types";
import { SLOTS, tiltDegrees, torque } from "../engine/physics";
import { blTiming } from "../theme/balanceLabTheme";
import { haptic } from "../../../utils/haptics";
import { playSfx } from "../../../services/sfx";

type Options = {
  onRoundCleared: () => void;
  onInteractionStart?: () => void;
};

/** 움직일 수 있는 조각의 자리: 칸 번호, 또는 null = 트레이 */
export type Locations = Record<string, number | null>;

/**
 * 한 라운드 진행: 놓기 · 옮기기 · 시소 기울기 · 판정 · 힌트 · 완성 연출.
 * 틀려도 벌점 없음 — 시소가 기운 채로 있고, 몇 번이든 다시 놓는다.
 */
export function useBalanceRound(puzzle: BalancePuzzle, { onRoundCleared, onInteractionStart }: Options) {
  /** 아이가 움직일 수 있는 조각: 트레이 조각 + (한 개 옮기기) 자물쇠 없는 조각 */
  const movable = useMemo(() => {
    const fromBoard = puzzle.type === "move" ? puzzle.placed.filter((p) => !p.locked) : [];
    return [...puzzle.tray.map((piece) => ({ piece, home: null as number | null })), ...fromBoard.map((p) => ({ piece: p.piece, home: p.slot as number | null }))];
  }, [puzzle]);
  /** 움직이지 않는 조각 (자물쇠 · 상자 · 예측·짝·자리 문제의 조각) */
  const fixed = useMemo(() => (puzzle.type === "move" ? puzzle.placed.filter((p) => p.locked) : puzzle.placed), [puzzle]);

  const [loc, setLoc] = useState<Locations>(() => Object.fromEntries(movable.map((m) => [m.piece.id, m.home])));
  const locRef = useRef(loc);

  const boardFor = useCallback(
    (l: Locations) => {
      const b = new Map<number, Piece>(fixed.map((p) => [p.slot, p.piece]));
      for (const m of movable) {
        const s = l[m.piece.id];
        if (s !== null && s !== undefined) b.set(s, m.piece);
      }
      return b;
    },
    [fixed, movable],
  );

  const predictMode = puzzle.type === "predict";
  /** 예측 문제는 받침으로 시소를 붙잡아 두었다가 고르면 놓아 준다 */
  const startDeg = predictMode ? 0 : tiltDegrees(torque(boardFor(loc)));
  const angle = useRef(new Animated.Value(startDeg)).current;
  const angleTarget = useRef(startDeg);
  const solved = useRef(new Animated.Value(0)).current;
  const [phase, setPhase] = useState<"play" | "reveal" | "solved">("play");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [held, setHeld] = useState(predictMode);

  const [glowSlots, setGlowSlots] = useState<number[]>([]);
  const [glowPieces, setGlowPieces] = useState<string[]>([]);
  const [glowButton, setGlowButton] = useState<-1 | 1 | null>(null);
  const [showDistance, setShowDistance] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  const cb = useRef({ onRoundCleared, onInteractionStart });
  cb.current = { onRoundCleared, onInteractionStart };

  const tiltTo = useCallback(
    (deg: number) => {
      angleTarget.current = deg;
      Animated.spring(angle, { toValue: deg, friction: blTiming.tiltFriction, tension: blTiming.tiltTension, useNativeDriver: true }).start();
    },
    [angle],
  );

  const solve = useCallback(() => {
    if (phaseRef.current === "solved") return;
    phaseRef.current = "solved";
    setPhase("solved");
    setGlowSlots([]);
    setGlowPieces([]);
    setGlowButton(null);
    setShowDistance(false);
    haptic.correct();
    playSfx("correct");
    tiltTo(0);
    Animated.timing(solved, { toValue: 1, duration: 1300, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    later(() => cb.current.onRoundCleared(), blTiming.solvedHoldMs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved, tiltTo]);

  /** 이 칸에 놓을 수 있는가 */
  const canDrop = useCallback(
    (pieceId: string, slot: number) => {
      if (slot < 0 || slot >= SLOTS || puzzle.blocked.includes(slot)) return false;
      if (puzzle.targets && !puzzle.targets.includes(slot)) return false;
      if (fixed.some((p) => p.slot === slot)) return false;
      return !Object.entries(locRef.current).some(([id, s]) => id !== pieceId && s === slot);
    },
    [puzzle, fixed],
  );

  const grab = useCallback(() => {
    if (phaseRef.current === "solved") return;
    cb.current.onInteractionStart?.();
    haptic.tap();
    playSfx("pick");
  }, []);

  /** 조각을 칸(또는 트레이 null)으로 옮긴 뒤: 시소를 다시 기울이고 판정 */
  const moveTo = useCallback(
    (pieceId: string, slot: number | null) => {
      const next = { ...locRef.current, [pieceId]: slot };
      locRef.current = next;
      setLoc(next);
      setGlowPieces([]);
      setGlowSlots([]);
      haptic.place();
      playSfx("seesaw");
      const t = torque(boardFor(next));
      tiltTo(tiltDegrees(t));
      const trayAllPlaced = puzzle.tray.every((p) => next[p.id] !== null && next[p.id] !== undefined);
      const targetsFilled = (puzzle.targets ?? []).every((s) => Object.values(next).includes(s));
      const ok =
        t === 0 &&
        (puzzle.type === "move"
          ? true
          : puzzle.type === "match"
            ? targetsFilled
            : trayAllPlaced);
      if (ok) later(solve, 350);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [boardFor, puzzle, tiltTo, solve],
  );

  /** 예측: 내려갈 쪽을 고름 */
  const predict = useCallback(
    (side: -1 | 1) => {
      if (phaseRef.current !== "play" || !predictMode) return;
      cb.current.onInteractionStart?.();
      setHeld(false);
      setGlowButton(null);
      const real = tiltDegrees(torque(boardFor(locRef.current)));
      tiltTo(real);
      if (side === puzzle.predictAnswer) {
        later(solve, 700);
        return;
      }
      // 틀림: 실제 결과를 보여 준 뒤 다시 붙잡아서 다시 고를 수 있게 (벌점 없음)
      haptic.wrong();
      playSfx("wrong");
      phaseRef.current = "reveal";
      setPhase("reveal");
      later(() => {
        tiltTo(0);
        setHeld(true);
        phaseRef.current = "play";
        setPhase("play");
      }, blTiming.revealMs);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [predictMode, puzzle, boardFor, tiltTo, solve],
  );

  /**
   * 힌트 (level 은 1부터)
   *  1 관찰: 시소 위 조각들을 금빛으로 (예측은 양쪽, 아니면 내려간 쪽)
   *  2 관계: 거리 눈금을 크게 보여 줌
   *  3 행동: 정답 배치 하나에서 조각 하나와 그 칸을 알려 줌 (예측은 정답 버튼)
   */
  const showHint = useCallback(
    (level: number): boolean => {
      if (phaseRef.current !== "play") return false;
      const board = boardFor(locRef.current);
      if (level <= 1) {
        const t = torque(board);
        const ids = [...board.entries()].filter(([s]) => predictMode || t === 0 || Math.sign(s - 3.5) === Math.sign(t)).map(([, p]) => p.id);
        setGlowPieces(ids);
        later(() => setGlowPieces([]), blTiming.hintGlowMs);
        haptic.place();
        playSfx("popup");
        return true;
      }
      if (level === 2) {
        setShowDistance(true);
        later(() => setShowDistance(false), blTiming.hintGlowMs);
        haptic.place();
        playSfx("popup");
        return true;
      }
      if (predictMode) {
        setGlowButton(puzzle.predictAnswer ?? null);
        haptic.place();
        playSfx("popup");
        return true;
      }
      // 아직 정답 자리에 있지 않은 조각 하나
      const entry = Object.entries(puzzle.solution).find(([id, s]) => locRef.current[id] !== s);
      if (!entry) return false;
      setGlowPieces([entry[0]]);
      setGlowSlots([entry[1]]);
      haptic.place();
      playSfx("popup");
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [boardFor, predictMode, puzzle],
  );

  return {
    movable,
    fixed,
    loc,
    angle,
    angleTarget,
    solved,
    phase,
    held,
    glowSlots,
    glowPieces,
    glowButton,
    showDistance,
    canDrop,
    grab,
    moveTo,
    predict,
    showHint,
  };
}
