import { t } from "../../i18n";
import React from "react";
import {
  StyleSheet,
  View,
} from "react-native";
import { Text } from "../common/AppText";

import { colors, GameId, radius, shadows } from "../../design-system";
import { gameGuides, getChapterLabel } from "../../data/gameGuides";
import { useGameScale } from "../../hooks/useGameScale";

type Props = {
  gameId: GameId;
  stageNumber: number;
};

/** "푸른 숲 · 1-1" 형태의 크림색 이름표 */
export function GameStageLabel({ gameId, stageNumber }: Props) {
  const s = useGameScale();
  //   const label = `${gameGuides[gameId].areaName} · ${getChapterLabel(stageNumber)}`;
  const label = `ROUND ${getChapterLabel(stageNumber)}`;
  return (
    <View
      style={[
        styles.pill,
        shadows.subtle,
        {
          paddingHorizontal: 14 * s,
          height: 36 * s,
        },
      ]}
      accessible
      accessibilityLabel={t("stage.label", { label })}
    >
      <Text
        numberOfLines={1}
        style={[styles.text, { fontSize: 15 * s, lineHeight: 20 * s }]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    justifyContent: "center",
    borderRadius: radius.round,
    backgroundColor: colors.creamLight,
    borderWidth: 2,
    borderBottomWidth: 3,
    borderColor: colors.creamDeep,
  },
  text: {
    color: colors.textPrimary,
    fontWeight: "800",
  },
});
