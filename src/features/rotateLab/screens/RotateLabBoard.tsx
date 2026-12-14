import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from "react-native";

import type { GameBoardHandle, GameBoardProps } from "../../gameBoardTypes";
import type { AnyRotatePuzzle } from "../types/rotateLab.types";
import { createLevelPuzzles } from "../engine/generator";
import { createImageLevelPuzzles } from "../engine/imagePuzzle";
import { createPolygonLevelPuzzles } from "../engine/polygonGenerator";
import { OBJECT_ASSETS } from "../stages/objectAssets.generated";
import {
  getLevelConfig,
  ROTATION_DURATION_MS,
  ROUNDS_PER_LEVEL,
} from "../stages/levelConfigs";
import { RotateLabRound, type RotateLabRoundHandle } from "./RotateLabRound";

/**
 * Rotate Lab GameBoard (GameScreen 이 알고 있는 유일한 진입점).
 *
 * - stageNumber(1~25) = Level. 한 Level 은 3 Round 이고, 라운드는 이 안에서 이어서 진행한다.
 *   3 Round 를 모두 맞혔을 때만 onSolved 를 호출한다. (Block Builder · Secret Architect 와 같은 방식)
 * - 레벨에 사물 그림이 있고 검수(checkImages.mjs)를 통과했으면 사물 이미지 퍼즐,
 *   아니면 블록 도형 퍼즐로 대신한다. (그림을 만드는 동안에도 모든 레벨이 플레이 가능)
 * - 한 Level 의 3 Round 는 난이도가 같다. 사물 퍼즐은 같은 그림 4장으로 회전 순서·카드 방향·위치만 바뀐다.
 * - 되돌리기는 지원하지 않는다 (gameGuides: supportsUndo false).
 */
export const RotateLabBoard = forwardRef<GameBoardHandle, GameBoardProps>(function RotateLabBoard(
  { stageNumber, onSolved, onUndoAvailableChange, onInteractionStart, onRoundChange, titleCenterX },
  ref,
) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [round, setRound] = useState(1);
  const roundRef = useRef<RotateLabRoundHandle>(null);
  const solvedCalled = useRef(false);

  const cfg = getLevelConfig(stageNumber);
  const objectAsset = cfg.object ? OBJECT_ASSETS[cfg.object] : undefined;

  const [puzzles] = useState<AnyRotatePuzzle[]>(() => {
    // 평면도형(모눈 위 다각형) — 지금 Rotate Lab 의 기본 문제
    if (cfg.polygon) {
      try {
        return createPolygonLevelPuzzles(cfg, ROUNDS_PER_LEVEL, Math.random, ROTATION_DURATION_MS);
      } catch (e) {
        console.error(e); // 만들지 못하면 아래 블록 도형으로 대신
      }
    }
    if (cfg.object && objectAsset) {
      return createImageLevelPuzzles(cfg, cfg.object, ROUNDS_PER_LEVEL, Math.random, ROTATION_DURATION_MS);
    }
    if (__DEV__ && cfg.object) {
      console.log(`[Rotate Lab] Level ${cfg.level}: "${cfg.object}" 그림이 없거나 검수 전 → 블록 도형으로 대신합니다`);
    }
    try {
      return createLevelPuzzles(cfg, ROUNDS_PER_LEVEL, Math.random, ROTATION_DURATION_MS);
    } catch (e) {
      // 난이도 표를 잘못 고쳐 퍼즐을 못 만들 때도 게임이 멈추지 않도록 (개발 중에는 콘솔에 원인 표시)
      console.error(e);
      return createLevelPuzzles(getLevelConfig(1), ROUNDS_PER_LEVEL, Math.random, ROTATION_DURATION_MS);
    }
  });
  const puzzle = puzzles[Math.min(round, puzzles.length) - 1];

  // 장치·카드를 헤더 제목과 같은 세로선에 두기 위해 옮길 양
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
      // 개발자 테스트: Round 바로 가기 (GameScreen 의 테스트 패널)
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

  return (
    <View ref={rootRef} style={styles.root} onLayout={handleLayout}>
      {size && size.width > 0 && size.height > 0 && (
        <RotateLabRound
          key={`${stageNumber}-${round}`}
          ref={roundRef}
          puzzle={puzzle}
          objectAsset={puzzle.kind === "image" ? objectAsset : undefined}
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
