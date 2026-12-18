import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, View } from "react-native";

import { Text } from "../../components/common/AppText";
import { HapticPressable as Pressable } from "../../components/common/HapticPressable";
import { Float } from "../../components/common/Motion";
import { games } from "../../data/games";
import { A } from "../../constants/assets";
import { haptic } from "../../utils/haptics";
import { t, type TranslationKey } from "../../i18n";
import { ACHIEVEMENTS, ITEMS, SLOTS, THEMES, type ItemDef, type ItemId, type ShopUnlock, type Slot as SlotName, type ThemeDef } from "../player/catalog";
import { getAllGameProgress, type GameProgress } from "../progress/progressStorage";
import type { GameId } from "../../design-system";
import { canUse, isWorn, markSeen, themeOn, toggleItem, toggleTheme, usePlayer, type PlayerState } from "../player/playerStore";
import { ART, ASPECT, INSET, UI, WEAR_ANCHORS } from "./menuAssets";
import { ArtOrEmoji, MenuScreen, NewTag, Slot, styles as K, Toast, useMenuScale, useToast, WOOD_DARK, PARCHMENT, Img } from "./MenuKit";
import { playSfx } from "../../services/sfx";

/**
 * 🎒 컬렉션 (시안: 오두막 방 + 둥근 받침 위 여우 + 오른쪽 탭 5개 · 칸 4×3)
 *
 *  [◀]          [ 컬렉션 ]                     [🌰 12]
 *        🖼️        💡        ┌🎩┬🧣┬🎒┬👓┬🏠┐
 *            🦊              │ ✓🍃  🏴‍☠️  🌼  🤠 │
 *         ═══════            │  🧶   🔒   🔒  🔒 │
 *   📚      🟤      🌍       │ 이름 · 얻는 곳      │
 *                           └──────────────────┘
 *
 * - 가진 것을 누르면 바로 입기 / 벗기 (집 아이템은 정해진 자리에 놓기 / 치우기)
 * - 잠긴 것을 누르면 얻는 곳을 알려 준다
 */

/** 탭 아이콘 크기 (목도리 · 가방 그림은 작게 그려져 있어서 키움) */
const TAB_ICON_SCALE: Record<Tab, number> = { hat: 1, neck: 1.3, bag: 1.25, glasses: 1, theme: 1 };

/** 탭: 옷 4가지 + 퍼즐 꾸미기(테마) */
type Tab = SlotName | "theme";
const TABS: Tab[] = [...SLOTS, "theme"];
const SLOT_EMOJI: Record<Tab, string> = { hat: "🎩", neck: "🧣", bag: "🎒", glasses: "👓", theme: "🧩" };

/** 테마를 얻는 곳 (교환 가게 · 섬 완주 편지) */
function themeSource(th: ThemeDef): string {
  return th.letter ? t("src.letter", { game: games.find((g) => g.id === th.letter)?.name ?? "" }) : t("src.shop", { n: th.price });
}

export function itemName(id: ItemId) {
  return t(`item.${id}` as TranslationKey);
}

export function sourceText(item: ItemDef): string {
  const src = item.source;
  switch (src.kind) {
    case "default":
      return t("src.default");
    case "shop":
      return src.unlock && !shopArrived(src.unlock)
        ? t("src.shopLater", { game: games.find((g) => g.id === src.unlock!.gameId)?.name ?? "", n: src.unlock.level })
        : t("src.shop", { n: src.price });
    case "shopAll":
      return t("src.shopAll");
    case "achievement": {
      const a = ACHIEVEMENTS.find((x) => x.id === src.id);
      return t("src.achievement", { name: a ? t(`ach.${a.id}.name` as TranslationKey) : "" });
    }
    case "gift":
      return t("src.gift", { n: src.nth });
    case "letter":
      return t("src.letter", { game: games.find((g) => g.id === src.gameId)?.name ?? "" });
  }
}

const SOURCE_ICON: Record<ItemDef["source"]["kind"], string> = { default: "", shop: "🌰", achievement: "🏆", gift: "🎁", letter: "✉️", shopAll: "🦝" };

/** 섬 탐험으로 들어오는 물건이 벌써 들어왔는지 (컬렉션 설명용, 앱 켤 때 한 번 읽어 둠) */
let progressCache: Partial<Record<GameId, GameProgress>> = {};
void getAllGameProgress().then((p) => (progressCache = p));
function shopArrived(u: ShopUnlock) {
  return (progressCache[u.gameId]?.clearedCount ?? 0) >= u.level;
}

