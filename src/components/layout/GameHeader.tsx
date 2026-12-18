import { t } from "../../i18n";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Text } from "../common/AppText";
import { useHudInsets } from "../../hooks/useHudInsets";

import { colors, GameId, jelly, shadows } from "../../design-system";
import { games } from "../../data/games";
import { MAX_STARS } from "../../data/gameGuides";
import { starIcon } from "../../constants/gameAssets";
import { useGameScale } from "../../hooks/useGameScale";
import { A } from "../../constants/assets";
import { HapticPressable as Pressable } from "../common/HapticPressable";

type Props = {
  gameId: GameId;
  stageNumber: number;
  levelNumber: number;
  /** 지금 획득할 수 있는 별 개수 (0 ~ 3) */
  stars: number;
  onBack: () => void;
  onHelp: () => void;
  /** 제목 배너 가운데의 화면 x 좌표가 정해지거나 바뀌면 호출 */
  onTitleCenterChange?: (x: number) => void;
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

export function GameHeader({
  gameId,
  stageNumber,
  levelNumber,
  stars,
  onBack,
  onHelp,
  onTitleCenterChange,
}: Props) {
  const s = useGameScale();
  const insets = useHudInsets();
  const { width: W, height: H } = useWindowDimensions();

  // StageMapScreen과 동일한 기준 스케일 및 목표 스크린 좌표
  const mapScale = clamp(Math.min(W / 844, H / 390), 0.55, 1.25);
  const backButtonSize = 44 * mapScale;

  const targetScreenLeft = insets.left + Math.round(14 * mapScale);
  const targetScreenTop = insets.top + Math.round(6 * mapScale); // 지도 화면 padT 와 같게

  // GameLayout의 styles.safe 패딩을 뺀 헤더 내부 상대 좌표
  const safeLeft = Math.max(insets.left, insets.right, 0) + 14 * s;
  const safeTop = Math.max(insets.top, 5 * s);

  const backLeft = targetScreenLeft - safeLeft;
  const backTop = targetScreenTop - safeTop;

  const titleRef = useRef<React.ComponentRef<typeof View>>(null);
  const measureTitle = () => {
    if (!onTitleCenterChange) return;
    titleRef.current?.measureInWindow((x, _y, w) => {
      if (w) onTitleCenterChange(x + w / 2);
    });
  };

  const gameIndex = games.findIndex((item) => item.id === gameId);
  const gameName = games[gameIndex]?.name ?? gameId;

  return (
    <View style={[styles.container, { width: "100%", height: 48 * s }]}>
      {/* 스테이지맵과 동일한 위치에 놓이는 뒤로가기 버튼 */}
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={t("common.back")}
        hitSlop={6}
        style={({ pressed }) => ({
          position: "absolute",
          left: backLeft,
          top: backTop,
          width: backButtonSize,
          height: backButtonSize,
          zIndex: 10,
          alignItems: "center",
          justifyContent: "center",
          transform: [{ scale: pressed ? 0.93 : 1 }],
        })}
      >
        <Image
          source={A.icons.arrowBack}
          style={{ width: backButtonSize, height: backButtonSize }}
          resizeMode="contain"
        />
      </Pressable>

      {/* 가운데: 게임 이름 (화면 정중앙 고정) */}
      <View style={styles.center} pointerEvents="none">
        {(() => {
          const bannerWidth = 220 * s;
          const bannerHeight = bannerWidth / (764 / 156);

          return (
            <View
              ref={titleRef}
              onLayout={measureTitle}
              style={[
                styles.titleBanner,
                shadows.soft,
                {
                  width: bannerWidth,
                  height: bannerHeight,
                },
              ]}
            >
              {/* 1. 리본 이미지가 먼저 깔림 */}
              <Image
                source={A.gameScreen.titleBanner}
                style={{ width: bannerWidth, height: bannerHeight }}
                resizeMode="contain"
              />

              {/* 2. 리본 이미지 위로 title 텍스트가 올라감 */}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.5}
                style={[
                  styles.titleText,
                  {
                    // 리본 너비 안에서만: 긴 이름(Pattern Machine · Level 12)은 글자가 줄어든다
                    position: "absolute",
                    left: bannerWidth * 0.1,
                    right: bannerWidth * 0.1,
                    textAlign: "center",
                    fontSize: 16 * s,
                    lineHeight: 20 * s,
                    color: "#4A2E1B",
                  },
                ]}
              >
                {gameName} · {t("home.levelOnly", { level: levelNumber })}
              </Text>
            </View>
          );
        })()}
      </View>

      {/* 오른쪽: 별 + 도움말 */}
      <View
        style={[
          styles.side,
          styles.sideRight,
          { gap: 10 * s, marginLeft: "auto" },
        ]}
      >
        <View
          style={[styles.starRow, { gap: 3 * s }]}
          accessible
          accessibilityLabel={t("common.stars", { n: stars })}
        >
          {Array.from({ length: MAX_STARS }, (_, i) => (
            <HeaderStar key={i} filled={i < stars} size={30 * s} />
          ))}
        </View>

        <Pressable
          onPress={onHelp}
          accessibilityRole="button"
          accessibilityLabel={t("common.help")}
          hitSlop={6}
          style={({ pressed }) => ({
            width: 44 * s,
            height: 44 * s,
            alignItems: "center",
            justifyContent: "center",
            transform: [{ scale: pressed ? 0.93 : 1 }],
          })}
        >
          <Image
            source={A.icons.questionMark}
            style={{ width: 44 * s, height: 44 * s }}
            resizeMode="contain"
          />
        </Pressable>
      </View>
    </View>
  );
}

/** 별 한 개. 획득 가능한 별이 줄어들면 톡 하고 작아졌다가 회색이 됩니다. */
function HeaderStar({ filled, size }: { filled: boolean; size: number }) {
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scale.setValue(1.35);
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [filled, scale]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Image
        source={starIcon}
        resizeMode="contain"
        style={[
          { width: size, height: size },
          !filled && { tintColor: colors.creamDeep, opacity: 0.85 },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  side: {
    flexDirection: "row",
    alignItems: "center",
    zIndex: 2,
  },

  sideRight: {
    justifyContent: "flex-end",
  },

  center: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  titleBanner: {
    justifyContent: "center",
    alignItems: "center",
  },

  titleText: {
    position: "absolute",
    color: colors.textInverse,
    fontWeight: "800",
    textAlign: "center",
  },

  starRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  helpButton: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: jelly.blue.edge,
  },

  helpText: {
    color: colors.textInverse,
    fontWeight: "900",
  },
});
