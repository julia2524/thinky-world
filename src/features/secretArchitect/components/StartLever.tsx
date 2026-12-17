import { t } from "../../../i18n";
import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Image, PanResponder, StyleSheet, View } from "react-native";

import {
  LEVER_ARM_IMAGE,
  LEVER_GUIDE_ARROW,
  LEVER_LAYOUT,
  LEVER_MOUNT_IMAGE,
  saTheme,
  secretArchitectAssets,
} from "../theme/secretArchitectTheme";
import { haptic } from "../../../utils/haptics";
import { playSfx } from "../../../services/sfx";

type Rect = { left: number; top: number; width: number; height: number };

/**
 * 레버 배치. left/top/width/height 는 Round 화면 기준 px,
 * 나머지는 모두 레버 상자(손잡이가 돌아가는 범위 전체) 기준 px.
 */
export type LeverGeometry = Rect & {
  /** 퍼즐판 옆면에 붙는 받침 */
  mount: Rect;
  /** 똑바로 서 있을 때(회전 전) 손잡이 이미지 자리 */
  arm: Rect;
  /** 축 덮개 */
  hub: Rect;
  /** 회전축 */
  pivot: { x: number; y: number };
  /** 회전축 ~ 구슬 꼭대기 길이 */
  armLength: number;
  /** "아래로 당겨!" 곡선 화살표: 회전축을 중심으로 한 원호의 반지름·굵기 */
  guide: { radius: number; thickness: number };
  /** 퍼즐판 오른쪽 끝에서 레버(돌아가는 범위 포함)가 오른쪽으로 튀어나간 길이 */
  extentRight: number;
};

const toRad = (deg: number) => (deg * Math.PI) / 180;

/**
 * 퍼즐판 오른쪽 옆면에 붙는 레버의 위치·크기 계산.
 * 받침 왼쪽 끝을 판 테두리에 걸치고, 받침의 둥근 홈 가운데가 회전축.
 * 손잡이는 그 축을 중심으로 화면 안에서 바깥쪽으로 돌아 내려온다 (슬롯머신 손잡이처럼).
 */
export function computeLeverGeometry(
  boardRight: number,
  boardTop: number,
  board: number,
): LeverGeometry {
  const Lo = LEVER_LAYOUT;
  const M = LEVER_MOUNT_IMAGE;
  const A = LEVER_ARM_IMAGE;

  const mh = board * Lo.mountHeightRatio;
  const mw = mh * M.aspect;
  const mLeft = boardRight - board * Lo.attachOverlap;
  const mTop = boardTop + board * Lo.mountCenterY - mh / 2;

  const px = mLeft + M.pivotX * mw;
  const py = mTop + M.pivotY * mh;

  const len = board * Lo.armLengthRatio;
  const ah = len / A.pivotY;
  const aw = ah * A.aspect;
  const armLeft = px - A.pivotX * aw;
  const armTop = py - A.pivotY * ah;
  const hub = board * Lo.hubRatio;

  // 구슬이 지나가는 길 전체를 감싸는 상자 (살짝 되튀는 만큼 여유 포함)
  const ballR = aw / 2;
  let minX = Math.min(mLeft, armLeft);
  let maxX = Math.max(mLeft + mw, armLeft + aw);
  let minY = Math.min(mTop, armTop);
  let maxY = Math.max(mTop + mh, py + hub / 2);
  for (let a = Lo.restAngle - 14; a <= Lo.pulledAngle + 6; a += 4) {
    const r = toRad(a);
    const bx = px + Math.sin(r) * (len - ballR);
    const by = py - Math.cos(r) * (len - ballR);
    minX = Math.min(minX, bx - ballR);
    maxX = Math.max(maxX, bx + ballR);
    minY = Math.min(minY, by - ballR);
    maxY = Math.max(maxY, by + ballR);
  }

  // 안내 화살표 원호 (구슬 길 바깥). 보이지 않는 Level 에서도 판 크기가 같도록 항상 자리를 잡아 둔다
  const GA = LEVER_GUIDE_ARROW;
  const guideThickness = len * GA.thicknessRatio;
  const guideRadius = len + aw * GA.gapRatio + guideThickness / 2;
  const guideReach = guideRadius + guideThickness * 1.4;
  for (let a = GA.startAngle; a <= GA.endAngle; a += 5) {
    const r = toRad(a);
    minX = Math.min(minX, px + Math.sin(r) * guideReach);
    maxX = Math.max(maxX, px + Math.sin(r) * guideReach);
    minY = Math.min(minY, py - Math.cos(r) * guideReach);
    maxY = Math.max(maxY, py - Math.cos(r) * guideReach);
  }

  return {
    left: minX,
    top: minY,
    width: maxX - minX,
    height: maxY - minY,
    mount: { left: mLeft - minX, top: mTop - minY, width: mw, height: mh },
    arm: { left: armLeft - minX, top: armTop - minY, width: aw, height: ah },
    hub: { left: px - hub / 2 - minX, top: py - hub / 2 - minY, width: hub, height: hub },
    pivot: { x: px - minX, y: py - minY },
    armLength: len,
    guide: { radius: guideRadius, thickness: guideThickness },
    extentRight: maxX - boardRight,
  };
}

