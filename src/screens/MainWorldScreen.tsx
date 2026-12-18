import {
  t,
  textDirectionStyle,
  useLanguage,
  type TranslationKey,
} from "../i18n";
import React, { useCallback, useEffect, useState } from "react";
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Text } from "../components/common/AppText";
import { useHudInsets } from "../hooks/useHudInsets";

import { A } from "../constants/assets";
import { colors, GameId } from "../design-system";
import { AssetImage, ratioOf } from "../components/common/AssetImage";
import { Drift, Fly, Float, Twinkle } from "../components/common/Motion";
import { Game, games } from "../data/games";
import { preloadImageAssets } from "../utils/preloadAssets";

import { useFocusEffect } from "@react-navigation/native";
import {
  getAllGameProgress,
  type GameProgress,
} from "../features/progress/progressStorage";
import { HapticPressable as Pressable } from "../components/common/HapticPressable";
import { menuDots, usePlayer } from "../features/player/playerStore";
import { GiftSheet } from "../features/menus/GiftSheet";
import { ParentGate } from "../features/menus/ParentGate";
import { Mascot } from "../features/menus/Mascot";
import { Dot } from "../features/menus/MenuKit";
import { UI } from "../features/menus/menuAssets";

// ───────── 조정 포인트 ─────────
const SHOW_GUIDES = false; // true: 배경 기준 0.1 격자 (pos, DECO 맞출 때만)

// 장식 위치 (배경 기준 비율, 좌상단 기준)
const DECO = {
  clouds: [
    { src: A.deco.cloud1, x: 0.05, y: 0.06, w: 0.13, drift: 26, dur: 9000 },
    { src: A.deco.cloud2, x: 0.62, y: 0.04, w: 0.15, drift: 34, dur: 12000 },
    { src: A.deco.cloud3, x: 0.35, y: 0.12, w: 0.1, drift: 20, dur: 10000 },
  ],
  bird: { y: 0.16, w: 0.04 },
  butterfly: { x: 0.22, y: 0.5, w: 0.03 },
  flowers: [
    { x: 0.9, y: 0.46, w: 0.035 },
    { x: 0.68, y: 0.68, w: 0.03 },
  ],
  sparkles: [
    { x: 0.5, y: 0.1, w: 0.025 },
    { x: 0.72, y: 0.18, w: 0.022 },
    { x: 0.42, y: 0.2, w: 0.022 },
  ],
  splash: { x: 0.4, y: 0.66, w: 0.08 },
};

const MENU_LABEL = colors.creamLight;
const MENU_LABEL_ACTIVE = colors.woodDeep;

const MAIN_WORLD_ASSETS: ImageSourcePropType[] = [
  A.bg,
  A.fox,
  A.foxAvatar,
  A.logo,
  A.icons.star,
  A.icons.trophy,
  A.icons.book,
  A.icons.shop,
  A.icons.settings,
  A.icons.gift,
  A.icons.album,
  ...Object.values(A.landmarks),
  ...Object.values(A.deco),
  ...Object.values(A.ui),
];
// ──────────────────────────────

type Props = {
  onSelectGame?: (id: GameId) => void;
  onOpenSettings?: () => void;
  onOpenMenu?: (key: MenuKey) => void;
};

// 홈·모험 지도는 뺐다: 메인 화면 자체가 홈이자 지도 (섬마다 진행 팻말)
export type MenuKey = "achievements" | "encyclopedia" | "collection" | "shop";

const MENU: Array<{ key: MenuKey; label: string; icon: ImageSourcePropType }> =
  [
    {
      key: "achievements",
      get label() {
        return t("home.achievements");
      },
      icon: A.icons.trophy,
    },
    {
      key: "encyclopedia",
      get label() {
        return t("home.encyclopedia");
      },
      icon: A.icons.book,
    },
    {
      key: "collection",
      get label() {
        return t("home.collection");
      },
      icon: A.icons.album,
    },
    {
      key: "shop",
      get label() {
        return t("home.shop");
      },
      icon: A.icons.shop,
    },
  ];

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

