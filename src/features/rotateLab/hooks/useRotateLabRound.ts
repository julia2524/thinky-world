import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Easing } from "react-native";

import type { AnyRotatePuzzle } from "../types/rotateLab.types";
import { rlTiming } from "../theme/rotateLabTheme";
import { PLAY_ONCE_UNTIL_LEVEL } from "../stages/levelConfigs";
import { haptic } from "../../../utils/haptics";
import { playSfx } from "../../../services/sfx";

/**
 * 한 Round 의 상태 머신 (지침서 §6).
 *
 * 기준 도형은 "돌고 → 쉬고"를 정답이 들어갈 때까지 계속 반복한다 (카드는 처음부터 잡을 수 있음).
 *
 *  ready → rotating → observing ⇄ dragging → (checking) → wrong → observing
 *                                                       ↘ correct → solved → onRoundCleared
 *
 * - 카드는 처음부터 바로 잡을 수 있다 (회전하는 동안에도). 잠금이 필요하면 unlocked 초기값을 false 로.
 * - 정답이 들어간 뒤(correct·solved)에는 어떤 카드도 끌 수 없다.
 * - 동시에 한 장만 끈다 (dragging 중에는 다른 카드가 잡히지 않음).
 */
export type RotatePhase =
  | "ready"
  | "rotating"
  | "observing"
  | "dragging"
  | "wrong"
  | "correct"
  | "solved";

type Options = {
  onRoundCleared: () => void;
  onInteractionStart?: () => void;
  /** 이 카드가 정답인가 (블록: 엔진 회전 판정 · 사물 이미지: 기준 그림 카드인지) */
  judge: (choiceId: string) => boolean;
  /** 힌트로 치울 오답 순서 (덜 닮은 것부터) */
  eliminationOrder: string[];
};