/**
 * tryOn: 교환 가게에서 "입어 보기"로 왔을 때 그 아이템.
 * 그 탭을 열고, 화면이 뜬 다음 살짝 있다가 입혀서 변신하는 모습을 보여 준다.
 */
export function CollectionScreen({ onBack, tryOn }: { onBack: () => void; tryOn?: ItemId }) {
  // 섬 탐험으로 들어오는 물건의 설명("○○ 섬 레벨 5개를 깨면")을 최신 진행도로
  const [, bump] = useState(0);
  useEffect(() => {
    void getAllGameProgress().then((p) => {
      progressCache = p;
      bump((n) => n + 1);
    });
  }, []);
  const player = usePlayer();
  const { W, H, s, padL, padR, padT, padB } = useMenuScale();
  const [tab, setTab] = useState<Tab>("hat");
  const [picked, setPicked] = useState<ItemDef | null>(null);
  const [pickedTheme, setPickedTheme] = useState<ThemeDef | null>(null);
  const [toast, setToast] = useToast();

  const fresh = useRef(player.unseen.items).current;
  useEffect(() => {
    if (!tryOn) return;
    const item = ITEMS.find((i) => i.id === tryOn);
    if (!item) return;
    setTab(item.slot);
    setPicked(item);
    const id = setTimeout(() => {
      if (canUse(tryOn) && !isWorn(tryOn)) toggleItem(tryOn);
    }, 550);
    return () => clearTimeout(id);
  }, [tryOn]);

  useEffect(() => {
    if (fresh.length > 0) {
      const first = ITEMS.find((i) => i.id === fresh[0]);
      if (first && !tryOn) setTab(first.slot);
      markSeen("items");
    }
  }, [fresh]);

  // ── 자리 ──
  const top = padT + 58 * s;
  const areaH = H - top - padB;
  // 패널 (cl-panel) + 위로 튀어나온 탭 (cl-tabs)
  const tabShow = 42 * s; // 탭이 패널 위로 보이는 높이
  const panelW = Math.min((W - padL - padR) * 0.52, (areaH - tabShow) * ASPECT.colPanel);
  const panelH = panelW / ASPECT.colPanel;
  const panelX = W - padR - panelW;
  const panelTop = top + tabShow + (areaH - tabShow - panelH) / 2;
  const pi = INSET.colPanel;
  const inner = { x: panelX + pi.x0 * panelW, y: panelTop + pi.y0 * panelH, w: (pi.x1 - pi.x0) * panelW, h: (pi.y1 - pi.y0) * panelH };
  const infoH = 34 * s;
  const gap = 10 * s;
  const sidePad = 10 * s; // 칸 줄 양옆 여백
  const gridDrop = 8 * s; // 칸들을 살짝 아래로
  const cell = Math.min((inner.w - sidePad * 2 - 3 * gap) / 4, (inner.h - infoH - gridDrop - 2 * gap) / 3);
  const gridW = cell * 4 + gap * 3 + 1; // 한 줄에 딱 4칸
  const tabW = Math.min((inner.w - (TABS.length - 1) * 4 * s) / TABS.length, tabShow * 1.7);
  const tabImgH = tabW / ASPECT.tab;

  const roomX = padL;
  const roomW = panelX - roomX - 12 * s;
  const roomTop = top;
  const roomH = areaH;
  const foxH = Math.min(roomH * 0.74, 240 * s);
  const foxW = foxH * ASPECT.foxBase;
  const pedW = foxW * 1.55;
  const pedH = pedW / ASPECT.pedestal;
  const pedBottom = roomH * 0.02;

  const list = tab === "theme" ? [] : ITEMS.filter((i) => i.slot === tab);

  // 퍼즐 꾸미기: 가진 테마는 눌러서 켜기 / 끄기, 없는 테마는 얻는 곳 안내
  const onTheme = (th: ThemeDef) => {
    setPickedTheme(th);
    if (!player.themes.includes(th.id)) {
      setToast(`${th.letter ? "✉️" : "🌰"} ${themeSource(th)}`);
      return;
    }
    toggleTheme(th.id);
  };

  const onItem = (item: ItemDef) => {
    setPicked(item);
    if (!canUse(item.id)) {
      setToast(`${SOURCE_ICON[item.source.kind]} ${sourceText(item)}`);
      return;
    }
    toggleItem(item.id);
  };

  return (
    <MenuScreen bg={UI.bgCollection} title={t("col.title")} onBack={onBack} titleX={Math.max(roomX + roomW / 2, padL + 70 * s + 125 * s)}>
      {/* 왼쪽: 받침 + 여우 */}
      <View style={{ position: "absolute", left: roomX, top: roomTop, width: roomW, height: roomH }}>
        {/* 둥근 받침 (cl-pedestal): 여우 발이 윗면 가운데에 오게 */}
        <View pointerEvents="none" style={{ position: "absolute", left: (roomW - pedW) / 2, bottom: pedBottom, width: pedW, height: pedH }}>
          <Img src={UI.pedestal} w={pedW} h={pedH} />
        </View>
        <Float amplitude={2 * s} duration={2600} style={{ position: "absolute", left: (roomW - foxW) / 2, bottom: pedBottom + pedH * 0.5, width: foxW, height: foxH }}>
          <DressedFox w={foxW} h={foxH} equipped={player.equipped} />
        </Float>
      </View>

      {/* 오른쪽: 탭 5개 (→ cl-tabs · cl-tab-icons) */}
      {/* 탭 줄: 패널 안쪽 폭 가운데에 */}
      <View style={{ position: "absolute", left: inner.x, width: inner.w, top: panelTop - tabShow, flexDirection: "row", justifyContent: "center", gap: 4 * s }}>
        {TABS.map((sl) => {
          const on = sl === tab;
          const hasNew = sl !== "theme" && fresh.some((id) => ITEMS.find((i) => i.id === id)?.slot === sl);
          return (
            <Pressable
              key={sl}
              onPress={() => setTab(sl)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t(`slot.${sl}` as TranslationKey)}
              style={{ width: tabW, height: tabImgH, marginTop: on ? -5 * s : 0, alignItems: "center" }}
            >
              <Img src={on ? UI.tabSelected : UI.tab} w={tabW} h={tabImgH} mode="stretch" />
              {/* 아이콘: 패널 위로 보이는 탭 부분의 가운데 (아래쪽 패널 테두리 몫만큼 살짝 내림) */}
              <View style={{ marginTop: tabShow * 0.4 }}>
                {ART[`tab.${sl}`] ? (
                  <View style={{ width: tabW * 0.62 * TAB_ICON_SCALE[sl], height: tabShow * 0.62 * TAB_ICON_SCALE[sl], marginTop: (tabShow * 0.62 * (1 - TAB_ICON_SCALE[sl])) / 2 }}>
                    {/* 고른 탭은 밝은 판이라 아이콘을 갈색으로 */}
                    <Img src={ART[`tab.${sl}`]!} w={tabW * 0.62 * TAB_ICON_SCALE[sl]} h={tabShow * 0.62 * TAB_ICON_SCALE[sl]} tint={on ? WOOD_DARK : undefined} />
                  </View>
                ) : (
                  <ArtOrEmoji emoji={SLOT_EMOJI[sl]} size={26 * s} />
                )}
              </View>
              {hasNew && <NewTag s={s} style={{ top: -6 * s, right: -4 * s }} />}
            </Pressable>
          );
        })}
      </View>

      {/* 오른쪽: 칸 4×3 (→ cl-panel) */}
      <View pointerEvents="none" style={{ position: "absolute", left: panelX, top: panelTop, width: panelW, height: panelH }}>
        <Img src={UI.colPanel} w={panelW} h={panelH} mode="stretch" />
      </View>
      <View style={{ position: "absolute", left: inner.x, top: inner.y, width: inner.w, height: inner.h }}>
        <View style={{ width: gridW, alignSelf: "center", flexDirection: "row", flexWrap: "wrap", gap, marginTop: gridDrop }}>
          {tab === "theme" &&
            THEMES.map((th) => {
              const owned = player.themes.includes(th.id);
              const using = themeOn(th.id, player);
              return (
                <Slot
                  key={th.id}
                  size={cell}
                  selected={using}
                  locked={!owned}
                  onPress={() => onTheme(th)}
                  label={t(`theme.${th.id}` as TranslationKey)}
                  badge={
                    <>
                      {using && <Check size={cell * 0.3} />}
                      {!owned && <Corner text={th.letter ? "✉️" : "🌰"} size={cell * 0.3} />}
                    </>
                  }
                >
                  <ArtOrEmoji art={ART[`theme.${th.id}`]} emoji={th.emoji} size={cell * 0.62} grey={!owned} />
                  {!owned && (
                    <View style={{ position: "absolute" }}>
                      <ArtOrEmoji art={UI.lock} emoji="🔒" size={cell * 0.36} />
                    </View>
                  )}
                </Slot>
              );
            })}
          {list.map((item) => {
            const owned = canUse(item.id, player);
            const worn = owned && isWorn(item.id);
            return (
              <Slot
                key={item.id}
                size={cell}
                selected={worn}
                locked={!owned}
                onPress={() => onItem(item)}
                label={itemName(item.id)}
                badge={
                  <>
                    {worn && <Check size={cell * 0.3} />}
                    {!owned && <Corner text={SOURCE_ICON[item.source.kind]} size={cell * 0.3} />}
                    {fresh.includes(item.id) && <NewTag s={s} style={{ top: 2 * s, left: 2 * s }} />}
                  </>
                }
              >
                <ArtOrEmoji art={ART[`item.${item.id}`]} emoji={item.emoji} size={cell * 0.62} grey={!owned} />
                {!owned && (
                  <View style={{ position: "absolute" }}>
                    <ArtOrEmoji art={UI.lock} emoji="🔒" size={cell * 0.36} />
                  </View>
                )}
              </Slot>
            );
          })}
        </View>
        <View style={{ flex: 1 }} />
        {tab === "theme" ? (
          <ThemeInfo theme={pickedTheme} player={player} s={s} h={infoH} />
        ) : (
          <ItemInfo item={picked && picked.slot === tab ? picked : null} player={player} s={s} h={infoH} />
        )}
      </View>

      <Toast text={toast} s={s} bottom={padB + 8 * s} />
    </MenuScreen>
  );
}

