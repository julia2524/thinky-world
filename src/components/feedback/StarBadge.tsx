import { t } from "../../i18n";
import React from "react";
import {
  StyleSheet,
  View,
} from "react-native";
import { Text } from "../common/AppText";
import { Ionicons } from "@expo/vector-icons";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
} from "../../design-system";

export function StarBadge({ value }: { value: number | string }) {
  return (
    <View
      style={[styles.badge, shadows.subtle]}
      accessible
      accessibilityLabel={t("common.stars", { n: value })}
    >
      <Ionicons name="star" size={16} color={colors.gold} />
      <Text style={[typography.caption, styles.text]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.round,
    backgroundColor: colors.creamLight,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: colors.goldDeep,
  },
  text: { color: colors.textPrimary, fontWeight: "800" },
});