/** 판 한 변이 1일 때 레버가 오른쪽으로 튀어나가는 비율 (판 크기 계산용) */
export function leverExtentRatio(): number {
  return computeLeverGeometry(1, 0, 1).extentRight;
}

type Props = {
  geometry: LeverGeometry;
  /** 당길 수 있는 상태인가 (완성 그림 미리보기 중에만 true) */
  enabled: boolean;
  /** 힌트: 구슬을 반짝여서 "여기를 당겨!" 안내 */
  highlighted: boolean;
  /** 처음 몇 Level 에서만: 손잡이 길을 따라 휘어진 "아래로 당겨!" 화살표 (한 번 당기면 사라짐) */
  showGuide?: boolean;
  onPull: () => void;
};

/** 손가락을 이만큼(손잡이 길이 × 배수) 내리면 끝까지 당긴 것 */
const DRAG_RANGE = 1.4;

/**
 * 퍼즐판 오른쪽 옆면에 붙은 START 레버 (지침서 §4). 글씨 없이 발바닥 구슬로 표시 (다국어 대응).
 * - 손잡이를 아래로 끌어내리거나 톡 누르면, 축을 중심으로 바깥쪽으로 돌아 "철컥" 내려갔다가 다시 올라온다.
 * - 끝까지 내려간 순간 onPull → 퍼즐이 섞인다.
 */
