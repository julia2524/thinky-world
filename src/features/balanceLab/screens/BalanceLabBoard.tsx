import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from "react-native";

import type { GameBoardHandle, GameBoardProps } from "../../gameBoardTypes";
import type { BalancePuzzle } from "../types/balanceLab.types";
import { createLevelPuzzles } from "../engine/generator";
import { getLevelSpec, ROUNDS_PER_LEVEL } from "../stages/levelConfigs";
import { introFor } from "../stages/guideTexts";
import { LAB_BACKGROUNDS } from "../theme/balanceLabAssets";
import { BalanceLabRound, type BalanceLabRoundHandle } from "./BalanceLabRound";

/**
 * Balance Lab GameBoard (GameScreen 이 알고 있는 유일한 진입점).
 * - stageNumber(1~25) = Level. 한 Level 은 3 Round, 3 Round 를 모두 풀었을 때만 onSolved.
 * - 문제는 들어올 때마다 엔진이 새로 만든다 (다시하기 = 새 문제).
 * - 되돌리기 없음: 놓은 콩은 언제든 다시 끌어 옮기거나 트레이로 돌려놓는다.
 */
export const BalanceLabBoard = forwardRef<GameBoardHandle, GameBoardProps>(function BalanceLabBoard(
  { stageNumber, onSolved, onUndoAvailableChange, onInteractionStart, onRoundChange, titleCenterX, onGuideMessage, onBackgroundChange },
  ref,
) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [round, setRound] = useState(1);
  const roundRef = useRef<BalanceLabRoundHandle>(null);
  const solvedCalled = useRef(false);

  const [puzzles] = useState<BalancePuzzle[]>(() => {
    try {
      return createLevelPuzzles(getLevelSpec(stageNumber), ROUNDS_PER_LEVEL);
    } catch (e) {
      console.error(e);
      return createLevelPuzzles(getLevelSpec(1), ROUNDS_PER_LEVEL);
    }
  });
  const puzzle = puzzles[Math.min(round, puzzles.length) - 1];

  const [screenShift, setScreenShift] = useState(0);
  const rootRef = useRef<React.ComponentRef<typeof View>>(null);
  const { width: windowWidth } = useWindowDimensions();
  const measureShift = useCallback(() => {
    rootRef.current?.measureInWindow((x, _y, w) => {
      if (!w) return;
      const target = titleCenterX ?? windowWidth / 2;
      const shift = Math.round(target - (x + w / 2));
      setScreenShift((prev) => (Math.abs(prev - shift) < 1 ? prev : shift));
    });
  }, [windowWidth, titleCenterX]);
  useEffect(() => {
    measureShift();
  }, [measureShift]);

  useImperativeHandle(
    ref,
    () => ({
      undo: () => {},
      showHint: (level) => roundRef.current?.showHint(level) ?? false,
      setTestRound: (r: number) => {
        solvedCalled.current = false;
        setRound(r);
      },
    }),
    [],
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((prev) =>
      prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1
        ? prev
        : { width: Math.floor(width), height: Math.floor(height) },
    );
    measureShift();
  };

  const handleRoundCleared = useCallback(() => {
    if (round < ROUNDS_PER_LEVEL) {
      setRound((r) => r + 1);
      return;
    }
    if (solvedCalled.current) return;
    solvedCalled.current = true;
    onSolved();
  }, [round, onSolved]);

  useEffect(() => {
    onUndoAvailableChange?.(false);
    onRoundChange?.(round);
  }, [round, onUndoAvailableChange, onRoundChange]);

  // 라운드마다 여우가 "이번에 할 일"을 알려 준다 (규칙은 말하지 않음)
  useEffect(() => {
    onGuideMessage?.(introFor(puzzle));
  }, [puzzle, onGuideMessage]);

  // 연구실마다 배경이 바뀐다 (나가면 기본 배경으로)
  useEffect(() => {
    onBackgroundChange?.(LAB_BACKGROUNDS[puzzle.lab]);
  }, [puzzle.lab, onBackgroundChange]);
  useEffect(() => () => onBackgroundChange?.(null), [onBackgroundChange]);

  return (
    <View ref={rootRef} style={styles.root} onLayout={handleLayout}>
      {size && size.width > 0 && size.height > 0 && (
        <BalanceLabRound
          key={`${stageNumber}-${round}`}
          ref={roundRef}
          puzzle={puzzle}
          round={round}
          totalRounds={ROUNDS_PER_LEVEL}
          width={size.width}
          height={size.height}
          centerShift={screenShift}
          onRoundCleared={handleRoundCleared}
          onInteractionStart={onInteractionStart}
        />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, width: "100%", alignSelf: "stretch" },
});
