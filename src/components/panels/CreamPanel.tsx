import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { colors, radius, shadows, spacing } from "../../design-system";

type Props = { children?: React.ReactNode; style?: StyleProp<ViewStyle> };

export function CreamPanel({ children, style }: Props) {
  return <View style={[styles.panel, shadows.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.creamLight,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.creamDeep,
    padding: spacing.md,
  },
});
