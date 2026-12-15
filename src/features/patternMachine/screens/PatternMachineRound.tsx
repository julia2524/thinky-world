import React, { forwardRef, useCallback, useImperativeHandle, useMemo } from "react";
import { View } from "react-native";

import { useGameScale } from "../../../hooks/useGameScale";
import type { PatternPuzzle, Piece } from "../types/patternMachine.types";
import { openSlots } from "../engine";
import { usePatternRound } from "../hooks/usePatternRound";
import { layoutRound, nearestBox } from "../components/layout";
import { SceneBackdrop } from "../components/SceneBackdrop";
import { BoardCell } from "../components/BoardCell";
import { GemTile } from "../components/GemTile";
import { GardenScene } from "../components/GardenScene";
import { TrayPiece, type DropResult } from "../components/TrayPiece";
import { pmTheme } from "../theme/patternMachineTheme";

export type PatternMachineRoundHandle = {
  showHint: (level: number) => boolean;
};

type Props = {
  puzzle: PatternPuzzle;
  round: number;
  totalRounds: number;
  width: number;
  height: number;
  centerShift?: number;
  onRoundCleared: () => void;
  onInteractionStart?: () => void;
};

/**
 * 퍼즐 한 판.
 *   ┌───────────────────────────────┐
 *   │            ● ○ ○                │
 *   │   [ 장면 판: 징검다리·벽·꽃… ]       │  ← 빈칸(보석 홈)에 조각을 끌어 넣는다
 *   │   [조각] [조각] [조각] [조각]  (나무 트레이) │
 *   └───────────────────────────────┘
 */
