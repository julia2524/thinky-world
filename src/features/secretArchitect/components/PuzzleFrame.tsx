import React, { memo } from "react";
import { Image, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import {
  FRAME_IMAGE_CONTENT,
  saTheme,
  secretArchitectAssets,
} from "../theme/secretArchitectTheme";

type Props = {
  left: number;
  top: number;
  /** 판 한 변 (px) */
  size: number;
  /** 틀 두께 (px) */
  inset: number;
};

/**
 * 퍼즐판 틀 + 빈칸 바닥.
 * boardFrame 에셋이 있으면 이미지를, 없으면 공통 나무 색상으로 그린 임시 틀을 보여 준다.
 */
export const PuzzleFrame = memo(function PuzzleFrame({ left, top, size, inset }: Props) {
  const asset = secretArchitectAssets.boardFrame;
  const outerRadius = size * 0.06;
  const innerRadius = Math.max(4, size * 0.025);

  if (asset) {
    // 투명 여백을 빼고 "보이는 틀"이 정확히 판 크기가 되도록 이미지를 키워서 그림
    const c = FRAME_IMAGE_CONTENT;
    const drawW = size / c.width;
    const drawH = size / c.height;
    return (
      <Image
        source={asset}
        resizeMode="stretch"
        pointerEvents="none"
        style={{
          position: "absolute",
          left: left - c.left * drawW,
          top: top - c.top * drawH,
          width: drawW,
          height: drawH,
        }}
      />
    );
  }

  return (
    <View
      pointerEvents="none"
      style={[
        styles.frame,
        { left, top, width: size, height: size, borderRadius: outerRadius },
      ]}
    >
      <LinearGradient
        colors={[saTheme.frameWoodLight, saTheme.frameWood, saTheme.frameWoodDeep]}
        locations={[0, 0.55, 1]}
        style={[StyleSheet.absoluteFill, { borderRadius: outerRadius }]}
      />
      {/* 안쪽 창 (빈칸 바닥이 보이는 홈) */}
      <View
        style={{
          position: "absolute",
          left: inset,
          top: inset,
          right: inset,
          bottom: inset,
          borderRadius: innerRadius,
          backgroundColor: saTheme.slotFloor,
          borderWidth: Math.max(2, size * 0.008),
          borderColor: saTheme.slotFloorEdge,
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  frame: {
    position: "absolute",
    borderWidth: 2,
    borderColor: saTheme.frameWoodDeep,
    shadowColor: "#704B31",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});
