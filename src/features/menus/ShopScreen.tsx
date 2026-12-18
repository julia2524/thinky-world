import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Modal, StyleSheet, View } from "react-native";

import { Text } from "../../components/common/AppText";
import { HapticPressable as Pressable } from "../../components/common/HapticPressable";
import { Float } from "../../components/common/Motion";
import { t, type TranslationKey } from "../../i18n";
import {
  ITEM_BY_ID,
  SHOP_ENTRIES,
  SHOP_SHELF_SIZE,
  THEMES,
  type ItemId,
  type ShopEntry,
  type ShopUnlock,
} from "../player/catalog";
import { claimShopBonus, exchange, usePlayer, type PlayerState } from "../player/playerStore";
import { getAllGameProgress, type GameProgress } from "../progress/progressStorage";
import { games } from "../../data/games";
import type { GameId } from "../../design-system";
import { playSfx as playSfxNow } from "../../services/sfx";
import { ART, ASPECT, INSET, SHOP_BG, UI } from "./menuAssets";
import { PopIn, SparkleBurst } from "./CollectionScreen";
import { haptic } from "../../utils/haptics";
import {
  Acorn,
  ArtOrEmoji,
  GreenButton,
  MenuScreen,
  styles as K,
  useMenuScale,
  PARCHMENT,
  WOOD_DARK,
  GOLD,
  Img,
  WoodTitle,
  NewTag,
} from "./MenuKit";
import { playSfx } from "../../services/sfx";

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
const ownedIn = (p: PlayerState, e: ShopEntry) =>
  e.kind === "item" ? p.owned.includes(e.id) : p.themes.includes(e.id);

function entryName(e: ShopEntry) {
  return t(
    (e.kind === "item" ? `item.${e.id}` : `theme.${e.id}`) as TranslationKey,
  );
}
function entryEmoji(e: ShopEntry) {
  return e.kind === "item"
    ? ITEM_BY_ID[e.id].emoji
    : THEMES.find((x) => x.id === e.id)!.emoji;
}

/** 섬 탐험으로 들어오는 물건: 그 섬에서 레벨을 충분히 깼는지 */
const arrived = (u: ShopUnlock | undefined, progress: Partial<Record<GameId, GameProgress>>) =>
  !u || (progress[u.gameId]?.clearedCount ?? 0) >= u.level;

/** 해마다 같은 주에 같은 물건이 오도록 주 번호로 고른다 */
function weekIndex(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.floor((d.getTime() - start.getTime()) / (7 * 24 * 3600 * 1000));
}

