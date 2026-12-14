import React, { memo, useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

import { rlTheme } from "../theme/rotateLabTheme";

type Props = {
  left: number;
  top: number;
  size: number;
  /** 카드가 위에 올라와 있음 (놓으면 검사) */
  hovered: boolean;
  /** 정답이 들어옴 → 빛남 */
  lit: boolean;
  /** 아직 카드를 끌 수 없는 동안은 흐리게 */
  active: boolean;
};

/** (지금은 쓰지 않음 — 정답은 TargetDevice 에 꽂는다) 정답 카드를 놓는 목표 슬롯 */
export const DropSlot = memo(function DropSlot({ left, top, size, hovered, lit, active }: Props) {
  const pulse = useRef(new Animated.Value(0)).current;
  const light = useRef(new Animated.Value(0)).current;

  // 끌 수 있게 되면 "여기에 놓아!" 하고 은은하게 숨쉬기
  useEffect(() => {
    if (!active || lit) {
      pulse.stopAnimation();
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, lit, pulse]);

  useEffect(() => {
    Animated.timing(light, { toValue: lit ? 1 : hovered ? 0.6 : 0, duration: 200, useNativeDriver: true }).start();
  }, [lit, hovered, light]);

  const radius = size * 0.14;

  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left, top, width: size, height: size, opacity: active || lit ? 1 : 0.55 }}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          styles.glow,
          {
            borderRadius: radius * 1.3,
            transform: [{ scale: 1.12 }],
            opacity: Animated.add(light, pulse.interpolate({ inputRange: [0, 1], outputRange: [0, 0.25] })),
          },
        ]}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.slot,
          { borderRadius: radius, borderWidth: Math.max(2, size * 0.035) },
        ]}
      />
      {/* 네 귀퉁이 반짝임 */}
      {[
        [0.08, 0.08],
        [0.92, 0.08],
        [0.08, 0.92],
        [0.92, 0.92],
      ].map(([x, y], i) => (
        <Animated.View
          key={i}
          style={[
            styles.sparkle,
            {
              left: size * x - size * 0.035,
              top: size * y - size * 0.035,
              width: size * 0.07,
              height: size * 0.07,
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
            },
          ]}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  glow: {
    backgroundColor: "rgba(255, 213, 102, 0.6)",
  },
  slot: {
    backgroundColor: "rgba(255, 249, 235, 0.35)",
    borderStyle: "dashed",
    borderColor: rlTheme.gold,
  },
  sparkle: {
    position: "absolute",
    backgroundColor: rlTheme.goldLight,
    transform: [{ rotate: "45deg" }],
  },
});