export const PatternMachineRound = forwardRef<PatternMachineRoundHandle, Props>(function PatternMachineRound(
  { puzzle, round, totalRounds, width, height, centerShift = 0, onRoundCleared, onInteractionStart },
  ref,
) {
  const s = useGameScale();
  const game = usePatternRound(puzzle, { onRoundCleared, onInteractionStart });
  useImperativeHandle(ref, () => ({ showHint: game.showHint }), [game.showHint]);

  const L = useMemo(() => layoutRound(puzzle, width, height, s, centerShift), [puzzle, width, height, s, centerShift]);
  const itemPiece = useCallback((id: string) => puzzle.tray.find((t) => t.id === id)?.piece ?? null, [puzzle]);

  /* ───────── 놓기 ───────── */
  const handleRelease = useCallback(
    (id: string, x: number, y: number): DropResult => {
      const item = L.tray[puzzle.tray.findIndex((t) => t.id === id)];
      if (puzzle.mode === "scene") {
        const target = L.frames[3];
        const slot = nearestBox([target], x, y, [0], 0.9);
        const r = game.tryDrop(id, slot === null ? null : 0);
        if (r === "ok") return { kind: "snap", x: target.x + target.size / 2, y: target.y + target.size / 2, scale: target.size / item.size };
        return { kind: "back", wrong: r === "wrong" };
      }
      const candidates =
        puzzle.mode === "fix"
          ? puzzle.cells.map((_, i) => i).filter((i) => !game.placed[i])
          : openSlots(puzzle, game.placed);
      const slot = nearestBox(L.cells, x, y, candidates);
      const r = game.tryDrop(id, slot);
      if (r === "ok" && slot !== null) {
        const b = L.cells[slot];
        return { kind: "snap", x: b.x + b.size / 2, y: b.y + b.size / 2, scale: b.size / item.size };
      }
      return { kind: "back", wrong: r === "wrong" };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [L, puzzle, game.placed, game.tryDrop],
  );

  const cellPiece = (i: number): Piece | null => {
    const placedId = game.placed[i];
    if (placedId) return itemPiece(placedId);
    return puzzle.cells[i] ?? null;
  };

  const hintOnSample = puzzle.mode === "build";
  const glowCell = (i: number) => (!hintOnSample && game.hintCells.includes(i)) || game.suggested?.slot === i;
  const nCells = puzzle.mode === "scene" ? 4 : L.cells.length;
  const dot = L.dot;
  // 징검다리: 빈칸은 타일 없는 돌 그대로 (모양 있는 홈은 조각처럼 보여 헷갈림)
  const emptyStyle = puzzle.scene === "stones" || puzzle.scene === "pairs" ? "none" : "slot";

  return (
    <View style={{ width, height }}>
      <SceneBackdrop puzzle={puzzle} layout={L} width={width} height={height} />

      {/* Round 표시 (● ○ ○) */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", left: 0, right: 0, top: L.dotsY - dot / 2, flexDirection: "row", justifyContent: "center", gap: dot * 0.6, transform: [{ translateX: L.cx - width / 2 }] }}
      >
        {Array.from({ length: totalRounds }, (_, i) => {
          const done = i < round - 1 || (i === round - 1 && game.isSolved);
          const now = i === round - 1;
          return (
            <View
              key={i}
              style={{
                width: dot,
                height: dot,
                borderRadius: dot / 2,
                borderWidth: Math.max(1.5, dot * 0.18),
                borderColor: pmTheme.woodDeep,
                backgroundColor: done ? pmTheme.gold : now ? pmTheme.cream : "transparent",
              }}
            />
          );
        })}
      </View>

      {/* 견본 (규칙 옮겨 만들기) */}
      {puzzle.sample?.cells.map((p, i) => {
        const b = L.sample[i];
        return (
          <BoardCell
            key={`s${i}`}
            left={b.x}
            top={b.y}
            size={b.size}
            piece={p}
            showDir={puzzle.showDir}
            glow={hintOnSample && game.hintCells.includes(i)}
            selected={false}
            filledKey={null}
            solved={game.solved}
            wave={0}
            shakeKey={0}
          />
        );
      })}

      {/* 판 */}
      {puzzle.mode === "scene"
        ? L.frames.map((f, i) => {
            const placedId = game.placed[0];
            const scene = i < 3 ? puzzle.gardenFrames?.[i] : placedId ? puzzle.tray.find((t) => t.id === placedId)?.scene : null;
            return (
              <BoardCell
                key={`f${i}`}
                left={f.x}
                top={f.y}
                size={f.size}
                piece={null}
                scene={scene ?? null}
                sceneSlot={!scene}
                showDir={false}
                glow={game.hintCells.includes(i) || (i === 3 && game.suggested !== null)}
                selected={false}
                filledKey={i === 3 && placedId ? placedId : null}
                solved={game.solved}
                wave={i / 4}
                shakeKey={0}
              />
            );
          })
        : L.cells.map((b, i) => (
            <BoardCell
              key={`c${i}`}
              left={b.x}
              top={b.y}
              size={b.size}
              piece={cellPiece(i)}
              showDir={puzzle.showDir}
              empty={emptyStyle}
              glow={glowCell(i)}
              selected={game.selected === i}
              filledKey={game.placed[i] ?? null}
              solved={game.solved}
              wave={i / Math.max(1, nCells)}
              onPress={puzzle.mode === "fix" && !game.placed[i] ? () => game.tapCell(i) : undefined}
              shakeKey={game.shakes[i] ?? 0}
            />
          ))}

      {/* 트레이 */}
      {puzzle.tray.map((t, i) => {
        const b = L.tray[i];
        const isPlaced = Object.values(game.placed).includes(t.id);
        return (
          <TrayPiece
            key={t.id}
            id={t.id}
            left={b.x}
            top={b.y}
            size={b.size}
            enabled={!game.isSolved}
            placed={isPlaced}
            eliminated={game.eliminated.includes(t.id)}
            suggested={game.suggested?.itemId === t.id}
            onGrab={game.grab}
            onRelease={handleRelease}
            onSnapped={game.settle}
          >
            {t.scene ? (
              <GardenScene scene={t.scene} size={b.size} bed />
            ) : (
              <GemTile piece={t.piece ?? null} size={b.size} showDir={puzzle.showDir} />
            )}
          </TrayPiece>
        );
      })}
    </View>
  );
});
