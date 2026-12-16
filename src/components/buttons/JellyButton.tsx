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
  jelly,
  JellyVariant,
  radius,
  shadows,
  spacing,
  typography,
} from "../../design-system";
import { HapticPressable as Pressable } from "../common/HapticPressable";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: JellyVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const DEPTH = 6;

export function JellyButton({
  label,
  onPress,
  variant = "blue",
  disabled,
  style,
}: Props) {
  const v = disabled ? jelly.disabled : jelly[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={style}
    >
      {({ pressed }) => (
        <View style={styles.wrap}>
          <View style={[styles.base, { backgroundColor: v.edge }]} />
          <View
            style={{ transform: [{ translateY: pressed ? DEPTH - 2 : 0 }] }}
          >
            <LinearGradient
              colors={[v.light, v.main]}
              style={[styles.surface, { borderColor: v.edge }, shadows.soft]}
            >
              <View style={styles.shine} />
              <Text style={[typography.subtitle, { color: v.text }]}>
                {label}
              </Text>
            </LinearGradient>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: DEPTH },
  base: {
    position: "absolute",
    left: 0,
    right: 0,
    top: DEPTH,
    bottom: 0,
    borderRadius: radius.round,
  },
  surface: {
    minHeight: 52,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    borderRadius: radius.round,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  shine: {
    position: "absolute",
    top: 4,
    left: 18,
    right: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
});
