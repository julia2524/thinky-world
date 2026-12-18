import { t } from "../../i18n";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { Text } from "../common/AppText";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors, spacing, typography } from "../../design-system";
import { MAX_STARS } from "../../data/gameGuides";
import { foxPoses, sparkleIcon, starIcon } from "../../constants/gameAssets";
import { Mascot } from "../../features/menus/Mascot";
import { A } from "../../constants/assets";
import { ratioOf } from "../common/AssetImage";
import { useGameScale } from "../../hooks/useGameScale";

import { Float, Twinkle } from "../common/Motion";
import { HapticPressable as Pressable } from "../common/HapticPressable";
import type { LevelRewards } from "../../features/player/playerStore";
import { playSfx } from "../../services/sfx";

const MODAL_RIBBON_FRAME = A.ui.modalRibbonFrame;
const BTN_GREEN_EMPTY = A.ui.greenButton;
const BTN_AMBER_EMPTY = A.ui.amberButton;
const BTN_BROWN_EMPTY = A.ui.brownButton;

type Props = {
  /** 이번 스테이지에서 획득한 별 (1 ~ 3) */
  stars: number;
  /** 이번에 받은 것 (도토리 · 새 배지 …). 아직 계산 중이면 null */
  rewards?: LevelRewards | null;
  /** 마지막 스테이지면 "다음 스테이지" 대신 "스테이지 맵으로"가 주 버튼이 됩니다 */
  isLastStage?: boolean;
  onNextStage: () => void;
  onRetry: () => void;
  onExit: () => void;
};

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const FOX_LINES: Record<number, string> = {
  get 3() { return t("success.fox3"); },
  get 2() { return t("success.fox2"); },
  get 1() { return t("success.fox1"); },
};

type WoodActionButtonProps = {
  label: string;
  icon?: IconName;
  source: any;
  onPress: () => void;
  scale: number;
  /** 이 너비보다 커지지 않게 (버튼 줄이 틀 밖으로 넘치지 않도록) */
  maxWidth?: number;
  style?: any;
};

const BTN_HEIGHT = 44;

