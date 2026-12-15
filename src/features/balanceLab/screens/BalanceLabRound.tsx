import React, { forwardRef, memo, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Animated, Image, PanResponder, Pressable, StyleSheet, View } from "react-native";

import { useGameScale } from "../../../hooks/useGameScale";
import type { BalancePuzzle, Piece } from "../types/balanceLab.types";
import { SLOTS } from "../engine/physics";
import { useBalanceRound } from "../hooks/useBalanceRound";
import { layoutSeesaw, slotAnimated, slotPoint, type SeesawGeo } from "../components/geometry";
import { Seesaw } from "../components/Seesaw";
import { BeanPiece } from "../components/BeanPiece";
import { blTheme } from "../theme/balanceLabTheme";
import { pmImages } from "../../patternMachine/theme/patternMachineAssets";
import { blImages } from "../theme/balanceLabAssets";

export type BalanceLabRoundHandle = { showHint: (level: number) => boolean };

type Props = {
  puzzle: BalancePuzzle;
  round: number;
  totalRounds: number;
  width: number;
  height: number;
  centerShift?: number;
  onRoundCleared: () => void;
  onInteractionStart?: () => void;
};

/* ───────── 끌 수 있는 콩 ───────── */

/** 균형 완성 때 콩이 왼쪽부터 차례로 콩 뛰어오른다 (slot 순서) */
function hopOf(solved: Animated.Value, slot: number | null, u: number) {
  if (slot === null) return new Animated.Value(0);
  const d = 0.08 + slot * 0.07;
  return solved.interpolate({
    inputRange: [0, d, d + 0.12, d + 0.24, 1],
    outputRange: [0, 0, -u * 0.32, 0, 0],
    extrapolate: "clamp",
  });
}

type DragProps = {
  piece: Piece;
  geo: SeesawGeo;
  angle: Animated.Value;
  solved: Animated.Value;
  angleTarget: React.MutableRefObject<number>;
  /** 지금 자리: 칸 번호 또는 null(트레이) */
  slot: number | null;
  /** 트레이 자리 (왼쪽 위) */
  home: { x: number; y: number } | null;
  /** 트레이 자리가 없을 때 돌아갈 칸 (한 개 옮기기) */
  homeSlot: number | null;
  enabled: boolean;
  glow: boolean;
  onGrab: () => void;
  /** 놓을 곳 정하기: 칸 · 트레이(null) · 제자리("back") */
  onRelease: (id: string, cx: number, cy: number) => number | null | "back";
  onMoved: (id: string, slot: number | null) => void;
  /** 끄는 동안: 놓일 칸 미리 보기 (null = 끝) */
  onHover: (id: string, cx: number, cy: number) => void;
  onHoverEnd: () => void;
};

