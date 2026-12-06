import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { colors, radius } from "../../design-system";

type Props = { value: number; color?: string; style?: StyleProp<ViewStyle> }; // value: 0~1

export function ProgressBar({ value, color = colors.skyDeep, style }: Props) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={[styles.track, style]}>
      <View
        style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 14,
    borderRadius: radius.round,
    backgroundColor: colors.cream,
    borderWidth: 2,
    borderColor: colors.creamDeep,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.round },
});
