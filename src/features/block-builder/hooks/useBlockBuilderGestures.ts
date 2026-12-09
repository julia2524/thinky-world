// import { useEffect, useRef, useState } from "react";
// import { Animated, Easing, type GestureResponderEvent } from "react-native";

// import type { Cell, PieceId, Rotation } from "../types/blockBuilder.types";
// import { getBounds } from "../logic/cells";
// import {
//   addRotation,
//   computeSnap,
//   consumeRotationSteps,
//   hitTestPieces,
//   normalizeAngleDelta,
//   placedPieceCenter,
//   type HitResult,
//   type PieceState,
// } from "../logic/interaction";
// import {
//   boardPieceTopLeft,
//   trayPieceTopLeft,
//   type BoardLayout,
// } from "../logic/layout";
// import type { OccupancyMap } from "../logic/placement";
// import { rotateCells } from "../logic/cells";
// import { getPiece } from "../data/pieceLibrary";
// import { DRAG_LIFT_CELLS } from "../theme/blockBuilderTheme";
// import type { BlockBuilderGame } from "./useBlockBuilderGame";

// type Options = {
//   layout: BoardLayout | null;
//   game: BlockBuilderGame;
//   /** 입력 잠금 (성공 후 등) */
//   locked: boolean;
//   onInteractionStart?: () => void;
// };

// /** 화면에 그려야 하는 "지금 들고 있는 조각" 정보 (React 상태, 집기/회전/놓기 때만 바뀜) */
// export type DragView = {
//   pieceId: PieceId;
//   slotIndex: number;
//   rotation: Rotation;
//   cells: Cell[];
// };

// export type Ghost = { cells: Cell[] } | null;

// type Runtime = {
//   pieceId: PieceId;
//   slotIndex: number;
//   source: "board" | "tray";
//   startState: PieceState;
//   snapshot: PieceState[];
//   occupancy: OccupancyMap;
//   rotation: Rotation;
//   /** 조각 중심 − 손가락 (px). 집은 위치를 기억해 조각이 갑자기 튀지 않게 한다 */
//   grab: { x: number; y: number };
//   center: { x: number; y: number };
//   mode: "drag" | "rotate" | "settling";
//   lastAngle: number;
//   angleAccum: number;
//   ghostKey: string;
// };

// const angleOf = (a: { locationX: number; locationY: number }, b: { locationX: number; locationY: number }) =>
//   Math.atan2(b.locationY - a.locationY, b.locationX - a.locationX);

// /**
//  * 제스처 계층 (설계서 §3, §12.3)
//  *  - 손가락 1개: 드래그 / 손가락 2개: 회전(비틀기) / 모두 떼면: 스냅 + 배치 검사
//  *  - 손가락 위치는 이 계층에서만 다루고, 격자 판정은 logic/ 의 순수 함수에 맡긴다.
//  *  - 드래그 중 위치는 Animated.Value로만 갱신 (React 재렌더 없음).
//  */
// export function useBlockBuilderGestures({ layout, game, locked, onInteractionStart }: Options) {
//   const layoutRef = useRef(layout);
//   layoutRef.current = layout;
//   const lockedRef = useRef(locked);
//   lockedRef.current = locked;
//   const gameRef = useRef(game);
//   gameRef.current = game;
//   const onStartRef = useRef(onInteractionStart);
//   onStartRef.current = onInteractionStart;

//   const runtime = useRef<Runtime | null>(null);
//   const pendingFinish = useRef<(() => void) | null>(null);

//   const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current; // 드래그 뷰 왼쪽 위 (px)
//   const lift = useRef(new Animated.Value(0)).current; // 0 → 1 (손가락 위로 띄우기)
//   const scale = useRef(new Animated.Value(1)).current;

//   const [dragView, setDragView] = useState<DragView | null>(null);
//   const [ghost, setGhost] = useState<Ghost>(null);

//   const liftPx = () => (layoutRef.current ? layoutRef.current.cellSize * DRAG_LIFT_CELLS : 0);

//   const cellsAt = (pieceId: PieceId, rotation: Rotation) =>
//     rotateCells(getPiece(pieceId).cells, rotation);

//   const setTopLeftFromCenter = (center: { x: number; y: number }, cells: Cell[]) => {
//     const L = layoutRef.current!;
//     const b = getBounds(cells);
//     pos.setValue({
//       x: center.x - (b.width * L.cellSize) / 2,
//       y: center.y - (b.height * L.cellSize) / 2,
//     });
//   };

