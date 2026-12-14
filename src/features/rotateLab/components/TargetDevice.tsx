import React, { memo, useRef } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import type { ImageSourcePropType } from "react-native";

import type { Cell, Shape } from "../types/rotateLab.types";
import { ShapeView, shapeSpan } from "./ShapeView";
import { ObjectImage } from "./ObjectImage";
import { PolygonView } from "./PolygonView";
import { DEVICE_DISC_RATIO, rlTheme, rotateLabAssets, type GemKind } from "../theme/rotateLabTheme";

/** 장치에 보여 줄 기준: 블록 도형 또는 사물 그림 (둘 다 처음 방향으로 놓인 상태) */
export type TargetVisual =
  | { kind: "blocks"; cells: Shape; colors: string[] }
  | { kind: "image"; source: ImageSourcePropType; startRotation: number }
  | { kind: "polygon"; poly: Cell[]; grid: number; showGrid: boolean; gem: GemKind };

type Props = {
  left: number;
  top: number;
  /** 장치 지름 */
  size: number;
  visual: TargetVisual;
  /** 누적 회전 각도(도). 시계 방향이 + */
  angle: Animated.Value;
  /** 0~1: 정답 때 장치가 빛남 */
  glow: Animated.Value;
  /** 정답 때 도형이 통 튀어 오름 */
  pop: Animated.Value;
  /** (평면도형) 0 = 그림자 자리, 1 = 보석으로 채워짐 */
  reveal?: Animated.Value;
  /** 카드를 꽂을 수 있는 동안: 원판 둘레에 금빛 점선이 은은하게 숨 쉼 ("여기에 꽂아!") */
  inviting: boolean;
  /** 끌고 있는 카드가 장치 위에 올라와 있음 (놓으면 검사) */
  hovered: boolean;
};

/**
 * 가운데 원형 장치 + 기준 도형 (화면에서 가장 중요한 요소).
 * 정답 카드를 이 장치에 끌어다 꽂으면(열쇠처럼) 장치가 작동한다.
 * 도형은 원판 위에서 정사각형 상자째로 돌기 때문에 90° 회전해도 넘치지 않는다.
 */