export function MainWorldScreen({
  onSelectGame,
  onOpenSettings,
  onOpenMenu,
}: Props) {
  useLanguage(); // 언어가 바뀌면 다시 그리기
  const player = usePlayer();
  const dots = menuDots(player);
  const [giftOpen, setGiftOpen] = useState(false);
  // 설정은 보호자 확인(곱셈 문제)을 통과해야 열린다
  const [gateOpen, setGateOpen] = useState(false);
  const insets = useHudInsets();
  const { width: W, height: H } = useWindowDimensions();
  const [isReady, setIsReady] = useState(false);

  const [progressByGame, setProgressByGame] = useState<
    Partial<Record<GameId, GameProgress>>
  >({});

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getAllGameProgress()
        .then((result) => {
          if (active) {
            setProgressByGame(result);
          }
        })
        .catch((error) => {
          console.error("[MAIN WORLD PROGRESS ERROR]", error);
        });

      return () => {
        active = false;
      };
    }, []),
  );

  useEffect(() => {
    let mounted = true;

    preloadImageAssets(MAIN_WORLD_ASSETS).finally(() => {
      if (mounted) {
        setIsReady(true);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  if (!isReady) {
    return <View style={styles.root} />;
  }

  // ── 단일 스케일 (기준 844×390) ──
  const s = clamp(Math.min(W / 844, H / 390), 0.55, 1.25);

  // ── stage: 높이를 화면에 맞춘 배경 영역 ──
  const bgRatio = ratioOf(A.bg);
  const stageH = H;
  const stageW = H * bgRatio;
  const stageLeft = (W - stageW) / 2;
  const sx = (r: number) => stageLeft + r * stageW;
  const sy = (r: number) => r * stageH;

  // ── HUD 영역 ──
  const gap = Math.round(12 * s);
  const padL = insets.left + gap;
  const padR = insets.right + gap;
  // 아래 여백: 가로 화면의 제스처 막대는 가운데에만 있어서, 시스템 여백을 다 쓰지 않고 조금만 (메뉴바·카드는 양 끝)
  // (제스처 막대는 조금만, 태블릿 버튼·작업 표시줄은 다 피함 → useHudInsets)
  const padB = Math.max(insets.bottom, 4) + Math.round(6 * s);
  const padT = insets.top + Math.round(4 * s);
  const safeW = W - padL - padR;
  // 다음 모험: 아직 다 못 깬 게임 중 가장 많이 한 게임 (없으면 처음 게임)
  const nextGame =
    [...games]
      .filter((g) => (progressByGame[g.id]?.clearedCount ?? 0) < g.total)
      .sort(
        (a, b) =>
          (progressByGame[b.id]?.clearedCount ?? 0) -
          (progressByGame[a.id]?.clearedCount ?? 0),
      )[0] ?? games[0];
  const nextLevel = progressByGame[nextGame.id]?.unlockedLevel ?? 1;
  const totalStars = games.reduce(
    (sum, game) => sum + (progressByGame[game.id]?.totalStars ?? 0),
    0,
  );
  // 하단: 메뉴바와 미션 카드를 조금 더 큼직하게 확보
  const barW = Math.min(safeW * 0.62, 580 * s) * (MENU.length / 5);
  const barH = barW / ratioOf(A.ui.menuBar);
  const missionRatio = ratioOf(A.ui.missionCard);
  // 미션 카드: 메뉴바의 1.75배 높이까지 (Pattern Machine 명패와 겹치지 않게)
  let missionW = Math.min(safeW * 0.26, 260 * s);
  missionW = Math.min(missionW, safeW - barW - gap);
  missionW = Math.min(missionW, barH * 1.75 * missionRatio);
  // 섬 명패와 겹치지 않게: 카드와 좌우가 겹치는 섬이 있으면, 그 섬(그림 + 명패) 아래까지만 카드가 올라오게
  const lmH0 = stageH * 0.2;
  const plaqueH0 = (lmH0 * 1.75) / ratioOf(A.ui.namePlaque);
  const cardRoom = (cardW: number) => {
    const cardL = W - padR - cardW;
    let top = 0;
    for (const g of games) {
      const groupW = Math.max(lmH0 * 1.75, lmH0 * ratioOf(A.landmarks[g.id]));
      const cx = sx(g.pos.x);
      if (cx + groupW / 2 < cardL) continue; // 왼쪽에 있는 섬은 상관없음
      const groupBottom = sy(g.pos.y) + (lmH0 + plaqueH0 - lmH0 * 0.1) / 2 + 6 * s; // 둥실 움직임만큼 여유
      top = Math.max(top, groupBottom);
    }
    return H - padB - top - 4 * s;
  };
  const room = cardRoom(missionW);
  if (room < missionW / missionRatio) missionW = Math.max(room, barH * 1.2) * missionRatio;
  const missionH = missionW / missionRatio;

  // 좌측 세로 예산: 프로필 → 로고 → 여우
  const pillW = Math.min(safeW * 0.28, 240 * s);
  const pillH = pillW / ratioOf(A.ui.profilePill);

  const logoRatio = ratioOf(A.logo);
  const logoTop = padT + pillH + Math.round(4 * s);
  const logoW = Math.min(W * 0.24, 240 * s, H * 0.28 * logoRatio);
  const logoH = logoW / logoRatio;

  const foxBottom = padB + barH * 0.82;
  const foxRoom = H - foxBottom - (logoTop + logoH) - Math.round(4 * s);
  const foxH = clamp(Math.min(stageH * 0.36, 175 * s, foxRoom), 60, 400);

  // 랜드마크 & 명판 크기 확대 (가독성 개선)
  const lmH = stageH * 0.2;
  const plaqueW = lmH * 1.75;

  return (
    <View style={styles.root}>
      {/* 배경: 넓은 폰의 남는 좌우는 같은 그림을 흐리게 깔아서 채움 */}
      {W > stageW + 1 && (
        <Image
          source={A.bg}
          style={StyleSheet.absoluteFill}
          resizeMode="stretch"
          blurRadius={8}
        />
      )}
      <Image
        source={A.bg}
        style={{
          position: "absolute",
          left: stageLeft,
          top: 0,
          width: stageW,
          height: stageH,
        }}
        resizeMode="stretch"
      />

      {/* 하늘 장식 */}
      {DECO.clouds.map((c, i) => (
        <Drift
          key={i}
          distance={c.drift * s}
          duration={c.dur}
          delay={i * 800}
          style={{ position: "absolute", left: sx(c.x), top: sy(c.y) }}
        >
          <AssetImage source={c.src} width={c.w * stageW} />
        </Drift>
      ))}
      <Fly
        from={stageLeft - 60}
        to={stageLeft + stageW + 60}
        duration={16000}
        pause={5000}
        style={{ position: "absolute", top: sy(DECO.bird.y) }}
      >
        <AssetImage source={A.deco.bird} width={DECO.bird.w * stageW} />
      </Fly>

      {/* 나비 (물보라·꽃 장식은 새 배경에 폭포와 꽃이 그려져 있어서 뺌) */}
      <Float
        amplitude={8 * s}
        duration={1700}
        style={{
          position: "absolute",
          left: sx(DECO.butterfly.x),
          top: sy(DECO.butterfly.y),
        }}
      >
        <AssetImage
          source={A.deco.butterfly}
          width={DECO.butterfly.w * stageW}
        />
      </Float>

      {/* 랜드마크: 위쪽에 있는 것을 나중에 그려서, 서로 살짝 겹칠 때 위쪽 랜드마크의 명판이 눌리게 */}
      {games
        .map((g, i) => ({ g, i }))
        .sort((a, b) => b.g.pos.y - a.g.pos.y)
        .map(({ g, i }) => (
          <Landmark
            key={g.id}
            game={g}
            progress={progressByGame[g.id]}
            cx={sx(g.pos.x)}
            cy={sy(g.pos.y)}
            lmH={lmH}
            plaqueW={plaqueW}
            s={s}
            index={i}
            onPress={() => onSelectGame?.(g.id)}
          />
        ))}

      {/* 앞쪽 나뭇잎 장식은 새 배경에 꽃·잎이 그려져 있어서 뺌 (A.deco.leaves) */}

      {/* 반짝임 */}
      {DECO.sparkles.map((sp, i) => (
        <Twinkle
          key={i}
          delay={i * 400}
          style={{ position: "absolute", left: sx(sp.x), top: sy(sp.y) }}
        >
          <AssetImage source={A.deco.sparkle} width={sp.w * stageW} />
        </Twinkle>
      ))}

      {/* 여우: 메뉴바 바로 위 */}
      <Float
        amplitude={3 * s}
        duration={2400}
        style={{ position: "absolute", left: padL, bottom: foxBottom }}
      >
        <Mascot pose="base" height={foxH} />
      </Float>

      {/* 로고 */}
      <View style={{ position: "absolute", left: padL, top: logoTop }}>
        <AssetImage source={A.logo} width={logoW} />
      </View>

      {/* 프로필 */}
      <View style={{ position: "absolute", left: padL, top: padT }}>
        <AssetImage source={A.ui.profilePill} width={pillW} />
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.pillRow,
            { paddingLeft: pillW * 0.05 },
          ]}
        >
          <Mascot pose="avatar" height={pillH * 0.84} />
          <View style={{ marginLeft: 8 * s }}>
            <Text style={[styles.pillName, { fontSize: 12.5 * s }]}>
              {t("home.explorerName")}
            </Text>
            {/* 별 · 도토리 */}
            <View style={[styles.starRow, { gap: 4 * s }]}>
              <AssetImage source={A.icons.star} height={16 * s} />
              <Text
                style={[styles.pillStars, { fontSize: 13.5 * s }]}
                fontLang="en"
              >
                {totalStars}
              </Text>
              <View style={{ width: 8 * s }} />
              <AssetImage source={UI.acorn!} height={16 * s} />
              <Text
                style={[styles.pillStars, { fontSize: 13.5 * s }]}
                fontLang="en"
              >
                {player.acorns}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* 우측 상단 버튼 (라벨 추가) */}
      <View style={[styles.topRight, { top: padT, right: padR, gap: 8 * s }]}>
        <RoundIconButton
          icon={A.icons.gift}
          label={t("home.gift")}
          onPress={() => setGiftOpen(true)}
          dot={dots.gift}
          size={46 * s}
          s={s}
        />
        <RoundIconButton
          icon={A.icons.settings}
          label={t("home.settings")}
          onPress={() => setGateOpen(true)}
          size={46 * s}
          s={s}
        />
      </View>

      {/* 하단 메뉴 */}
      <View style={{ position: "absolute", left: padL, bottom: padB }}>
        <AssetImage source={A.ui.menuBar} width={barW} />
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.menuRow,
            { paddingHorizontal: barW * 0.035 },
          ]}
        >
          {MENU.map((m) => (
            <MenuButton
              key={m.key}
              item={m}
              active={false}
              dot={dots[m.key]}
              onPress={() => onOpenMenu?.(m.key)}
              maxW={(barW * 0.93) / MENU.length}
              maxH={barH * 0.9}
              s={s}
            />
          ))}
        </View>
      </View>

      {/* 오늘의 미션 */}
      <Pressable
        onPress={() => onSelectGame?.(nextGame.id)}
        accessibilityRole="button"
        accessibilityLabel={t("home.nextA11y", {
          game: nextGame.name,
          level: nextLevel,
        })}
        style={({ pressed }) => ({
          position: "absolute",
          right: padR,
          bottom: padB,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        })}
      >
        <AssetImage source={A.ui.missionCard} width={missionW} />
        {/* 왼쪽 섬 그림 · 오른쪽 (★ 다음 모험 / 미션 한 줄 / 바로 가기) */}
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.missionRow,
            {
              paddingHorizontal: missionW * 0.06,
              paddingVertical: missionH * 0.11,
              gap: missionW * 0.045,
            },
          ]}
        >
          <View
            style={[
              styles.missionThumb,
              {
                width: missionH * 0.7,
                height: missionH * 0.7,
                borderRadius: 12 * s,
              },
            ]}
          >
            <AssetImage
              source={A.landmarks[nextGame.id]}
              width={missionH * 0.62}
              height={missionH * 0.56}
            />
            <View
              style={[
                styles.missionLevel,
                {
                  bottom: -6 * s,
                  paddingHorizontal: 7 * s,
                  borderRadius: 9 * s,
                },
              ]}
            >
              <Text
                style={[styles.missionLevelText, { fontSize: 11 * s }]}
                numberOfLines={1}
              >
                {t("home.levelOnly", { level: nextLevel })}
              </Text>
            </View>
          </View>
          {/* 제목 줄 윗선 = 왼쪽 그림 상자 윗선 (오른쪽 칸을 그림 상자와 같은 높이로) */}
          <View
            style={{
              flex: 1,
              height: missionH * 0.7,
              // 제목은 위, 바로 가기는 그림 상자 아랫선에 맞춰 카드 안쪽에
              justifyContent: "space-between",
              paddingTop: 5 * s,
              paddingRight: missionW * 0.03,
            }}
          >
            <View style={[styles.missionRow, { gap: 4 * s }]}>
              <AssetImage
                source={A.icons.star}
                height={Math.min(19 * s, missionH * 0.17)}
              />
              <Text
                style={[
                  styles.missionTitle,
                  textDirectionStyle(),
                  {
                    flexShrink: 1,
                    fontSize: Math.min(17 * s, missionH * 0.15),
                    lineHeight: Math.min(21 * s, missionH * 0.19),
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {t("home.next")}
              </Text>
            </View>
            <Text
              style={[
                styles.missionBody,
                textDirectionStyle(),
                {
                  fontSize: Math.min(15 * s, missionH * 0.13),
                  lineHeight: Math.min(19 * s, missionH * 0.165),
                },
              ]}
              numberOfLines={2}
              lineBreakStrategyIOS="hangul-word"
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {t(`mission.${nextGame.id}` as TranslationKey)}
            </Text>
            <View
              style={[
                styles.missionGo,
                {
                  paddingHorizontal: 10 * s,
                  paddingVertical: 2 * s,
                  borderRadius: 12 * s,
                },
              ]}
            >
              <Text
                style={[
                  styles.missionGoText,
                  { fontSize: Math.min(13 * s, missionH * 0.115) },
                ]}
              >
                {t("mission.go")} {">"}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>

      <GiftSheet visible={giftOpen} onClose={() => setGiftOpen(false)} />
      <ParentGate
        visible={gateOpen}
        onClose={() => setGateOpen(false)}
        onPass={() => {
          setGateOpen(false);
          onOpenSettings?.();
        }}
      />

      {SHOW_GUIDES && (
        <Guides stageW={stageW} stageH={stageH} stageLeft={stageLeft} />
      )}
    </View>
  );
}

/* ───────── 하위 컴포넌트 ───────── */

function Landmark({
  game,
  progress,
  cx,
  cy,
  lmH,
  plaqueW,
  s,
  index,
  onPress,
}: {
  game: Game;
  progress?: GameProgress;
  cx: number;
  cy: number;
  lmH: number;
  plaqueW: number;
  s: number;
  index: number;
  onPress: () => void;
}) {
  const plaqueH = plaqueW / ratioOf(A.ui.namePlaque);
  const overlap = lmH * 0.1;
  const groupH = lmH + plaqueH - overlap;
  const lmW = lmH * ratioOf(A.landmarks[game.id]);
  const groupW = Math.max(plaqueW, lmW);
  const stars = progress?.totalStars ?? 0;
  const maxStars = game.total * 3;
  const cleared = progress?.clearedCount ?? 0;
  const complete = cleared >= game.total;
  const barW = plaqueW * 0.56;
  const barH = Math.max(4, plaqueH * 0.1);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t("home.islandA11y", {
        game: game.name,
        stars,
        max: maxStars,
      })}
      style={({ pressed }) => [
        styles.landmark,
        {
          width: groupW,
          left: cx - groupW / 2,
          top: cy - groupH / 2,
          transform: [{ scale: pressed ? 0.93 : 1 }],
        },
      ]}
    >
      <Float
        amplitude={5 * s}
        duration={2000 + index * 250}
        delay={index * 300}
      >
        <AssetImage source={A.landmarks[game.id]} height={lmH} />
        {/* 다 깬 섬: 반짝임 */}
        {complete &&
          [
            { x: -0.05, y: 0.05, w: 0.22, d: 0 },
            { x: 0.78, y: 0.0, w: 0.18, d: 500 },
            { x: 0.62, y: 0.55, w: 0.14, d: 900 },
          ].map((sp, k) => (
            <Twinkle
              key={k}
              delay={sp.d}
              style={{
                position: "absolute",
                left: sp.x * lmW,
                top: sp.y * lmH,
              }}
            >
              <AssetImage source={A.deco.sparkle} width={sp.w * lmW} />
            </Twinkle>
          ))}
      </Float>

      <View style={{ marginTop: -overlap }}>
        <AssetImage source={A.ui.namePlaque} width={plaqueW} />
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.center,
            { paddingTop: plaqueH * 0.02 },
          ]}
        >
          <View style={{ width: plaqueW * 0.84, alignItems: "center" }}>
            <Text
              style={[
                styles.plaqueName,
                {
                  fontSize: Math.max(14, plaqueH * 0.38),
                  lineHeight: Math.max(14, plaqueH * 0.38) * 1.25,
                },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.55}
            >
              {game.name}
            </Text>
            {/* 진행 막대: 깬 레벨 수 */}
            <View
              style={[
                styles.progressTrack,
                {
                  width: barW,
                  height: barH,
                  borderRadius: barH / 2,
                  marginTop: 4 * s,
                },
              ]}
            >
              <View
                style={{
                  width: Math.max(
                    cleared > 0 ? barH : 0,
                    (barW - 2) * (cleared / game.total),
                  ),
                  height: "100%",
                  borderRadius: barH / 2,
                  backgroundColor: complete ? colors.goldLight : "#8FD16A",
                }}
              />
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function RoundIconButton({
  icon,
  label,
  onPress,
  dot,
  size,
  s,
}: {
  icon: ImageSourcePropType;
  label: string;
  onPress?: () => void;
  dot?: boolean;
  size: number;
  s: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        styles.roundBtnWrap,
        { transform: [{ scale: pressed ? 0.92 : 1 }] },
      ]}
    >
      <View>
        <AssetImage source={A.ui.roundButton} width={size} />
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <AssetImage source={icon} width={size * 0.5} />
        </View>
        {dot && <Dot size={13 * s} style={{ top: 0, right: 0 }} />}
      </View>
      <View
        style={[
          styles.roundBtnBadge,
          {
            marginTop: -6 * s,
            paddingHorizontal: 6 * s,
            paddingVertical: 1.5 * s,
            borderRadius: 8 * s,
          },
        ]}
      >
        <Text style={[styles.roundBtnLabel, { fontSize: 10 * s }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

function MenuButton({
  item,
  active,
  dot,
  onPress,
  maxW,
  maxH,
  s,
}: {
  item: { key: MenuKey; label: string; icon: ImageSourcePropType };
  active: boolean;
  dot?: boolean;
  onPress?: () => void;
  maxW: number;
  maxH: number;
  s: number;
}) {
  const bg = active ? A.ui.menuButtonActive : A.ui.menuButton;
  const w = Math.min(maxW - 4, maxH * ratioOf(bg));
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => ({
        transform: [{ translateY: pressed ? 2 : 0 }],
      })}
    >
      <AssetImage source={bg} width={w} />
      {dot && <Dot size={13 * s} style={{ top: 2 * s, right: 4 * s }} />}
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <AssetImage source={item.icon} width={w * 0.36} />
        <View style={{ width: w * 0.9, alignItems: "center" }}>
          <Text
            style={[
              styles.menuLabel,
              {
                fontSize: 13.5 * s,
                color: active ? MENU_LABEL_ACTIVE : MENU_LABEL,
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {item.label}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function Guides({
  stageW,
  stageH,
  stageLeft,
}: {
  stageW: number;
  stageH: number;
  stageLeft: number;
}) {
  const ticks = Array.from({ length: 9 }, (_, i) => (i + 1) / 10);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View
        style={{
          position: "absolute",
          left: stageLeft,
          top: 0,
          width: stageW,
          height: stageH,
          borderWidth: 2,
          borderColor: "rgba(255,0,0,0.8)",
        }}
      />
      {ticks.map((t) => (
        <React.Fragment key={t}>
          <View
            style={{
              position: "absolute",
              left: stageLeft + t * stageW,
              top: 0,
              height: stageH,
              width: 1,
              backgroundColor: "rgba(255,0,0,0.4)",
            }}
          />
          <View
            style={{
              position: "absolute",
              top: t * stageH,
              left: stageLeft,
              width: stageW,
              height: 1,
              backgroundColor: "rgba(255,0,0,0.4)",
            }}
          />
          <Text
            style={{
              position: "absolute",
              left: stageLeft + t * stageW + 2,
              top: 2,
              color: "red",
              fontSize: 10,
            }}
          >
            {t.toFixed(1)}
          </Text>
          <Text
            style={{
              position: "absolute",
              top: t * stageH + 2,
              left: stageLeft + 2,
              color: "red",
              fontSize: 10,
            }}
          >
            {t.toFixed(1)}
          </Text>
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.skyLight, overflow: "hidden" },
  center: { alignItems: "center", justifyContent: "center" },
  landmark: { position: "absolute", alignItems: "center" },
  plaqueName: {
    color: colors.creamLight,
    fontWeight: "900",
    width: "100%",
    textAlign: "center",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  progressTrack: {
    backgroundColor: "rgba(60,32,12,0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,240,210,0.5)",
    overflow: "hidden",
    padding: 0,
  },
  starRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  pillRow: { flexDirection: "row", alignItems: "center" },
  pillName: { color: colors.textPrimary, fontWeight: "800" },
  pillStars: { color: colors.textPrimary, fontWeight: "900" },
  topRight: { position: "absolute", flexDirection: "row" },
  roundBtnWrap: { alignItems: "center" },
  roundBtnBadge: {
    backgroundColor: colors.woodDeep,
    borderWidth: 1,
    borderColor: colors.creamLight,
  },
  roundBtnLabel: {
    color: colors.creamLight,
    fontWeight: "800",
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  menuLabel: {
    fontWeight: "800",
    marginTop: 2,
  },
  missionRow: { flexDirection: "row", alignItems: "center" },
  missionThumb: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#D7EEF5",
    borderWidth: 2.5,
    borderColor: "#C98B4A",
  },
  missionLevel: {
    position: "absolute",
    backgroundColor: "#8B5A2B",
    paddingVertical: 1,
  },
  missionLevelText: { color: "#FFF6E3", fontWeight: "900" },
  missionGo: {
    alignSelf: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF6E3",
    borderWidth: 2,
    borderColor: "#C98B4A",
  },
  missionGoText: { color: "#8B5A2B", fontWeight: "900" },
  missionTitle: { color: colors.textPrimary, fontWeight: "900" },
  missionBody: { color: colors.textPrimary, fontWeight: "600" },
});
