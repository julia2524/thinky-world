import React from "react";
import {
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { Text } from "../common/AppText";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
} from "../../design-system";
import { HapticPressable as Pressable } from "../common/HapticPressable";

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

type Props = {
  label: string;
  icon?: IconName;
  active?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function WoodenButton({ label, icon, active, onPress, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      style={style}
    >
      {({ pressed }) => (
        <LinearGradient
          colors={
            active
              ? [colors.goldLight, colors.gold]
              : [colors.woodLight, colors.wood]
          }
          style={[
            styles.board,
            { borderColor: active ? colors.goldDeep : colors.woodDeep },
            shadows.soft,
            pressed && { transform: [{ translateY: 3 }], borderBottomWidth: 3 },
          ]}
        >
          <View style={styles.shine} />
          {icon && (
            <MaterialCommunityIcons
              name={icon}
              size={26}
              color={active ? colors.woodDeep : colors.creamLight}
            />
          )}
          <Text
            style={[
              typography.small,
              styles.label,
              { color: active ? colors.woodDeep : colors.creamLight },
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
        </LinearGradient>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  board: {
    minHeight: 60,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderBottomWidth: 5,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    overflow: "hidden",
  },
  shine: {
    position: "absolute",
    top: 3,
    left: 10,
    right: 10,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.28)",
  },
  label: { fontWeight: "700" },
});
