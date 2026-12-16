import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

import { Text } from "../../components/common/AppText";
import { HapticPressable as Pressable } from "../../components/common/HapticPressable";
import { Float } from "../../components/common/Motion";
import { t, type TranslationKey } from "../../i18n";
import { ITEM_BY_ID, SHOP_ENTRIES, SHOP_SHELF_SIZE, THEMES, type ItemId, type ShopEntry } from "../player/catalog";
import { exchange, usePlayer, type PlayerState } from "../player/playerStore";
import { ART, ASPECT, INSET, UI } from "./menuAssets";
import { PopIn, SparkleBurst } from "./CollectionScreen";
import { haptic } from "../../utils/haptics";
import { Acorn, ArtOrEmoji, GreenButton, MenuScreen, styles as K, useMenuScale, PARCHMENT, WOOD_DARK, GOLD, Img } from "./MenuKit";

/**
 * 🛒 너구리의 교환 가게 (시안: 나무 위 가게 · 줄무늬 차양 진열대 3×2 · 오른쪽 너구리)
 *
 *  [◀]        [ 너구리의 교환 가게 ]            [🌰 12]
 *            ╔═══════════════════╗
 *            ║ ▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄ ║   💬 어서 와!
 *            ║ [🍃] [🧶] [🎀]    ║     🦝
 *            ║ 🌰20  🌰20  🌰20   ║
 *            ║ [🪴] [💡] [🕶️]    ║
 *            ╚═══════════════════╝
 *
 * - 진짜 돈은 없다. 도토리로 "바꾸기"만.
 * - 바꾼 물건은 빠지고 다음 물건이 올라온다. 맨 앞 하나는 "이번 주!" (주마다 바뀜)
 */

const entryKey = (e: ShopEntry) => `${e.kind}.${e.id}`;
const ownedIn = (p: PlayerState, e: ShopEntry) => (e.kind === "item" ? p.owned.includes(e.id) : p.themes.includes(e.id));

function entryName(e: ShopEntry) {
  return t((e.kind === "item" ? `item.${e.id}` : `theme.${e.id}`) as TranslationKey);
}
function entryEmoji(e: ShopEntry) {
  return e.kind === "item" ? ITEM_BY_ID[e.id].emoji : THEMES.find((x) => x.id === e.id)!.emoji;
}

/** 해마다 같은 주에 같은 물건이 오도록 주 번호로 고른다 */
function weekIndex(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.floor((d.getTime() - start.getTime()) / (7 * 24 * 3600 * 1000));
}

