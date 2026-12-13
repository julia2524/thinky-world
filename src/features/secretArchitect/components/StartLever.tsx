import React, { memo, useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  PanResponder,
  StyleSheet,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import {
  LEVER_KNOB_MARK,
  LEVER_LAYOUT,
  LEVER_TRACK_IMAGE,
  LEVER_WIDTH_RATIO,
  saTheme,
  secretArchitectAssets,
} from "../theme/secretArchitectTheme";

type Rect = { left: number; top: number; width: number; height: number };

/** 레버 배치 (모든 좌표는 Round 화면 기준 px, track·knob 은 레버 상자 기준) */
export type LeverGeometry = Rect & {
  /** 레일 그림 위치 (레버 상자 기준) */
  track: Rect;
  /** 쉬고 있을 때 손잡이 위치 (레버 상자 기준) */
  knob: { left: number; top: number; size: number };
  /** 손잡이가 내려갈 수 있는 거리 */
  travel: number;
  /** 퍼즐판 오른쪽 끝에서 레버가 오른쪽으로 튀어나간 길이 */
  extentRight: number;
};

/**
 * 퍼즐판 오른쪽에 붙는 레버의 위치·크기 계산.
 *  - 레일 이미지가 있으면: 이미지 비율 그대로, 왼쪽 받침대 끝을 판 테두리에 걸치고
 *    손잡이는 레일 홈(LEVER_TRACK_IMAGE.slot…)을 따라 움직인다.
 *  - 없으면: 코드로 그린 임시 레버 (가느다란 레일)
 */
export function computeLeverGeometry(
  boardRight: number,
  boardTop: number,
  board: number,
): LeverGeometry {
  const h = board * LEVER_LAYOUT.heightRatio;
  const top = boardTop + (board - h) / 2;

  if (secretArchitectAssets.leverTrack) {
    const img = LEVER_TRACK_IMAGE;
    const knob = board * LEVER_LAYOUT.knobRatio;
    const trackW = h * img.aspect;
    const left = boardRight - board * LEVER_LAYOUT.attachOverlap;
    const slotX = img.slotCenterX * trackW;
    const slotTop = img.slotTop * h;
    const slotBottom = img.slotBottom * h;
    const width = Math.max(trackW, slotX + knob / 2);
    return {
      left,
      top: top - knob / 2,
      width,
      height: h + knob,
      track: { left: 0, top: knob / 2, width: trackW, height: h },
      // 손잡이 가운데가 홈 맨 위에 오도록
      knob: { left: slotX - knob / 2, top: slotTop, size: knob },
      travel: slotBottom - slotTop,
      extentRight: left + width - boardRight,
    };
  }

  const w = board * LEVER_WIDTH_RATIO;
  const left = boardRight - w * 0.15;
  return {
    left,
    top,
    width: w,
    height: h,
    track: { left: 0, top: 0, width: w, height: h },
    knob: { left: 0, top: 0, size: w },
    travel: Math.max(0, h - w),
    extentRight: left + w - boardRight,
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
  /** 힌트: 레버를 반짝여서 "여기를 당겨!" 안내 */
  highlighted: boolean;
  onPull: () => void;
};

/**
 * 퍼즐판 오른쪽 옆면에 붙은 START 레버 (지침서 §4).
 * 다국어 대응을 위해 글씨 대신 ▶ 기호를 쓴다 (LEVER_KNOB_MARK).
 * - 손잡이를 아래로 끌어내리거나, 톡 누르면 "철컥" 내려갔다가 다시 올라온다.
 * - 끝까지 내려간 순간 onPull → 퍼즐이 섞인다.
 */
export const StartLever = memo(function StartLever({
  geometry: G,
  enabled,
  highlighted,
  onPull,
}: Props) {
  const travel = G.travel;
  const knobSize = G.knob.size;

  const knobY = useRef(new Animated.Value(0)).current;
  const idle = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const pulling = useRef(false);

  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const onPullRef = useRef(onPull);
  onPullRef.current = onPull;

  // 당겨 주기를 기다리는 동안 손잡이가 살짝 까딱거림
  useEffect(() => {
    if (!enabled) {
      idle.stopAnimation();
      idle.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(900),
        Animated.timing(idle, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(idle, { toValue: 0, duration: 320, easing: Easing.bounce, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [enabled, idle]);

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

  const pull = () => {
    if (pulling.current) return;
    pulling.current = true;
    Animated.timing(knobY, {
      toValue: travel,
      duration: 140,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      onPullRef.current();
      Animated.spring(knobY, {
        toValue: 0,
        friction: 5,
        tension: 70,
        useNativeDriver: true,
      }).start(() => {
        pulling.current = false;
      });
    });
  };

  const springBack = () =>
    Animated.spring(knobY, { toValue: 0, friction: 6, useNativeDriver: true }).start();

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => enabledRef.current && !pulling.current,
        onMoveShouldSetPanResponder: () => enabledRef.current && !pulling.current,
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_, g) => {
          knobY.setValue(Math.min(travel, Math.max(0, g.dy)));
        },
        onPanResponderRelease: (_, g) => {
          const isTap = Math.abs(g.dx) < 8 && Math.abs(g.dy) < 8;
          if (isTap || g.dy > travel * 0.4) pull();
          else springBack();
        },
        onPanResponderTerminate: springBack,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [travel],
  );

  const knobTranslate = Animated.add(
    knobY,
    idle.interpolate({ inputRange: [0, 1], outputRange: [0, travel * 0.12] }),
  );

  const trackAsset = secretArchitectAssets.leverTrack;
  const knobAsset = secretArchitectAssets.leverKnob;
  const T = G.track;
  const trackW = T.width * 0.38; // 코드로 그린 임시 레일 폭

  return (
    <View
      style={{ position: "absolute", left: G.left, top: G.top, width: G.width, height: G.height }}
      accessible
      accessibilityRole="button"
      accessibilityLabel="START 레버"
      accessibilityState={{ disabled: !enabled }}
      {...responder.panHandlers}
    >
      {/* 레일 */}
      {trackAsset ? (
        <Image
          source={trackAsset}
          resizeMode="stretch"
          style={{ position: "absolute", ...T }}
        />
      ) : (
        <>
          {/* 판과 레일을 잇는 받침 */}
          <View
            style={[
              styles.bracket,
              {
                left: T.left - T.width * 0.1,
                top: T.top + T.height * 0.12,
                width: T.width * 0.5,
                height: T.height * 0.76,
                borderRadius: T.width * 0.18,
              },
            ]}
          />
          <View
            style={[
              styles.track,
              {
                left: T.left + (T.width - trackW) / 2,
                top: T.top + T.width * 0.3,
                width: trackW,
                height: T.height - T.width * 0.6,
                borderRadius: trackW / 2,
              },
            ]}
          >
            <View
              style={{
                position: "absolute",
                left: trackW * 0.3,
                right: trackW * 0.3,
                top: trackW * 0.3,
                bottom: trackW * 0.3,
                borderRadius: trackW,
                backgroundColor: saTheme.leverTrackGroove,
              }}
            />
          </View>
        </>
      )}

      {/* 손잡이 */}
      <Animated.View
        style={{
          position: "absolute",
          left: G.knob.left,
          top: G.knob.top,
          width: knobSize,
          height: knobSize,
          opacity: enabled ? 1 : 0.55,
          transform: [{ translateY: knobTranslate }],
        }}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.glow,
            {
              left: -knobSize * 0.12,
              top: -knobSize * 0.12,
              width: knobSize * 1.24,
              height: knobSize * 1.24,
              borderRadius: knobSize * 0.62,
              opacity: glow,
            },
          ]}
        />
        {knobAsset ? (
          <View style={[styles.center, { width: knobSize, height: knobSize }]}>
            <Image
              source={knobAsset}
              resizeMode="contain"
              style={{ position: "absolute", width: knobSize, height: knobSize }}
            />
            {LEVER_KNOB_MARK === "play" && <PlayMark size={knobSize} />}
          </View>
        ) : (
          <View
            style={[
              styles.knob,
              { width: knobSize, height: knobSize, borderRadius: knobSize / 2 },
            ]}
          >
            <LinearGradient
              colors={[saTheme.leverKnobLight, saTheme.leverKnobMain, saTheme.leverKnobEdge]}
              locations={[0, 0.55, 1]}
              style={[StyleSheet.absoluteFill, { borderRadius: knobSize / 2 }]}
            />
            {/* 플라스틱 광택 */}
            <View
              style={{
                position: "absolute",
                top: knobSize * 0.1,
                left: knobSize * 0.22,
                width: knobSize * 0.56,
                height: knobSize * 0.2,
                borderRadius: knobSize * 0.1,
                backgroundColor: "rgba(255,255,255,0.35)",
              }}
            />
            {LEVER_KNOB_MARK === "play" && <PlayMark size={knobSize} />}
          </View>
        )}
      </Animated.View>
    </View>
  );
});

/** 손잡이 가운데 ▶ 기호 (흰색 + 살짝 그림자). 시각적 중심을 맞추려고 오른쪽으로 조금 옮김 */
function PlayMark({ size }: { size: number }) {
  return (
    <Ionicons
      name="play"
      size={size * 0.46}
      color="#FFFFFF"
      style={[styles.mark, { marginLeft: size * 0.06 }]}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  bracket: {
    position: "absolute",
    backgroundColor: saTheme.frameWoodDeep,
    borderWidth: 2,
    borderColor: "#4A2C18",
  },
  track: {
    position: "absolute",
    backgroundColor: saTheme.leverTrack,
    borderWidth: 2,
    borderColor: "#3A2414",
  },
  knob: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: saTheme.leverKnobEdge,
    shadowColor: "#3A1A08",
    shadowOpacity: 0.35,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  mark: {
    textShadowColor: "rgba(120,40,10,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  glow: {
    position: "absolute",
    backgroundColor: saTheme.hintGlow,
    borderWidth: 3,
    borderColor: saTheme.hintEdge,
  },
});
