import type React from "react";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  PanResponder,
  View,
  type GestureResponderEvent,
  type PanResponderGestureState,
} from "react-native";

import type { Cell, PieceId, Rotation } from "../types/blockBuilder.types";
import { getBounds } from "../logic/cells";
import {
  addRotation,
  computeSnap,
  consumeRotationSteps,
  hitTestPieces,
  normalizeAngleDelta,
  placedPieceCenter,
  type HitResult,
  type PieceState,
} from "../logic/interaction";
import {
  boardPieceTopLeft,
  trayPieceTopLeft,
  type BoardLayout,
} from "../logic/layout";
import type { OccupancyMap } from "../logic/placement";
import { rotateCells } from "../logic/cells";
import { getPiece } from "../data/pieceLibrary";
import { DRAG_LIFT_CELLS } from "../theme/blockBuilderTheme";
import type { BlockBuilderGame } from "./useBlockBuilderGame";
import { haptic } from "../../../utils/haptics";
import { playSfx } from "../../../services/sfx";

type Options = {
  layout: BoardLayout | null;
  game: BlockBuilderGame;
  /** 입력 잠금 (성공 후 등) */
  locked: boolean;
  onInteractionStart?: () => void;
};

/** 화면에 그려야 하는 "지금 들고 있는 조각" 정보 (React 상태, 집기/회전/놓기 때만 바뀜) */
export type DragView = {
  pieceId: PieceId;
  slotIndex: number;
  rotation: Rotation;
  cells: Cell[];
};

export type Ghost = { cells: Cell[] } | null;

type Runtime = {
  pieceId: PieceId;
  slotIndex: number;
  source: "board" | "tray";
  startState: PieceState;

  snapshot: PieceState[];
  occupancy: OccupancyMap;
  rotation: Rotation;
  /** 조각 중심 − 손가락 (px). 집은 위치를 기억해 조각이 갑자기 튀지 않게 한다 */
  grab: { x: number; y: number };
  center: { x: number; y: number };
  mode: "drag" | "rotate" | "settling";
  lastAngle: number;
  angleAccum: number;
  ghostKey: string;
  /** 톡 판정용: 집은 시각 · 손가락이 처음 닿은 곳 · 많이 움직였는지 · 두 손가락으로 돌렸는지 */
  downAt: number;
  down: { x: number; y: number };
  moved: boolean;
  twisted: boolean;
};

/** 이만큼(px) 안 움직이고 떼면 "톡" = 돌리기 */
const TAP_SLOP = 12;
/** 이만큼(ms) 누르고 있으면 움직이지 않아도 조각을 집는다 */
const HOLD_MS = 260;
/** 집은 뒤라도 안 움직이고 이 안에 떼면 "톡"으로 본다 */
const TAP_MAX_MS = 450;

type Pending = {
  hit: HitResult;
  x: number;
  y: number;
  at: number;
  timer: ReturnType<typeof setTimeout> | null;
};

const angleOf = (
  a: { locationX: number; locationY: number },
  b: { locationX: number; locationY: number },
) => Math.atan2(b.locationY - a.locationY, b.locationX - a.locationX);

/**
 * 제스처 계층 (설계서 §3, §12.3)
 *  - 손가락 1개: 드래그 / 손가락 2개: 회전(비틀기) / 모두 떼면: 스냅 + 배치 검사
 *  - 손가락 위치는 이 계층에서만 다루고, 격자 판정은 logic/ 의 순수 함수에 맡긴다.
 *  - 드래그 중 위치는 Animated.Value로만 갱신 (React 재렌더 없음).
 */