export function useRotateLabRound(
  puzzle: AnyRotatePuzzle,
  { onRoundCleared, onInteractionStart, judge, eliminationOrder }: Options,
) {
  const [phase, setPhaseState] = useState<RotatePhase>("ready");
  const phaseRef = useRef<RotatePhase>("ready");
  const setPhase = (p: RotatePhase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };

  // 카드 잠금 여부. 지금은 처음부터 바로 잡을 수 있게 true 로 시작한다.
  // (첫 바퀴 회전을 다 본 뒤에만 잡게 하려면 두 값을 false 로 바꾸면 됨)
  const [unlocked, setUnlockedState] = useState(true);
  const unlockedRef = useRef(true);
  const unlock = () => {
    unlockedRef.current = true;
    setUnlockedState(true);
  };

  const [eliminated, setEliminatedState] = useState<string[]>([]);
  const eliminatedRef = useRef<string[]>([]);
  const [placedId, setPlacedId] = useState<string | null>(null);

  // 기준 도형은 처음 방향으로 그려 두고, 이 각도(도)만큼 돌린다
  const angle = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  /** 0 = 장치 속 기준 도형이 그림자, 1 = 정답 보석으로 채워짐 */
  const reveal = useRef(new Animated.Value(0)).current;

  const running = useRef<Animated.CompositeAnimation | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const callbacks = useRef({ onRoundCleared, onInteractionStart, judge, eliminationOrder });
  callbacks.current = { onRoundCleared, onInteractionStart, judge, eliminationOrder };

  // 반복 회전: 다시 시작하거나 멈추면 번호가 바뀌어 이전 반복은 스스로 끝남
  const loopToken = useRef(0);
  const degRef = useRef(0);

  const stopLoop = () => {
    loopToken.current += 1;
    running.current?.stop();
  };

  /**
   * 회전 시퀀스를 처음 방향에서 시작해 "돌고 → 쉬고"를 계속 반복한다.
   * 정답이 들어갈 때까지 같은 박자로 계속 돈다.
   * 단, PLAY_ONCE_UNTIL_LEVEL 이하 레벨은 90°씩 4번(한 바퀴) 돌고 멈춘다.
   */
  const playRotation = useCallback(
    (leadMs: number) => {
      stopLoop();
      const token = loopToken.current;
      angle.setValue(0);
      degRef.current = 0;
      // 이미 카드가 풀린 뒤(힌트로 다시 보기)에는 카드를 다시 잠그지 않는다
      if (!unlockedRef.current) {
        setPhase(leadMs > 0 ? "ready" : "rotating");
        if (leadMs > 0) later(() => phaseRef.current === "ready" && setPhase("rotating"), leadMs);
      }

      const playOnce = puzzle.levelId <= PLAY_ONCE_UNTIL_LEVEL;
      let firstCycle = true;
      const cycle = (delayMs: number) => {
        if (token !== loopToken.current) return;
        // 같은 방향을 가리키는 작은 각도로 바꿔 둔다 (숫자가 계속 커지지 않게, 화면 변화 없음)
        let deg = ((degRef.current % 360) + 360) % 360;
        angle.setValue(deg);

        const steps: Animated.CompositeAnimation[] = [Animated.delay(delayMs)];
        // 낮은 레벨: 90°씩 4번 = 딱 한 바퀴 돌고 멈춤
        const sequence = playOnce ? [1, 1, 1, 1] : puzzle.targetRotationSequence;
        sequence.forEach((step, i) => {
          deg += step * 90;
          if (i > 0) steps.push(Animated.delay(rlTiming.pauseMs));
          steps.push(
            Animated.timing(angle, {
              toValue: deg,
              duration: puzzle.rotationDuration * (Math.abs(step) === 2 ? rlTiming.halfTurnFactor : 1),
              easing: Easing.inOut(Easing.cubic),
              useNativeDriver: true,
            }),
          );
        });

        const anim = Animated.sequence(steps);
        running.current = anim;
        anim.start(({ finished }) => {
          if (!finished || token !== loopToken.current) return;
          degRef.current = deg;
          if (firstCycle) {
            firstCycle = false;
            // (잠금을 쓰는 경우) 첫 바퀴를 다 본 뒤 카드 활성화
            if (!unlockedRef.current) unlock();
            if (phaseRef.current === "ready" || phaseRef.current === "rotating") setPhase("observing");
          }
          // 낮은 레벨은 한 바퀴만 돌고 멈춰 둔다
          if (playOnce) return;
          cycle(rlTiming.loopPauseMs);
        });
      };
      cycle(leadMs);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [puzzle],
  );

  useEffect(() => {
    playRotation(rlTiming.readyMs);
    const list = timers.current;
    return () => {
      stopLoop();
      list.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playRotation]);

  /** 끌 수 있는 상태: 잠금 해제 · 다른 카드를 끄는 중이 아님 · 정답 전 (처음부터, 오답 직후에도 바로 잡을 수 있음) */
  const canDrag =
    unlocked && phase !== "dragging" && phase !== "correct" && phase !== "solved";

  const grab = useCallback(() => {
    const p = phaseRef.current;
    if (!unlockedRef.current || p === "dragging" || p === "correct" || p === "solved") return;
    setPhase("dragging");
    haptic.tap();
    playSfx("pick");
    callbacks.current.onInteractionStart?.();
  }, []);

  /** 장치에 꽂았을 때: 정답이면 true */
  const submit = useCallback(
    (choiceId: string): boolean => {
      if (phaseRef.current !== "dragging") return false;
      if (callbacks.current.judge(choiceId)) {
        setPhase("correct"); // 이 순간부터 다른 카드는 잡히지 않음
        haptic.correct();
        playSfx("correct");
        return true;
      }
      setPhase("wrong");
      haptic.wrong();
      playSfx("wrong");
      later(() => phaseRef.current === "wrong" && setPhase("observing"), 420);
      return false;
    },
    [],
  );

  /** 장치 밖에 놓음 → 그냥 제자리 */
  const cancel = useCallback(() => {
    if (phaseRef.current === "dragging") setPhase("observing");
  }, []);

  /** 정답 카드가 장치 안으로 들어간 뒤: 장치가 빛나고 다음 Round 로 */
  const settle = useCallback(
    (choiceId: string) => {
      setPlacedId(choiceId);
      // 회전을 멈추고 가장 가까운 90° 방향에 반듯하게 정지
      stopLoop();
      angle.stopAnimation((v) => {
        Animated.timing(angle, {
          toValue: Math.round(v / 90) * 90,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }).start();
      });
      Animated.parallel([
        // 그림자 자리에 보석이 촥 채워짐
        Animated.timing(reveal, { toValue: 1, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(glow, { toValue: 1, duration: 260, useNativeDriver: true }),
          Animated.timing(glow, { toValue: 0.35, duration: 700, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.spring(pop, { toValue: 1.12, friction: 4, useNativeDriver: true }),
          Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }),
        ]),
      ]).start();
      setPhase("solved");
      later(() => callbacks.current.onRoundCleared(), rlTiming.solvedHoldMs);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [glow, pop, angle, reveal],
  );

  /**
   * 힌트 (level 은 1부터).
   *  1회: 회전을 처음부터 다시 보여 줌
   *  2회 이후: 가장 덜 닮은 오답부터 한 장씩 치움 (오답이 1장 남으면 다시 회전 보여 주기)
   * 카드를 볼 수 있는 상태가 아니면 false (별 감소 없음)
   */
  const showHint = useCallback(
    (level: number): boolean => {
      const p = phaseRef.current;
      if (!unlockedRef.current || p === "dragging" || p === "correct" || p === "solved") return false;
      if (level <= 1) {
        playRotation(250);
        return true;
      }
      const order = callbacks.current.eliminationOrder;
      const remaining = order.filter((id) => !eliminatedRef.current.includes(id));
      if (remaining.length > 1) {
        eliminatedRef.current = [...eliminatedRef.current, remaining[0]];
        setEliminatedState(eliminatedRef.current);
      } else {
        playRotation(250);
      }
      return true;
    },
    [puzzle, playRotation],
  );

  return {
    phase,
    unlocked,
    canDrag,
    eliminated,
    placedId,
    angle,
    glow,
    pop,
    reveal,
    grab,
    submit,
    cancel,
    settle,
    showHint,
  };
}