function ItemInfo({ item, player, s, h }: { item: ItemDef | null; player: PlayerState; s: number; h: number }) {
  if (!item) return <View style={{ height: h }} />;
  const owned = canUse(item.id, player);
  const worn = owned && isWorn(item.id);
  const status = !owned ? sourceText(item) : worn ? t("col.takeOff") : t("col.wear");
  return (
    <View style={{ height: h, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 * s, borderTopWidth: 2, borderColor: "rgba(138,90,43,0.35)" }}>
      <Text style={[K.title, { fontSize: 17 * s }]} numberOfLines={1}>
        {itemName(item.id)}
      </Text>
      <Text style={[K.body, { fontSize: 13 * s, flexShrink: 1 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {owned ? `· ${status}` : `· ${t("col.where")}: ${status}`}
      </Text>
    </View>
  );
}

function ThemeInfo({ theme, player, s, h }: { theme: ThemeDef | null; player: PlayerState; s: number; h: number }) {
  if (!theme) {
    return (
      <View style={{ height: h, alignItems: "center", justifyContent: "center", borderTopWidth: 2, borderColor: "rgba(138,90,43,0.35)" }}>
        <Text style={[K.body, { fontSize: 13 * s }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {t("col.themeHint")}
        </Text>
      </View>
    );
  }
  const owned = player.themes.includes(theme.id);
  const status = !owned ? `${t("col.where")}: ${themeSource(theme)}` : themeOn(theme.id, player) ? t("col.themeOn") : t("col.themeOff");
  return (
    <View style={{ height: h, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 * s, borderTopWidth: 2, borderColor: "rgba(138,90,43,0.35)" }}>
      <Text style={[K.title, { fontSize: 17 * s }]} numberOfLines={1}>
        {t(`theme.${theme.id}` as TranslationKey)}
      </Text>
      <Text style={[K.body, { fontSize: 13 * s, flexShrink: 1 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {`· ${status}`}
      </Text>
    </View>
  );
}

function Check({ size }: { size: number }) {
  return (
    <View pointerEvents="none" style={{ position: "absolute", right: -size * 0.18, bottom: -size * 0.18, width: size, height: size }}>
      <Img src={UI.check} w={size} h={size} />
    </View>
  );
}

function Corner({ text, size }: { text: string; size: number }) {
  if (!text) return null;
  return (
    <View pointerEvents="none" style={{ position: "absolute", right: size * 0.05, bottom: size * 0.05 }}>
      <ArtOrEmoji emoji={text} size={size} />
    </View>
  );
}

/** 처음 그릴 때는 가만히, 그다음 바뀔 때부터 움직이게 하는 표시 */
function useMounted() {
  const m = useRef(false);
  useEffect(() => {
    m.current = true;
  }, []);
  return m;
}

/** 새로 나타나는 것: 크게 → 톡 하고 제자리 */
export function PopIn({ animate, children }: { animate: boolean; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(animate ? 0 : 1)).current;
  useEffect(() => {
    if (animate) Animated.spring(v, { toValue: 1, friction: 4, tension: 140, useNativeDriver: true }).start();
  }, [animate, v]);
  return (
    <Animated.View style={{ opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.8, 1] }) }] }}>
      {children}
    </Animated.View>
  );
}

/** 반짝이 8개가 둥글게 퍼졌다 사라짐 */
export function SparkleBurst({ v, cx, cy, r, size }: { v: Animated.Value; cx: number; cy: number; r: number; size: number }) {
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={{
              position: "absolute",
              left: cx - size / 2,
              top: cy - size / 2,
              width: size,
              height: size,
              opacity: v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * r] }) },
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * r] }) },
                { scale: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.2, 1.1, 0.5] }) },
                { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ["0deg", i % 2 ? "120deg" : "-120deg"] }) },
              ],
            }}
          >
            <Img src={A.deco.sparkle} w={size} h={size} />
          </Animated.View>
        );
      })}
    </>
  );
}

