import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  StyleProp,
} from 'react-native';

import {
  colors,
  GameColorKey,
  radius,
  shadows,
  spacing,
  typography,
} from '../../design-system';

type GameSelectionCardProps = {
  title: string;
  description: string;
  icon: string;
  gameColor: GameColorKey;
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
  const palette = colors.game[gameColor];
  const safeProgress = Math.max(0, Math.min(progress, total));
  const progressRatio = total > 0 ? safeProgress / total : 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${safeProgress} / ${total}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.light,
          borderColor: palette.main,
          borderBottomColor: palette.deep,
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
          {safeProgress} / {total}
        </Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${progressRatio * 100}%`,
              backgroundColor: palette.deep,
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
    borderRadius: radius.card,
    alignItems: 'center',
    overflow: 'hidden',
    ...shadows.card,
  },

  pressed: {
    transform: [{ translateY: 3 }],
    borderBottomWidth: 3,
  },

  header: {
    width: '100%',
    minHeight: 62,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    ...typography.bodyLarge,
    color: colors.text.inverse,
    fontWeight: '900',
    textAlign: 'center',
  },

  illustrationArea: {
    width: '100%',
    height: 92,
    marginTop: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.68)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  icon: {
    fontSize: 48,
  },

  description: {
    ...typography.caption,
    color: colors.text.primary,
    textAlign: 'center',
    marginTop: spacing.sm,
    minHeight: 36,
  },

  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },

  star: {
    fontSize: 19,
    color: colors.gold.deep,
  },

  progressText: {
    ...typography.caption,
    color: colors.text.primary,
    fontWeight: '800',
  },

  progressTrack: {
    width: '85%',
    height: 6,
    marginTop: spacing.xs,
    borderRadius: radius.round,
    backgroundColor: 'rgba(100,70,40,0.14)',
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: radius.round,
  },

  playButton: {
    width: 42,
    height: 32,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    borderRadius: radius.round,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(50,50,50,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },

  playText: {
    fontSize: 15,
    color: colors.text.inverse,
    fontWeight: '900',
  },
});
