import React from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";

import {
  colors,
  gameColors,
  GameId,
  radius,
  typography,
} from "../../design-system";
import { games } from "../../data/games";

import { IconButton } from "../buttons/IconButton";
import { StarBadge } from "../feedback/StarBadge";
import { ProgressBar } from "../feedback/ProgressBar";

type Props = {
  gameId: GameId;
  stageNumber: number;
  progress: number;
  stars: number;
  onExit: () => void;
  onPause: () => void;
};

export function GameHeader({
  gameId,
  stageNumber,
  progress,
  stars,
  onExit,
  onPause,
}: Props) {
  const { width, height } = useWindowDimensions();

  // 844 × 390 기준 반응형 스케일
  const scale = Math.min(width / 844, height / 390);
  const s = Math.max(0.75, Math.min(scale, 1.25));

  const game = games.find((item) => item.id === gameId);
  const gameName = game?.name ?? gameId;
  const themeColor = gameColors[gameId].main;

  const safeProgress = Math.max(0, Math.min(1, progress));

  return (
    <View
      style={[
        styles.container,
        {
          paddingHorizontal: 10 * s,
          paddingVertical: 7 * s,
          borderRadius: radius.xl,
          gap: 12 * s,
        },
      ]}
    >
      {/* 왼쪽: 나가기 + 게임 정보 */}
      <View style={[styles.leftSection, { gap: 10 * s }]}>
        <IconButton
          icon="arrow-back"
          label="스테이지 맵으로 나가기"
          variant="cream"
          size={44 * s}
          onPress={onExit}
        />

        <View style={styles.gameInfo}>
          <Text
            numberOfLines={1}
            style={[
              typography.heading3,
              styles.gameName,
              { fontSize: 19 * s, lineHeight: 24 * s },
            ]}
          >
            {gameName}
          </Text>

          <View style={styles.stageRow}>
            <View style={[styles.stageDot, { backgroundColor: themeColor }]} />
            <Text
              style={[typography.small, styles.stageText, { fontSize: 11 * s }]}
            >
              STAGE {String(stageNumber).padStart(2, "0")}
            </Text>
          </View>
        </View>
      </View>

      {/* 가운데: 진행도 */}
      <View style={[styles.progressSection, { gap: 5 * s }]}>
        <View style={styles.progressLabelRow}>
          <Text
            style={[
              typography.small,
              styles.progressLabel,
              { fontSize: 11 * s },
            ]}
          >
            PUZZLE PROGRESS
          </Text>

          <Text
            style={[
              typography.small,
              styles.progressPercent,
              { fontSize: 11 * s },
            ]}
          >
            {Math.round(safeProgress * 100)}%
          </Text>
        </View>

        <ProgressBar
          value={safeProgress}
          color={themeColor}
          style={{ height: 13 * s }}
        />
      </View>

      {/* 오른쪽: 별 + 일시정지 */}
      <View style={[styles.rightSection, { gap: 10 * s }]}>
        <StarBadge value={stars} />

        <IconButton
          icon="pause"
          label="일시정지"
          variant="wood"
          size={44 * s}
          onPress={onPause}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 66,
    backgroundColor: colors.creamLight,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.creamDeep,
  },

  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1.1,
    minWidth: 0,
  },

  gameInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
  },

  gameName: {
    color: colors.textPrimary,
  },

  stageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  stageDot: {
    width: 7,
    height: 7,
    borderRadius: radius.round,
  },

  stageText: {
    color: colors.textSecondary,
    fontWeight: "800",
    letterSpacing: 0.7,
  },

  progressSection: {
    flex: 1,
    maxWidth: 260,
    minWidth: 100,
    justifyContent: "center",
  },

  progressLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  progressLabel: {
    color: colors.textSecondary,
    fontWeight: "800",
    letterSpacing: 0.6,
  },

  progressPercent: {
    color: colors.textPrimary,
    fontWeight: "800",
  },

  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
});
