import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import {
  Animated,
  Image,
  PanResponder,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from "react-native";

import { useGameScale } from "../../../hooks/useGameScale";
import type { RoundConfig } from "../types/slidingPuzzle.types";
import {
  canMove,
  directionOf,
  emptyPos,
  emptyTileId,
} from "../engine/board";
import { useSlidingPuzzle } from "../hooks/useSlidingPuzzle";
import { SlidingTile, type PictureFit } from "../components/SlidingTile";
import { PuzzleFrame } from "../components/PuzzleFrame";
import {
  computeLeverGeometry,
  leverExtentRatio,
  StartLever,
} from "../components/StartLever";
import {
  FRAME_INNER_INSET,
  ROUND_DOTS_Y,
  saTheme,
  TILE_GAP_RATIO,
  timing,
} from "../theme/secretArchitectTheme";

export type SecretArchitectRoundHandle = {
  undo: () => void;
  showHint: (level: number) => boolean;
};

type Props = {
  picture: ImageSourcePropType;
  config: RoundConfig;
  round: number;
  totalRounds: number;
  width: number;
  height: number;
  /** 퍼즐판을 화면 정가운데(제목과 같은 선)에 두기 위해 오른쪽으로 옮길 양 (px) */
  centerShift?: number;
  /** 처음 몇 Level: 레버 옆에 "아래로 당겨!" 곡선 화살표 */
  showPullGuide?: boolean;
  onRoundCleared: () => void;
  onUndoAvailableChange?: (canUndo: boolean) => void;
  onInteractionStart?: () => void;
};

/** 그림을 정사각형 판에 가운데 기준으로 꽉 채우기 (비율 유지, 넘치는 부분은 잘림) */
function coverFit(picture: ImageSourcePropType, box: number): PictureFit {
  const meta = Image.resolveAssetSource?.(picture);
  const ratio = meta?.width && meta?.height ? meta.width / meta.height : 1;
  if (ratio >= 1) {
    const w = box * ratio;
    return { width: w, height: box, offsetX: -(w - box) / 2, offsetY: 0 };
  }
  const h = box / ratio;
  return { width: box, height: h, offsetX: 0, offsetY: -(h - box) / 2 };
}

/** 퍼즐 한 판 (Round 하나) */
export const SecretArchitectRound = forwardRef<SecretArchitectRoundHandle, Props>(
  function SecretArchitectRound(
    {
      picture,
      config,
      round,
      totalRounds,
      width,
      height,
      centerShift = 0,
      showPullGuide = false,
      onRoundCleared,
      onUndoAvailableChange,
      onInteractionStart,
    },
    ref,
  ) {
    const s = useGameScale();
    const { size } = config;
    const game = useSlidingPuzzle(config);

    useImperativeHandle(
      ref,
      () => ({ undo: game.undo, showHint: game.showHint }),
      [game.undo, game.showHint],
    );

    /* ───────── 배치 계산 ───────── */
    const L = useMemo(() => {
      const pad = 6 * s;
      const leverShare = leverExtentRatio(); // 판 오른쪽으로 튀어나가는 레버 길이 (판 대비)
      const board = Math.floor(
        Math.min(height - pad * 2, (width - pad * 2) / (1 + leverShare)),
      );
      // 퍼즐판 자체를 "화면" 정가운데(제목과 같은 세로선)에 둔다. 레버는 판 오른쪽에 매달림.
      // 오른쪽에 레버 자리가 모자랄 때만 그만큼 왼쪽으로 비켜 준다.
      const centeredLeft = (width - board) / 2 + centerShift;
      const maxLeft = width - pad - board * leverShare - board;
      const boardLeft = Math.round(Math.max(pad, Math.min(centeredLeft, maxLeft)));
      const boardTop = Math.round((height - board) / 2);
      const inset = Math.round(board * FRAME_INNER_INSET);
      const inner = board - inset * 2;
      const cell = inner / size;
      const gap = Math.max(2, cell * TILE_GAP_RATIO);
      return {
        board,
        boardLeft,
        boardTop,
        inset,
        inner,
        cell,
        gap,
        innerLeft: boardLeft + inset,
        innerTop: boardTop + inset,
        lever: computeLeverGeometry(boardLeft + board, boardTop, board),
      };
    }, [width, height, s, size, centerShift]);

    const fit = useMemo(() => coverFit(picture, L.inner), [picture, L.inner]);

    /* ───────── 터치: 누르기 또는 빈칸 쪽으로 밀기 ───────── */
    const gameRef = useRef(game);
    gameRef.current = game;
    const startPoint = useRef({ x: 0, y: 0 });

    const responder = useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => gameRef.current.phase === "playing",
          onPanResponderGrant: (e) => {
            startPoint.current = {
              x: e.nativeEvent.locationX,
              y: e.nativeEvent.locationY,
            };
          },
          onPanResponderRelease: (_, g) => {
            const { tiles } = gameRef.current;
            const col = Math.floor(startPoint.current.x / L.cell);
            const row = Math.floor(startPoint.current.y / L.cell);
            if (col < 0 || row < 0 || col >= size || row >= size) return;
            const pos = row * size + col;
            if (!canMove(tiles, size, pos)) return; // 움직일 수 없는 조각은 반응 없음

            const isTap = Math.abs(g.dx) < 10 && Math.abs(g.dy) < 10;
            if (!isTap) {
              const dragDir =
                Math.abs(g.dx) > Math.abs(g.dy)
                  ? g.dx > 0 ? "right" : "left"
                  : g.dy > 0 ? "down" : "up";
              if (dragDir !== directionOf(pos, emptyPos(tiles, size), size)) return;
            }
            gameRef.current.tryMove(pos);
          },
        }),
      [L.cell, size],
    );

    /* ───────── 진행 ───────── */
    useEffect(() => {
      onUndoAvailableChange?.(game.canUndo);
    }, [game.canUndo, onUndoAvailableChange]);

    const handlePull = () => {
      onInteractionStart?.();
      game.startShuffle();
    };

    // 완성 → 판이 통 튀어 오르고, 잠깐 완성 그림을 보여 준 뒤 다음 Round
    const pop = useRef(new Animated.Value(1)).current;
    const clearedRef = useRef(onRoundCleared);
    clearedRef.current = onRoundCleared;
    useEffect(() => {
      if (game.phase !== "solved") return;
      Animated.sequence([
        Animated.delay(260),
        Animated.spring(pop, { toValue: 1.04, friction: 4, useNativeDriver: true }),
        Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }),
      ]).start();
      const t = setTimeout(() => clearedRef.current(), timing.solvedHoldMs);
      return () => clearTimeout(t);
    }, [game.phase, pop]);

    /* ───────── 그리기 ───────── */
    const E = emptyTileId(size);
    const showWhole = game.phase === "preview" || game.phase === "solved";
    const empty = emptyPos(game.tiles, size);
    const moveMs = game.phase === "shuffling" ? game.stepMs : timing.moveMs;

    const posById = useMemo(() => {
      const m: number[] = [];
      game.tiles.forEach((id, pos) => (m[id] = pos));
      return m;
    }, [game.tiles]);

    const dot = Math.max(6, Math.min(10 * s, L.inset * 0.7));

    return (
      <View style={{ width, height }}>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: pop }] }]}>
          <PuzzleFrame left={L.boardLeft} top={L.boardTop} size={L.board} inset={L.inset} />

          {/* 조각들 */}
          <View
            style={{
              position: "absolute",
              left: L.innerLeft,
              top: L.innerTop,
              width: L.inner,
              height: L.inner,
            }}
            {...responder.panHandlers}
          >
            {posById.map((pos, id) => (
              <SlidingTile
                key={id}
                picture={picture}
                fit={fit}
                homePos={id}
                pos={pos}
                size={size}
                cell={L.cell}
                gap={L.gap}
                visible={id !== E || showWhole}
                moveMs={moveMs}
                hintLevel={game.hint && game.hint.pos === pos ? game.hint.level : 0}
                hintDirection={
                  game.hint && game.hint.pos === pos ? directionOf(pos, empty, size) : null
                }
              />
            ))}
          </View>

          {/* Round 표시 (● ○ ○) — 판 위쪽 테두리 가운데 */}
          <View
            pointerEvents="none"
            style={[
              styles.dots,
              {
                left: L.boardLeft,
                width: L.board,
                top: L.boardTop + L.inset * ROUND_DOTS_Y - dot / 2,
                gap: dot * 0.6,
              },
            ]}
          >
            {Array.from({ length: totalRounds }, (_, i) => {
              const done = i < round - 1 || (i === round - 1 && game.phase === "solved");
              const now = i === round - 1;
              return (
                <View
                  key={i}
                  style={{
                    width: dot,
                    height: dot,
                    borderRadius: dot / 2,
                    borderWidth: Math.max(1.5, dot * 0.18),
                    borderColor: saTheme.roundDotEdge,
                    backgroundColor: done
                      ? saTheme.roundDotDone
                      : now
                        ? saTheme.roundDotNow
                        : "transparent",
                  }}
                />
              );
            })}
          </View>
        </Animated.View>

        <StartLever
          geometry={L.lever}
          enabled={game.phase === "preview"}
          highlighted={game.phase === "preview" && game.hint !== null}
          showGuide={showPullGuide}
          onPull={handlePull}
        />
      </View>
    );
  },
);

const styles = StyleSheet.create({
  dots: {
    position: "absolute",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});
