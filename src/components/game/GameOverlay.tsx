import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import {
  colors,
  GameId,
  radius,
  spacing,
  typography,
} from "../../design-system";
import { gameGuides } from "../../data/gameGuides";
import { useGameScale } from "../../hooks/useGameScale";

import { CreamPanel } from "../panels/CreamPanel";
import { JellyButton } from "../buttons/JellyButton";
import { WoodenButton } from "../buttons/WoodenButton";

/**
 * 게임 도중 잠깐 멈추는 View 기반 오버레이 (React Native Modal 미사용)
 * - pause          : 앱이 백그라운드로 갔다가 돌아왔을 때
 * - help           : 물음표 버튼 → 게임 방법
 * - restartConfirm : 재시작 확인
 * - exitConfirm    : 뒤로 가기(나가기) 확인
 * 성공 화면은 GameSuccessScreen으로 분리되어 있습니다.
 */
export type GameOverlayType =
  | "pause"
  | "help"
  | "restartConfirm"
  | "exitConfirm"
  | null;

type Props = {
  type: GameOverlayType;
  gameId: GameId;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
};

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const CONTENT: Record<
  Exclude<GameOverlayType, null>,
  { icon: IconName; title: string; description: string }
> = {
  pause: {
    icon: "pause-circle-outline",
    title: "잠깐 쉬어갈까?",
    description: "준비되면 다시 모험을 시작하자!",
  },
  help: {
    icon: "help-circle-outline",
    title: "이렇게 해봐!",
    description: "",
  },
  restartConfirm: {
    icon: "restart",
    title: "처음부터 다시 할까?",
    description: "지금까지 한 것이 모두 사라져.",
  },
  exitConfirm: {
    icon: "map-outline",
    title: "스테이지 맵으로 나갈까?",
    description: "지금 풀던 퍼즐은 저장되지 않아.",
  },
};

export function GameOverlay({
  type,
  gameId,
  onResume,
  onRestart,
  onExit,
}: Props) {
  const { width } = useWindowDimensions();
  const s = useGameScale();

  if (!type) return null;

  const content = CONTENT[type];
  const description =
    type === "help" ? gameGuides[gameId].howTo : content.description;

  return (
    <View style={styles.overlay}>
      {/* 배경을 누르면 닫히는 건 가벼운 안내(pause/help)에만 허용 */}
      <Pressable
        style={styles.backdrop}
        onPress={type === "pause" || type === "help" ? onResume : undefined}
        accessibilityLabel="닫기"
      />

      <View style={styles.center} pointerEvents="box-none">
        <CreamPanel
          style={{
            width: Math.min(width * 0.7, 560),
            padding: 18 * s,
            borderRadius: radius.xxl,
            gap: 14 * s,
          }}
        >
          {/* 아이콘 + 제목/설명 */}
          <View style={[styles.headRow, { gap: 14 * s }]}>
            <View
              style={[
                styles.iconCircle,
                { width: 58 * s, height: 58 * s, borderRadius: 29 * s },
              ]}
            >
              <MaterialCommunityIcons
                name={content.icon}
                size={34 * s}
                color={colors.skyDeep}
              />
            </View>

            <View style={styles.textGroup}>
              <Text
                style={[
                  typography.heading3,
                  styles.title,
                  { fontSize: 22 * s, lineHeight: 30 * s },
                ]}
              >
                {content.title}
              </Text>
              <Text
                style={[
                  typography.body,
                  styles.description,
                  { fontSize: 14 * s, lineHeight: 21 * s },
                ]}
              >
                {description}
              </Text>
            </View>
          </View>

          {/* 버튼 */}
          <View style={[styles.buttonRow, { gap: 10 * s }]}>
            {type === "pause" && (
              <>
                <JellyButton
                  label="계속하기"
                  onPress={onResume}
                  style={styles.primary}
                />
                <WoodenButton
                  label="다시 시작"
                  icon="restart"
                  onPress={onRestart}
                  style={styles.secondary}
                />
                <WoodenButton
                  label="나가기"
                  icon="map-outline"
                  onPress={onExit}
                  style={styles.secondary}
                />
              </>
            )}

            {type === "help" && (
              <JellyButton
                label="알겠어!"
                onPress={onResume}
                style={styles.primary}
              />
            )}

            {type === "restartConfirm" && (
              <>
                <JellyButton
                  label="계속 풀기"
                  onPress={onResume}
                  style={styles.primary}
                />
                <WoodenButton
                  label="다시 시작"
                  icon="restart"
                  onPress={onRestart}
                  style={styles.secondary}
                />
              </>
            )}

            {type === "exitConfirm" && (
              <>
                <JellyButton
                  label="계속 풀기"
                  onPress={onResume}
                  style={styles.primary}
                />
                <WoodenButton
                  label="나가기"
                  icon="map-outline"
                  onPress={onExit}
                  style={styles.secondary}
                />
              </>
            )}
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
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(31, 48, 63, 0.58)",
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },

  headRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconCircle: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.skyLight,
    borderWidth: 2,
    borderColor: colors.skyDeep,
  },

  textGroup: {
    flex: 1,
    gap: spacing.xxs,
  },

  title: {
    color: colors.textPrimary,
  },

  description: {
    color: colors.textSecondary,
  },

  buttonRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },

  primary: {
    flex: 1.5,
  },

  secondary: {
    flex: 1,
  },
});