//   const updateGhost = (rt: Runtime) => {
//     const L = layoutRef.current!;
//     const cells = cellsAt(rt.pieceId, rt.rotation);
//     const snap = computeSnap(
//       L,
//       cells,
//       { x: rt.center.x, y: rt.center.y - liftPx() },
//       gameRef.current.targetSet,
//       rt.occupancy,
//     );
//     const key = snap.valid ? `${snap.x},${snap.y},${rt.rotation}` : "none";
//     if (key === rt.ghostKey) return;
//     rt.ghostKey = key;
//     setGhost(snap.valid ? { cells: snap.cells } : null);
//   };

//   const finalizeNow = () => {
//     const f = pendingFinish.current;
//     if (f) f();
//   };

//   /* ───────── 집기 ───────── */

//   const startDrag = (hit: HitResult, p: { locationX: number; locationY: number }) => {
//     const L = layoutRef.current!;
//     const g = gameRef.current;
//     const state = g.piecesRef.current.find((s) => s.id === hit.pieceId)!;
//     const cells = cellsAt(state.id, state.rotation);
//     const b = getBounds(cells);
//     const finger = { x: p.locationX, y: p.locationY };

//     let center: { x: number; y: number };
//     let startScale = 1;
//     if (hit.source === "tray") {
//       const tl = trayPieceTopLeft(L, hit.slotIndex, b);
//       const trayCenter = {
//         x: tl.x + (b.width * L.trayCell) / 2,
//         y: tl.y + (b.height * L.trayCell) / 2,
//       };
//       const k = L.cellSize / L.trayCell;
//       // 트레이 크기에서 잡은 지점(비율)을 보드 크기로 환산해 같은 지점을 계속 잡고 있게 한다
//       center = {
//         x: finger.x - (finger.x - trayCenter.x) * k,
//         y: finger.y - (finger.y - trayCenter.y) * k,
//       };
//       startScale = 1 / k;
//     } else {
//       center = placedPieceCenter(L, cells, state.placement!.x, state.placement!.y);
//     }

//     const rt: Runtime = {
//       pieceId: state.id,
//       slotIndex: hit.slotIndex,
//       source: hit.source,
//       startState: state,
//       snapshot: g.piecesRef.current,
//       occupancy: g.occupancyExcluding(state.id),
//       rotation: state.rotation,
//       grab: { x: center.x - finger.x, y: center.y - finger.y },
//       center,
//       mode: "drag",
//       lastAngle: 0,
//       angleAccum: 0,
//       ghostKey: "",
//     };
//     runtime.current = rt;

//     setTopLeftFromCenter(center, cells);
//     scale.setValue(startScale);
//     lift.setValue(0);
//     Animated.parallel([
//       Animated.spring(scale, { toValue: 1, useNativeDriver: false, friction: 6, tension: 180 }),
//       Animated.timing(lift, { toValue: 1, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: false }),
//     ]).start();

//     setDragView({ pieceId: state.id, slotIndex: hit.slotIndex, rotation: state.rotation, cells });
//     g.setSelectedId(state.id);
//     onStartRef.current?.();
//     updateGhost(rt);
//   };

//   /* ───────── 회전 ───────── */

//   const rotateDragBy = (rt: Runtime, steps: number) => {
//     rt.rotation = addRotation(rt.rotation, steps);
//     const cells = cellsAt(rt.pieceId, rt.rotation);
//     setTopLeftFromCenter(rt.center, cells); // 중심 고정, 가로/세로가 바뀜
//     setDragView({ pieceId: rt.pieceId, slotIndex: rt.slotIndex, rotation: rt.rotation, cells });
//     scale.setValue(0.86); // 살짝 "톡" 하는 느낌
//     Animated.spring(scale, { toValue: 1, useNativeDriver: false, friction: 5, tension: 220 }).start();
//     rt.ghostKey = "";
//     updateGhost(rt);
//   };

//   const enterRotate = (rt: Runtime, touches: ReadonlyArray<{ locationX: number; locationY: number }>) => {
//     rt.mode = "rotate";
//     rt.lastAngle = angleOf(touches[0], touches[1]);
//     rt.angleAccum = 0;
//   };

//   /* ───────── 놓기 ───────── */

//   const finishDrag = (cancelled: boolean) => {
//     const rt = runtime.current;
//     const L = layoutRef.current;
//     if (!rt || !L) return;
//     rt.mode = "settling";
//     setGhost(null);

//     const g = gameRef.current;
//     const rotation = cancelled ? rt.startState.rotation : rt.rotation;
//     const cells = cellsAt(rt.pieceId, rotation);
//     const b = getBounds(cells);

//     const snap = cancelled
//       ? null
//       : computeSnap(L, cells, { x: rt.center.x, y: rt.center.y - liftPx() }, g.targetSet, rt.occupancy);

//     let targetTL: { x: number; y: number };
//     let targetScale = 1;

