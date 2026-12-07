import React, { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors, radius, shadows } from "../../design-system";
import { foxPoses } from "../../constants/gameAssets";
import { useGameScale } from "../../hooks/useGameScale";
import { Float } from "../common/Motion";

export type FoxMessageKind = "intro" | "hint";

type Props = {
  /** 말풍선에 보여줄 문구. 줄바꿈(\n) 가능 */
  message: string;
  /** 같은 문구여도 새 힌트가 올 때마다 애니메이션이 다시 돌도록 바뀌는 값 */
  messageKey: string | number;
  kind?: FoxMessageKind;
  side?: "left" | "right";
};

/**
 * 여우 캐릭터 + 말풍선. 보여주는 방식만 담당합니다.
 * 문구와 시각적 힌트의 내용은 각 게임의 가이드/GameBoard가 제공합니다.
 */
export function GameHintSystem({
  message,
  messageKey,
  kind = "intro",
  side = "left",
}: Props) {
  const s = useGameScale();

  const pop = useRef(new Animated.Value(1)).current;
  const hop = useRef(new Animated.Value(0)).current;

  // 문구가 바뀔 때마다 말풍선이 통통 튀고 여우가 폴짝
  useEffect(() => {
    pop.setValue(0.82);
    Animated.spring(pop, {
      toValue: 1,
      friction: 5,
      tension: 150,
      useNativeDriver: true,
    }).start();

    if (kind === "hint") {
      Animated.sequence([
        Animated.timing(hop, {
          toValue: -14,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(hop, {
          toValue: 0,
          friction: 4,
          tension: 160,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [messageKey, kind, pop, hop]);

  const isRight = side === "right";
  const foxHeight = 142 * s;
  const foxWidth = foxHeight * 0.78;

  return (
    <View style={[styles.container, { gap: 6 * s }]} pointerEvents="none">
      {/* 말풍선 */}
      <Animated.View
        style={[
          styles.bubble,
          shadows.card,
          {
            paddingHorizontal: 12 * s,
            paddingVertical: 10 * s,
            borderRadius: radius.xl,
            transform: [{ scale: pop }],
          },
          kind === "hint" && styles.bubbleHint,
          { alignSelf: isRight ? "flex-end" : "flex-start" },
        ]}
        accessible
        accessibilityLabel={`여우: ${message.replace(/\n/g, " ")}`}
      >
        <View style={[styles.bubbleRow, { gap: 6 * s }]}>
          {kind === "hint" && (
            <MaterialCommunityIcons
              name="lightbulb-on"
              size={18 * s}
              color={colors.goldDeep}
            />
          )}
          <Text
            style={[
              styles.bubbleText,
              { fontSize: 14 * s, lineHeight: 20 * s },
            ]}
          >
            {message}
          </Text>
        </View>

        {/* 말풍선 꼬리 (여우 쪽을 가리킴) */}
        <View
          style={[
            styles.tail,
            kind === "hint" && styles.tailHint,
            isRight ? { right: 34 * s } : { left: 34 * s },
          ]}
        />
      </Animated.View>

      {/* 여우 */}
      <Float
        amplitude={3}
        duration={1800}
        style={{ alignSelf: isRight ? "flex-end" : "flex-start" }}
      >
        <Animated.View style={{ transform: [{ translateY: hop }] }}>
          <Image
            source={foxPoses.guide}
            resizeMode="contain"
            style={{
              width: foxWidth,
              height: foxHeight,
              transform: [{ scaleX: isRight ? -1 : 1 }],
            }}
          />
        </Animated.View>
      </Float>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "flex-end",
  },

  bubble: {
    maxWidth: "100%",
    backgroundColor: colors.creamLight,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.creamDeep,
  },

  bubbleHint: {
    backgroundColor: "#FFF4CC",
    borderColor: colors.goldDeep,
  },

  bubbleRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  bubbleText: {
    flexShrink: 1,
    color: colors.textPrimary,
    fontWeight: "800",
    textAlign: "center",
  },

  tail: {
    position: "absolute",
    bottom: -9,
    width: 16,
    height: 16,
    backgroundColor: colors.creamLight,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.creamDeep,
    transform: [{ rotate: "45deg" }],
  },

  tailHint: {
    backgroundColor: "#FFF4CC",
    borderColor: colors.goldDeep,
  },
});
