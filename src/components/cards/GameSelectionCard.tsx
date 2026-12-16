import React from "react";
import {
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
} from "react-native";
import { Text } from "../common/AppText";

import {
  colors,
  GameId,
  gameColors,
  radius,
  shadows,
  spacing,
  typography,
} from "../../design-system";
import { HapticPressable as Pressable } from "../common/HapticPressable";

type GameSelectionCardProps = {
  title: string;
  description: string;
  icon: string;
  gameColor: GameId;
  progress: number;
  total: number;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export default function GameSelectionCard({
  title,
  description,
  icon,
  gameColor,
  progress,
  total,
  onPress,
  style,
}: GameSelectionCardProps) {
  const palette = gameColors[gameColor];

  const safeTotal = Math.max(0, total);
  const safeProgress = Math.max(0, Math.min(progress, safeTotal));
  const progressRatio = safeTotal > 0 ? safeProgress / safeTotal : 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${safeProgress} / ${safeTotal}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.supporting,
          borderColor: palette.main,
          borderBottomColor: colors.woodDeep,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={[styles.header, { backgroundColor: palette.main }]}>
        <Text style={styles.title}>{title}</Text>
      </View>

      <View style={styles.illustrationArea}>
        <Text style={styles.icon}>{icon}</Text>
      </View>

      <Text style={styles.description}>{description}</Text>

      <View style={styles.progressRow}>
        <Text style={styles.star}>★</Text>
        <Text style={styles.progressText}>
          {safeProgress} / {safeTotal}
        </Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${progressRatio * 100}%`,
              backgroundColor: palette.main,
            },
          ]}
        />
      </View>

      <View style={[styles.playButton, { backgroundColor: palette.main }]}>
        <Text style={styles.playText}>▶</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 112,
    padding: spacing.sm,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderRadius: radius.xl,
    alignItems: "center",
    overflow: "hidden",
    ...shadows.card,
  },

  pressed: {
    transform: [{ translateY: 3 }],
    borderBottomWidth: 3,
  },

  header: {
    width: "100%",
    minHeight: 62,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    ...typography.subtitle,
    color: colors.textInverse,
    fontWeight: "900",
    textAlign: "center",
  },

  illustrationArea: {
    width: "100%",
    height: 92,
    marginTop: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: "rgba(255,255,255,0.68)",
    justifyContent: "center",
    alignItems: "center",
  },

  icon: {
    fontSize: 48,
  },

  description: {
    ...typography.small,
    color: colors.textPrimary,
    textAlign: "center",
    marginTop: spacing.sm,
    minHeight: 36,
  },

  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },

  star: {
    fontSize: 19,
    color: colors.goldDeep,
  },

  progressText: {
    ...typography.small,
    color: colors.textPrimary,
    fontWeight: "800",
  },

  progressTrack: {
    width: "85%",
    height: 6,
    marginTop: spacing.xs,
    borderRadius: radius.round,
    backgroundColor: "rgba(100,70,40,0.14)",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: radius.round,
  },

  playButton: {
    width: 42,
    height: 32,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    borderRadius: radius.round,
    borderBottomWidth: 4,
    borderBottomColor: "rgba(50,50,50,0.2)",
    alignItems: "center",
    justifyContent: "center",
    ...shadows.soft,
  },

  playText: {
    fontSize: 15,
    color: colors.textInverse,
    fontWeight: "900",
  },
});
