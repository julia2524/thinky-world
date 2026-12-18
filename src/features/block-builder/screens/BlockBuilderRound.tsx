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

/*
 * 돌리기: 조각을 톡 누르면 90° (구석의 회전 버튼은 없앰 — 비공개 테스트 피드백).
 * 두 손가락 비틀기는 숨은 기능으로 그대로 둔다.
 */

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

    /* ───────── 톡 → 빙글 (돌린 조각이 -90° 에서 0° 로 돌아 들어옴) ───────── */

    // 조각마다 자기 애니메이션 값을 따로 가진다 (SpinView). 값 하나를 여러 조각이 나눠 쓰면
    // 새 조각을 돌릴 때 앞 조각에 -90° 가 남아 "앞 조각이 한 번 돌아가 보이는" 버그가 생긴다.
    const spinKeyOf = (id: string) => (game.spin?.id === id ? game.spin.key : 0);

    /* ───────── 1레벨 첫 판: "톡 누르면 빙글!" 손가락 안내 (한 번 돌리면 사라짐) ───────── */

    const [tutor, setTutor] = useState(puzzle.level === 1 && puzzle.round === 1);
    useEffect(() => {
      if (game.spin || dragView) setTutor(false);
    }, [game.spin, dragView]);
    const tapAnim = useRef(new Animated.Value(0)).current;
    useEffect(() => {
      if (!tutor) return;
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(tapAnim, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(tapAnim, { toValue: 0, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          Animated.delay(520),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }, [tutor, tapAnim]);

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
              <SpinView
                key={p.id}
                spinKey={spinKeyOf(p.id)}
                style={{ position: "absolute", left: tl.x, top: tl.y }}
              >
                <BlockBuilderPiece
                  cells={cells}
                  cellSize={layout.cellSize}
                  colorKey={color}
                  selected={game.selectedId === p.id}
                />
              </SpinView>
            );
          }
          const tl = trayPieceTopLeft(layout, i, b);
          return (
            <SpinView
              key={p.id}
              spinKey={dragging ? 0 : spinKeyOf(p.id)}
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
            </SpinView>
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

        {/* 1레벨 첫 판 안내: 조각 위에서 손가락이 톡톡 + 말풍선은 조각 위쪽 (트레이 아래로 잘리지 않게) */}
        {tutor &&
          !game.solved &&
          (() => {
            const i = game.pieces.findIndex((p) => !p.placement);
            if (i < 0) return null;
            const r = layout.slots[i];
            const hand = Math.round(40 * s);
            const bubbleW = 180 * s;
            const bubbleH = 30 * s;
            const cx = r.x + r.w / 2;
            return (
              <>
                <View
                  pointerEvents="none"
                  style={[
                    styles.tutor,
                    styles.tutorBubble,
                    {
                      left: Math.max(4, Math.min(width - bubbleW - 4, cx - bubbleW / 2)),
                      top: Math.max(4, r.y - bubbleH - 6 * s),
                      width: bubbleW,
                      height: bubbleH,
                      justifyContent: "center",
                      paddingHorizontal: 10 * s,
                    },
                  ]}
                >
                  <Text
                    style={{ fontSize: 15 * s, color: "#6B3F16", textAlign: "center" }}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.6}
                  >
                    {t("bb.tapRotate")}
                  </Text>
                </View>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.tutor,
                    {
                      left: cx - hand / 2,
                      // 손가락 끝이 조각 가운데쯤, 손은 트레이 안에 머물게
                      top: Math.min(r.y + r.h / 2 - hand * 0.15, height - hand * 1.25),
                      transform: [
                        { translateY: tapAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -hand * 0.25] }) },
                        { scale: tapAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.86] }) },
                      ],
                    },
                  ]}
                >
                  <Text style={{ fontSize: hand, lineHeight: hand * 1.2 }}>👆</Text>
                </Animated.View>
              </>
            );
          })()}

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

      </View>
    );
  },
);

/**
 * 톡으로 돌린 조각만 빙글: spinKey 가 바뀔 때마다 -90° → 0° 로 한 번 돈다 (0 이면 그대로).
 * 조각마다 자기 값을 가지므로 다른 조각에 회전이 남지 않는다.
 */
function SpinView({
  spinKey,
  style,
  children,
}: {
  spinKey: number;
  style: object;
  children: React.ReactNode;
}) {
  const v = useRef(new Animated.Value(0)).current;
  // 처음 그려질 때(트레이 → 판으로 옮겨 그려질 때 등)는 돌지 않는다: 톡으로 key 가 "바뀔 때"만
  const lastKey = useRef(spinKey);
  useEffect(() => {
    if (!spinKey || spinKey === lastKey.current) return;
    lastKey.current = spinKey;
    v.setValue(-1);
    const anim = Animated.timing(v, {
      toValue: 0,
      duration: 180,
      easing: Easing.out(Easing.cubic), // 넘치지 않고 딱 멈춤 (튕김 없음)
      useNativeDriver: true,
    });
    anim.start();
    return () => {
      anim.stop();
      v.setValue(0); // 중간에 끊겨도 비뚤어진 채 남지 않게
    };
  }, [spinKey, v]);
  const rotate = v.interpolate({ inputRange: [-1, 0], outputRange: ["-90deg", "0deg"] });
  return (
    <Animated.View pointerEvents="none" style={[style, { transform: [{ rotate }] }]}>
      {children}
    </Animated.View>
  );
}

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
  tutor: { position: "absolute", alignItems: "center" },
  tutorBubble: {
    backgroundColor: "#FFF8E1",
    borderWidth: 2,
    borderColor: "#C98A3B",
    borderRadius: 14,
  },
});