export const StartLever = memo(function StartLever({
  geometry: G,
  enabled,
  highlighted,
  showGuide = false,
  onPull,
}: Props) {
  const { restAngle, pulledAngle } = LEVER_LAYOUT;
  const span = pulledAngle - restAngle;

  /** 0 = 쉬는 자리, 1 = 끝까지 당김 */
  const pullT = useRef(new Animated.Value(0)).current;
  const nudge = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const pulling = useRef(false);
  const [pulledOnce, setPulledOnce] = useState(false);
  const dragT = useRef(0);

  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const onPullRef = useRef(onPull);
  onPullRef.current = onPull;

  // 한참 안 당기면 손잡이가 아래로 살짝 "까딱" → 당기는 방향을 알려 줌
  useEffect(() => {
    if (!enabled) {
      nudge.stopAnimation();
      nudge.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(2400),
        Animated.timing(nudge, { toValue: 0.1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(nudge, { toValue: 0, duration: 420, easing: Easing.out(Easing.back(2)), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [enabled, nudge]);

  useEffect(() => {
    if (!highlighted || !enabled) {
      glow.stopAnimation();
      glow.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.2, duration: 450, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [highlighted, enabled, glow]);

  const guideVisible = showGuide && enabled && !pulledOnce;
  const pull = (from: number) => {
    if (pulling.current) return;
    pulling.current = true;
    setPulledOnce(true);
    nudge.stopAnimation();
    nudge.setValue(0);
    Animated.timing(pullT, {
      toValue: 1,
      duration: 80 + 240 * (1 - from),
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      haptic.correct(); // 끝까지 당겨져 퍼즐이 섞이기 시작 → "토독"
      playSfx("slide");
      onPullRef.current();
      Animated.sequence([
        Animated.delay(160),
        Animated.timing(pullT, {
          toValue: 0,
          duration: 620,
          easing: Easing.out(Easing.back(1.6)),
          useNativeDriver: true,
        }),
      ]).start(() => {
        dragT.current = 0;
        pulling.current = false;
      });
    });
  };

  const springBack = () => {
    dragT.current = 0;
    Animated.timing(pullT, {
      toValue: 0,
      duration: 320,
      easing: Easing.out(Easing.back(1.6)),
      useNativeDriver: true,
    }).start();
  };

  const dragRange = G.armLength * DRAG_RANGE;
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => enabledRef.current && !pulling.current,
        onMoveShouldSetPanResponder: () => enabledRef.current && !pulling.current,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          haptic.thunk(); // 레버를 잡는 순간 "철컥"
          playSfx("lever");
          nudge.stopAnimation();
          nudge.setValue(0);
        },
        onPanResponderMove: (_, g) => {
          const t = Math.min(1, Math.max(0, g.dy / dragRange));
          dragT.current = t;
          pullT.setValue(t);
        },
        onPanResponderRelease: (_, g) => {
          const isTap = Math.abs(g.dx) < 8 && Math.abs(g.dy) < 8;
          if (isTap || dragT.current > 0.4) pull(dragT.current);
          else springBack();
        },
        onPanResponderTerminate: springBack,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dragRange],
  );

  // 되튈 때 0 아래로 살짝 넘어가도 각도가 이어지도록 범위를 넓혀 둔다
  const rotate = Animated.add(pullT, nudge).interpolate({
    inputRange: [-1, 0, 1, 2],
    outputRange: [
      `${restAngle - span}deg`,
      `${restAngle}deg`,
      `${pulledAngle}deg`,
      `${pulledAngle + span}deg`,
    ],
  });

  const { mountAsset, armAsset, hubAsset } = {
    mountAsset: secretArchitectAssets.leverMount,
    armAsset: secretArchitectAssets.leverArm,
    hubAsset: secretArchitectAssets.leverHub,
  };
  const A = G.arm;
  const ball = A.width; // 구슬 지름 ≈ 손잡이 이미지 폭

  return (
    <View
      style={{ position: "absolute", left: G.left, top: G.top, width: G.width, height: G.height }}
      accessible
      accessibilityRole="button"
      accessibilityLabel={t("sa.leverA11y")}
      accessibilityState={{ disabled: !enabled }}
      {...responder.panHandlers}
    >
      {/* 처음 몇 Level: "아래로 당겨!" 곡선 화살표 */}
      {guideVisible && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <GuideArrow cx={G.pivot.x} cy={G.pivot.y} radius={G.guide.radius} thickness={G.guide.thickness} />
        </View>
      )}

      {/* 받침 */}
      {mountAsset ? (
        <Image source={mountAsset} resizeMode="stretch" style={{ position: "absolute", ...G.mount }} />
      ) : (
        <View
          style={[
            styles.fallbackMount,
            { ...G.mount, borderRadius: G.mount.width * 0.18 },
          ]}
        />
      )}

      {/* 손잡이 (고리 가운데를 축으로 회전) */}
      <Animated.View
        style={{
          position: "absolute",
          ...A,
          transformOrigin: `${LEVER_ARM_IMAGE.pivotX * 100}% ${LEVER_ARM_IMAGE.pivotY * 100}%`,
          transform: [{ rotate }],
        }}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.glow,
            {
              left: -ball * 0.15,
              top: -ball * 0.15,
              width: ball * 1.3,
              height: ball * 1.3,
              borderRadius: ball * 0.65,
              opacity: glow,
            },
          ]}
        />
        {armAsset ? (
          <Image source={armAsset} resizeMode="stretch" style={{ position: "absolute", width: A.width, height: A.height }} />
        ) : (
          <>
            <View
              style={[
                styles.fallbackRod,
                { left: A.width * 0.4, width: A.width * 0.2, top: ball * 0.8, height: A.height - ball * 0.8 },
              ]}
            />
            <View style={[styles.fallbackBall, { width: ball, height: ball, borderRadius: ball / 2 }]} />
          </>
        )}
      </Animated.View>

      {/* 축 덮개 */}
      {hubAsset ? (
        <Image source={hubAsset} resizeMode="stretch" style={{ position: "absolute", ...G.hub }} />
      ) : (
        <View style={[styles.fallbackHub, { ...G.hub, borderRadius: G.hub.width / 2 }]} />
      )}
    </View>
  );
});

/**
 * 회전축(cx, cy)을 중심으로 위 → 아래로 휘어진 화살표. (SVG 없이 작은 원을 이어 그린다)
 * 위는 노랑, 아래로 갈수록 빨강 + 갈색 테두리.
 */
const GuideArrow = memo(function GuideArrow({
  cx,
  cy,
  radius,
  thickness,
}: {
  cx: number;
  cy: number;
  radius: number;
  thickness: number;
}) {
  const GA = LEVER_GUIDE_ARROW;
  const outlineW = Math.max(1.5, thickness * 0.3);
  const headLen = thickness * 2.1;
  const headW = thickness * 2.5;
  // 몸통은 화살촉 밑변까지만
  const bodyEnd = GA.endAngle - ((headLen * 0.55) / radius) * (180 / Math.PI);
  const steps = Math.max(12, Math.ceil(((bodyEnd - GA.startAngle) * Math.PI * radius) / 180 / (thickness * 0.3)));

  const color = (t: number) => {
    const c = GA.colorStart.map((v, i) => Math.round(v + (GA.colorEnd[i] - v) * t));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  };
  const at = (deg: number, r = radius) => {
    const a = toRad(deg);
    return { x: cx + Math.sin(a) * r, y: cy - Math.cos(a) * r };
  };

  const dots = Array.from({ length: steps + 1 }, (_, i) => {
    const deg = GA.startAngle + ((bodyEnd - GA.startAngle) * i) / steps;
    return { ...at(deg), t: i / steps };
  });

  // 화살촉: 원호 끝에서 접선 방향(시계 방향)으로 향하는 삼각형
  const tipBase = at(bodyEnd);
  const headRotate = `${GA.endAngle + 90}deg`;
  const triangle = (w: number, h: number, fill: string) => (
    <View
      style={{
        position: "absolute",
        left: tipBase.x - w / 2,
        top: tipBase.y - h / 2,
        width: 0,
        height: 0,
        borderLeftWidth: w / 2,
        borderRightWidth: w / 2,
        borderBottomWidth: h,
        borderLeftColor: "transparent",
        borderRightColor: "transparent",
        borderBottomColor: fill,
        transform: [{ rotate: headRotate }, { translateY: -h * 0.35 }],
      }}
    />
  );

  const o = outlineW * 2;
  return (
    <>
      {/* 테두리 */}
      {dots.map((d, i) => (
        <View
          key={`o${i}`}
          style={{
            position: "absolute",
            left: d.x - (thickness + o) / 2,
            top: d.y - (thickness + o) / 2,
            width: thickness + o,
            height: thickness + o,
            borderRadius: (thickness + o) / 2,
            backgroundColor: GA.outline,
          }}
        />
      ))}
      {triangle(headW + o * 1.6, headLen + o * 1.6, GA.outline)}
      {/* 몸통 */}
      {dots.map((d, i) => (
        <View
          key={`f${i}`}
          style={{
            position: "absolute",
            left: d.x - thickness / 2,
            top: d.y - thickness / 2,
            width: thickness,
            height: thickness,
            borderRadius: thickness / 2,
            backgroundColor: color(d.t),
          }}
        />
      ))}
      {triangle(headW, headLen, color(1))}
    </>
  );
});

const styles = StyleSheet.create({
  glow: {
    position: "absolute",
    backgroundColor: saTheme.hintGlow,
    borderWidth: 3,
    borderColor: saTheme.hintEdge,
  },
  fallbackMount: {
    position: "absolute",
    backgroundColor: saTheme.leverTrack,
    borderWidth: 2,
    borderColor: "#3A2414",
  },
  fallbackRod: {
    position: "absolute",
    backgroundColor: "#C9A24A",
    borderRadius: 4,
  },
  fallbackBall: {
    position: "absolute",
    left: 0,
    top: 0,
    backgroundColor: saTheme.leverKnobMain,
    borderWidth: 3,
    borderColor: saTheme.leverKnobEdge,
  },
  fallbackHub: {
    position: "absolute",
    backgroundColor: "#D9A93F",
    borderWidth: 2,
    borderColor: "#7A5520",
  },
});