/** onTryOn: 바꾼 아이템을 컬렉션에서 바로 입어 보기 */
export function ShopScreen({ onBack, onTryOn }: { onBack: () => void; onTryOn?: (id: ItemId) => void }) {
  const player = usePlayer();
  const { W, H, s, padL, padR, padT, padB } = useMenuScale();
  const [picked, setPicked] = useState<string | null>(null);
  const [say, setSay] = useState(t("shop.hello"));
  /** 방금 바꾼 것 → 축하 창 */
  const [got, setGot] = useState<ShopEntry | null>(null);

  // 진열: 아직 안 바꾼 것 중 앞에서 6개, 그중 하나를 "이번 주!"로 맨 앞에
  const shelf = useMemo(() => {
    const left = SHOP_ENTRIES.filter((e) => !ownedIn(player, e));
    if (left.length === 0) return [];
    const weekly = left[weekIndex() % left.length];
    return [weekly, ...left.filter((e) => e !== weekly)].slice(0, SHOP_SHELF_SIZE);
  }, [player]);
  const weeklyKey = shelf[0] ? entryKey(shelf[0]) : null;

  // ── 자리 ──
  // 진열대 (sh-stall): 화면 높이에 맞추고, 배경의 창문과 계산대 사이에
  const stallH = H - padT - padB - 2 * s;
  const stallW = stallH * ASPECT.stall;
  const stallX = Math.max(padL + 60 * s, W * 0.42 - stallW / 2);
  const stallY = padT + 2 * s;
  const st = INSET.stall;
  const colW = ((st.x1 - st.x0) * stallW) / 3;
  const cardH = st.rowH * stallH;
  const cardW = Math.min(cardH * ASPECT.card, colW * 0.86);
  const tagW = cardW * 0.62;
  const tagH = tagW / ASPECT.tag;
  // 오른쪽: 너구리 (배경의 계산대 뒤)
  const rightX = stallX + stallW + 8 * s;
  const rightW = W - padR - rightX;
  const raccoonH = Math.min(H * 0.5, 200 * s, (rightW * 0.9) / ASPECT.raccoon);
  const raccoonW = raccoonH * ASPECT.raccoon;
  const counterY = H * 0.6; // 배경 계산대 윗면
  const pickedEntry = shelf.find((e) => entryKey(e) === picked) ?? null;
  const buyW = Math.min(rightW * 0.86, 190 * s);

  const onPick = (e: ShopEntry) => {
    setPicked(entryKey(e));
    setSay(player.acorns >= e.price ? `${entryName(e)}!` : t("shop.need"));
  };

  const onTrade = (e: ShopEntry) => {
    if (exchange(e)) {
      setPicked(null);
      setGot(e);
      haptic.correct();
      setSay(e.kind === "item" ? t("shop.done") : t("shop.doneTheme"));
    } else {
      setSay(t("shop.need"));
    }
  };

  return (
    <MenuScreen bg={UI.bgShop} title={t("shop.title")} onBack={onBack} hideTitle>
      {/* 진열대 */}
      <View style={{ position: "absolute", left: stallX, top: stallY, width: stallW, height: stallH }}>
        <Img src={UI.stall} w={stallW} h={stallH} mode="stretch" />
        {/* 간판에 가게 이름 */}
        <View pointerEvents="none" style={{ position: "absolute", left: st.sign.x0 * stallW, width: (st.sign.x1 - st.sign.x0) * stallW, top: st.sign.y0 * stallH, height: (st.sign.y1 - st.sign.y0) * stallH, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 * s }}>
          <Text style={[K.title, { fontSize: 17 * s }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
            {t("shop.title")}
          </Text>
        </View>

        {shelf.length === 0 ? (
          <View style={[K.center, { position: "absolute", left: st.x0 * stallW, width: (st.x1 - st.x0) * stallW, top: stallH * 0.5, height: stallH * 0.2 }]}>
            <Text style={[K.title, { fontSize: 16 * s, color: PARCHMENT }]}>{t("shop.empty")}</Text>
          </View>
        ) : (
          shelf.map((e, i) => {
            const k = entryKey(e);
            const on = picked === k;
            const enough = player.acorns >= e.price;
            const floor = st.floors[Math.floor(i / 3)] * stallH;
            const cx = st.x0 * stallW + (i % 3) * colW + colW / 2;
            return (
              <Pressable
                key={k}
                onPress={() => onPick(e)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${entryName(e)}, ${t("menu.acorns", { n: e.price })}`}
                style={({ pressed }) => ({ position: "absolute", left: cx - cardW / 2, top: floor - cardH, width: cardW, height: cardH, transform: [{ scale: pressed ? 0.94 : on ? 1.1 : 1 }], shadowColor: GOLD, shadowOpacity: on ? 1 : 0, shadowRadius: 14, elevation: on ? 10 : 0, zIndex: on ? 2 : 1 })}
              >
                {/* 받침대 위 카드 (sh-card) */}
                <Img src={UI.card} w={cardW} h={cardH} mode="stretch" />
                <View style={{ position: "absolute", left: 0, right: 0, top: INSET.card.cy * cardH - (INSET.card.art * cardW) / 2, alignItems: "center" }}>
                  <ArtOrEmoji art={ART[k]} emoji={entryEmoji(e)} size={INSET.card.art * cardW} />
                </View>
                {i === 0 && (
                  <View style={{ position: "absolute", top: -7 * s, alignSelf: "center", backgroundColor: "#E5483B", borderRadius: 8 * s, paddingHorizontal: 6 * s }}>
                    <Text style={{ color: "#FFF", fontSize: 10 * s, fontWeight: "900" }}>{t("shop.weekly")}</Text>
                  </View>
                )}
                {/* 가격표 (sh-tag): 카드 오른쪽 아래에 걸림 */}
                <View pointerEvents="none" style={{ position: "absolute", right: -tagW * 0.3, bottom: cardH * 0.12, width: tagW, height: tagH }}>
                  <Img src={UI.tag} w={tagW} h={tagH} mode="stretch" />
                  <View style={{ position: "absolute", left: INSET.tag.x0 * tagW, width: (INSET.tag.x1 - INSET.tag.x0) * tagW, top: INSET.tag.y0 * tagH, height: (INSET.tag.y1 - INSET.tag.y0) * tagH, alignItems: "center", justifyContent: "center" }}>
                    <Text style={[K.title, { fontSize: tagH * 0.42, color: enough ? "#5B3A1E" : "#A88F78" }]} fontLang="en" numberOfLines={1} adjustsFontSizeToFit>
                      {e.price}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </View>

      {/* 오른쪽: 말풍선 · 너구리 (계산대 뒤) · 바꾸기 버튼 */}
      <View pointerEvents="box-none" style={{ position: "absolute", left: rightX, width: rightW, top: padT + 50 * s, height: counterY - padT - 50 * s, alignItems: "center", justifyContent: "flex-end" }}>
        <View style={{ backgroundColor: "#FFFDF6", borderRadius: 14 * s, borderWidth: 2, borderColor: "#C9A57A", paddingHorizontal: 10 * s, paddingVertical: 6 * s, marginBottom: 4 * s, maxWidth: "96%" }}>
          <Text style={[K.title, { fontSize: 14 * s }]} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.7}>
            {say}
          </Text>
        </View>
        <Float amplitude={2 * s} duration={2200}>
          <View style={{ width: raccoonW, height: raccoonH }}>
            {UI.raccoon ? <Img src={UI.raccoon} w={raccoonW} h={raccoonH} /> : <ArtOrEmoji emoji="🦝" size={raccoonH * 0.75} />}
          </View>
        </Float>
      </View>
      {pickedEntry && (
        <View style={{ position: "absolute", left: rightX + (rightW - buyW) / 2, top: counterY + 10 * s }}>
          <BuyButton width={buyW} price={pickedEntry.price} disabled={player.acorns < pickedEntry.price} onPress={() => onTrade(pickedEntry)} s={s} />
        </View>
      )}

      {got && (
        <Celebrate
          entry={got}
          s={s}
          onClose={() => setGot(null)}
          onTryOn={
            got.kind === "item" && onTryOn
              ? () => {
                  const id = got.id;
                  setGot(null);
                  onTryOn(id);
                }
              : undefined
          }
        />
      )}
    </MenuScreen>
  );
}

/** "바꿨어!" 축하 창: 물건이 톡 커지고 반짝이가 퍼진다 → 입어 보기 / 좋아 */
function Celebrate({ entry, s, onClose, onTryOn }: { entry: ShopEntry; s: number; onClose: () => void; onTryOn?: () => void }) {
  const burst = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(burst, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [burst]);
  const box = 230 * s;
  const art = 110 * s;
  return (
    <View style={[StyleSheet.absoluteFill, K.center, { backgroundColor: "rgba(40,24,10,0.55)" }]}>
      <View style={{ width: box * 1.5, paddingVertical: 18 * s, paddingHorizontal: 16 * s, backgroundColor: PARCHMENT, borderRadius: 22 * s, borderWidth: 4, borderColor: GOLD, alignItems: "center", gap: 10 * s }}>
        <View style={{ width: art, height: art, alignItems: "center", justifyContent: "center" }}>
          <SparkleBurst v={burst} cx={art / 2} cy={art / 2} r={art * 0.95} size={art * 0.28} />
          <PopIn animate>
            <ArtOrEmoji art={ART[entryKey(entry)]} emoji={entryEmoji(entry)} size={art} />
          </PopIn>
        </View>
        <Text style={[K.title, { fontSize: 20 * s }]}>{entryName(entry)}</Text>
        <Text style={[K.body, { fontSize: 14 * s }]}>{entry.kind === "item" ? t("shop.done") : t("shop.doneTheme")}</Text>
        <View style={{ flexDirection: "row", gap: 12 * s }}>
          {onTryOn && <GreenButton label={t("shop.tryOn")} width={140 * s} onPress={onTryOn} />}
          <GreenButton label={t("gift.ok")} width={110 * s} onPress={onClose} />
        </View>
      </View>
    </View>
  );
}

/** 바꾸기 버튼 (sh-buy): 도토리가 모자라면 회색 */
function BuyButton({ width, price, disabled, onPress, s }: { width: number; price: number; disabled: boolean; onPress: () => void; s: number }) {
  const h = width / ASPECT.buy;
  const r = INSET.buy;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${t("shop.exchange")}, ${t("menu.acorns", { n: price })}`}
      style={({ pressed }) => ({ width, height: h, transform: [{ scale: pressed ? 0.95 : 1 }] })}
    >
      <Img src={disabled ? UI.buyOff : UI.buy} w={width} h={h} mode="stretch" />
      <View style={{ position: "absolute", left: r.x0 * width, width: (r.x1 - r.x0) * width, top: 0, bottom: 0, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 * s }}>
        <Text style={[K.btnText, { fontSize: h * 0.36 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
          {t("shop.exchange")}
        </Text>
        <Text style={[K.btnText, { fontSize: h * 0.4 }]} fontLang="en">
          {price}
        </Text>
      </View>
    </Pressable>
  );
}
