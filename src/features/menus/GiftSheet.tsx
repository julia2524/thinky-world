import React, { useEffect, useRef, useState } from "react";
import { Animated, Modal, StyleSheet, useWindowDimensions, View } from "react-native";

import { Text } from "../../components/common/AppText";
import { HapticPressable as Pressable } from "../../components/common/HapticPressable";
import { games } from "../../data/games";
import type { GameId } from "../../design-system";
import { t, type TranslationKey } from "../../i18n";
import { ITEM_BY_ID, LETTER_REWARD, THEMES } from "../player/catalog";
import { dailyAvailable, openDailyGift, readLetter, usePlayer, type DailyGift } from "../player/playerStore";
import { ART, ASPECT, INSET, UI } from "./menuAssets";
import { Acorn, ArtOrEmoji, GreenButton, Img, styles as K, clamp, PARCHMENT, WoodTitle } from "./MenuKit";
import { itemName } from "./CollectionScreen";
import { playSfx } from "../../services/sfx";

/**
 * 🎁 선물 (시안: 덩굴 나무 액자 + 선물 상자 든 여우 + 초록 체크)
 *
 *  ① 오늘 상자가 있으면: 닫힌 상자 → 톡 → 열린 상자 든 여우 + "도토리 4개!" → 좋아!
 *  ② 이미 받았으면: "내일 또 와요" + 여우 편지함
 *  ③ 편지: 섬을 완주하면 오는 여우 편지. 처음 읽을 때 도토리 30개 + 특별 아이템
 *
 * 연속 출석 없음: 누적 3·7·12·20번째 상자에 아이템. 쉬어도 손해가 없다.
 */

type Mode = { kind: "box" } | { kind: "result"; gift: DailyGift } | { kind: "letters" } | { kind: "letter"; gameId: GameId; got: { acorns: number; gotGift: boolean } | null };

const gameName = (id: GameId) => games.find((g) => g.id === id)?.name ?? "";

