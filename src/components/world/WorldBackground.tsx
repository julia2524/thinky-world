import React from "react";
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../design-system";

type Point = { x: number; y: number }; // 0~1 비율

type Props = {
  /** 나중에 그림책 배경 PNG를 넣으면 플레이스홀더 대신 표시됩니다. */
  source?: ImageSourcePropType;
  path?: Point[];
};

const TIERS = [0.2, 0.4, 0.6]; // 섬 단 위치(화면 높이 비율)
const TREES: Array<{ x: number; y: number; s: number }> = [
  { x: 0.1, y: 0.24, s: 34 },
  { x: 0.86, y: 0.28, s: 38 },
  { x: 0.15, y: 0.44, s: 40 },
  { x: 0.5, y: 0.38, s: 30 },
  { x: 0.88, y: 0.47, s: 36 },
  { x: 0.08, y: 0.64, s: 38 },
  { x: 0.5, y: 0.6, s: 32 },
  { x: 0.9, y: 0.66, s: 34 },
];
const CLOUDS = [
  { x: 0.04, y: 0.07, w: 0.3 },
  { x: 0.62, y: 0.05, w: 0.34 },
  { x: 0.3, y: 0.17, w: 0.22 },
];

export function WorldBackground({ source, path = [] }: Props) {
  const { width: W, height: H } = useWindowDimensions();

  if (source) {
    return (
      <Image
        source={source}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
    );
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={[
          colors.skyDeep,
          colors.sky,
          colors.skyLight,
          colors.natureLight,
        ]}
        locations={[0, 0.3, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />

      {CLOUDS.map((c, i) => (
        <View
          key={i}
          style={[
            styles.cloud,
            { left: c.x * W, top: c.y * H, width: c.w * W },
          ]}
        />
      ))}

      {/* 성 (플레이스홀더) */}
      <MaterialCommunityIcons
        name="castle"
        size={84}
        color="#B79CE8"
        style={{ position: "absolute", left: W / 2 - 42, top: H * 0.11 }}
      />

      {/* 바다 */}
      <LinearGradient
        colors={["transparent", colors.sky, colors.ocean]}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: H * 0.22,
        }}
      />

      {/* 섬 3단: 절벽 + 잔디 */}
      {TIERS.map((top, i) => {
        const inset = i % 2 === 0 ? 0.04 : 0.1;
        return (
          <View key={i}>
            <View
              style={[
                styles.cliff,
                {
                  left: inset * W,
                  right: inset * W,
                  top: (top + 0.12) * H,
                  height: 0.1 * H,
                },
              ]}
            />
            <LinearGradient
              colors={[colors.natureLight, colors.nature]}
              style={[
                styles.grass,
                {
                  left: (inset - 0.02) * W,
                  right: (inset - 0.02) * W,
                  top: top * H,
                  height: 0.17 * H,
                },
              ]}
            />
          </View>
        );
      })}

      {/* 길 (점선) */}
      {path.slice(0, -1).flatMap((p, i) => {
        const q = path[i + 1];
        return Array.from({ length: 7 }, (_, k) => {
          const t = (k + 1) / 8;
          return (
            <View
              key={`${i}-${k}`}
              style={[
                styles.dot,
                {
                  left: (p.x + (q.x - p.x) * t) * W - 5,
                  top: (p.y + (q.y - p.y) * t) * H - 5,
                },
              ]}
            />
          );
        });
      })}

      {/* 나무 */}
      {TREES.map((t, i) => (
        <MaterialCommunityIcons
          key={i}
          name="pine-tree"
          size={t.s}
          color={i % 2 ? colors.forest : colors.forestDeep}
          style={{
            position: "absolute",
            left: t.x * W - t.s / 2,
            top: t.y * H,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cloud: {
    position: "absolute",
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.85)",
  },
  cliff: {
    position: "absolute",
    backgroundColor: "#B98A5A",
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
  },
  grass: {
    position: "absolute",
    borderRadius: 70,
    borderWidth: 3,
    borderColor: colors.forest,
  },
  dot: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.cream,
    borderWidth: 1.5,
    borderColor: colors.creamDeep,
  },
});
