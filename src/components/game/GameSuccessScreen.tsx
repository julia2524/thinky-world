import React, { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { colors, radius, spacing, typography } from "../../design-system";
import { MAX_STARS } from "../../data/gameGuides";
import { foxPoses, sparkleIcon, starIcon } from "../../constants/gameAssets";
import { useGameScale } from "../../hooks/useGameScale";

import { Float, Twinkle } from "../common/Motion";
import { CreamPanel } from "../panels/CreamPanel";
import { JellyButton } from "../buttons/JellyButton";
import { WoodenButton } from "../buttons/WoodenButton";

type Props = {
  /** 이번 스테이지에서 획득한 별 (1 ~ 3) */
  stars: number;
  /** 마지막 스테이지면 "다음 스테이지" 대신 "스테이지 맵으로"가 주 버튼이 됩니다 */
  isLastStage?: boolean;
  onNextStage: () => void;
  onRetry: () => void;
  onExit: () => void;
};

const FOX_LINES: Record<number, string> = {
  3: "힌트 없이 풀다니, 최고야!",
  2: "잘했어! 다음엔 별 3개도 도전해 보자!",
  1: "끝까지 해냈어! 정말 대단해!",
};

/** 성공 축하 화면. 일시정지 오버레이(GameOverlay)와는 별개입니다. */
export function GameSuccessScreen({
  stars,
  isLastStage = false,
  onNextStage,
  onRetry,
  onExit,
}: Props) {
  const { width } = useWindowDimensions();
  const s = useGameScale();

  const panelIn = useRef(new Animated.Value(0)).current;
  const starPops = useRef(
    Array.from({ length: MAX_STARS }, () => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    Animated.spring(panelIn, {
      toValue: 1,
      friction: 6,
      tension: 90,
      useNativeDriver: true,
    }).start();

    // 별이 하나씩 팡! 하고 나타남
    Animated.sequence([
      Animated.delay(420),
      Animated.stagger(
        260,
        starPops.map((v, i) =>
          i < stars
            ? Animated.spring(v, {
                toValue: 1,
                friction: 3.5,
                tension: 130,
                useNativeDriver: true,
              })
            : Animated.timing(v, {
                toValue: 1,
                duration: 220,
                useNativeDriver: true,
              }),
        ),
      ),
    ]).start();
  }, [panelIn, starPops, stars]);

  const foxHeight = 200 * s;
  const clampedStars = Math.max(1, Math.min(MAX_STARS, stars));

  return (
    <View style={styles.overlay}>
      <View style={styles.backdrop} />

      <View style={[styles.row, { gap: 6 * s }]}>
        {/* 축하하는 여우 */}
        <Float amplitude={8} duration={700}>
          <Image
            source={foxPoses.cheer}
            resizeMode="contain"
            style={{ width: foxHeight * 0.78, height: foxHeight }}
          />
        </Float>

        <Animated.View
          style={{
            opacity: panelIn,
            transform: [
              {
                scale: panelIn.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1],
                }),
              },
            ],
          }}
        >
          <CreamPanel
            style={{
              width: Math.min(width * 0.52, 460),
              padding: 18 * s,
              borderRadius: radius.xxl,
              alignItems: "center",
              gap: 8 * s,
            }}
          >
            <Text
              style={[
                typography.heading2,
                styles.title,
                { fontSize: 26 * s, lineHeight: 34 * s },
              ]}
            >
              멋지게 해냈어!
            </Text>

            {/* 별 보상 */}
            <View style={[styles.starRow, { gap: 8 * s }]}>
              {starPops.map((v, i) => {
                const earned = i < stars;
                return (
                  <Animated.View
                    key={i}
                    style={{
                      opacity: earned
                        ? v
                        : v.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 0.85],
                          }),
                      transform: [
                        {
                          scale: v.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.2, 1],
                          }),
                        },
                        {
                          rotate: v.interpolate({
                            inputRange: [0, 1],
                            outputRange: ["-25deg", "0deg"],
                          }),
                        },
                      ],
                    }}
                  >
                    <Image
                      source={starIcon}
                      resizeMode="contain"
                      style={[
                        { width: 52 * s, height: 52 * s },
                        !earned && { tintColor: colors.creamDeep },
                      ]}
                    />
                  </Animated.View>
                );
              })}
            </View>

            <Text
              style={[
                typography.body,
                styles.line,
                { fontSize: 15 * s, lineHeight: 22 * s },
              ]}
            >
              {FOX_LINES[clampedStars]}
            </Text>

            <View style={[styles.buttonRow, { gap: 10 * s, marginTop: 4 * s }]}>
              <JellyButton
                label={isLastStage ? "스테이지 맵으로" : "다음 스테이지"}
                variant="green"
                onPress={isLastStage ? onExit : onNextStage}
                style={styles.primary}
              />
              <WoodenButton
                label="다시 하기"
                icon="restart"
                onPress={onRetry}
                style={styles.secondary}
              />
              {!isLastStage && (
                <WoodenButton
                  label="스테이지 맵"
                  icon="map-outline"
                  onPress={onExit}
                  style={styles.secondary}
                />
              )}
            </View>
          </CreamPanel>
        </Animated.View>
      </View>

      {/* 반짝이 장식 */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Twinkle style={[styles.sparkle, { top: "14%", left: "22%" }]}>
          <Image source={sparkleIcon} style={styles.sparkleImage} />
        </Twinkle>
        <Twinkle
          delay={400}
          style={[styles.sparkle, { top: "10%", right: "20%" }]}
        >
          <Image source={sparkleIcon} style={styles.sparkleImage} />
        </Twinkle>
        <Twinkle
          delay={800}
          style={[styles.sparkle, { bottom: "14%", right: "14%" }]}
        >
          <Image source={sparkleIcon} style={styles.sparkleImage} />
        </Twinkle>
        <Twinkle
          delay={1100}
          style={[styles.sparkle, { bottom: "20%", left: "12%" }]}
        >
          <Image source={sparkleIcon} style={styles.sparkleImage} />
        </Twinkle>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 9998,
    elevation: 9998,
    alignItems: "center",
    justifyContent: "center",
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(31, 48, 63, 0.55)",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.md,
  },

  title: {
    color: colors.textPrimary,
    textAlign: "center",
  },

  starRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  line: {
    color: colors.textSecondary,
    fontWeight: "700",
    textAlign: "center",
  },

  buttonRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-end",
  },

  primary: {
    flex: 1.6,
  },

  secondary: {
    flex: 1,
  },

  sparkle: {
    position: "absolute",
  },

  sparkleImage: {
    width: 34,
    height: 34,
    resizeMode: "contain",
  },
});
