import { t } from "../../../i18n";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { Text } from "../../../components/common/AppText";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, typography } from "../../../design-system";
import { useGameScale } from "../../../hooks/useGameScale";

import type { BlockBuilderPuzzle, Cell } from "../types/blockBuilder.types";
import { getPiece } from "../data/pieceLibrary";
import { getBounds } from "../logic/cells";
import {
  boardPieceTopLeft,
  computeLayout,
  trayPieceTopLeft,
} from "../logic/layout";
import {
  hintOrientationCells,
  pickHintTarget,
  type HintTarget,
} from "../logic/hint";
import { useBlockBuilderGame } from "../hooks/useBlockBuilderGame";
import { useBlockBuilderGestures } from "../hooks/useBlockBuilderGestures";
import { BlockBuilderBoardPlate } from "../components/BlockBuilderBoardPlate";
import { BlockBuilderTray } from "../components/BlockBuilderTray";
import { BlockBuilderPiece } from "../components/BlockBuilderPiece";
import {
  boardTheme,
  DRAG_LIFT_CELLS,
  PIECE_COLOR_ORDER,
  type PieceColorKey,
} from "../theme/blockBuilderTheme";
import { A } from "../../../constants/assets";

/** 회전 보조 버튼 (설계서 §3.3 / §13). 두 손가락 회전이 어려운 아이를 위한 보조 수단 */
const SHOW_ROTATE_ASSIST_BUTTON = true;

export type BlockBuilderRoundHandle = {
  undo: () => void;
  showHint: (level: number) => void;
};

type Props = {
  puzzle: BlockBuilderPuzzle;
  round: number;
  totalRounds: number;
  width: number;
  height: number;
  /** 이 라운드를 풀었을 때 (연출이 끝난 뒤) 호출 */
  onRoundCleared: () => void;
  onUndoAvailableChange?: (canUndo: boolean) => void;
  onInteractionStart?: () => void;
};

type HintState = { level: number; target: HintTarget; key: number };

/**
 * 퍼즐 한 판(= 한 Round)의 화면. Round가 바뀌면 key로 새로 마운트되어 상태가 초기화된다.
 * 좌표는 이 컴포넌트의 루트 View 기준 px.
 */