function WoodActionButton({
  label,
  icon,
  source,
  onPress,
  scale,
  maxWidth,
  style,
}: WoodActionButtonProps) {
  const asset = Image.resolveAssetSource(source);
  const aspect = asset?.width && asset?.height ? asset.width / asset.height : 3;

  const w = Math.min(BTN_HEIGHT * scale * aspect, maxWidth ?? Infinity);
  const h = w / aspect;
  const k = h / (BTN_HEIGHT * scale); // 원래 크기 대비 (줄었으면 1보다 작음)

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionBtn,
        { width: w, height: h, opacity: pressed ? 0.82 : 1 },
        style,
      ]}
    >
      <Image
        source={source}
        resizeMode="contain"
        style={{ position: "absolute", width: w, height: h }}
      />
      {/* 버튼이 줄어들면 글자도 버튼 안에서 같이 줄어든다 */}
      <View style={[styles.actionBtnInner, { width: w, paddingHorizontal: w * 0.09, justifyContent: "center" }]}>
        {icon && (
          <MaterialCommunityIcons
            name={icon}
            size={14 * scale * k}
            color="#FFF8E7"
          />
        )}
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
          style={[
            typography.bodyLarge,
            styles.actionBtnLabel,
            { flexShrink: 1, fontSize: 14 * scale * k, lineHeight: 18 * scale * k },
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** 성공 축하 화면. 일시정지 오버레이(GameOverlay)와는 별개입니다. */
export function GameSuccessScreen({
  stars,
  rewards,
  isLastStage = false,
  onNextStage,
  onRetry,
  onExit,
}: Props) {
  const { width, height } = useWindowDimensions();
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

  // 효과음: 팡파르 → 별이 뜰 때마다 띵 (음이 하나씩 높아짐) → 받은 보상
  const starsDoneMs = 420 + 260 * Math.max(0, Math.min(MAX_STARS, stars));
  useEffect(() => {
    playSfx("clear");
    const timers = Array.from({ length: Math.max(0, Math.min(MAX_STARS, stars)) }, (_, i) =>
      setTimeout(() => playSfx("star", { pitch: 1 + i * 0.12 }), 420 + 260 * i + 120),
    );
    return () => timers.forEach(clearTimeout);
  }, [stars]);
  useEffect(() => {
    if (!rewards) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = starsDoneMs + 250;
    if (rewards.acorns > 0) {
      timers.push(setTimeout(() => playSfx("acorn"), at));
      at += 450;
    }
    if (rewards.achievements.length > 0 || rewards.codex.length > 0 || rewards.items.length > 0 || rewards.letter) {
      timers.push(setTimeout(() => playSfx("achieve"), at));
    }
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rewards]);

  const clampedStars = Math.max(1, Math.min(MAX_STARS, stars));

  // 여우가 왼쪽에 걸치는 구도를 고려해 가로/세로 비율 설정
  // 1. 프레임 크기: 가로를 넓히고 높이는 낮게
  const modalWidth = Math.min(width * 0.72, 620);
  const modalHeight = Math.min(modalWidth * 0.64, height * 0.76);
  // 여우는 틀 왼쪽에 걸치되, 버튼 줄(틀 왼쪽에서 25%부터)을 가리지 않게.
  // 가로로 긴 폰에서는 틀이 넓고 낮아져서 여우가 커 보이므로, 버튼 시작선까지만 오도록 크기를 맞춘다.
  const foxAspect = ratioOf(A.foxSuccess);
  const buttonsLeft = modalWidth * 0.25;
  const foxMaxByButtons = (spacing.md + buttonsLeft - 6 * s) / (0.8 * foxAspect);
  const foxHeight = Math.min(modalHeight * 0.82, foxMaxByButtons);
  const foxWidth = foxHeight * foxAspect;
  // 버튼 줄: 여우 오른쪽(틀의 25%)부터 틀 오른쪽 15% 앞까지. 버튼이 그 안에 다 들어가게 너비를 나눠 준다
  // (가운데 정렬이라 넘치면 양옆으로 삐져나와 여우 밑으로 들어갔었다)
  const buttonCount = isLastStage ? 2 : 3;
  const buttonGap = 6 * s;
  const buttonMaxW = (modalWidth * (1 - 0.25 - 0.15) - buttonGap * (buttonCount - 1)) / buttonCount;

  return (
    <View style={styles.overlay}>
      <View style={styles.backdrop} />

      <View style={styles.stageRow}>
        <Animated.View
          style={{
            opacity: panelIn,
            transform: [
              {
                scale: panelIn.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.85, 1],
                }),
              },
            ],
          }}
        >
          <View
            style={[
              styles.modalBox,
              {
                width: modalWidth,
                height: modalHeight,
              },
            ]}
          >
            <Image
              source={MODAL_RIBBON_FRAME}
              resizeMode="stretch"
              style={styles.frameImage}
            />

            {/* 0. 상단 리본 타이틀 (위치/크기는 직접 조절) */}
            <View
              pointerEvents="none"
              style={[
                styles.levelClearBox,
                {
                  top: modalHeight * 0.085, // 👈 리본 세로 위치 조절용 (리본 가운데에 오게)
                  left: "25%", // 👈 리본 가로 범위 조절용
                  right: "25%",
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  typography.heading3,
                  styles.levelClearText,
                  { fontSize: 20 * s, lineHeight: 22 * s }, // 👈 글자 크기 조절용
                ]}
              >
                {t("success.levelClear")}
              </Text>
            </View>
            {/* 양피지 안쪽 상단 제목 (리본 아래) */}
            <View
              pointerEvents="none"
              style={[
                styles.headingBox,
                {
                  top: modalHeight * 0.24,
                  left: 0,
                  right: 0,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  typography.heading2,
                  styles.headingText,
                  { fontSize: 40 * s, lineHeight: 58 * s },
                ]}
              >
                {t("success.title")}
              </Text>
            </View>

            {/* 별 3개 + 여우 멘트 */}
            <View
              style={[
                styles.rewardArea,
                {
                  top: modalHeight * 0.35,
                  left: 0,
                  right: 0,
                  bottom: modalHeight * 0.28,
                  gap: 4 * s,
                },
              ]}
            >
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
                          { width: 55 * s, height: 55 * s },
                          !earned && { tintColor: colors.creamDeep },
                        ]}
                      />
                    </Animated.View>
                  );
                })}
              </View>

              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  typography.body,
                  styles.line,
                  { fontSize: 20 * s, lineHeight: 25 * s },
                ]}
              >
                {FOX_LINES[clampedStars]}
              </Text>
            </View>

            {/* 받은 것 칩 (틀 아래쪽에 걸침) */}
            <RewardChips rewards={rewards} s={s} bottom={-14 * s} />

            {/* 하단 버튼 3개 */}
            <View
              style={[
                styles.buttonRow,
                {
                  left: buttonsLeft,
                  right: modalWidth * 0.15,
                  bottom: modalHeight * 0.13,
                  gap: buttonGap,
                },
              ]}
            >
              <WoodActionButton
                label={isLastStage ? t("success.toMap") : t("success.next")}
                source={BTN_GREEN_EMPTY}
                onPress={isLastStage ? onExit : onNextStage}
                scale={s}
                maxWidth={buttonMaxW}
              />
              <WoodActionButton
                label={t("success.retry")}
                icon="restart"
                source={BTN_AMBER_EMPTY}
                onPress={onRetry}
                scale={s}
                maxWidth={buttonMaxW}
              />
              {!isLastStage && (
                <WoodActionButton
                  label={t("success.map")}
                  icon="map-outline"
                  source={BTN_BROWN_EMPTY}
                  onPress={onExit}
                  scale={s}
                  maxWidth={buttonMaxW}
                />
              )}
            </View>
          </View>
        </Animated.View>

        {/* 모달 왼쪽에 살짝 걸치는 축하 여우 */}
        <View
          pointerEvents="none"
          style={[
            styles.foxAnchor,
            {
              left: -foxWidth * 0.2,
              bottom: modalHeight * 0.04,
            },
          ]}
        >
          <Float amplitude={6} duration={700}>
            <Mascot pose="cheer" height={foxHeight} />
          </Float>
        </View>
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

  stageRow: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.md,
  },

  modalBox: {
    position: "relative",
  },

  frameImage: {
    width: "100%",
    height: "100%",
  },

  headingBox: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  headingText: {
    color: "#3B2314",
    fontWeight: "700",
    textAlign: "center",
  },

  rewardArea: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  starRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  line: {
    color: "#4A2C16",
    fontWeight: "700",
    textAlign: "center",
  },

  buttonRow: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  foxAnchor: {
    position: "absolute",
  },

  actionBtn: {
    justifyContent: "center",
    alignItems: "center",
  },

  actionBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 8,
  },

  actionBtnLabel: {
    color: "#FFF8E7",
    fontWeight: "700",
    textShadowColor: "rgba(45, 24, 10, 0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  sparkle: {
    position: "absolute",
  },

  sparkleImage: {
    width: 34,
    height: 34,
    resizeMode: "contain",
  },
  levelClearBox: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  levelClearText: {
    color: "#FFF8E7", // 리본 색에 맞춰 원하시는 색으로 변경
    fontWeight: "800",
    letterSpacing: 1,
    textAlign: "center",
    textShadowColor: "rgba(45, 24, 10, 0.75)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

/** 성공 화면 아래 칩: 🌰 +4 · 새 배지! · 도감 새 페이지! … */
function RewardChips({ rewards, s, bottom }: { rewards?: LevelRewards | null; s: number; bottom: number }) {
  if (!rewards) return null;
  const chips: string[] = [];
  if (rewards.acorns > 0) chips.push(`🌰 +${rewards.acorns}`);
  if (rewards.achievements.length > 0) chips.push(`🏅 ${t("reward.badge")}`);
  if (rewards.codex.length > 0) chips.push(`📖 ${t("reward.codex")}`);
  if (rewards.items.length > 0) chips.push(`🎁 ${t("reward.item")}`);
  if (rewards.letter) chips.push(`✉️ ${t("reward.letter")}`);
  if (chips.length === 0) return null;
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: 0, right: 0, bottom, flexDirection: "row", justifyContent: "center", flexWrap: "wrap", gap: 6 * s }}
    >
      {chips.map((c) => (
        <View
          key={c}
          style={{
            backgroundColor: "rgba(91,52,23,0.92)",
            borderColor: colors.goldLight,
            borderWidth: 1.5,
            borderRadius: 14 * s,
            paddingHorizontal: 10 * s,
            paddingVertical: 3 * s,
          }}
        >
          <Text style={{ color: colors.creamLight, fontSize: 14 * s, fontWeight: "800" }}>{c}</Text>
        </View>
      ))}
    </View>
  );
}
