import { t } from "../../../i18n";
import React, { memo, useEffect, useRef } from "react";
import { Animated, Easing, Pressable, View } from "react-native";

import type { Piece } from "../types/patternMachine.types";
import { pmTheme } from "../theme/patternMachineTheme";
import { GemTile } from "./GemTile";
import { GardenScene } from "./GardenScene";

type Props = {
  left: number;
  top: number;
  size: number;
  piece: Piece | null;
  /** 정원 장면 칸이면 장면 */
  scene?: Piece[] | null;
  /** 정원의 빈 장면 칸 */
  sceneSlot?: boolean;
  showDir: boolean;
  /** 빈 자리 모양 (GemTile 참고) */
  empty?: "slot" | "none";
  /** 힌트: 규칙이 드러나는 칸 · 다음에 놓을 칸 */
  glow: boolean;
  /** 틀린 조각 고치기에서 고른 칸 */
  selected: boolean;
  /** 방금 채워짐 → 통 튀어 오름 */
  filledKey: string | null;
  /** 라운드 완성 연출 0→1 */
  solved: Animated.Value;
  /** 완성 연출에서 이 칸이 빛나는 순서 (0~1) */
  wave: number;
  /** 눌렀을 때 (틀린 조각 고치기) */
  onPress?: () => void;
  /** 눌렀는데 아닌 칸 → 살짝 흔들기 */
  shakeKey: number;
};

/** 판의 칸 하나: 보석 타일 또는 빈 자리 + 힌트·선택·완성 빛 */
export const BoardCell = memo(function BoardCell({
  left,
  top,
  size,
  piece,
  scene,
  sceneSlot,
  showDir,
  empty = "slot",
  glow,
  selected,
  filledKey,
  solved,
  wave,
  onPress,
  shakeKey,
}: Props) {
  const pop = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const glowA = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!filledKey) return;
    pop.setValue(0.6);
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }).start();
  }, [filledKey, pop]);

  useEffect(() => {
    if (!shakeKey) return;
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 100, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, easing: Easing.linear, useNativeDriver: true }),
    ]).start();
  }, [shakeKey, shake]);

  useEffect(() => {
    Animated.timing(glowA, { toValue: glow || selected ? 1 : 0, duration: 260, useNativeDriver: true }).start();
  }, [glow, selected, glowA]);

  // 완성 때 칸마다 차례로 빛나며 살짝 커짐
  const lit = solved.interpolate({
    inputRange: [0, Math.min(0.99, wave * 0.6), Math.min(1, wave * 0.6 + 0.25), 1],
    outputRange: [0, 0, 1, 1],
  });
  const ring = size * 0.06;

  const body = (
    <Animated.View
      style={{
        width: size,
        height: size,
        transform: [
          { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-size * 0.07, size * 0.07] }) },
          { scale: Animated.multiply(pop, lit.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.12, 1] })) },
        ],
      }}
    >
      {/* 힌트·선택: 금빛 테 (깜빡이지 않음) */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: -ring,
          top: -ring,
          width: size + ring * 2,
          height: size + ring * 2,
          borderRadius: size * 0.24,
          borderWidth: ring,
          borderColor: selected ? pmTheme.goldLight : pmTheme.gold,
          backgroundColor: "rgba(255, 224, 138, 0.25)",
          opacity: glowA,
        }}
      />
      {scene ? (
        <GardenScene scene={scene} size={size} />
      ) : sceneSlot ? (
        // 비어 있는 화단: 타일이 빠진 칸 4개
        <GardenScene scene={[null, null, null, null]} size={size} />
      ) : (
        <GemTile piece={piece} size={size} showDir={showDir} empty={empty} />
      )}
      {/* 완성 빛 */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: size,
          height: size,
          borderRadius: size * 0.18,
          backgroundColor: "rgba(255, 236, 160, 0.45)",
          opacity: lit.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0.25] }),
        }}
      />
    </Animated.View>
  );

  return (
    <View style={{ position: "absolute", left, top, width: size, height: size }}>
      {onPress ? (
        <Pressable onPress={onPress} hitSlop={size * 0.08} accessibilityRole="button" accessibilityLabel={t("board.piece")}>
          {body}
        </Pressable>
      ) : (
        body
      )}
    </View>
  );
});
