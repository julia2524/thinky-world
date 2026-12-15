import React, { memo } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, Ellipse, G, RadialGradient, Stop } from "react-native-svg";

import { distOf, SLOTS } from "../engine/physics";
import { blTheme } from "../theme/balanceLabTheme";
import { blImages } from "../theme/balanceLabAssets";
import { PLANK, slotDx, type SeesawGeo } from "./geometry";

type Props = {
  geo: SeesawGeo;
  /** 기울기 (도) */
  angle: Animated.Value;
  /** 짝 맞추기: 금빛으로 표시된 칸 */
  targets: number[];
  /** 힌트: 금빛으로 반짝일 칸 */
  glowSlots: number[];
  /** 끌고 있는 콩이 지금 놓일 칸 */
  hoverSlot?: number | null;
  /** 힌트 2: 거리 눈금을 크게 */
  showDistance: boolean;
  /** 균형 완성 0→1 (받침대 별빛) */
  solved: Animated.Value;
};

/**
 * 시소: 돌 받침대 + 좌우 4홈 나무 판자 (그림).
 * 홈 아래 작은 금빛 점(1~4개)이 받침점에서의 거리를 보여 준다.
 * 돌멩이와 콩은 판자 위에 따로 그린다.
 */
export const Seesaw = memo(function Seesaw({ geo: g, angle, targets, glowSlots, hoverSlot = null, showDistance, solved }: Props) {
  const rotate = angle.interpolate({ inputRange: [-90, 90], outputRange: ["-90deg", "90deg"] });
  const W = g.plankW;
  const H = g.plankH; // View 높이: 가운데 = 판자 몸통 가운데
  const u = g.u;
  const mid = W / 2;
  const bodyC = H / 2;
  const bodyTop = bodyC - PLANK.bodyHalfU * u;
  const pivotTop = g.ground - g.pivotH;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* 받침대 (움직이지 않음) */}
      <Image source={blImages.pivot} resizeMode="stretch" style={{ position: "absolute", left: g.cx - g.pivotW / 2, top: pivotTop, width: g.pivotW, height: g.pivotH }} />

      {/* 균형 완성: 시소 뒤로 따뜻한 빛이 은은하게 번진다 */}
      <Animated.View
        style={{
          position: "absolute",
          left: g.cx - W * 0.62,
          top: g.cy - u * 2.4,
          width: W * 1.24,
          height: u * 3.8,
          opacity: solved.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 0.95, 0.7] }),
          transform: [{ scale: solved.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
        }}
      >
        <Svg width={W * 1.24} height={u * 3.8}>
          <Defs>
            <RadialGradient id="glow" cx="50%" cy="55%" rx="50%" ry="50%">
              <Stop offset="0" stopColor="#FFF3C4" stopOpacity={0.9} />
              <Stop offset="0.55" stopColor="#FFE08A" stopOpacity={0.35} />
              <Stop offset="1" stopColor="#FFE08A" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={W * 0.62} cy={u * 2.1} rx={W * 0.62} ry={u * 1.8} fill="url(#glow)" />
        </Svg>
      </Animated.View>

      {/* 판자 (기울어짐) */}
      <Animated.View style={{ position: "absolute", left: g.cx - W / 2, top: g.cy - H / 2, width: W, height: H, transform: [{ rotate }] }}>
        <Image
          source={blImages.plank}
          resizeMode="stretch"
          style={{ position: "absolute", left: 0, top: bodyC - PLANK.bodyCenterU * u, width: W, height: PLANK.imageHU * u }}
        />
        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          {[...Array(SLOTS).keys()].map((slot) => {
            const x = mid + slotDx(g, slot);
            const d = distOf(slot);
            const isTarget = targets.includes(slot);
            const glow = glowSlots.includes(slot);
            const hover = hoverSlot === slot;
            const dotR = showDistance ? u * 0.08 : u * 0.06;
            return (
              <G key={slot}>
                {/* 콩이 들어가는 홈 */}
                <Ellipse cx={x} cy={bodyTop + u * 0.05} rx={u * 0.34} ry={u * 0.09} fill="rgba(70,40,15,0.55)" stroke="rgba(255,240,210,0.6)" strokeWidth={1.2} />
                {hover && (
                  <Ellipse cx={x} cy={bodyTop + u * 0.04} rx={u * 0.5} ry={u * 0.17} fill="rgba(255,255,255,0.55)" stroke="#FFFFFF" strokeWidth={Math.max(3, u * 0.06)} />
                )}
                {!hover && (isTarget || glow) && (
                  <Ellipse
                    cx={x}
                    cy={bodyTop + u * 0.04}
                    rx={u * 0.44}
                    ry={u * 0.13}
                    fill={glow ? "rgba(255,224,138,0.55)" : "rgba(255,224,138,0.3)"}
                    stroke={glow ? blTheme.goldLight : blTheme.gold}
                    strokeWidth={Math.max(2.5, u * 0.05)}
                  />
                )}
                {[...Array(d).keys()].map((k) => (
                  <Circle
                    key={k}
                    cx={x + (k - (d - 1) / 2) * dotR * 2.7}
                    cy={bodyC + u * 0.1}
                    r={dotR}
                    fill={showDistance ? blTheme.goldLight : blTheme.gold}
                    stroke={blTheme.goldDeep}
                    strokeWidth={1}
                    opacity={showDistance ? 1 : 0.85}
                  />
                ))}
              </G>
            );
          })}
        </Svg>
      </Animated.View>

    </View>
  );
});