export const TargetDevice = memo(function TargetDevice({
  left,
  top,
  size,
  visual,
  angle,
  glow,
  pop,
  reveal,
  inviting,
  hovered,
}: Props) {
  const asset = rotateLabAssets.deviceFrame;
  // reveal 이 없으면(다른 퍼즐 종류) 처음부터 채워진 상태
  const filled = useRef(new Animated.Value(1)).current;
  const revealed = reveal ?? filled;
  const disc = size * DEVICE_DISC_RATIO;
  const box = disc * 0.68;
  const cell = visual.kind === "blocks" ? Math.min(box / shapeSpan(visual.cells), disc * 0.17) : 0;

  const rotate = angle.interpolate({
    inputRange: [-3600, 3600],
    outputRange: ["-3600deg", "3600deg"],
  });

  return (
    <View pointerEvents="none" style={{ position: "absolute", left, top, width: size, height: size }}>
      {/* 정답 때 퍼지는 금빛 */}
      <Animated.View
        style={[
          styles.glow,
          {
            left: -size * 0.06,
            top: -size * 0.06,
            width: size * 1.12,
            height: size * 1.12,
            borderRadius: size * 0.56,
            opacity: glow,
            transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.04] }) }],
          },
        ]}
      />

      {asset ? (
        <Image
          source={asset}
          resizeMode="contain"
          // absoluteFill 만으로는 이미지가 원본 크기로 그려져서, 크기를 직접 준다
          style={{ position: "absolute", left: 0, top: 0, width: size, height: size }}
        />
      ) : (
        <>
          {/* 청록 링 + 금테 */}
          <LinearGradient
            colors={[rlTheme.tealLight, rlTheme.teal, rlTheme.tealDeep]}
            style={[StyleSheet.absoluteFill, styles.ring, { borderRadius: size / 2 }]}
          />
          <View
            style={[
              styles.goldRing,
              {
                left: size * 0.09,
                top: size * 0.09,
                width: size * 0.82,
                height: size * 0.82,
                borderRadius: size * 0.41,
                borderWidth: Math.max(2, size * 0.022),
              },
            ]}
          />
          {/* 크림색 원판 */}
          <View
            style={[
              styles.disc,
              {
                left: (size - disc) / 2,
                top: (size - disc) / 2,
                width: disc,
                height: disc,
                borderRadius: disc / 2,
              },
            ]}
          >
            {/* 은은한 방위 선 */}
            <View style={[styles.line, { width: 1, height: disc * 0.9, left: disc / 2, top: disc * 0.05 }]} />
            <View style={[styles.line, { height: 1, width: disc * 0.9, top: disc / 2, left: disc * 0.05 }]} />
            <View
              style={[
                styles.circleLine,
                {
                  left: disc * 0.18,
                  top: disc * 0.18,
                  width: disc * 0.64,
                  height: disc * 0.64,
                  borderRadius: disc * 0.32,
                },
              ]}
            />
          </View>
          {/* 금빛 장식 4개 */}
          {[0, 90, 180, 270].map((deg) => (
            <View
              key={deg}
              style={[
                styles.gem,
                {
                  width: size * 0.07,
                  height: size * 0.07,
                  left: size / 2 - size * 0.035 + Math.sin((deg * Math.PI) / 180) * size * 0.455,
                  top: size / 2 - size * 0.035 - Math.cos((deg * Math.PI) / 180) * size * 0.455,
                },
              ]}
            />
          ))}
        </>
      )}


      {/* 기준 도형 (원판 가운데에서 회전) */}
      <Animated.View
        style={{
          position: "absolute",
          left: (size - box) / 2,
          top: (size - box) / 2,
          width: box,
          height: box,
          transform: [{ rotate }, { scale: pop }],
        }}
      >
        {visual.kind === "blocks" ? (
          <ShapeView cells={visual.cells} colors={visual.colors} cell={cell} box={box} />
        ) : visual.kind === "polygon" ? (
          <>
            {/* 평소엔 그림자 자리만 돌고, 정답을 꽂으면 그 자리에 보석이 촥 채워진다 */}
            <PolygonView poly={visual.poly} grid={visual.grid} showGrid={false} gem={visual.gem} size={box} variant="shadow" />
            <Animated.View
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                opacity: revealed,
                transform: [{ scale: revealed.interpolate({ inputRange: [0, 1], outputRange: [1.15, 1] }) }],
              }}
            >
              <PolygonView poly={visual.poly} grid={visual.grid} showGrid={false} gem={visual.gem} size={box} layer="gem" />
            </Animated.View>
          </>
        ) : (
          <ObjectImage source={visual.source} size={box} rotation={visual.startRotation} />
        )}
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  glow: {
    position: "absolute",
    backgroundColor: "rgba(255, 213, 102, 0.55)",
  },
  ring: {
    borderWidth: 2,
    borderColor: rlTheme.goldDeep,
    shadowColor: "#2A3B3A",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
  },
  goldRing: {
    position: "absolute",
    borderColor: rlTheme.gold,
  },
  disc: {
    position: "absolute",
    backgroundColor: rlTheme.cream,
    borderWidth: 2,
    borderColor: rlTheme.goldDeep,
    overflow: "hidden",
  },
  line: {
    position: "absolute",
    backgroundColor: "rgba(169, 104, 59, 0.18)",
  },
  circleLine: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "rgba(169, 104, 59, 0.18)",
  },
  gem: {
    position: "absolute",
    backgroundColor: rlTheme.goldLight,
    borderWidth: 1.5,
    borderColor: rlTheme.goldDeep,
    transform: [{ rotate: "45deg" }],
  },
});