/**
 * 옷 입은 여우 (홈 화면에도 쓸 수 있게 따로).
 * 옷이 바뀌면: 반짝이가 퍼지고 → 여우가 폴짝 → 새 옷이 톡 나타남 (+ 진동)
 */
export function DressedFox({ w, h, equipped }: { w: number; h: number; equipped: PlayerState["equipped"] }) {
  const mounted = useMounted();
  const hop = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const prev = useRef(equipped);

  useEffect(() => {
    const p = prev.current;
    prev.current = equipped;
    const changed = (Object.keys(WEAR_ANCHORS) as (keyof typeof WEAR_ANCHORS)[]).some((k) => p[k] !== equipped[k]);
    if (!changed || !mounted.current) return;
    haptic.correct();
    playSfx("wear");
    hop.setValue(0);
    burst.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: 170, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(hop, { toValue: 0, friction: 3.5, tension: 120, useNativeDriver: true }),
      ]),
      Animated.timing(burst, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [equipped, hop, burst, mounted]);

  const layer = (slot: keyof typeof WEAR_ANCHORS) => {
    const id = equipped[slot];
    if (!id) return null;
    // "입은 모양" 층 (wear-<id>): 여우 그림과 같은 크기 · 같은 자리라 그대로 겹친다
    const worn = ART[`wear.${id}`];
    if (worn) {
      return (
        <View key={`${slot}.${id}`} pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
          <PopIn animate={mounted.current}>
            <View style={{ width: w, height: h }}>
              <Img src={worn} w={w} h={h} mode="stretch" />
            </View>
          </PopIn>
        </View>
      );
    }
    // 아직 입은 모양 그림이 없으면 아이콘을 대략 자리에 (임시)
    const a = WEAR_ANCHORS[slot];
    const size = a.w * w;
    const item = ITEMS.find((i) => i.id === id)!;
    return (
      <View key={`${slot}.${id}`} pointerEvents="none" style={{ position: "absolute", left: a.cx * w - size / 2, top: a.cy * h - size / 2 }}>
        <PopIn animate={mounted.current}>
          <ArtOrEmoji art={ART[`item.${id}`]} emoji={item.emoji} size={size} />
        </PopIn>
      </View>
    );
  };

  return (
    <View style={{ width: w, height: h }}>
      <Animated.View
        style={{
          width: w,
          height: h,
          transform: [
            { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -h * 0.09] }) },
            { scaleY: hop.interpolate({ inputRange: [-0.3, 0, 1], outputRange: [0.94, 1, 1.04] }) },
          ],
        }}
      >
        {!ART[`wear.${equipped.bag}`] && layer("bag")}
        <Img src={UI.foxBase} w={w} h={h} />
        {ART[`wear.${equipped.bag}`] && layer("bag")}
        {layer("neck")}
        {layer("glasses")}
        {layer("hat")}
      </Animated.View>
      <SparkleBurst v={burst} cx={w / 2} cy={h * 0.4} r={w * 0.75} size={w * 0.22} />
    </View>
  );
}

