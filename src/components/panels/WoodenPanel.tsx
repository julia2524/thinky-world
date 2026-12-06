import React from "react";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radius, shadows, spacing } from "../../design-system";

type Props = { children?: React.ReactNode; style?: StyleProp<ViewStyle> };

export function WoodenPanel({ children, style }: Props) {
  return (
    <LinearGradient
      colors={[colors.woodLight, colors.wood]}
      style={[styles.panel, shadows.raised, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: radius.xl,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderColor: colors.woodDeep,
    padding: spacing.md,
  },
});
