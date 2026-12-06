import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  colors,
  gameColors,
  GameId,
  radius,
  shadows,
  spacing,
  typography,
} from "../design-system";
import {
  IconButton,
  StarBadge,
  TitleBanner,
  WoodenButton,
} from "../components";
import { WorldBackground } from "../components/world/WorldBackground";
import { FoxExplorer } from "../components/world/FoxExplorer";
import { Game, games } from "../data/games";

// 일러스트가 준비되면 여기만 바꾸면 됩니다.
// const WORLD_BG = require('../../assets/backgrounds/main-world.png');
// const FOX_IMG = require('../../assets/characters/fox-explorer.png');
const WORLD_BG = undefined;
const FOX_IMG = undefined;

type Props = { onSelectGame?: (id: GameId) => void };

const MENU = [
  { key: "home", label: "홈", icon: "home" },
  { key: "achievements", label: "업적", icon: "trophy" },
  { key: "map", label: "모험 지도", icon: "map" },
  { key: "collection", label: "컬렉션", icon: "book-open-page-variant" },
  { key: "shop", label: "상점", icon: "storefront" },
] as const;

export function MainWorldScreen({ onSelectGame }: Props) {
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const totalStars = games.reduce((sum, g) => sum + g.stars, 0);

  return (
    <View style={styles.root}>
      <WorldBackground source={WORLD_BG} path={games.map((g) => g.pos)} />

      {/* 게임 랜드마크 */}
      {games.map((g) => (
        <Landmark
          key={g.id}
          game={g}
          cx={g.pos.x * W}
          cy={g.pos.y * H}
          onPress={() => onSelectGame?.(g.id)}
        />
      ))}

      {/* 여우 */}
      <View
        style={{
          position: "absolute",
          left: spacing.sm,
          bottom: 120 + insets.bottom,
        }}
      >
        <FoxExplorer source={FOX_IMG} size={110} />
      </View>

      {/* 상단: 프로필 + 버튼 */}
      <View style={[styles.topBar, { top: insets.top + spacing.sm }]}>
        <View style={[styles.profile, shadows.card]}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons
              name="paw"
              size={22}
              color={colors.creamLight}
            />
          </View>
          <View>
            <Text style={[typography.small, styles.profileName]}>
              Little Explorer
            </Text>
            <StarBadge value={120 + totalStars} />
          </View>
        </View>
        <View style={styles.topButtons}>
          <IconButton icon="settings-sharp" label="설정" size={44} />
          <IconButton icon="gift" label="선물" size={44} />
          <IconButton icon="albums" label="컬렉션" size={44} />
        </View>
      </View>

      {/* 로고 */}
      <View
        style={{ position: "absolute", left: spacing.lg, top: insets.top + 84 }}
      >
        <TitleBanner title="Thinky World" size="lg" />
      </View>

      {/* 하단 메뉴 */}
      <LinearGradient
        colors={[colors.wood, colors.woodDeep]}
        style={[styles.menuBar, { paddingBottom: insets.bottom + spacing.sm }]}
      >
        {MENU.map((m) => (
          <WoodenButton
            key={m.key}
            label={m.label}
            icon={m.icon}
            active={m.key === "home"}
            onPress={() => console.log("menu", m.key)}
            style={{ flex: 1 }}
          />
        ))}
      </LinearGradient>
    </View>
  );
}

function Landmark({
  game,
  cx,
  cy,
  onPress,
}: {
  game: Game;
  cx: number;
  cy: number;
  onPress: () => void;
}) {
  const c = gameColors[game.id];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${game.name}, 별 ${game.stars} / ${game.total}`}
      style={({ pressed }) => [
        styles.landmark,
        {
          left: cx - LM_W / 2,
          top: cy - 56,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        },
      ]}
    >
      <View
        style={[
          styles.bubble,
          { backgroundColor: c.main, borderColor: c.supporting },
          shadows.raised,
        ]}
      >
        <MaterialCommunityIcons name={game.icon} size={34} color="#FFFFFF" />
      </View>
      <LinearGradient
        colors={[colors.woodLight, colors.wood]}
        style={[styles.plaque, shadows.soft]}
      >
        <Text style={[typography.caption, styles.plaqueName]} numberOfLines={1}>
          {game.name}
        </Text>
        <View style={styles.plaqueStars}>
          <Ionicons name="star" size={12} color={colors.gold} />
          <Text style={[typography.small, styles.plaqueCount]}>
            {game.stars} / {game.total}
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const LM_W = 150;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.skyLight },
  topBar: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingLeft: spacing.xs,
    paddingRight: spacing.md,
    borderRadius: radius.round,
    backgroundColor: colors.creamLight,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.creamDeep,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F08A35",
    borderWidth: 2,
    borderColor: "#C2621C",
    alignItems: "center",
    justifyContent: "center",
  },
  profileName: { color: colors.textPrimary, fontWeight: "800" },
  topButtons: { flexDirection: "row", gap: spacing.sm },
  landmark: { position: "absolute", width: LM_W, alignItems: "center" },
  bubble: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderBottomWidth: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  plaque: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.woodDeep,
    alignItems: "center",
  },
  plaqueName: { color: colors.creamLight, fontWeight: "800" },
  plaqueStars: { flexDirection: "row", alignItems: "center", gap: 3 },
  plaqueCount: { color: colors.goldLight, fontWeight: "700" },
  menuBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    gap: spacing.xs,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 3,
    borderColor: colors.woodDeep,
  },
});