const DraggableBean = memo(function DraggableBean({ piece, geo, angle, solved, angleTarget, slot, home, homeSlot, enabled, glow, onGrab, onRelease, onMoved, onHover, onHoverEnd }: DragProps) {
  const offset = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [dragging, setDragging] = useState(false);
  const size = geo.piece;

  const hop = useMemo(() => hopOf(solved, slot, geo.u), [solved, slot, geo.u]);
  const base = useMemo(() => {
    if (slot !== null) return slotAnimated(angle, geo, slot);
    const h = home ?? { x: 0, y: 0 };
    return { x: new Animated.Value(h.x), y: new Animated.Value(h.y) };
  }, [slot, home, angle, geo]);

  /** 지금 자리의 왼쪽 위 (숫자) */
  const baseNow = (s: number | null) => {
    if (s !== null) {
      const p = slotPoint(geo, s, angleTarget.current);
      return { x: p.x - size / 2, y: p.y - size / 2 };
    }
    return home ?? { x: 0, y: 0 };
  };

  const live = useRef({ slot, enabled, onGrab, onRelease, onMoved, onHover, onHoverEnd, baseNow, homeSlot });
  live.current = { slot, enabled, onGrab, onRelease, onMoved, onHover, onHoverEnd, baseNow, homeSlot };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => live.current.enabled,
        onMoveShouldSetPanResponder: () => live.current.enabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          setDragging(true);
          live.current.onGrab();
          Animated.spring(scale, { toValue: 1.12, friction: 6, useNativeDriver: true }).start();
        },
        onPanResponderMove: (_, g) => {
          offset.setValue({ x: g.dx, y: g.dy });
          const L = live.current;
          const from = L.baseNow(L.slot);
          L.onHover(piece.id, from.x + size / 2 + g.dx, from.y + size / 2 + g.dy);
        },
        onPanResponderRelease: (_, g) => {
          const L = live.current;
          L.onHoverEnd();
          const from = L.baseNow(L.slot);
          const cx = from.x + size / 2 + g.dx;
          const cy = from.y + size / 2 + g.dy;
          let target = L.onRelease(piece.id, cx, cy);
          if (target === null && L.homeSlot !== null) target = "back"; // 트레이가 없는 조각
          const settle = () =>
            Animated.parallel([
              Animated.spring(offset, { toValue: { x: 0, y: 0 }, friction: 7, tension: 60, useNativeDriver: true }),
              Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
            ]).start(() => setDragging(false));
          if (target === "back" || target === L.slot) {
            settle();
            return;
          }
          // 새 자리로: 손가락 위치에서 새 자리까지 부드럽게
          const to = L.baseNow(target);
          offset.setValue({ x: from.x + g.dx - to.x, y: from.y + g.dy - to.y });
          L.onMoved(piece.id, target);
          settle();
        },
        onPanResponderTerminate: () => {
          live.current.onHoverEnd();
          Animated.parallel([
            Animated.spring(offset, { toValue: { x: 0, y: 0 }, useNativeDriver: true }),
            Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
          ]).start(() => setDragging(false));
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [piece.id],
  );

  const rotate =
    slot !== null && !dragging ? angle.interpolate({ inputRange: [-90, 90], outputRange: ["-90deg", "90deg"] }) : "0deg";
  const hit = size * 0.15;

  return (
    <Animated.View
      hitSlop={{ top: hit, bottom: hit, left: hit, right: hit }}
      accessibilityRole="button"
      accessibilityLabel={`콩 ${piece.weight}개`}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: size,
        height: size,
        zIndex: dragging ? 50 : 3,
        elevation: dragging ? 12 : 0,
        transform: [{ translateX: Animated.add(base.x, offset.x) }, { translateY: Animated.add(Animated.add(base.y, offset.y), hop) }, { rotate }, { scale }],
      }}
      {...responder.panHandlers}
    >
      {glow && <View pointerEvents="none" style={[styles.glow, { borderRadius: size * 0.28, borderWidth: Math.max(3, size * 0.07) }]} />}
      <BeanPiece piece={piece} size={size} />
    </Animated.View>
  );
});

/** 시소 위에 고정된 조각 · 돌멩이 (기울기를 따라 움직이기만 함) */
function FixedOnPlank({ geo, angle, solved, slot, children, glow }: { geo: SeesawGeo; angle: Animated.Value; solved?: Animated.Value; slot: number; children: React.ReactNode; glow?: boolean }) {
  const pos = useMemo(() => slotAnimated(angle, geo, slot), [angle, geo, slot]);
  const hop = useMemo(() => (solved ? hopOf(solved, slot, geo.u) : new Animated.Value(0)), [solved, slot, geo.u]);
  const rotate = angle.interpolate({ inputRange: [-90, 90], outputRange: ["-90deg", "90deg"] });
  return (
    <Animated.View
      pointerEvents="none"
      style={{ position: "absolute", left: 0, top: 0, width: geo.piece, height: geo.piece, zIndex: 2, transform: [{ translateX: pos.x }, { translateY: Animated.add(pos.y, hop) }, { rotate }] }}
    >
      {glow && <View style={[styles.glow, { borderRadius: geo.piece * 0.28, borderWidth: Math.max(3, geo.piece * 0.07) }]} />}
      {children}
    </Animated.View>
  );
}