export function useBlockBuilderGestures({
  layout,
  game,
  locked,
  onInteractionStart,
}: Options) {
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  const gameRef = useRef(game);
  gameRef.current = game;
  const onStartRef = useRef(onInteractionStart);
  onStartRef.current = onInteractionStart;

  const runtime = useRef<Runtime | null>(null);
  /** 손가락이 닿았지만 아직 "톡"인지 "끌기"인지 모르는 상태 */
  const pending = useRef<Pending | null>(null);

  /*
   * 손가락 위치: locationX/Y 는 "손가락이 닿은 뷰" 기준이라 기기(iOS)에 따라 트레이 등 다른 뷰 기준으로 올 수 있다.
   * (그러면 트레이를 눌렀는데 판 위 조각이 잡히는 버그) → 화면 기준 pageX/Y 에서 터치 영역의 화면 위치를 빼서 쓴다.
   */
  const overlayRef = useRef<React.ComponentRef<typeof View>>(null);
  const origin = useRef({ x: 0, y: 0 });
  const measureOverlay = () =>
    overlayRef.current?.measureInWindow((x: number, y: number) => {
      if (Number.isFinite(x) && Number.isFinite(y)) origin.current = { x, y };
    });
  const onOverlayLayout = () => {
    measureOverlay();
    setTimeout(measureOverlay, 600); // 화면 전환 애니메이션이 끝난 뒤 한 번 더
  };
  /** 화면 좌표(page) → 이 터치 영역 기준 좌표 */
  const loc = (t: { pageX: number; pageY: number }) => ({
    locationX: t.pageX - origin.current.x,
    locationY: t.pageY - origin.current.y,
  });
  const pendingFinish = useRef<(() => void) | null>(null);

  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current; // 드래그 뷰 왼쪽 위 (px)
  const lift = useRef(new Animated.Value(0)).current; // 0 → 1 (손가락 위로 띄우기)
  const scale = useRef(new Animated.Value(1)).current;

  const [dragView, setDragView] = useState<DragView | null>(null);
  const [ghost, setGhost] = useState<Ghost>(null);

  const liftPx = () =>
    layoutRef.current ? layoutRef.current.cellSize * DRAG_LIFT_CELLS : 0;

  const cellsAt = (pieceId: PieceId, rotation: Rotation) =>
    rotateCells(getPiece(pieceId).cells, rotation);

  const setTopLeftFromCenter = (
    center: { x: number; y: number },
    cells: Cell[],
  ) => {
    const L = layoutRef.current!;
    const b = getBounds(cells);
    pos.setValue({
      x: center.x - (b.width * L.cellSize) / 2,
      y: center.y - (b.height * L.cellSize) / 2,
    });
  };

  const updateGhost = (rt: Runtime) => {
    const L = layoutRef.current!;
    const cells = cellsAt(rt.pieceId, rt.rotation);
    const snap = computeSnap(
      L,
      cells,
      { x: rt.center.x, y: rt.center.y - liftPx() },
      gameRef.current.targetSet,
      rt.occupancy,
    );
    const key = snap.valid ? `${snap.x},${snap.y},${rt.rotation}` : "none";
    if (key === rt.ghostKey) return;
    rt.ghostKey = key;
    setGhost(snap.valid ? { cells: snap.cells } : null);
  };

  const finalizeNow = () => {
    const f = pendingFinish.current;
    if (f) f();
  };

  /* ───────── 집기 ───────── */

  const startDrag = (
    hit: HitResult,
    p: { locationX: number; locationY: number },
    downAt = Date.now(),
  ) => {
    const L = layoutRef.current!;
    const g = gameRef.current;
    const state = g.piecesRef.current.find((s) => s.id === hit.pieceId)!;
    const cells = cellsAt(state.id, state.rotation);
    const b = getBounds(cells);
    const finger = { x: p.locationX, y: p.locationY };

    let center: { x: number; y: number };
    let startScale = 1;
    if (hit.source === "tray") {
      const tl = trayPieceTopLeft(L, hit.slotIndex, b);
      const trayCenter = {
        x: tl.x + (b.width * L.trayCell) / 2,
        y: tl.y + (b.height * L.trayCell) / 2,
      };
      const k = L.cellSize / L.trayCell;
      // 트레이 크기에서 잡은 지점(비율)을 보드 크기로 환산해 같은 지점을 계속 잡고 있게 한다
      center = {
        x: finger.x - (finger.x - trayCenter.x) * k,
        y: finger.y - (finger.y - trayCenter.y) * k,
      };
      startScale = 1 / k;
    } else {
      center = placedPieceCenter(
        L,
        cells,
        state.placement!.x,
        state.placement!.y,
      );
    }

    const rt: Runtime = {
      pieceId: state.id,
      slotIndex: hit.slotIndex,
      source: hit.source,
      startState: state,

      snapshot: g.piecesRef.current,
      occupancy: g.occupancyExcluding(state.id),
      rotation: state.rotation,
      grab: { x: center.x - finger.x, y: center.y - finger.y },
      center,
      mode: "drag",
      lastAngle: 0,
      angleAccum: 0,
      ghostKey: "",
      downAt,
      down: { x: p.locationX, y: p.locationY },
      moved: false,
      twisted: false,
    };
    runtime.current = rt;

    setTopLeftFromCenter(center, cells);
    scale.setValue(startScale);
    lift.setValue(0);
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: false,
        friction: 6,
        tension: 180,
      }),
      Animated.timing(lift, {
        toValue: 1,
        duration: 120,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }),
    ]).start();

    setDragView({
      pieceId: state.id,
      slotIndex: hit.slotIndex,
      rotation: state.rotation,
      cells,
    });
    g.setSelectedId(state.id);
    haptic.tap(); // 조각을 집음
    playSfx("pick");
    onStartRef.current?.();
    updateGhost(rt);
  };

  /* ───────── 회전 ───────── */

  const rotateDragBy = (rt: Runtime, steps: number) => {
    rt.rotation = addRotation(rt.rotation, steps);
    haptic.tap(); // 끄는 중에 두 번째 손가락으로 돌림
    playSfx("rotate");
    const cells = cellsAt(rt.pieceId, rt.rotation);
    setTopLeftFromCenter(rt.center, cells); // 중심 고정, 가로/세로가 바뀜
    setDragView({
      pieceId: rt.pieceId,
      slotIndex: rt.slotIndex,
      rotation: rt.rotation,
      cells,
    });
    scale.setValue(0.86); // 살짝 "톡" 하는 느낌
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: false,
      friction: 5,
      tension: 220,
    }).start();
    rt.ghostKey = "";
    updateGhost(rt);
  };

  const enterRotate = (
    rt: Runtime,
    touches: ReadonlyArray<{ locationX: number; locationY: number }>,
  ) => {
    rt.mode = "rotate";
    rt.twisted = true;
    rt.lastAngle = angleOf(touches[0], touches[1]);
    rt.angleAccum = 0;
  };

  /* ───────── 놓기 ───────── */

  const finishDrag = (cancelled: boolean) => {
    const rt = runtime.current;
    const L = layoutRef.current;
    if (!rt || !L) return;
    rt.mode = "settling";
    setGhost(null);

    const g = gameRef.current;
    const rotation = cancelled ? rt.startState.rotation : rt.rotation;
    const cells = cellsAt(rt.pieceId, rotation);
    const b = getBounds(cells);

    const visibleCenter = {
      x: rt.center.x,
      y: rt.center.y - liftPx(),
    };

    const dropToTray =
      !cancelled &&
      rt.source === "board" &&
      visibleCenter.x >= L.trayPanel.x &&
      visibleCenter.x <= L.trayPanel.x + L.trayPanel.w &&
      visibleCenter.y >= L.trayPanel.y &&
      visibleCenter.y <= L.trayPanel.y + L.trayPanel.h;

    const snap =
      cancelled || dropToTray
        ? null
        : computeSnap(L, cells, visibleCenter, g.targetSet, rt.occupancy);

    let targetTL: { x: number; y: number };
    let targetScale = 1;

    if (dropToTray) {
      // 현재 회전 상태를 유지한 채 원래 트레이 슬롯으로 복귀
      g.commitMove(rt.snapshot, rt.pieceId, {
        rotation,
        placement: null,
      });

      targetTL = trayPieceTopLeft(L, rt.slotIndex, b);

      const trayCenter = {
        x: targetTL.x + (b.width * L.trayCell) / 2,
        y: targetTL.y + (b.height * L.trayCell) / 2,
      };

      targetTL = {
        x: trayCenter.x - (b.width * L.cellSize) / 2,
        y: trayCenter.y - (b.height * L.cellSize) / 2,
      };

      targetScale = L.trayCell / L.cellSize;
    } else if (snap && snap.valid) {
      g.commitMove(rt.snapshot, rt.pieceId, {
        rotation,
        placement: { x: snap.x, y: snap.y },
      });
      targetTL = boardPieceTopLeft(L, snap.x, snap.y);
    } else if (rt.source === "board") {
      const s = rt.startState;

      g.commitMove(rt.snapshot, rt.pieceId, {
        rotation: s.rotation,
        placement: s.placement,
      });

      targetTL = boardPieceTopLeft(L, s.placement!.x, s.placement!.y);
    } else {
      g.commitMove(rt.snapshot, rt.pieceId, {
        rotation,
        placement: null,
      });

      targetTL = trayPieceTopLeft(L, rt.slotIndex, b);

      const trayCenter = {
        x: targetTL.x + (b.width * L.trayCell) / 2,
        y: targetTL.y + (b.height * L.trayCell) / 2,
      };

      targetTL = {
        x: trayCenter.x - (b.width * L.cellSize) / 2,
        y: trayCenter.y - (b.height * L.cellSize) / 2,
      };

      targetScale = L.trayCell / L.cellSize;
    }

    const finalize = () => {
      if (pendingFinish.current !== finalize) return;
      pendingFinish.current = null;
      runtime.current = null;
      setDragView(null);
    };
    pendingFinish.current = finalize;

    Animated.parallel([
      Animated.timing(pos, {
        toValue: targetTL,
        duration: 140,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(lift, {
        toValue: 0,
        duration: 140,
        useNativeDriver: false,
      }),
      Animated.timing(scale, {
        toValue: targetScale,
        duration: 140,
        useNativeDriver: false,
      }),
    ]).start(() => finalize());
  };

  /* ───────── 톡 = 돌리기 ───────── */

  const clearPending = () => {
    const pd = pending.current;
    if (pd?.timer) clearTimeout(pd.timer);
    pending.current = null;
  };

  /** 기다리던 손가락을 "끌기"로 확정 */
  const promotePending = () => {
    const pd = pending.current;
    if (!pd) return null;
    clearPending();
    if (lockedRef.current || !layoutRef.current) return null;
    startDrag(pd.hit, { locationX: pd.x, locationY: pd.y }, pd.at);
    return runtime.current;
  };

  const tapRotate = (pieceId: PieceId) => {
    onStartRef.current?.();
    gameRef.current.rotatePiece(pieceId);
  };

  /* ───────── 터치 이벤트 (PanResponder) ─────────
   * 손가락 수 · "마지막 손가락을 뗐다"는 PanResponder 가 세어 준다 (iOS · 안드로이드 같게).
   *  - grant   : 첫 손가락이 닿음
   *  - move    : 움직임 (두 번째 손가락이 닿으면 numberActiveTouches 가 2)
   *  - release : 모든 손가락을 뗌
   *  - terminate : 시스템이 터치를 가져감 (= 취소)
   */

  const twoTouches = (e: GestureResponderEvent) => {
    const ts = e.nativeEvent.touches;
    return ts.length >= 2 ? [loc(ts[0]), loc(ts[1])] : null;
  };

  const onGrant = (e: GestureResponderEvent, g: PanResponderGestureState) => {
    measureOverlay(); // 다음 터치를 위해 위치를 새로 잼
    if (lockedRef.current || !layoutRef.current) return;
    const rt = runtime.current;
    if (rt) {
      // 이전 조각이 아직 제자리로 가는 중(또는 남아 있음) → 바로 마무리
      if (rt.mode !== "settling") finishDrag(false);
      pos.stopAnimation();
      lift.stopAnimation();
      scale.stopAnimation();
      finalizeNow();
    }
    clearPending();
    const t = loc({ pageX: g.x0, pageY: g.y0 });
    const gm = gameRef.current;
    const hit = hitTestPieces(layoutRef.current, gm.piecesRef.current, gm.getCells, t.locationX, t.locationY);
    if (!hit) return;
    // 바로 집지 않고 잠깐 기다린다: 움직이면 끌기, 그냥 떼면 톡(돌리기)
    const pd: Pending = { hit, x: t.locationX, y: t.locationY, at: Date.now(), timer: null };
    pd.timer = setTimeout(() => {
      if (pending.current === pd) promotePending();
    }, HOLD_MS);
    pending.current = pd;
  };

  const onMove = (e: GestureResponderEvent, g: PanResponderGestureState) => {
    const n = g.numberActiveTouches;
    const pd = pending.current;
    if (pd) {
      const f = loc({ pageX: g.moveX, pageY: g.moveY });
      const far = Math.hypot(f.locationX - pd.x, f.locationY - pd.y) > TAP_SLOP;
      if (n < 2 && !far) return;
      const r = promotePending();
      const two = twoTouches(e);
      if (r && n >= 2 && two) enterRotate(r, two);
    }
    const rt = runtime.current;
    if (!rt || rt.mode === "settling" || !layoutRef.current) return;

    if (n >= 2) {
      const two = twoTouches(e);
      if (!two) return;
      if (rt.mode === "drag") enterRotate(rt, two);
      const a = angleOf(two[0], two[1]);
      rt.angleAccum += normalizeAngleDelta(a - rt.lastAngle);
      rt.lastAngle = a;
      const { steps, rest } = consumeRotationSteps(rt.angleAccum);
      rt.angleAccum = rest;
      if (steps !== 0) rotateDragBy(rt, steps);
      return;
    }

    const f = loc({ pageX: g.moveX, pageY: g.moveY });
    if (rt.mode === "rotate") {
      // 두 손가락 중 하나를 뗌 → 남은 손가락으로 다시 끌기 (집은 지점을 다시 계산)
      rt.mode = "drag";
      rt.grab = { x: rt.center.x - f.locationX, y: rt.center.y - f.locationY };
      return;
    }
    if (!rt.moved && Math.hypot(f.locationX - rt.down.x, f.locationY - rt.down.y) > TAP_SLOP)
      rt.moved = true;
    rt.center = { x: f.locationX + rt.grab.x, y: f.locationY + rt.grab.y };
    setTopLeftFromCenter(rt.center, cellsAt(rt.pieceId, rt.rotation));
    updateGhost(rt);
  };

  const onRelease = () => {
    const pd = pending.current;
    if (pd) {
      // 움직이지 않고 금방 뗌 → 톡: 돌리기
      clearPending();
      if (!lockedRef.current) tapRotate(pd.hit.pieceId);
      return;
    }
    const rt = runtime.current;
    if (!rt || rt.mode === "settling") return;
    if (
      rt.mode === "drag" &&
      !rt.moved &&
      !rt.twisted &&
      rt.rotation === rt.startState.rotation &&
      Date.now() - rt.downAt <= TAP_MAX_MS
    ) {
      // 잠깐 집혔지만 움직이지 않음 → 이것도 톡
      finishDrag(true);
      finalizeNow();
      tapRotate(rt.pieceId);
      return;
    }
    finishDrag(false);
  };

  const onTerminate = () => {
    clearPending();
    const rt = runtime.current;
    if (!rt || rt.mode === "settling") return;
    finishDrag(true);
  };

  // PanResponder 는 한 번만 만들고, 안에서는 항상 최신 함수를 부른다
  const handlersRef = useRef({ onGrant, onMove, onRelease, onTerminate });
  handlersRef.current = { onGrant, onMove, onRelease, onTerminate };
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: (e, g) => handlersRef.current.onGrant(e, g),
      onPanResponderMove: (e, g) => handlersRef.current.onMove(e, g),
      onPanResponderRelease: () => handlersRef.current.onRelease(),
      onPanResponderTerminate: () => handlersRef.current.onTerminate(),
    }),
  ).current;

  // 화면을 벗어나거나 잠기면 들고 있던 조각을 정리
  useEffect(() => {
    if (locked) clearPending();
    if (locked && runtime.current && runtime.current.mode !== "settling")
      finishDrag(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);

  useEffect(
    () => () => {
      pos.stopAnimation();
      lift.stopAnimation();
      scale.stopAnimation();
      pendingFinish.current = null;
      clearPending();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pos, lift, scale],
  );

  const touchHandlers = {
    ref: overlayRef,
    onLayout: onOverlayLayout,
    ...responder.panHandlers,
  };

  return { touchHandlers, dragView, ghost, anim: { pos, lift, scale } };
}