/** onTryOn: 바꾼 아이템을 컬렉션에서 바로 입어 보기 */
export function ShopScreen({
  onBack,
  onTryOn,
}: {
  onBack: () => void;
  onTryOn?: (id: ItemId) => void;
}) {
  const player = usePlayer();
  const { W, H, s, padL, padR, padT, padB } = useMenuScale();
  const [picked, setPicked] = useState<string | null>(null);
  const [say, setSay] = useState(t("shop.hello"));
  /** 방금 바꾼 것 → 축하 창 */
  const [got, setGot] = useState<ShopEntry | null>(null);
  /** 전부 모았을 때 받는 특별 선물 (축하 창 다음에 한 번 더) */
  const [bonus, setBonus] = useState<ItemId | null>(null);
  const [progress, setProgress] = useState<Partial<Record<GameId, GameProgress>>>({});
  useEffect(() => {
    void getAllGameProgress().then(setProgress);
  }, []);

  // 진열: 아직 안 바꾼 것 중 (섬 탐험으로 들어온 것까지) 6개.
  // 하나는 "이번 주!"로 맨 앞, 새로 들어온 것은 그다음에 먼저
  const { shelf, fresh, waiting } = useMemo(() => {
    const notOwned = SHOP_ENTRIES.filter((e) => !ownedIn(player, e));
    const left = notOwned.filter((e) => arrived(e.unlock, progress));
    const freshList = left.filter((e) => e.unlock);
    const waitingCount = notOwned.length - left.length;
    if (left.length === 0) return { shelf: [], fresh: freshList, waiting: waitingCount };
    const weekly = left[weekIndex() % left.length];
    const rest = left.filter((e) => e !== weekly);
    const ordered = [weekly, ...rest.filter((e) => e.unlock), ...rest.filter((e) => !e.unlock)];
    return { shelf: ordered.slice(0, SHOP_SHELF_SIZE), fresh: freshList, waiting: waitingCount };
  }, [player, progress]);
  const freshKeys = useMemo(() => new Set(fresh.map(entryKey)), [fresh]);

  // 새 물건이 들어와 있으면 너구리 아줌마가 먼저 알려 줌.
  // 진열대가 비었는데 아직 들어올 물건이 남았으면 "섬을 더 탐험하면 새 물건이 들어와!"
  useEffect(() => {
    const f = fresh[0]?.unlock;
    if (f) setSay(t("shop.newStock", { game: games.find((g) => g.id === f.gameId)?.name ?? "" }));
    else if (shelf.length === 0 && waiting > 0) setSay(t("shop.moreSoon"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh.length, shelf.length, waiting]);
  const weeklyKey = shelf[0] ? entryKey(shelf[0]) : null;

  // ── 자리 ──
  // 진열대 (sh-stall): 화면 높이에 맞추고, 배경의 창문과 계산대 사이에
  const stallH = H - padT - padB - 2 * s;
  const stallW = stallH * ASPECT.stall;
  const stallX = Math.max(padL + 60 * s, W * 0.37 - stallW / 2);
  const stallY = padT + 2 * s;
  const st = INSET.stall;
  const colW = ((st.x1 - st.x0) * stallW) / 3;
  const cardH = st.rowH * stallH;
  const cardW = Math.min(cardH * ASPECT.card, colW * 0.86);
  const tagW = cardW * 0.62;
  const tagH = tagW / ASPECT.tag;
  // 배경(sh-bg)은 화면을 꽉 채우며 위아래가 잘린다(cover) → 배경 속 계산대 자리를 같은 계산으로
  const bgSc = Math.max(W / SHOP_BG.w, H / SHOP_BG.h);
  const bgX = (W - SHOP_BG.w * bgSc) / 2;
  const bgY = (H - SHOP_BG.h * bgSc) / 2;
  const at = (u: number, v: number) => ({
    x: bgX + u * SHOP_BG.w * bgSc,
    y: bgY + v * SHOP_BG.h * bgSc,
  });
  const cn = SHOP_BG.counter;
  const counterTL = at(cn.x0, cn.y0);
  const counterBR = at(cn.x1, cn.y1);
  // 너구리: 계산대 뒤에 서서 허리 아래는 계산대에 가려짐
  const raccoonH = SHOP_BG.raccoon.h * SHOP_BG.h * bgSc;
  const raccoonW = raccoonH * ASPECT.raccoon;
  const rc = at(SHOP_BG.raccoon.u, SHOP_BG.raccoon.v);
  const raccoonX = Math.min(rc.x - raccoonW / 2, W - padR - raccoonW); // 흔드는 손이 화면 밖으로 안 잘리게
  const raccoonY = rc.y - raccoonH;
  // 말풍선: 화면 위쪽, 진열대 오른쪽 ~ 도토리 칸 왼쪽 사이 (너구리 얼굴 · 천막을 가리지 않게). 꼬리가 아래 너구리를 향함
  const stallRight = stallX + stallW;
  const pillW = 44 * s * ASPECT.acornPill;
  const bubbleX = stallRight + 6 * s;
  // 말풍선은 너구리 머리(귀) 위에서 끝나게: 꼬리 끝만 귀 근처까지.
  // 화면이 낮아 자리가 모자라면 말풍선을 줄인다 (폰마다 배경이 달리 잘려도 안 겹치게)
  const bubbleBottom = raccoonY + raccoonH * 0.06;
  const bubbleTop0 = padT + 30 * s; // ← 말풍선 위쪽 위치 (숫자를 키우면 아래로)
  const bubbleRoomH = Math.max(40 * s, bubbleBottom - padT);
  const bubbleW = Math.min(230 * s, W - padR - pillW - 8 * s - bubbleX, bubbleRoomH * ASPECT.bubble);
  const bubbleH = bubbleW / ASPECT.bubble;
  const bubbleY = Math.max(padT, Math.min(bubbleTop0, bubbleBottom - bubbleH));
  const pickedEntry = shelf.find((e) => entryKey(e) === picked) ?? null;
  const buyW = Math.min(counterBR.x - counterTL.x, 170 * s);

  const onPick = (e: ShopEntry) => {
    setPicked(entryKey(e));
    setSay(player.acorns >= e.price ? `${entryName(e)}!` : t("shop.need"));
  };

  const onTrade = (e: ShopEntry) => {
    if (exchange(e)) {
      setPicked(null);
      setGot(e);
      haptic.correct();
      playSfx("exchange");
      setSay(e.kind === "item" ? t("shop.done") : t("shop.doneTheme"));
      const b = claimShopBonus();
      if (b) setBonus(b);
    } else {
      setSay(t("shop.need"));
    }
  };

  return (
    <MenuScreen
      bg={UI.bgShop}
      title={t("shop.title")}
      onBack={onBack}
      hideTitle
    >
      {/* 진열대 */}
      <View
        style={{
          position: "absolute",
          left: stallX,
          top: stallY,
          width: stallW,
          height: stallH,
        }}
      >
        <Img src={UI.stall} w={stallW} h={stallH} mode="stretch" />
        {/* 간판에 가게 이름 */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: st.sign.x0 * stallW,
            width: (st.sign.x1 - st.sign.x0) * stallW,
            top: st.sign.y0 * stallH,
            height: (st.sign.y1 - st.sign.y0) * stallH,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 6 * s,
          }}
        >
          <Text
            style={[
              K.title,
              { fontSize: (st.sign.y1 - st.sign.y0) * stallH * 0.56 },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          >
            {t("shop.sign")}
          </Text>
        </View>

        {shelf.length === 0 ? (
          <View
            style={[
              K.center,
              {
                position: "absolute",
                left: st.x0 * stallW,
                width: (st.x1 - st.x0) * stallW,
                top: stallH * 0.5,
                height: stallH * 0.2,
              },
            ]}
          >
            <Text style={[K.title, { fontSize: 16 * s, color: PARCHMENT }]}>
              {waiting > 0 ? "" : t("shop.empty")}
            </Text>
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
                style={({ pressed }) => ({
                  position: "absolute",
                  left: cx - cardW / 2,
                  top: floor - cardH,
                  width: cardW,
                  height: cardH,
                  transform: [{ scale: pressed ? 0.94 : on ? 1.1 : 1 }],
                  shadowColor: GOLD,
                  shadowOpacity: on ? 1 : 0,
                  shadowRadius: 14,
                  elevation: on ? 10 : 0,
                  zIndex: on ? 2 : 1,
                })}
              >
                {/* 받침대 위 카드 (sh-card) */}
                <Img src={UI.card} w={cardW} h={cardH} mode="stretch" />
                <View
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: INSET.card.cy * cardH - (INSET.card.art * cardW) / 2,
                    alignItems: "center",
                  }}
                >
                  <ArtOrEmoji
                    art={ART[k]}
                    emoji={entryEmoji(e)}
                    size={INSET.card.art * cardW}
                  />
                </View>
                {i === 0 && (
                  <View
                    style={{
                      position: "absolute",
                      top: -7 * s,
                      alignSelf: "center",
                      backgroundColor: "#E5483B",
                      borderRadius: 8 * s,
                      paddingHorizontal: 6 * s,
                    }}
                  >
                    <Text
                      style={{
                        color: "#FFF",
                        fontSize: 10 * s,
                        fontWeight: "900",
                      }}
                    >
                      {t("shop.weekly")}
                    </Text>
                  </View>
                )}
                {freshKeys.has(k) && <NewTag s={s} style={{ top: -4 * s, right: -4 * s }} />}
                {/* 가격표 (sh-tag): 카드 오른쪽 아래에 걸림 */}
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    right: -tagW * 0.3,
                    bottom: cardH * 0.12,
                    width: tagW,
                    height: tagH,
                  }}
                >
                  <Img src={UI.tag} w={tagW} h={tagH} mode="stretch" />
                  <View
                    style={{
                      position: "absolute",
                      left: INSET.tag.x0 * tagW,
                      width: (INSET.tag.x1 - INSET.tag.x0) * tagW,
                      top: INSET.tag.y0 * tagH,
                      height: (INSET.tag.y1 - INSET.tag.y0) * tagH,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={[
                        K.title,
                        {
                          fontSize: tagH * 0.42,
                          color: enough ? "#5B3A1E" : "#A88F78",
                        },
                      ]}
                      fontLang="en"
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {e.price}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </View>

      {/* 너구리 (sh-raccoon): 계산대 뒤 */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: raccoonX,
          top: raccoonY,
          width: raccoonW,
          height: raccoonH,
        }}
      >
        {UI.raccoon ? (
          <Img src={UI.raccoon} w={raccoonW} h={raccoonH} />
        ) : (
          <ArtOrEmoji emoji="🦝" size={raccoonH * 0.75} />
        )}
      </View>
      {/* 계산대 앞면: 배경 그림의 계산대 부분만 다시 그려서 너구리 아랫몸을 가린다 */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: counterTL.x,
          top: counterTL.y,
          width: counterBR.x - counterTL.x,
          height: counterBR.y - counterTL.y,
          overflow: "hidden",
        }}
      >
        <Img
          src={UI.bgShop}
          x={bgX - counterTL.x}
          y={bgY - counterTL.y}
          w={SHOP_BG.w * bgSc}
          h={SHOP_BG.h * bgSc}
          mode="stretch"
        />
      </View>

      {/* 말풍선 (나무 말풍선 그림, 꼬리가 너구리 쪽을 보게 좌우 뒤집음) */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: bubbleX,
          top: bubbleY,
          width: bubbleW,
          height: bubbleH,
        }}
      >
        <View
          style={{
            position: "absolute",
            width: bubbleW,
            height: bubbleH,
            transform: [{ scaleX: -1 }],
          }}
        >
          <Img src={UI.bubble} w={bubbleW} h={bubbleH} mode="stretch" />
        </View>
        <View
          style={{
            position: "absolute",
            left: bubbleW * 0.09,
            right: bubbleW * 0.1, // 오른쪽 위 별 장식에 글자가 걸리지 않게
            top: bubbleH * 0.14,
            bottom: bubbleH * 0.26,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {pickedEntry ? (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 * s }}
            >
              <Text
                style={[K.title, { fontSize: bubbleH * 0.24 }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
              >
                {entryName(pickedEntry)}
              </Text>
              <Acorn size={bubbleH * 0.32} />
              <Text
                style={[
                  K.title,
                  {
                    fontSize: bubbleH * 0.28,
                    color:
                      player.acorns >= pickedEntry.price
                        ? "#5B3A1E"
                        : "#B5523B",
                  },
                ]}
                fontLang="en"
              >
                {pickedEntry.price}
              </Text>
            </View>
          ) : (
            <Text
              style={[
                K.title,
                { fontSize: bubbleH * 0.2, lineHeight: bubbleH * 0.27 },
              ]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
            >
              {say}
            </Text>
          )}
        </View>
      </View>

      {/* 바꾸기 버튼: 계산대 앞면 가운데 */}
      {pickedEntry && (
        <View
          style={{
            position: "absolute",
            left: (counterTL.x + counterBR.x) / 2 - buyW / 2,
            top: counterTL.y + (counterBR.y - counterTL.y) * 0.45,
          }}
        >
          <GreenButton
            label={t("shop.exchange")}
            width={buyW}
            onPress={() => onTrade(pickedEntry)}
            disabled={player.acorns < pickedEntry.price}
          />
        </View>
      )}

      {/* 바꾼 것 축하 → (전부 모았으면) 특별 선물 축하 */}
      {!got && bonus && (
        <Celebrate
          entry={{ kind: "item", id: bonus, price: 0 }}
          s={s}
          title={t("shop.bonusTitle")}
          onShow={() => {
            playSfxNow("achieve");
            setSay(t("shop.bonusSay"));
          }}
          onClose={() => setBonus(null)}
          onTryOn={
            onTryOn
              ? () => {
                  const id = bonus;
                  setBonus(null);
                  onTryOn(id);
                }
              : undefined
          }
        />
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

/**
 * "바꿨어!" 축하 창 (선물 창과 같은 덩굴 액자 + 나무 리본 제목)
 * 금 액자 안에서 물건이 톡 커지고 반짝이가 퍼진다 → 입어 보기 / 좋아!
 * Modal 이라 도토리 칸 · 뒤로 버튼보다 항상 위에 뜬다.
 */
function Celebrate({
  entry,
  s,
  title,
  onShow,
  onClose,
  onTryOn,
}: {
  entry: ShopEntry;
  s: number;
  /** 기본은 "바꿨어!" */
  title?: string;
  onShow?: () => void;
  onClose: () => void;
  onTryOn?: () => void;
}) {
  const { W, H } = useMenuScale();
  const burst = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(burst, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    onShow?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burst]);

  // 작은 팝업 틀 (cm-popup-small) + 나무 리본 제목
  const w = Math.min(W * 0.48, H * 0.8 * ASPECT.popupSmall);
  const h = w / ASPECT.popupSmall;
  const r = INSET.popupSmall;
  const inner = {
    x: r.x0 * w,
    y: r.y0 * h,
    w: (r.x1 - r.x0) * w,
    h: (r.y1 - r.y0) * h,
  };
  const art = Math.min(inner.h * 0.38, inner.w * 0.4); // 글자가 커진 만큼 그림은 살짝 작게
  const btnW = Math.min(inner.w * 0.44, 150 * s); // 두 버튼 같은 크기

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      supportedOrientations={["landscape", "landscape-left", "landscape-right"]}
      onRequestClose={onClose}
    >
      <View
        style={[
          StyleSheet.absoluteFill,
          K.center,
          { backgroundColor: "rgba(40,24,10,0.6)" },
        ]}
      >
        <View style={{ width: w, height: h }}>
          <Img src={UI.popupSmall} w={w} h={h} mode="stretch" />
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: -h * 0.14,
              alignItems: "center",
            }}
          >
            <WoodTitle text={title ?? t("shop.gotTitle")} s={s * 0.8} />
          </View>

          <View
            style={{
              position: "absolute",
              left: inner.x,
              top: inner.y,
              width: inner.w,
              height: inner.h,
              alignItems: "center",
              justifyContent: "space-evenly",
              paddingTop: 10 * s,
            }}
          >
            {/* 물건: 은은한 빛 동그라미 위에서 톡 + 반짝 */}
            <View
              style={{
                width: art,
                height: art,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  position: "absolute",
                  width: art * 1.15,
                  height: art * 1.15,
                  borderRadius: art,
                  backgroundColor: "rgba(255,221,140,0.45)",
                }}
              />
              <SparkleBurst
                v={burst}
                cx={art / 2}
                cy={art / 2}
                r={art * 0.9}
                size={art * 0.26}
              />
              <PopIn animate>
                <ArtOrEmoji
                  art={ART[entryKey(entry)]}
                  emoji={entryEmoji(entry)}
                  size={art * 0.85}
                />
              </PopIn>
            </View>
            <View style={{ alignItems: "center", gap: 2 * s }}>
              <Text
                style={[K.title, { fontSize: 24 * s }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {entryName(entry)}
              </Text>
              <Text
                style={[K.body, { fontSize: 16 * s, color: "#8C735C" }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {entry.kind === "item" ? t("shop.done") : t("shop.doneTheme")}
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 10 * s }}>
              {onTryOn && (
                <GreenButton
                  label={t("shop.tryOn")}
                  width={btnW}
                  onPress={onTryOn}
                />
              )}
              <GreenButton
                tone="amber"
                label={t("gift.ok")}
                width={btnW}
                onPress={onClose}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
