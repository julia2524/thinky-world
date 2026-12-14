import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useGameScale } from "../../../hooks/useGameScale";
import type { AnyRotatePuzzle, ImageKey } from "../types/rotateLab.types";
import { transformKeepOrder } from "../engine/shape";
import { eliminationOrder } from "../engine/generator";
import { isCorrectChoice } from "../engine/validate";
import { imageEliminationOrder } from "../engine/imagePuzzle";
import {
  isCorrectPolygonChoice,
  polygonAt,
  polygonEliminationOrder,
} from "../engine/polygonGenerator";
import { PolygonView } from "../components/PolygonView";
import type { ObjectAsset } from "../stages/objectAssets.generated";
import { useRotateLabRound } from "../hooks/useRotateLabRound";
import { TargetDevice, type TargetVisual } from "../components/TargetDevice";
import { ChoiceCard, type DropResult } from "../components/ChoiceCard";
import { ShapeView, shapeSpan } from "../components/ShapeView";
import { ObjectImage } from "../components/ObjectImage";
import { gemForLevel, rlTheme } from "../theme/rotateLabTheme";

export type RotateLabRoundHandle = {
  showHint: (level: number) => boolean;
};

type Props = {
  /** 블록 도형 퍼즐 또는 사물 이미지 퍼즐 */
  puzzle: AnyRotatePuzzle;
  /** 사물 이미지 퍼즐일 때의 그림들 (검수 통과본) */
  objectAsset?: ObjectAsset;
  round: number;
  totalRounds: number;
  width: number;
  height: number;
  /** 장치·카드를 화면 제목과 같은 세로선에 두기 위해 오른쪽으로 옮길 양 (px) */
  centerShift?: number;
  onRoundCleared: () => void;
  onInteractionStart?: () => void;
};

/**
 * 퍼즐 한 판.
 *   ┌───────────────────────────────┐
 *   │      ( 원형 장치 + 기준 도형 )      │  ← 정답 카드를 여기에 꽂는다 (열쇠처럼)
 *   │  [카드] [카드] [카드] [카드]        │
 *   └───────────────────────────────┘
 */