//     if (snap && snap.valid) {
//       g.commitMove(rt.snapshot, rt.pieceId, { rotation, placement: { x: snap.x, y: snap.y } });
//       targetTL = boardPieceTopLeft(L, snap.x, snap.y);
//     } else if (rt.source === "board") {
//       // 보드에서 집은 조각이 실패 → 원래 위치/방향으로 복원 (설계서 §7.4)
//       const s = rt.startState;
//       g.commitMove(rt.snapshot, rt.pieceId, { rotation: s.rotation, placement: s.placement });
//       targetTL = boardPieceTopLeft(L, s.placement!.x, s.placement!.y);
//     } else {
//       // 트레이에서 집은 조각이 실패 → 트레이로 복귀 (돌려 둔 방향은 유지)
//       g.commitMove(rt.snapshot, rt.pieceId, { rotation, placement: null });
//       targetTL = trayPieceTopLeft(L, rt.slotIndex, b);
//       // 트레이 복귀 시에는 중심 기준으로 작아지므로 왼쪽 위를 "보드 크기 뷰"의 중심에 맞춘다
//       const trayCenter = {
//         x: targetTL.x + (b.width * L.trayCell) / 2,
//         y: targetTL.y + (b.height * L.trayCell) / 2,
//       };
//       targetTL = {
//         x: trayCenter.x - (b.width * L.cellSize) / 2,
//         y: trayCenter.y - (b.height * L.cellSize) / 2,
//       };
//       targetScale = L.trayCell / L.cellSize;
//     }

//     const finalize = () => {
//       if (pendingFinish.current !== finalize) return;
//       pendingFinish.current = null;
//       runtime.current = null;
//       setDragView(null);
//     };
//     pendingFinish.current = finalize;

//     Animated.parallel([
//       Animated.timing(pos, { toValue: targetTL, duration: 140, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
//       Animated.timing(lift, { toValue: 0, duration: 140, useNativeDriver: false }),
//       Animated.timing(scale, { toValue: targetScale, duration: 140, useNativeDriver: false }),
//     ]).start(() => finalize());
//   };

//   /* ───────── 터치 이벤트 ───────── */

//   const onTouchStart = (e: GestureResponderEvent) => {
//     if (lockedRef.current || !layoutRef.current) return;
//     const ne = e.nativeEvent;
//     const rt = runtime.current;

//     if (rt && rt.mode === "settling") {
//       // 이전 조각이 아직 제자리로 돌아가는 중이면 바로 마무리하고 새 터치를 처리
//       pos.stopAnimation();
//       lift.stopAnimation();
//       scale.stopAnimation();
//       finalizeNow();
//     } else if (rt) {
//       if (rt.mode === "drag" && ne.touches.length >= 2) enterRotate(rt, ne.touches);
//       return;
//     }

//     // 새 드래그는 "첫 번째 손가락"으로만 시작한다 (손바닥/두 번째 손가락 오작동 방지)
//     if (ne.touches.length >= 2) return;
//     const t = ne.changedTouches[0] ?? ne.touches[0];
//     if (!t) return;
//     const g = gameRef.current;
//     const hit = hitTestPieces(layoutRef.current, g.piecesRef.current, g.getCells, t.locationX, t.locationY);
//     if (hit) startDrag(hit, t);
//   };

//   const onTouchMove = (e: GestureResponderEvent) => {
//     const rt = runtime.current;
//     if (!rt || rt.mode === "settling" || !layoutRef.current) return;
//     const touches = e.nativeEvent.touches;
//     if (touches.length === 0) return;

//     if (touches.length >= 2) {
//       if (rt.mode === "drag") enterRotate(rt, touches);
//       const a = angleOf(touches[0], touches[1]);
//       rt.angleAccum += normalizeAngleDelta(a - rt.lastAngle);
//       rt.lastAngle = a;
//       const { steps, rest } = consumeRotationSteps(rt.angleAccum);
//       rt.angleAccum = rest;
//       if (steps !== 0) rotateDragBy(rt, steps);
//       return;
//     }

//     if (rt.mode !== "drag") return;
//     const f = touches[0];
//     rt.center = { x: f.locationX + rt.grab.x, y: f.locationY + rt.grab.y };
//     setTopLeftFromCenter(rt.center, cellsAt(rt.pieceId, rt.rotation));
//     updateGhost(rt);
//   };

//   const onTouchEnd = (e: GestureResponderEvent) => {
//     const rt = runtime.current;
//     if (!rt || rt.mode === "settling") return;
//     const touches = e.nativeEvent.touches;