function Stone({ size }: { size: number }) {
  const h = size * (156 / 240);
  return <Image source={blImages.stone} resizeMode="contain" style={{ position: "absolute", left: 0, top: size - h * 0.95, width: size, height: h }} />;
}

/* ───────── 한 판 ───────── */

/**
 *   ┌──────────────────────────────────┐
 *   │               ● ○ ○                 │
 *   │   [콩]          ▲          [콩]        │  ← 시소: 놓을 때마다 기울기가 바뀐다
 *   │   [콩] [콩] [콩]  (나무 트레이)  · 예측: [↓] [↓] │
 *   └──────────────────────────────────┘
 */
export const BalanceLabRound = forwardRef<BalanceLabRoundHandle, Props>(function BalanceLabRound(
  { puzzle, round, totalRounds, width, height, centerShift = 0, onRoundCleared, onInteractionStart },
  ref,
) {
  const s = useGameScale();
  const game = useBalanceRound(puzzle, { onRoundCleared, onInteractionStart });
  useImperativeHandle(ref, () => ({ showHint: game.showHint }), [game.showHint]);

  const trayPieces = puzzle.tray;
  const predictMode = puzzle.type === "predict";
  const geo = useMemo(
    () => layoutSeesaw(width, height, s, centerShift, trayPieces.length, predictMode),
    [width, height, s, centerShift, trayPieces.length, predictMode],
  );
  const trayIndex = useMemo(() => Object.fromEntries(trayPieces.map((p, i) => [p.id, i])), [trayPieces]);

  /** 손가락 가까운, 놓을 수 있는 칸 */
  const nearestSlot = (id: string, x: number, y: number): number | null => {
    let best: number | null = null;
    let bestD = geo.u * 0.8;
    for (let slot = 0; slot < SLOTS; slot++) {
      const p = slotPoint(geo, slot, game.angleTarget.current);
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < bestD && game.canDrop(id, slot)) {
        best = slot;
        bestD = d;
      }
    }
    return best;
  };
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const handleHover = (id: string, x: number, y: number) => {
    const s2 = nearestSlot(id, x, y);
    setHoverSlot((prev) => (prev === s2 ? prev : s2));
  };
  const handleHoverEnd = () => setHoverSlot(null);

  /** 놓을 곳: 손가락 가까운 칸(놓을 수 있는 칸만), 트레이 근처면 트레이 */
  const handleRelease = (id: string, x: number, y: number): number | null | "back" => {
    const best = nearestSlot(id, x, y);
    if (best !== null) return best;
    if (trayIndex[id] !== undefined && y > geo.trayRect.y - geo.u * 0.6) return null;
    return "back";
  };

  const dot = geo.dot;
  const t = geo.trayRect;

  return (
    <View style={{ width, height }}>
      {/* 라운드 점 */}
      <View pointerEvents="none" style={[styles.dots, { top: geo.dotsY - dot / 2, gap: dot * 0.6, transform: [{ translateX: geo.cx - width / 2 }] }]}>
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
                borderColor: blTheme.woodDeep,
                backgroundColor: done ? blTheme.gold : now ? blTheme.cream : "transparent",
              }}
            />
          );
        })}
      </View>

      {/* 트레이 */}
      {trayPieces.length > 0 && (
        <Image
          source={pmImages.tray}
          resizeMode="stretch"
          style={{ position: "absolute", left: t.x - t.w * 0.03, top: t.y - t.h * 0.05, width: t.w * 1.06, height: t.h * 1.12 }}
        />
      )}

      <Seesaw
        geo={geo}
        angle={game.angle}
        targets={puzzle.targets ?? []}
        glowSlots={game.glowSlots}
        hoverSlot={hoverSlot}
        showDistance={game.showDistance}
        solved={game.solved}
      />

      {/* 예측: 받침으로 붙잡아 둔 시소 */}
      {predictMode && game.held && (
        <>
          {[-1, 1].map((side) => (
            <View
              key={side}
              pointerEvents="none"
              style={[
                styles.peg,
                {
                  left: geo.cx + side * (geo.plankW / 2 - geo.u * 0.6) - geo.u * 0.25,
                  top: geo.cy + geo.u * 0.4,
                  width: geo.u * 0.5,
                  height: geo.ground - geo.cy - geo.u * 0.4,
                  borderRadius: geo.u * 0.08,
                },
              ]}
            />
          ))}
        </>
      )}

      {/* 돌멩이 */}
      {puzzle.blocked.map((slot) => (
        <FixedOnPlank key={`b${slot}`} geo={geo} angle={game.angle} slot={slot}>
          <Stone size={geo.piece} />
        </FixedOnPlank>
      ))}

      {/* 움직이지 않는 조각 */}
      {game.fixed.map((p) => (
        <FixedOnPlank key={p.piece.id} geo={geo} angle={game.angle} solved={game.solved} slot={p.slot} glow={game.glowPieces.includes(p.piece.id)}>
          <BeanPiece
            piece={p.piece}
            size={geo.piece}
            locked={p.locked && (puzzle.type === "all" || puzzle.type === "move" || puzzle.type === "box") && !p.piece.box}
            revealed={game.phase === "solved"}
          />
        </FixedOnPlank>
      ))}

      {/* 움직일 수 있는 조각 */}
      {game.movable.map((m) => {
        const i = trayIndex[m.piece.id];
        return (
          <DraggableBean
            key={m.piece.id}
            piece={m.piece}
            geo={geo}
            angle={game.angle}
            solved={game.solved}
            angleTarget={game.angleTarget}
            slot={game.loc[m.piece.id] ?? null}
            home={i !== undefined ? { x: geo.tray[i].x + (geo.tray[i].size - geo.piece) / 2, y: geo.tray[i].y + (geo.tray[i].size - geo.piece) / 2 } : null}
            homeSlot={m.home}
            enabled={game.phase === "play"}
            glow={game.glowPieces.includes(m.piece.id)}
            onGrab={game.grab}
            onRelease={handleRelease}
            onMoved={game.moveTo}
            onHover={handleHover}
            onHoverEnd={handleHoverEnd}
          />
        );
      })}

      {/* 예측 버튼: "이쪽이 내려가!" */}
      {predictMode &&
        geo.buttons.map((b, i) => {
          const side = (i === 0 ? -1 : 1) as -1 | 1;
          return (
            <Pressable
              key={side}
              onPress={() => game.predict(side)}
              disabled={game.phase !== "play"}
              accessibilityRole="button"
              accessibilityLabel={side < 0 ? "왼쪽이 내려가" : "오른쪽이 내려가"}
              hitSlop={b.size * 0.15}
              style={({ pressed }) => [
                styles.button,
                {
                  left: b.x,
                  top: b.y,
                  width: b.size,
                  height: b.size,
                  borderRadius: b.size / 2,
                  borderWidth: game.glowButton === side ? Math.max(4, b.size * 0.08) : 0,
                  borderColor: blTheme.goldLight,
                  transform: [{ scale: pressed ? 0.93 : 1 }],
                },
              ]}
            >
              <Image source={blImages.button} resizeMode="contain" style={{ width: b.size, height: b.size }} />
            </Pressable>
          );
        })}
    </View>
  );
});

const styles = StyleSheet.create({
  dots: { position: "absolute", left: 0, right: 0, flexDirection: "row", justifyContent: "center", zIndex: 5 },
  glow: {
    position: "absolute",
    left: -4,
    top: -4,
    right: -4,
    bottom: -4,
    borderColor: blTheme.gold,
    backgroundColor: "rgba(255, 224, 138, 0.3)",
  },
  peg: { position: "absolute", backgroundColor: blTheme.woodDark, borderWidth: 2, borderColor: blTheme.woodDeep },
  button: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#3B2412",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
});
