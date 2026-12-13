import React, { memo, useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { Direction } from "../types/slidingPuzzle.types";
import { saTheme } from "../theme/secretArchitectTheme";

/** 정사각형 판 안에서 그림이 놓이는 위치 (가운데 기준 cover) */
export type PictureFit = { width: number; height: number; offsetX: number; offsetY: number };

type Props = {
  picture: ImageSourcePropType;
  fit: PictureFit;
  /** 이 조각이 완성 그림에서 원래 있던 칸 (= tileId) */
  homePos: number;
  /** 지금 놓여 있는 칸 */
  pos: number;
  size: number;
  cell: number;
  gap: number;
  /** false 면 숨김 (빈칸 조각) */
  visible: boolean;
  moveMs: number;
  /** 힌트: 0 없음, 1 반짝임, 2 이상 반짝임 + 방향 화살표 */
  hintLevel: number;
  hintDirection: Direction | null;
};

const ARROW_ROTATION: Record<Direction, string> = {
  right: "0deg",
  down: "90deg",
  left: "180deg",
  up: "270deg",
};

/**
 * 퍼즐 조각 하나.
 * 원본 그림 1장을 판 크기로 깔고, 이 조각의 원래 자리만큼만 잘라 보여 준다.
 * (조각별 이미지 파일 없음 · 이동할 때 이미지를 다시 불러오지 않고 위치만 움직임)
 */
export const SlidingTile = memo(function SlidingTile({
  picture,
  fit,
  homePos,
  pos,
  size,
  cell,
  gap,
  visible,
  moveMs,
  hintLevel,
  hintDirection,
}: Props) {
  const x = (pos % size) * cell;
  const y = Math.floor(pos / size) * cell;

  const position = useRef(new Animated.ValueXY({ x, y })).current;
  const opacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  // 칸이 바뀌면 미끄러지듯 이동
  useEffect(() => {
    Animated.timing(position, {
      toValue: { x, y },
      duration: moveMs,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [x, y, moveMs, position]);

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: visible ? 320 : 140,
      useNativeDriver: true,
    }).start();
  }, [visible, opacity]);

  useEffect(() => {
    if (hintLevel <= 0) {
      pulse.stopAnimation();
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 420, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.25, duration: 420, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hintLevel, pulse]);

  const half = gap / 2;
  const inner = cell - gap;
  const radius = Math.max(3, inner * 0.08);
  const edge = Math.max(1, Math.round(inner * 0.018));

  const homeX = (homePos % size) * cell + half;
  const homeY = Math.floor(homePos / size) * cell + half;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.tile,
        {
          left: half,
          top: half,
          width: inner,
          height: inner,
          borderRadius: radius,
          opacity,
          transform: position.getTranslateTransform(),
        },
      ]}
    >
      <View style={[styles.clip, { borderRadius: radius }]}>
        <Image
          source={picture}
          fadeDuration={0}
          resizeMode="stretch"
          style={{
            position: "absolute",
            left: fit.offsetX - homeX,
            top: fit.offsetY - homeY,
            width: fit.width,
            height: fit.height,
          }}
        />
        {/* 플라스틱 조각 느낌의 테두리 (위·왼쪽 밝게, 아래·오른쪽 어둡게) */}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: radius,
              borderWidth: edge,
              borderTopColor: saTheme.tileHighlight,
              borderLeftColor: saTheme.tileHighlight,
              borderBottomColor: saTheme.tileShade,
              borderRightColor: saTheme.tileShade,
            },
          ]}
        />
      </View>

      {hintLevel > 0 && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: radius,
              borderWidth: Math.max(3, inner * 0.05),
              borderColor: saTheme.hintEdge,
              backgroundColor: "rgba(255, 231, 156, 0.28)",
              opacity: pulse,
            },
          ]}
        />
      )}

      {hintLevel >= 2 && hintDirection && (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <View
            style={[
              styles.arrowBadge,
              {
                width: inner * 0.42,
                height: inner * 0.42,
                borderRadius: inner * 0.21,
                transform: [{ rotate: ARROW_ROTATION[hintDirection] }],
              },
            ]}
          >
            <Ionicons name="arrow-forward" size={inner * 0.3} color={saTheme.hintEdge} />
          </View>
        </View>
      )}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  tile: {
    position: "absolute",
    shadowColor: "#2A1608",
    shadowOpacity: 0.35,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    backgroundColor: "#FFF9EB",
  },
  clip: {
    position: "absolute",
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  arrowBadge: {
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: saTheme.hintEdge,
  },
});
