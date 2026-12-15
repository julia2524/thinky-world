import React, { memo } from "react";
import { Image, View } from "react-native";

import type { Piece } from "../types/patternMachine.types";
import { pmImages } from "../theme/patternMachineAssets";
import { GemTile } from "./GemTile";

type Props = {
  /** 시계 방향 순서 [왼위, 오위, 오아래, 왼아래] */
  scene: (Piece | null)[];
  size: number;
  /** 화단 판을 그릴지 (판 위 장면은 배경이 이미 화단) */
  bed?: boolean;
};

/** 2×2 정원 장면 (자리 바꾸기) */
export const GardenScene = memo(function GardenScene({ scene, size, bed = false }: Props) {
  const pad = size * (bed ? 0.12 : 0.08);
  const cell = (size - pad * 3) / 2;
  // 시계 방향 순서 → 화면 자리
  const spots = [
    [pad, pad],
    [pad * 2 + cell, pad],
    [pad * 2 + cell, pad * 2 + cell],
    [pad, pad * 2 + cell],
  ];
  return (
    <View pointerEvents="none" style={{ width: size, height: size }}>
      {bed && <Image source={pmImages.gardenBed} resizeMode="stretch" style={{ position: "absolute", left: 0, top: 0, width: size, height: size }} />}
      {scene.map((p, i) => (
        <View key={i} style={{ position: "absolute", left: spots[i][0], top: spots[i][1] }}>
          <GemTile piece={p} size={cell} />
        </View>
      ))}
    </View>
  );
});