export const BlockBuilderRound = forwardRef<BlockBuilderRoundHandle, Props>(
  function BlockBuilderRound(
    {
      puzzle,
      round,
      totalRounds,
      width,
      height,
      onRoundCleared,
      onUndoAvailableChange,
      onInteractionStart,
    },
    ref,
  ) {
    const s = useGameScale();

    const layout = useMemo(
      () =>
        computeLayout({
          width,
          height,
          scale: s,
          targetCells: puzzle.targetCells,
          pieceMaxDims: puzzle.availablePieces.map((id) => {
            const b = getBounds(getPiece(id).cells);
            return Math.max(b.width, b.height);
          }),
        }),
      [width, height, s, puzzle],
    );

    const game = useBlockBuilderGame({ puzzle, onUndoAvailableChange });

    const [hint, setHint] = useState<HintState | null>(null);
    const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const pulse = useRef(new Animated.Value(0)).current;
    const glow = useRef(new Animated.Value(0)).current;
    const banner = useRef(new Animated.Value(0)).current;

    const clearHint = useCallback(() => {
      if (hintTimer.current) clearTimeout(hintTimer.current);
      hintTimer.current = null;
      setHint(null);
    }, []);

    const handleInteractionStart = useCallback(() => {
      clearHint();
      onInteractionStart?.();
    }, [clearHint, onInteractionStart]);

    const { touchHandlers, dragView, ghost, anim } = useBlockBuilderGestures({
      layout,
      game,
      locked: game.solved,
      onInteractionStart: handleInteractionStart,
    });

    /* ───────── GameScreen 이 부르는 명령 ───────── */

    useImperativeHandle(
      ref,
      () => ({
        undo: () => game.undo(),
        showHint: (level: number) => {
          if (game.solved) return;
          const target = pickHintTarget(puzzle, game.piecesRef.current);
          if (!target) return;
          if (hintTimer.current) clearTimeout(hintTimer.current);
          setHint({ level, target, key: Date.now() });
          hintTimer.current = setTimeout(() => setHint(null), 4500);
        },
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [game.undo, game.solved, puzzle],
    );

    /* ───────── 힌트 깜빡임 ───────── */

    useEffect(() => {
      if (!hint) return;
      pulse.setValue(0);
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1,
            duration: 520,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: false,
          }),
          Animated.timing(pulse, {
            toValue: 0,
            duration: 520,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: false,
          }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }, [hint, pulse]);

    useEffect(
      () => () => {
        if (hintTimer.current) clearTimeout(hintTimer.current);
      },
      [],
    );

    /* ───────── 성공 연출 → 다음 라운드 ───────── */

    const isLastRound = round >= totalRounds;
    useEffect(() => {
      if (!game.solved) return;
      clearHint();
      Animated.parallel([
        Animated.sequence([
          Animated.timing(glow, {
            toValue: 1,
            duration: 260,
            useNativeDriver: false,
          }),
          Animated.timing(glow, {
            toValue: 0.35,
            duration: 500,
            useNativeDriver: false,
          }),
        ]),
        Animated.spring(banner, {
          toValue: 1,
          useNativeDriver: false,
          friction: 6,
          tension: 120,
        }),
      ]).start();
      const t = setTimeout(onRoundCleared, isLastRound ? 750 : 1250);
      return () => clearTimeout(t);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [game.solved]);

    /* ───────── 화면 ───────── */

    const colorOf = (slotIndex: number): PieceColorKey =>
      PIECE_COLOR_ORDER[slotIndex % PIECE_COLOR_ORDER.length];
    const panelRadius = radius.xl;
    const liftPx = layout.cellSize * DRAG_LIFT_CELLS;
    const liftY = useMemo(
      () =>
        anim.lift.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -liftPx],
        }),
      [anim.lift, liftPx],
    );
    const pulseOpacity = pulse.interpolate({
      inputRange: [0, 1],
      outputRange: [0.25, 0.95],
    });

    const selectedSlot = game.selectedId
      ? game.pieces.findIndex((p) => p.id === game.selectedId)
      : -1;
    const buttonSize = Math.round(46 * s);

    const cellStyle = (c: Cell) => ({
      position: "absolute" as const,
      left: layout.gridOrigin.x + c.x * layout.cellSize,
      top: layout.gridOrigin.y + c.y * layout.cellSize,
      width: layout.cellSize,
      height: layout.cellSize,
    });

    return (
      <View style={{ width, height }}>
        <BlockBuilderBoardPlate
          layout={layout}
          targetCells={puzzle.targetCells}
          radius={panelRadius}
        />
        <BlockBuilderTray
          layout={layout}
          radius={panelRadius}
          selectedSlot={selectedSlot >= 0 ? selectedSlot : null}
        />

        {/* 라운드 표시 (● ○ ○) */}
        <View
          pointerEvents="none"
          style={[styles.dots, { left: 28 * s, top: 15 * s, gap: 5 * s }]}
        >
          {Array.from({ length: totalRounds }, (_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  width: 10 * s,
                  height: 10 * s,
                  borderRadius: 5 * s,
                  backgroundColor:
                    i < round - 1 || (i === round - 1 && game.solved)
                      ? colors.gold
                      : i === round - 1
                        ? colors.woodLight
                        : "transparent",
                  borderColor: i === round - 1 ? colors.woodDeep : colors.wood,
                },
              ]}
            />
          ))}
        </View>

        {/* 힌트 2단계: 이 조각이 들어갈 칸 깜빡임 */}
        {hint && hint.level >= 2 && (
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { opacity: pulseOpacity }]}
          >
            {hint.target.cells.map((c) => (
              <View
                key={`h${c.x},${c.y}`}
                style={[
                  cellStyle(c),
                  {
                    backgroundColor: boardTheme.hintGlow,
                    borderRadius: layout.cellSize * 0.12,
                    borderWidth: 2,
                    borderColor: boardTheme.hintEdge,
                  },
                ]}
              />
            ))}
          </Animated.View>
        )}

        {/* 놓인 조각 / 트레이 조각 */}
        {game.pieces.map((p, i) => {
          const dragging = dragView?.pieceId === p.id;
          const cells = game.getCells(p);
          const b = getBounds(cells);
          const color = colorOf(i);

          if (p.placement) {
            if (dragging) return null;
            const tl = boardPieceTopLeft(layout, p.placement.x, p.placement.y);
            return (
              <View
                key={p.id}
                pointerEvents="none"
                style={{ position: "absolute", left: tl.x, top: tl.y }}
              >
                <BlockBuilderPiece
                  cells={cells}
                  cellSize={layout.cellSize}
                  colorKey={color}
                  selected={game.selectedId === p.id}
                />
              </View>
            );
          }
          const tl = trayPieceTopLeft(layout, i, b);
          return (
            <View
              key={p.id}
              pointerEvents="none"
              style={{ position: "absolute", left: tl.x, top: tl.y }}
            >
              <BlockBuilderPiece
                cells={cells}
                cellSize={layout.trayCell}
                colorKey={color}
                silhouette={
                  dragging
                    ? {
                        fill: boardTheme.traySlotEmpty,
                        border: boardTheme.traySlotEmpty,
                      }
                    : undefined
                }
              />
            </View>
          );
        })}

        {/* 힌트: 트레이 슬롯 강조(1단계~) + 정답 방향 외곽선(3단계~) */}
        {hint && (
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { opacity: pulseOpacity }]}
          >
            {(() => {
              const r = layout.slots[hint.target.slotIndex];
              return (
                <View
                  style={{
                    position: "absolute",
                    left: r.x - layout.trayCell * 0.3,
                    top: r.y,
                    width: r.w + layout.trayCell * 0.6,
                    height: r.h,
                    borderRadius: radius.md,
                    borderWidth: 3,
                    borderColor: boardTheme.hintEdge,
                    backgroundColor: "rgba(255, 224, 102, 0.35)",
                  }}
                />
              );
            })()}
            {hint.level >= 3 && (
              <View
                style={{
                  position: "absolute",
                  left: boardPieceTopLeft(
                    layout,
                    hint.target.placement.x,
                    hint.target.placement.y,
                  ).x,
                  top: boardPieceTopLeft(
                    layout,
                    hint.target.placement.x,
                    hint.target.placement.y,
                  ).y,
                }}
              >
                <BlockBuilderPiece
                  cells={hintOrientationCells(hint.target)}
                  cellSize={layout.cellSize}
                  colorKey="yellow"
                  silhouette={{
                    fill: "rgba(255, 224, 102, 0.5)",
                    border: boardTheme.hintEdge,
                  }}
                />
              </View>
            )}
          </Animated.View>
        )}

        {/* 놓을 수 있는 자리 미리보기 (손가락을 떼면 여기로 스냅) */}
        {ghost &&
          ghost.cells.map((c) => (
            <View
              key={`g${c.x},${c.y}`}
              pointerEvents="none"
              style={[
                cellStyle(c),
                {
                  backgroundColor: boardTheme.ghostFill,
                  borderRadius: layout.cellSize * 0.12,
                  borderWidth: 2,
                  borderColor: boardTheme.ghostEdge,
                },
              ]}
            />
          ))}

        {/* 지금 들고 있는 조각 */}
        {dragView && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.dragging,
              {
                transform: [
                  { translateX: anim.pos.x },
                  { translateY: Animated.add(anim.pos.y, liftY) },
                  { scale: anim.scale },
                ],
              },
            ]}
          >
            <BlockBuilderPiece
              cells={dragView.cells}
              cellSize={layout.cellSize}
              colorKey={colorOf(dragView.slotIndex)}
              selected
            />
          </Animated.View>
        )}

        {/* 성공 연출 */}
        {game.solved && (
          <>
            <Animated.View
              pointerEvents="none"
              style={{
                position: "absolute",
                left: layout.boardPanel.x,
                top: layout.boardPanel.y,
                width: layout.boardPanel.w,
                height: layout.boardPanel.h,
                borderRadius: panelRadius,
                backgroundColor: "#FFF6B8",
                opacity: glow.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.55],
                }),
              }}
            />
            {/* <Animated.View
              pointerEvents="none"
              style={[
                styles.banner,
                {
                  left: width / 2 - 110 * s,
                  top: layout.boardPanel.h / 2 - 28 * s,
                  width: 220 * s,
                  height: 56 * s,
                  borderRadius: radius.xl,
                  opacity: banner,
                  transform: [
                    {
                      scale: banner.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.6, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={[typography.subtitle, styles.bannerText]}>
                {isLastRound
                  ? t("bb.fit")
                  : t("bb.fitRound", { round, total: totalRounds })}
              </Text>
            </Animated.View> */}

            <Animated.View
              pointerEvents="none"
              style={[
                styles.banner,
                {
                  left: width / 2 - 120 * s,
                  // top: layout.boardPanel.h / 2 - 36 * s,
                  top: -10 * s,
                  width: 240 * s,
                  height: 72 * s,
                  opacity: banner,
                  transform: [
                    {
                      scale: banner.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.6, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Image
                source={A.gameScreen.speechBubble} // 실제 에셋 키 이름으로 변경
                resizeMode="stretch"
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 0,
                  bottom: 0,
                  width: "100%",
                  height: "100%",
                }}
              />
              <Text style={[typography.subtitle, styles.bannerText]}>
                {isLastRound
                  ? t("bb.fit")
                  : t("bb.fitRound", { round, total: totalRounds })}
              </Text>
            </Animated.View>
          </>
        )}

        {/* 터치 입력 (모든 조각 위에서 한 번에 처리: 손가락 1개 = 이동, 2개 = 회전) */}
        <View style={StyleSheet.absoluteFill} {...touchHandlers} />

        {SHOW_ROTATE_ASSIST_BUTTON && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("bb.rotateA11y")}
            onPress={() => {
              onInteractionStart?.();
              game.rotateSelected();
            }}
            hitSlop={8}
            style={({ pressed }) => [
              styles.rotateButton,
              {
                width: buttonSize,
                height: buttonSize,
                borderRadius: buttonSize / 2,
                right: 20 * s,
                top: layout.boardPanel.h - buttonSize - 8 * s,
                opacity: game.selectedId ? 1 : 0.55,
              },
              pressed && { transform: [{ translateY: 2 }] },
            ]}
          >
            <Image
              source={A.icons.rotate}
              style={{ width: buttonSize * 0.9, height: buttonSize * 0.9 }}
              resizeMode="contain"
            />
          </Pressable>
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  dots: { position: "absolute", flexDirection: "row", alignItems: "center" },
  dot: { borderWidth: 2 },
  dragging: {
    position: "absolute",
    left: 0,
    top: 0,
    zIndex: 30,
    shadowColor: "#3A2412",
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
  },
  banner: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    // backgroundColor: colors.creamLight,
    // borderWidth: 3,
    // borderBottomWidth: 6,
    // borderColor: colors.gold,
  },
  bannerText: { color: colors.woodDeep, fontWeight: "800" },
  rotateButton: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    // backgroundColor: colors.goldLight,
    // borderWidth: 2,
    // borderBottomWidth: 5,
    // borderColor: colors.goldDeep,
  },
});