export function GiftSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const player = usePlayer();
  const { width: W, height: H } = useWindowDimensions();
  const s = clamp(Math.min(W / 844, H / 390), 0.55, 1.25);
  const [mode, setMode] = useState<Mode>({ kind: "box" });

  useEffect(() => {
    if (!visible) return;
    playSfx("popup");
    setMode(dailyAvailable() ? { kind: "box" } : { kind: "letters" });
  }, [visible]);

  // 덩굴 액자 (gf-frame): 거의 정사각형
  const h = Math.min(H * 0.92, (W * 0.8) / ASPECT.giftFrame);
  const w = h * ASPECT.giftFrame;
  const r = INSET.giftFrame;
  const inner = { x: r.x0 * w, y: r.y0 * h, w: (r.x1 - r.x0) * w, h: (r.y1 - r.y0) * h };
  const close = h * 0.13;

  const afterResult = () => (player.gifts.letters.length > 0 ? setMode({ kind: "letters" }) : onClose());

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent supportedOrientations={["landscape", "landscape-left", "landscape-right"]} onRequestClose={onClose}>
      <View style={[StyleSheet.absoluteFill, K.center, { backgroundColor: "rgba(40,24,10,0.55)" }]}>
        <View style={{ width: w, height: h }}>
          <Img src={UI.giftFrame} w={w} h={h} mode="stretch" />
          {/* 제목: 액자 위쪽 테두리에 걸친 나무 리본 */}
          <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: -h * 0.035, alignItems: "center" }}>
            <WoodTitle text={mode.kind === "letters" || mode.kind === "letter" ? t("gift.letters") : t("gift.title")} s={s * 0.85} />
          </View>

          <View style={{ position: "absolute", left: inner.x, top: inner.y, width: inner.w, height: inner.h, alignItems: "center", justifyContent: "center" }}>
            {mode.kind === "box" && <ClosedBox size={inner.h * 0.62} s={s} onOpen={() => {
              const gift = openDailyGift();
              if (gift) {
                playSfx("gift");
                setTimeout(() => playSfx("acorn"), 450);
              }
              if (gift) setMode({ kind: "result", gift });
              else setMode({ kind: "letters" });
            }} />}

            {mode.kind === "result" && (
              // 여우 없이 받은 것만 가운데 크게: 도토리 · 설명 · (아이템) · 좋아!
              <View style={{ alignItems: "center", justifyContent: "center", gap: 12 * s, width: "100%" }}>
                <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", justifyContent: "center", gap: 2 * s }}>
                  {Array.from({ length: mode.gift.acorns }, (_, i) => (
                    <Acorn key={i} size={Math.min(52 * s, (inner.w * 0.8) / mode.gift.acorns)} />
                  ))}
                </View>
                <Text style={[K.title, { fontSize: 28 * s }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                  {t("gift.got", { n: mode.gift.acorns })}
                </Text>
                {mode.gift.item && (
                  <View style={{ alignItems: "center", gap: 4 * s }}>
                    <ArtOrEmoji art={ART[`item.${mode.gift.item}`]} emoji={ITEM_BY_ID[mode.gift.item].emoji} size={56 * s} />
                    <Text style={[K.body, { fontSize: 18 * s }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>
                      {t("gift.alsoItem", { item: itemName(mode.gift.item) })}
                    </Text>
                  </View>
                )}
                <GreenButton label={t("gift.ok")} width={Math.min(170 * s, inner.w * 0.55)} onPress={afterResult} />
              </View>
            )}

            {mode.kind === "letters" && (
              <View style={{ alignItems: "center", gap: 10 * s, width: "100%" }}>
                <Text style={[K.body, { fontSize: 15 * s }]}>{t("gift.tomorrow")}</Text>
                {player.gifts.letters.length > 0 && (
                  <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10 * s }}>
                    {player.gifts.letters.map((l) => (
                      <Pressable
                        key={l.gameId}
                        onPress={() => {
                          const got = readLetter(l.gameId);
                          if (got && got.acorns > 0) setTimeout(() => playSfx(got.gotGift ? "achieve" : "acorn"), 200);
                          setMode({ kind: "letter", gameId: l.gameId, got });
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={t("gift.letterTitle", { game: gameName(l.gameId) })}
                        style={({ pressed }) => ({ width: inner.w * 0.44, paddingVertical: 8 * s, alignItems: "center", backgroundColor: PARCHMENT, borderRadius: 12 * s, borderWidth: 2, borderColor: l.read ? "#C9A57A" : "#E5483B", transform: [{ scale: pressed ? 0.95 : 1 }] })}
                      >
                        <View style={{ width: 64 * s, height: (64 * s) / ASPECT.envelope }}>
                          <Img src={UI.envelope} w={64 * s} h={(64 * s) / ASPECT.envelope} />
                        </View>
                        <Text style={[K.title, { fontSize: 12 * s }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                          {gameName(l.gameId)}
                        </Text>
                        {!l.read && <View style={{ position: "absolute", top: -4 * s, right: -4 * s, width: 12 * s, height: 12 * s, borderRadius: 6 * s, backgroundColor: "#E5483B", borderWidth: 2, borderColor: "#FFF" }} />}
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            )}

            {mode.kind === "letter" && (
              <View style={{ width: "100%", alignItems: "center", gap: 8 * s }}>
                {/* 편지지 (gf-letter 2번) 위에 글 */}
                <View style={{ width: "100%", height: inner.h * 0.68, paddingHorizontal: 14 * s, paddingVertical: 12 * s }}>
                  <Img src={UI.letterPaper} w={inner.w} h={inner.h * 0.68} mode="stretch" />
                  <Text style={[K.title, { fontSize: 15 * s, marginBottom: 4 * s }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                    {t("gift.letterTitle", { game: gameName(mode.gameId) })}
                  </Text>
                  <Text style={[K.body, { fontSize: 13 * s, lineHeight: 19 * s, color: "#6E5642" }]} adjustsFontSizeToFit minimumFontScale={0.7}>
                    {t(`letter.${mode.gameId}` as TranslationKey)}
                  </Text>
                </View>
                {mode.got && mode.got.acorns > 0 && (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 * s }}>
                    <Acorn size={24 * s} />
                    <Text style={[K.title, { fontSize: 15 * s }]}>{t("gift.letterReward", { n: mode.got.acorns })}</Text>
                    <LetterGift gameId={mode.gameId} size={28 * s} />
                  </View>
                )}
                <GreenButton label={t("gift.ok")} width={120 * s} onPress={() => setMode({ kind: "letters" })} />
              </View>
            )}
          </View>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
            hitSlop={8}
            // 액자 오른쪽 위 나무 꼭지점에 걸치게
            style={({ pressed }) => ({ position: "absolute", left: w * 0.935 - close / 2, top: h * 0.075 - close / 2, width: close, height: close, transform: [{ scale: pressed ? 0.9 : 1 }] })}
          >
            <Img src={UI.closeButton} w={close} h={close} />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/** 닫힌 상자: 살랑살랑 흔들리다가 누르면 열림 */
function ClosedBox({ size, s, onOpen }: { size: number; s: number; onOpen: () => void }) {
  const wiggle = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wiggle, { toValue: 1, duration: 140, useNativeDriver: true }),
        Animated.timing(wiggle, { toValue: -1, duration: 140, useNativeDriver: true }),
        Animated.timing(wiggle, { toValue: 0, duration: 140, useNativeDriver: true }),
        Animated.delay(900),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [wiggle]);
  return (
    <View style={{ alignItems: "center", gap: 8 * s }}>
      <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={t("gift.tap")} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.92 : 1 }] })}>
        <Animated.View style={{ width: size, height: size, transform: [{ rotate: wiggle.interpolate({ inputRange: [-1, 1], outputRange: ["-6deg", "6deg"] }) }] }}>
          <Img src={UI.giftClosed} w={size} h={size} />
        </Animated.View>
      </Pressable>
      <Text style={[K.title, { fontSize: 18 * s }]}>{t("gift.tap")}</Text>
    </View>
  );
}


/** 편지 선물 그림 (아이템 또는 퍼즐 테마) */
function LetterGift({ gameId, size }: { gameId: GameId; size: number }) {
  const r = LETTER_REWARD[gameId];
  if (!r) return null;
  const emoji = r.kind === "item" ? ITEM_BY_ID[r.id].emoji : THEMES.find((x) => x.id === r.id)?.emoji ?? "🎁";
  return <ArtOrEmoji art={ART[`${r.kind}.${r.id}`]} emoji={emoji} size={size} />;
}