//     if (touches.length >= 2) return;
//     if (touches.length === 1) {
//       // 손가락 하나가 남음 → 다시 드래그 (남은 손가락 기준으로 집은 지점을 다시 계산)
//       if (rt.mode === "rotate") {
//         rt.mode = "drag";
//         rt.grab = { x: rt.center.x - touches[0].locationX, y: rt.center.y - touches[0].locationY };
//       }
//       return;
//     }
//     finishDrag(false);
//   };

//   const onTouchCancel = () => {
//     const rt = runtime.current;
//     if (!rt || rt.mode === "settling") return;
//     finishDrag(true);
//   };

//   // 화면을 벗어나거나 잠기면 들고 있던 조각을 정리
//   useEffect(() => {
//     if (locked && runtime.current && runtime.current.mode !== "settling") finishDrag(true);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [locked]);

//   useEffect(
//     () => () => {
//       pos.stopAnimation();
//       lift.stopAnimation();
//       scale.stopAnimation();
//       pendingFinish.current = null;
//     },
//     [pos, lift, scale],
//   );

//   const touchHandlers = { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel };

//   return { touchHandlers, dragView, ghost, anim: { pos, lift, scale } };
// }

import { useEffect, useRef, useState } from "react";
import { Animated, Easing, type GestureResponderEvent } from "react-native";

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
    onStartRef.current?.();
    updateGhost(rt);
  };

  /* ───────── 회전 ───────── */

  const rotateDragBy = (rt: Runtime, steps: number) => {
    rt.rotation = addRotation(rt.rotation, steps);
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

  /* ───────── 터치 이벤트 ───────── */

  const onTouchStart = (e: GestureResponderEvent) => {
    if (lockedRef.current || !layoutRef.current) return;
    const ne = e.nativeEvent;
    const rt = runtime.current;

    if (rt && rt.mode === "settling") {
      // 이전 조각이 아직 제자리로 돌아가는 중이면 바로 마무리하고 새 터치를 처리
      pos.stopAnimation();
      lift.stopAnimation();
      scale.stopAnimation();
      finalizeNow();
    } else if (rt) {
      if (rt.mode === "drag" && ne.touches.length >= 2)
        enterRotate(rt, ne.touches);
      return;
    }

    // 새 드래그는 "첫 번째 손가락"으로만 시작한다 (손바닥/두 번째 손가락 오작동 방지)
    if (ne.touches.length >= 2) return;
    const t = ne.changedTouches[0] ?? ne.touches[0];
    if (!t) return;
    const g = gameRef.current;
    const hit = hitTestPieces(
      layoutRef.current,
      g.piecesRef.current,
      g.getCells,
      t.locationX,
      t.locationY,
    );
    if (hit) startDrag(hit, t);
  };

  const onTouchMove = (e: GestureResponderEvent) => {
    const rt = runtime.current;
    if (!rt || rt.mode === "settling" || !layoutRef.current) return;
    const touches = e.nativeEvent.touches;
    if (touches.length === 0) return;

    if (touches.length >= 2) {
      if (rt.mode === "drag") enterRotate(rt, touches);
      const a = angleOf(touches[0], touches[1]);
      rt.angleAccum += normalizeAngleDelta(a - rt.lastAngle);
      rt.lastAngle = a;
      const { steps, rest } = consumeRotationSteps(rt.angleAccum);
      rt.angleAccum = rest;
      if (steps !== 0) rotateDragBy(rt, steps);
      return;
    }

    if (rt.mode !== "drag") return;
    const f = touches[0];
    rt.center = { x: f.locationX + rt.grab.x, y: f.locationY + rt.grab.y };
    setTopLeftFromCenter(rt.center, cellsAt(rt.pieceId, rt.rotation));
    updateGhost(rt);
  };

  const onTouchEnd = (e: GestureResponderEvent) => {
    const rt = runtime.current;
    if (!rt || rt.mode === "settling") return;
    const touches = e.nativeEvent.touches;

    if (touches.length >= 2) return;
    if (touches.length === 1) {
      // 손가락 하나가 남음 → 다시 드래그 (남은 손가락 기준으로 집은 지점을 다시 계산)
      if (rt.mode === "rotate") {
        rt.mode = "drag";
        rt.grab = {
          x: rt.center.x - touches[0].locationX,
          y: rt.center.y - touches[0].locationY,
        };
      }
      return;
    }
    finishDrag(false);
  };

  const onTouchCancel = () => {
    const rt = runtime.current;
    if (!rt || rt.mode === "settling") return;
    finishDrag(true);
  };

  // 화면을 벗어나거나 잠기면 들고 있던 조각을 정리
  useEffect(() => {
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
    },
    [pos, lift, scale],
  );

  const touchHandlers = {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onTouchCancel,
  };

  return { touchHandlers, dragView, ghost, anim: { pos, lift, scale } };
}
