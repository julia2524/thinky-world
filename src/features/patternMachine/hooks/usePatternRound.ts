import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Easing } from "react-native";

import type { PatternPuzzle } from "../types/patternMachine.types";
import { canPlace, openSlots, suggestion, type Placed } from "../engine";
import { pmTiming } from "../theme/patternMachineTheme";
import { haptic } from "../../../utils/haptics";
import { playSfx } from "../../../services/sfx";

type Options = {
  onRoundCleared: () => void;
  onInteractionStart?: () => void;
};

/**
 * 한 라운드 진행: 놓기 · 판정 · 힌트 · 완성 연출.
 * 맞는 조각만 판에 남으므로 되돌리기는 없다 (틀린 조각은 흔들리고 트레이로 돌아감, 벌점 없음).
 */
export function usePatternRound(puzzle: PatternPuzzle, { onRoundCleared, onInteractionStart }: Options) {
  const [placed, setPlaced] = useState<Placed>({});
  const placedRef = useRef<Placed>({});
  const [eliminated, setEliminated] = useState<string[]>([]);
  const eliminatedRef = useRef<string[]>([]);
  const [hintCells, setHintCells] = useState<number[]>([]);
  const [suggested, setSuggested] = useState<{ itemId: string; slot: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [shakes, setShakes] = useState<Record<number, number>>({});
  const [solvedFlag, setSolvedFlag] = useState(false);
  const solvedRef = useRef(false);
  const solved = useRef(new Animated.Value(0)).current;

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const cb = useRef({ onRoundCleared, onInteractionStart });
  cb.current = { onRoundCleared, onInteractionStart };

  /** 조각을 놓으려는 칸 (놓으면 판정) */
  const pending = useRef<Record<string, number>>({});

  const grab = useCallback((itemId: string) => {
    if (solvedRef.current) return;
    cb.current.onInteractionStart?.();
    haptic.tap();
    playSfx("pick");
    void itemId;
  }, []);

  /** slot 에 놓으면 맞는가 — 맞으면 true (그 뒤 settle 에서 판에 들어감) */
  const tryDrop = useCallback(
    (itemId: string, slot: number | null): "ok" | "wrong" | "none" => {
      if (solvedRef.current || slot === null) return "none";
      if (canPlace(puzzle, placedRef.current, slot, itemId)) {
        pending.current[itemId] = slot;
        return "ok";
      }
      haptic.wrong();
      playSfx("wrong");
      return "wrong";
    },
    [puzzle],
  );

  const solve = useCallback(() => {
    if (solvedRef.current) return;
    solvedRef.current = true;
    setSolvedFlag(true);
    setHintCells([]);
    setSuggested(null);
    setSelected(null);
    haptic.correct();
    playSfx("correct");
    Animated.timing(solved, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    later(() => cb.current.onRoundCleared(), pmTiming.solvedHoldMs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  /** 조각이 칸에 다 들어간 순간 */
  const settle = useCallback(
    (itemId: string) => {
      const slot = pending.current[itemId];
      if (slot === undefined) return;
      delete pending.current[itemId];
      const next = { ...placedRef.current, [slot]: itemId };
      placedRef.current = next;
      setPlaced(next);
      setSuggested(null);
      setSelected(null);
      haptic.place();
      playSfx("machine"); // 보석이 칸에 들어감: 톱니 "찰칵"
      if (openSlots(puzzle, next).length === 0) solve();
    },
    [puzzle, solve],
  );

  /** 틀린 조각 고치기: 판의 칸을 톡 */
  const tapCell = useCallback(
    (i: number) => {
      if (solvedRef.current || puzzle.mode !== "fix") return;
      cb.current.onInteractionStart?.();
      if (i === puzzle.wrongIndex) {
        setSelected(i);
        haptic.tap();
        playSfx("pick");
      } else {
        setShakes((s) => ({ ...s, [i]: (s[i] ?? 0) + 1 }));
        haptic.wrong();
        playSfx("wrong");
      }
    },
    [puzzle],
  );

  /**
   * 힌트 (level 은 1부터)
   *  1: 규칙이 드러나는 칸을 금빛으로 (잠깐)
   *  2: 덜 닮은 오답 하나를 치움
   *  3~: 맞는 조각과 놓을 칸을 알려 줌 (틀린 조각 고치기는 틀린 칸도)
   */
  const showHint = useCallback(
    (level: number): boolean => {
      if (solvedRef.current) return false;
      if (level <= 1) {
        setHintCells(puzzle.hintCells);
        later(() => setHintCells([]), pmTiming.hintGlowMs);
        haptic.place();
        playSfx("popup");
        return true;
      }
      if (level === 2) {
        const used = new Set(Object.values(placedRef.current));
        const next = puzzle.eliminationOrder.find((id) => !eliminatedRef.current.includes(id) && !used.has(id));
        if (next) {
          eliminatedRef.current = [...eliminatedRef.current, next];
          setEliminated(eliminatedRef.current);
          haptic.place();
          playSfx("popup");
          return true;
        }
      }
      const s = suggestion(puzzle, placedRef.current, eliminatedRef.current);
      if (!s) return false;
      setSuggested(s);
      if (puzzle.mode === "fix") setSelected(puzzle.wrongIndex ?? null);
      haptic.place();
      playSfx("popup");
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [puzzle],
  );

  return {
    placed,
    eliminated,
    hintCells,
    suggested,
    selected,
    shakes,
    solved,
    isSolved: solvedFlag,
    grab,
    tryDrop,
    settle,
    tapCell,
    showHint,
  };
}
