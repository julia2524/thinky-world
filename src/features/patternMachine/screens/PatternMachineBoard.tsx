import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from "react-native";

import type { GameBoardHandle, GameBoardProps } from "../../gameBoardTypes";
import type { PatternPuzzle } from "../types/patternMachine.types";
import { createLevelPuzzles } from "../engine";
import { getLevelSpec, ROUNDS_PER_LEVEL } from "../stages/levelConfigs";
import { SCENE_BACKGROUNDS } from "../theme/patternMachineAssets";
import { introFor } from "../stages/guideTexts";
import { PatternMachineRound, type PatternMachineRoundHandle } from "./PatternMachineRound";

/**
 * Pattern Machine GameBoard (GameScreen 이 알고 있는 유일한 진입점).
 *
 * - stageNumber(1~25) = Level. 한 Level 은 3 Round 이고, 3 Round 를 모두 풀었을 때만 onSolved.
 * - 문제는 들어올 때마다 엔진이 새로 만든다 (다시하기 = 새 문제).
 * - 맞는 조각만 판에 남으므로 되돌리기는 쓰지 않는다.
 */
export const PatternMachineBoard = forwardRef<GameBoardHandle, GameBoardProps>(function PatternMachineBoard(
  { stageNumber, onSolved, onUndoAvailableChange, onInteractionStart, onRoundChange, titleCenterX, onBackgroundChange, onGuideMessage },
  ref,
) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [round, setRound] = useState(1);
  const roundRef = useRef<PatternMachineRoundHandle>(null);
  const solvedCalled = useRef(false);

  const [puzzles] = useState<PatternPuzzle[]>(() => {
    try {
      return createLevelPuzzles(getLevelSpec(stageNumber), ROUNDS_PER_LEVEL);
    } catch (e) {
      // 난이도 표를 잘못 고쳐 문제를 못 만들어도 게임이 멈추지 않게 (개발 중에는 콘솔에 원인)
      console.error(e);
      return createLevelPuzzles(getLevelSpec(1), ROUNDS_PER_LEVEL);
    }
  });
  const puzzle = puzzles[Math.min(round, puzzles.length) - 1];

  // 판을 헤더 제목과 같은 세로선에 두기 위해 옮길 양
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

  // 장면마다 화면 전체 배경을 바꾼다 (나갈 때는 게임 기본 배경으로)
  useEffect(() => {
    onBackgroundChange?.(SCENE_BACKGROUNDS[puzzle.scene]);
  }, [puzzle.scene, onBackgroundChange]);
  useEffect(() => () => onBackgroundChange?.(null), [onBackgroundChange]);

  // 라운드마다 여우가 "이번 판에서 할 일"을 알려 준다 (25레벨 종합처럼 라운드마다 유형이 바뀌어도 헷갈리지 않게)
  useEffect(() => {
    onGuideMessage?.(introFor(puzzle));
  }, [puzzle, onGuideMessage]);

  useEffect(() => {
    onUndoAvailableChange?.(false);
    onRoundChange?.(round);
  }, [round, onUndoAvailableChange, onRoundChange]);

  return (
    <View ref={rootRef} style={styles.root} onLayout={handleLayout}>
      {size && size.width > 0 && size.height > 0 && (
        <PatternMachineRound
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
