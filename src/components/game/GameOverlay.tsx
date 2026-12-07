import React from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, spacing, typography } from "../../design-system";

import { CreamPanel } from "../panels/CreamPanel";
import { JellyButton } from "../buttons/JellyButton";
import { WoodenButton } from "../buttons/WoodenButton";
import { StarBadge } from "../feedback/StarBadge";

export type GameOverlayType = "pause" | "success" | "failure" | null;

type Props = {
  type: GameOverlayType;
  stars?: number;

  onResume: () => void;
  onExit: () => void;
  onNextStage: () => void;
  onRetry: () => void;
  onHint: () => void;
};

const CONTENT = {
  pause: {
    icon: "pause-circle-outline" as const,
    title: "잠깐 쉬어갈까?",
    description: "준비되면 다시 모험을 시작하자!",
    primary: "계속하기",
    secondary: "스테이지 맵으로",
  },
  success: {
    icon: "trophy-outline" as const,
    title: "멋지게 해냈어!",
    description: "퍼즐을 완성했어! 정말 대단해!",
    primary: "다음 스테이지",
    secondary: "스테이지 맵으로",
  },
  failure: {
    icon: "refresh-circle-outline" as const,
    title: "한 번 더 도전해 볼까?",
    description: "괜찮아! 다시 해보면 할 수 있어.",
    primary: "다시 도전하기",
    secondary: "힌트 보기",
  },
};

export function GameOverlay({
  type,
  stars = 0,
  onResume,
  onExit,
  onNextStage,
  onRetry,
  onHint,
}: Props) {
  const { width, height } = useWindowDimensions();

  const scale = Math.min(width / 844, height / 390);
  const s = Math.max(0.75, Math.min(scale, 1.25));

  if (!type) return null;

  const content = CONTENT[type];

  const handlePrimary = () => {
    switch (type) {
      case "pause":
        onResume();
        break;
      case "success":
        onNextStage();
        break;
      case "failure":
        onRetry();
        break;
    }
  };

  const handleSecondary = () => {
    switch (type) {
      case "pause":
      case "success":
        onExit();
        break;
      case "failure":
        onHint();
        break;
    }
  };

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={styles.backdrop} />

      <View style={styles.contentContainer} pointerEvents="box-none">
        <CreamPanel
          style={[
            styles.panel,
            {
              width: Math.min(width * 0.72, 520),
              padding: 24 * s,
              borderRadius: radius.xxl,
              gap: 12 * s,
            },
          ]}
        >
          {/* 상단 아이콘 */}
          <View
            style={[
              styles.iconCircle,
              {
                width: 66 * s,
                height: 66 * s,
                borderRadius: radius.round,
              },
              type === "success" && styles.successIcon,
              type === "failure" && styles.failureIcon,
            ]}
          >
            <Ionicons
              name={content.icon}
              size={36 * s}
              color={
                type === "success"
                  ? colors.goldDeep
                  : type === "failure"
                    ? colors.woodDeep
                    : colors.skyDeep
              }
            />
          </View>

          {/* 제목과 설명 */}
          <View style={styles.textGroup}>
            <Text
              style={[
                typography.heading2,
                styles.title,
                {
                  fontSize: 25 * s,
                  lineHeight: 34 * s,
                },
              ]}
            >
              {content.title}
            </Text>

            <Text
              style={[
                typography.body,
                styles.description,
                { fontSize: 14 * s },
              ]}
            >
              {content.description}
            </Text>
          </View>

          {/* 성공 보상 */}
          {type === "success" && (
            <View style={styles.reward}>
              <View style={styles.stars}>
                {[1, 2, 3].map((star) => (
                  <Ionicons
                    key={star}
                    name="star"
                    size={27 * s}
                    color={star <= stars ? colors.gold : colors.creamDeep}
                  />
                ))}
              </View>

              <StarBadge value={stars} />
            </View>
          )}

          {/* 주요 행동 */}
          <View
            style={[
              styles.buttonGroup,
              {
                gap: 9 * s,
                marginTop: 4 * s,
              },
            ]}
          >
            <JellyButton
              label={content.primary}
              onPress={handlePrimary}
              style={styles.primaryButton}
            />

            <WoodenButton
              label={content.secondary}
              icon={type === "failure" ? "lightbulb-outline" : "map-outline"}
              onPress={handleSecondary}
              style={styles.secondaryButton}
            />
          </View>
        </CreamPanel>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    elevation: 9999,
    justifyContent: "center",
    alignItems: "center",
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(31, 48, 63, 0.58)",
  },

  contentContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },

  panel: {
    alignItems: "center",
    justifyContent: "center",
  },

  iconCircle: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.skyLight,
    borderWidth: 2,
    borderColor: colors.skyDeep,
  },

  successIcon: {
    backgroundColor: colors.goldLight,
    borderColor: colors.goldDeep,
  },

  failureIcon: {
    backgroundColor: colors.cream,
    borderColor: colors.wood,
  },

  textGroup: {
    alignItems: "center",
    gap: spacing.xs,
  },

  title: {
    color: colors.textPrimary,
    textAlign: "center",
  },

  description: {
    color: colors.textSecondary,
    textAlign: "center",
  },

  reward: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },

  stars: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },

  buttonGroup: {
    width: "100%",
    alignItems: "stretch",
  },

  primaryButton: {
    width: "100%",
  },

  secondaryButton: {
    width: "100%",
  },
});