export const RotateLabRound = forwardRef<RotateLabRoundHandle, Props>(function RotateLabRound(
  { puzzle, objectAsset, round, totalRounds, width, height, centerShift = 0, onRoundCleared, onInteractionStart },
  ref,
) {
  const s = useGameScale();

  // 정답 판정 · 힌트 순서: 블록은 엔진이 회전으로 판정, 사물 그림은 "기준 그림 카드"가 정답
  const judge = useCallback(
    (choiceId: string) => {
      if (puzzle.kind === "image") return choiceId === puzzle.correctChoiceId;
      if (puzzle.kind === "polygon") {
        const c = puzzle.choices.find((x) => x.choiceId === choiceId);
        return !!c && isCorrectPolygonChoice(puzzle, c);
      }
      const choice = puzzle.choices.find((c) => c.choiceId === choiceId);
      return !!choice && isCorrectChoice(puzzle, choice);
    },
    [puzzle],
  );
  const hintOrder = useMemo(
    () =>
      puzzle.kind === "image"
        ? imageEliminationOrder(puzzle, objectAsset?.similarity ?? [0, 0, 0])
        : puzzle.kind === "polygon"
          ? polygonEliminationOrder(puzzle)
          : eliminationOrder(puzzle),
    [puzzle, objectAsset],
  );

  const game = useRotateLabRound(puzzle, {
    onRoundCleared,
    onInteractionStart,
    judge,
    eliminationOrder: hintOrder,
  });

  useImperativeHandle(ref, () => ({ showHint: game.showHint }), [game.showHint]);

  /* ───────── 배치 ───────── */
  const L = useMemo(() => {
    const pad = 6 * s;
    const gapH = 14 * s;
    const gapV = 10 * s;
    const card = Math.floor(Math.min(height * 0.32, (width - pad * 2 - gapH * 3) / 4, 140 * s));
    const topH = height - card - gapV - pad * 2;
    const device = Math.floor(Math.min(topH, width * 0.55));

    const cx = width / 2 + centerShift;
    const deviceLeft = Math.min(Math.max(pad, cx - device / 2), width - pad - device);
    const deviceTop = pad + (topH - device) / 2;

    const rowW = card * 4 + gapH * 3;
    const rowLeft = Math.min(Math.max(pad, cx - rowW / 2), width - pad - rowW);
    const rowTop = height - pad - card;

    return {
      device,
      deviceLeft,
      deviceTop,
      deviceCx: deviceLeft + device / 2,
      deviceCy: deviceTop + device / 2,
      card,
      cards: puzzle.choices.map((_, i) => ({ left: rowLeft + i * (card + gapH), top: rowTop })),
    };
  }, [width, height, s, centerShift, puzzle.choices]);

  const targetVisual = useMemo<TargetVisual>(() => {
    if (puzzle.kind === "image" && objectAsset)
      return { kind: "image", source: objectAsset.target, startRotation: puzzle.targetStartRotation };
    if (puzzle.kind === "polygon")
      return {
        kind: "polygon",
        poly: polygonAt(puzzle.targetPoly, puzzle.targetStartRotation),
        grid: puzzle.grid,
        showGrid: puzzle.showGrid,
        gem: gemForLevel(puzzle.levelId),
      };
    if (puzzle.kind === "blocks")
      return {
        kind: "blocks",
        cells: transformKeepOrder(puzzle.targetShape, puzzle.targetStartRotation),
        colors: puzzle.targetColors,
      };
    throw new Error("[Rotate Lab] 사물 그림이 없는 이미지 퍼즐");
  }, [puzzle, objectAsset]);

  /** 카드 안 내용 (블록 도형 또는 사물 그림, 카드 방향으로 돌린 상태) */
  const cardContents = useMemo(() => {
    const box = L.card * 0.74;
    if (puzzle.kind === "image" && objectAsset) {
      const src = (k: ImageKey) =>
        k === "target" ? objectAsset.target : objectAsset.wrong[k === "wrong1" ? 0 : k === "wrong2" ? 1 : 2];
      return puzzle.choices.map((c) => <ObjectImage source={src(c.image)} size={box} rotation={c.rotation} />);
    }
    if (puzzle.kind === "polygon")
      return puzzle.choices.map((c) => (
        <PolygonView
          poly={polygonAt(c.poly, c.rotation)}
          grid={puzzle.grid}
          showGrid={puzzle.showGrid}
          gem={gemForLevel(puzzle.levelId)}
          size={box}
          layer="gem"
        />
      ));
    if (puzzle.kind === "blocks")
      return puzzle.choices.map((c) => {
        const cells = transformKeepOrder(c.shape, c.rotation);
        const cell = Math.min(box / shapeSpan(cells), L.card * 0.2);
        return <ShapeView cells={cells} colors={c.colors} cell={cell} box={box} />;
      });
    return [];
  }, [puzzle, objectAsset, L.card]);

  /** 카드 판에 붙어 있는 모눈 (도형을 끌어도 모눈은 카드에 그대로 남음) */
  const cardGrid = useMemo(() => {
    if (puzzle.kind !== "polygon" || !puzzle.showGrid) return null;
    return (
      <PolygonView
        poly={puzzle.targetPoly}
        grid={puzzle.grid}
        showGrid
        gem={gemForLevel(puzzle.levelId)}
        size={L.card * 0.74}
        layer="grid"
      />
    );
  }, [puzzle, L.card]);

  /* ───────── 드래그 · 놓기 ───────── */
  const [hovered, setHovered] = useState(false);
  const hoveredRef = useRef(false);

  /** 카드 가운데가 장치 위에 있는가 (장치보다 조금 넉넉하게 받아 줌) */
  const overDevice = useCallback(
    (cx: number, cy: number) => {
      const r = L.device / 2 + L.card * 0.2;
      const dx = cx - L.deviceCx;
      const dy = cy - L.deviceCy;
      return dx * dx + dy * dy <= r * r;
    },
    [L],
  );

  const setHover = (v: boolean) => {
    if (hoveredRef.current === v) return;
    hoveredRef.current = v;
    setHovered(v);
  };

  const handleMove = useCallback((cx: number, cy: number) => setHover(overDevice(cx, cy)), [overDevice]);

  const handleRelease = useCallback(
    (choiceId: string, cx: number, cy: number): DropResult => {
      setHover(false);
      if (!overDevice(cx, cy)) {
        game.cancel();
        return { kind: "back", wrong: false };
      }
      if (game.submit(choiceId)) {
        // 열쇠를 꽂듯 장치 한가운데로 → 안으로 쏙 들어가며 장치 작동
        return { kind: "snap", x: L.deviceCx, y: L.deviceCy, scale: 0.8, absorb: true };
      }
      return { kind: "back", wrong: true };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [overDevice, game.submit, game.cancel, L],
  );

  const dot = 10 * s;

  return (
    <View style={{ width, height }}>
      <TargetDevice
        left={L.deviceLeft}
        top={L.deviceTop}
        size={L.device}
        visual={targetVisual}
        angle={game.angle}
        glow={game.glow}
        pop={game.pop}
        reveal={puzzle.kind === "polygon" ? game.reveal : undefined}
        inviting={game.unlocked && game.placedId === null && game.phase !== "correct"}
        hovered={hovered}
      />

      {/* Round 표시 (● ○ ○) — 장치 위쪽 가운데 */}
      <View
        pointerEvents="none"
        style={[styles.dots, { left: L.deviceLeft, width: L.device, top: Math.max(0, L.deviceTop - dot * 1.5), gap: dot * 0.6 }]}
      >
        {Array.from({ length: totalRounds }, (_, i) => {
          const done = i < round - 1 || (i === round - 1 && game.placedId !== null);
          const now = i === round - 1;
          return (
            <View
              key={i}
              style={{
                width: dot,
                height: dot,
                borderRadius: dot / 2,
                borderWidth: Math.max(1.5, dot * 0.18),
                borderColor: rlTheme.woodDeep,
                backgroundColor: done ? rlTheme.gold : now ? rlTheme.cream : "transparent",
              }}
            />
          );
        })}
      </View>

      {puzzle.choices.map((choice, i) => (
        <ChoiceCard
          background={cardGrid}
          key={choice.choiceId}
          choiceId={choice.choiceId}
          left={L.cards[i].left}
          top={L.cards[i].top}
          size={L.card}
          enabled={game.canDrag}
          locked={!game.unlocked}
          eliminated={game.eliminated.includes(choice.choiceId)}
          onGrab={game.grab}
          onMove={handleMove}
          onRelease={handleRelease}
          onSnapped={game.settle}
        >
          {cardContents[i]}
        </ChoiceCard>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  dots: {
    position: "absolute",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 5,
  },
});
