import React, { memo } from "react";
import {
  Image,
  StyleSheet,
  View,
} from "react-native";
import { Text } from "../../../components/common/AppText";

import type { Piece } from "../types/balanceLab.types";
import { blTheme } from "../theme/balanceLabTheme";
import { BEAN_IMAGES, blImages } from "../theme/balanceLabAssets";
import { ANIMAL_BEANS, useTheme } from "../../player/themeArt";

type Props = {
  piece: Piece;
  size: number;
  /** 자물쇠 (고정 콩) */
  locked?: boolean;
  /** 비밀 상자를 열어 안의 콩을 보여 줄지 */
  revealed?: boolean;
};

/** 콩 놓는 자리 (받침 판 위): 1개 · 나란히 2개 · 삼각형 3개 */
const SPOTS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [
    [0.31, 0.5],
    [0.69, 0.5],
  ],
  3: [
    [0.3, 0.64],
    [0.7, 0.64],
    [0.5, 0.33],
  ],
};

function Beans({ weight, size }: { weight: 1 | 2 | 3; size: number }) {
  // 동물 콩 테마를 켜 두면 테마 그림 (없으면 원래 보석 콩)
  const animal = useTheme("animalBeans");
  const bean = (animal ? ANIMAL_BEANS[weight] : undefined) ?? BEAN_IMAGES[weight];
  const r = weight === 1 ? 0.6 : weight === 2 ? 0.4 : 0.37;
  const b = size * r;
  return (
    <>
      {SPOTS[weight].map(([x, y], i) => (
        <Image
          key={i}
          source={bean}
          resizeMode="contain"
          style={{ position: "absolute", left: x * size - b / 2, top: y * size - b / 2, width: b, height: b }}
        />
      ))}
    </>
  );
}

/** 작은 금빛 자물쇠 (오른쪽 위 모서리) */
function Lock({ size }: { size: number }) {
  const h = size * 0.36;
  const w = h * (115 / 160);
  return <Image source={blImages.lock} resizeMode="contain" style={{ position: "absolute", right: -w * 0.25, top: -h * 0.3, width: w, height: h }} />;
}

/** 비밀 상자 (닫힘: 물음표 · 열림: 안에서 콩이 보임) */
function MysteryBox({ size, weight, revealed }: { size: number; weight: 1 | 2 | 3; revealed: boolean }) {
  if (!revealed) {
    return (
      <View style={{ width: size, height: size }}>
        <Image source={blImages.boxClosed} resizeMode="contain" style={{ position: "absolute", left: 0, top: 0, width: size, height: size }} />
        <Text style={[styles.q, { fontSize: size * 0.3, lineHeight: size * 0.34, top: size * 0.08, width: size }]} allowFontScaling={false}>
          ?
        </Text>
      </View>
    );
  }
  const beans = size * 0.62;
  return (
    <View style={{ width: size, height: size }}>
      <Image source={blImages.boxOpen} resizeMode="contain" style={{ position: "absolute", left: 0, top: 0, width: size, height: size }} />
      <View style={{ position: "absolute", left: (size - beans) / 2, top: size * 0.06, width: beans, height: beans }}>
        <Beans weight={weight} size={beans} />
      </View>
    </View>
  );
}

/**
 * 보석 콩 조각 — 콩 개수가 곧 무게.
 * 돌 받침 판 위에 보석 콩이 1개 · 2개(나란히) · 3개(삼각형) 놓여 있다.
 */
export const BeanPiece = memo(function BeanPiece({ piece, size, locked = false, revealed = false }: Props) {
  if (piece.box) return <MysteryBox size={size} weight={piece.weight} revealed={revealed} />;
  return (
    <View style={{ width: size, height: size }}>
      <Image source={blImages.holder} resizeMode="contain" style={{ position: "absolute", left: 0, top: 0, width: size, height: size }} />
      <Beans weight={piece.weight} size={size} />
      {locked && <Lock size={size} />}
    </View>
  );
});

const styles = StyleSheet.create({
  q: {
    position: "absolute",
    left: 0,
    textAlign: "center",
    fontWeight: "900",
    color: blTheme.goldLight,
    textShadowColor: blTheme.boxDark,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
