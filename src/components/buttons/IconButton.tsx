import React from "react";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, shadows } from "../../design-system";
import { HapticPressable as Pressable } from "../common/HapticPressable";

type Props = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string; // 접근성 라벨
  onPress?: () => void;
  variant?: "wood" | "cream";
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({
  icon,
  label,
  onPress,
  variant = "wood",
  size = 48,
  style,
}: Props) {
  const isWood = variant === "wood";
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: isWood ? colors.wood : colors.creamLight,
          borderColor: isWood ? colors.woodDeep : colors.creamDeep,
        },
        shadows.soft,
        pressed && { transform: [{ translateY: 3 }], borderBottomWidth: 2 },
        style,
      ]}
    >
      <Ionicons
        name={icon}
        size={size * 0.5}
        color={isWood ? colors.creamLight : colors.woodDeep}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 2,
    borderBottomWidth: 5,
    alignItems: "center",
    justifyContent: "center",
  },
});
