import React from "react";
import {
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { Text } from "../common/AppText";
import { LinearGradient } from "expo-linear-gradient";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
} from "../../design-system";

type Props = {
  title: string;
  size?: "md" | "lg";
  style?: StyleProp<ViewStyle>;
};

export function TitleBanner({ title, size = "md", style }: Props) {
  const big = size === "lg";
  return (
    <LinearGradient
      colors={[colors.woodLight, colors.wood]}
      style={[styles.board, big && styles.big, shadows.raised, style]}
    >
      <View style={styles.shine} />
      <Text
        style={[
          big ? typography.display : typography.heading3,
          styles.text,
          { color: big ? colors.goldLight : colors.creamLight },
        ]}
      >
        {title}
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  board: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderColor: colors.woodDeep,
    overflow: "hidden",
  },
  big: { paddingHorizontal: spacing.xxl, paddingVertical: spacing.md },
  shine: {
    position: "absolute",
    top: 3,
    left: 14,
    right: 14,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.28)",
  },
  text: {
    textShadowColor: colors.woodDeep,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 1,
  },
});
