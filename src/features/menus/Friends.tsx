import React, { useEffect, useRef } from "react";
import { Animated, Easing, Modal, StyleSheet, View } from "react-native";

import { Text } from "../../components/common/AppText";
import { HapticPressable as Pressable } from "../../components/common/HapticPressable";
import { t, type TranslationKey } from "../../i18n";
import { haptic } from "../../utils/haptics";
import type { FriendDef } from "../player/catalog";
import { ratioOf } from "../../components/common/AssetImage";
import { PopIn, SparkleBurst } from "./CollectionScreen";
import { ART, ASPECT, INSET, UI } from "./menuAssets";
import { Acorn, ArtOrEmoji, GreenButton, Img, styles as K, useMenuScale, WoodTitle } from "./MenuKit";
import { playSfx } from "../../services/sfx";

/**
 * 🌱 섬 친구: 스테이지 지도 구석에 숨어 있다가, 아이가 찾아 누르면 도감에 들어간다.
 *
 * - HiddenFriend: 지도 위 작은 친구. 가끔 꼼지락거려서 눈치챌 수 있게 (못 찾은 친구는 더 자주)
 * - FriendSheet : 찾았을 때 "새 친구를 만났어!" (다시 누르면 "또 만났네!")
 */

export const friendName = (f: FriendDef) => t(`friend.${f.id}.name` as TranslationKey);
export const friendDesc = (f: FriendDef) => t(`friend.${f.id}.desc` as TranslationKey);

/** 지도 위 숨은 친구. sectionW · H: 그 배경 한 장의 크기 */
export function HiddenFriend({ friend, sectionW, H, found, onPress }: { friend: FriendDef; sectionW: number; H: number; found: boolean; onPress: () => void }) {
  const src = ART[`friend.${friend.id}`];
  const h = H * 0.12;
  const w = src ? h * ratioOf(src) : h;
  const wiggle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 몸을 살짝 흔들다 쉬기를 되풀이 (못 찾은 친구는 더 자주)
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(found ? 5200 : 2600 + Math.random() * 1500),
        Animated.timing(wiggle, { toValue: 1, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(wiggle, { toValue: -1, duration: 180, useNativeDriver: true }),
        Animated.timing(wiggle, { toValue: 0.6, duration: 160, useNativeDriver: true }),
        Animated.timing(wiggle, { toValue: 0, duration: 160, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [found, wiggle]);

  return (
    <Pressable
      onPress={onPress}
      hitSlop={14}
      accessibilityRole="button"
      accessibilityLabel={found ? friendName(friend) : t("codex.tab.critters")}
      style={({ pressed }) => ({ position: "absolute", left: friend.x * sectionW - w / 2, top: friend.y * H - h, width: w, height: h, transform: [{ scale: pressed ? 0.9 : 1 }] })}
    >
      <Animated.View
        style={{
          width: w,
          height: h,
          transform: [
            { translateY: wiggle.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 0, -h * 0.08] }) },
            { rotate: wiggle.interpolate({ inputRange: [-1, 1], outputRange: ["-8deg", "8deg"] }) },
          ],
        }}
      >
        {src ? <Img src={src} w={w} h={h} /> : <ArtOrEmoji emoji={friend.emoji} size={h} />}
      </Animated.View>
    </Pressable>
  );
}

/** 찾았을 때 팝업 (작은 나무 틀 + 리본). Modal 이라 지도 위 모든 것보다 위 */
export function FriendSheet({ friend, isNew, acorns, onClose }: { friend: FriendDef | null; isNew: boolean; acorns: number; onClose: () => void }) {
  const { W, H, s } = useMenuScale();
  const burst = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!friend) return;
    if (isNew) {
      haptic.correct();
      playSfx("friend");
    }
    burst.setValue(0);
    Animated.timing(burst, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [friend, isNew, burst]);

  if (!friend) return null;

  const w = Math.min(W * 0.5, H * 0.76 * ASPECT.popupSmall);
  const h = w / ASPECT.popupSmall;
  const r = INSET.popupSmall;
  const inner = { x: r.x0 * w, y: r.y0 * h, w: (r.x1 - r.x0) * w, h: (r.y1 - r.y0) * h };
  const art = Math.min(inner.h * 0.42, inner.w * 0.42);
  const src = ART[`friend.${friend.id}`];

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent navigationBarTranslucent supportedOrientations={["landscape", "landscape-left", "landscape-right"]} onRequestClose={onClose}>
      <View style={[StyleSheet.absoluteFill, K.center, { backgroundColor: "rgba(40,24,10,0.6)" }]}>
        {/* 제목 리본이 위로 튀어나온 만큼 내려서, 리본까지 합친 덩어리가 화면 가운데 */}
        <View style={{ width: w, height: h, transform: [{ translateY: h * 0.07 }] }}>
          <Img src={UI.popupSmall} w={w} h={h} mode="stretch" />
          <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: -h * 0.14, alignItems: "center" }}>
            <WoodTitle text={isNew ? t("friend.found") : t("friend.hello")} s={s * 0.8} />
          </View>
          <View style={{ position: "absolute", left: inner.x, top: inner.y, width: inner.w, height: inner.h, alignItems: "center", justifyContent: "space-evenly", paddingTop: 10 * s }}>
            <View style={{ width: art, height: art, alignItems: "center", justifyContent: "center" }}>
              <View style={{ position: "absolute", width: art * 1.15, height: art * 1.15, borderRadius: art, backgroundColor: "rgba(255,221,140,0.45)" }} />
              {isNew && <SparkleBurst v={burst} cx={art / 2} cy={art / 2} r={art * 0.9} size={art * 0.26} />}
              <PopIn animate>
                <ArtOrEmoji art={src} emoji={friend.emoji} size={art * 0.95} />
              </PopIn>
            </View>
            <View style={{ alignItems: "center", gap: 2 * s, paddingHorizontal: 6 * s }}>
              <Text style={[K.title, { fontSize: 22 * s }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                {friendName(friend)}
              </Text>
              <Text style={[K.body, { fontSize: 18 * s, lineHeight: 23 * s, color: "#8C735C" }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>
                {friendDesc(friend)}
              </Text>
            </View>
            {isNew && acorns > 0 && (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 * s }}>
                <Acorn size={22 * s} />
                <Text style={[K.title, { fontSize: 15 * s }]}>{t("friend.reward", { n: acorns })}</Text>
              </View>
            )}
            <GreenButton label={t("gift.ok")} width={Math.min(inner.w * 0.44, 150 * s)} onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
