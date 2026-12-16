import React, { useEffect, useState } from "react";
import { Image, StyleSheet, useWindowDimensions, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "../../components/common/AppText";
import { HapticPressable as Pressable } from "../../components/common/HapticPressable";
import { t } from "../../i18n";
import { usePlayer } from "../player/playerStore";
import { ASPECT, INSET, UI } from "./menuAssets";

/**
 * 메뉴 화면 공통 조각.
 * 판 · 리본 · 도토리 칸은 아직 그림이 없어서 코드로 그린다 (그림이 오면 이 파일에서 바꾼다).
 */

export const CREAM = "#FFF4DC";
export const PARCHMENT = "#FBEFD5";
export const WOOD = "#8A5A2B";
export const WOOD_DARK = "#5B3417";
export const WOOD_TEXT = "#5B3A1E";
export const MUTED = "#8C735C";
export const GOLD = "#F2C14E";

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** 화면 비율 (설정 화면과 같은 기준) */
export function useMenuScale() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const s = clamp(Math.min(W / 844, H / 390), 0.75, 1.25);
  const padL = Math.max(insets.left, 12);
  const padR = Math.max(insets.right, 12);
  const padT = Math.max(insets.top, 8);
  const padB = Math.max(insets.bottom, 8);
  return { W, H, s, padL, padR, padT, padB };
}

/** 그림은 항상 너비 · 높이를 직접 준다 (absoluteFill 만 주면 안드로이드에서 원본 크기로 커진다) */
export function Img({ src, x = 0, y = 0, w, h, mode = "contain", tint, opacity }: { src: ImageSourcePropType; x?: number; y?: number; w: number; h: number; mode?: "stretch" | "contain" | "cover"; tint?: string; opacity?: number }) {
  return <Image source={src} resizeMode={mode} style={{ position: "absolute", left: x, top: y, width: w, height: h, tintColor: tint, opacity }} />;
}

/** 그림이 있으면 그림, 없으면 emoji */
export function ArtOrEmoji({ art, emoji, size, grey }: { art?: ImageSourcePropType | null; emoji: string; size: number; grey?: boolean }) {
  if (art) {
    return (
      <View style={{ width: size, height: size }}>
        {/* 잠긴 것: 회색 실루엣 */}
        <Img src={art} w={size} h={size} tint={grey ? "#9C9286" : undefined} opacity={grey ? 0.75 : 1} />
      </View>
    );
  }
  return (
    <Text style={{ fontSize: size * 0.72, lineHeight: size, width: size, textAlign: "center", opacity: grey ? 0.28 : 1 }} fontLang="en">
      {emoji}
    </Text>
  );
}

/** 화면 틀: 배경 + 뒤로 + 가운데 제목 + 오른쪽 위 도토리 */
/** titleX: 제목 리본 가운데 x (기본은 화면 가운데) */
export function MenuScreen({ bg, title, onBack, showAcorns = true, hideTitle = false, titleX, children }: { bg: ImageSourcePropType; title: string; onBack: () => void; showAcorns?: boolean; hideTitle?: boolean; titleX?: number; children: React.ReactNode }) {
  const { W, H, s, padL, padR, padT } = useMenuScale();
  const backSize = 50 * s;
  return (
    <View style={styles.root}>
      <Img src={bg} w={W} h={H} mode="cover" />
      {children}
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={t("common.back")}
        hitSlop={8}
        style={({ pressed }) => ({ position: "absolute", left: padL, top: padT + 2 * s, width: backSize, height: backSize, transform: [{ scale: pressed ? 0.92 : 1 }] })}
      >
        <Img src={UI.back} w={backSize} h={backSize} />
      </Pressable>
      {!hideTitle && (
        <View pointerEvents="none" style={{ position: "absolute", top: padT - 2 * s, left: titleX != null ? titleX - 125 * s : 0, right: titleX != null ? undefined : 0, alignItems: "center" }}>
          <WoodTitle text={title} s={s} />
        </View>
      )}
      {showAcorns && (
        <View style={{ position: "absolute", right: padR, top: padT + 6 * s }}>
          <AcornPill s={s} />
        </View>
      )}
    </View>
  );
}

/** 나무 리본 제목 (→ 리본 그림이 오면 교체) */
export function WoodTitle({ text, s }: { text: string; s: number }) {
  // 나무 리본 (cm-title-ribbon) 가운데 판에 글자
  const w = 250 * s;
  const h = w / ASPECT.titleRibbon;
  const r = INSET.titleRibbon;
  return (
    <View style={{ width: w, height: h }}>
      <Img src={UI.titleRibbon} w={w} h={h} />
      <View style={{ position: "absolute", left: r.x0 * w, width: (r.x1 - r.x0) * w, top: r.y0 * h, height: (r.y1 - r.y0) * h, alignItems: "center", justifyContent: "center" }}>
        <Text style={[styles.woodTitleText, { fontSize: h * 0.3 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
          {text}
        </Text>
      </View>
    </View>
  );
}

/** 도토리 개수 (→ cm-acorn-pill) */
export function AcornPill({ s }: { s: number }) {
  const p = usePlayer();
  const h = 44 * s;
  const w = h * ASPECT.acornPill;
  const r = INSET.acornPill;
  return (
    <View accessible accessibilityLabel={t("menu.acorns", { n: p.acorns })} style={{ width: w, height: h }}>
      <Img src={UI.acornPill} w={w} h={h} mode="stretch" />
      <View style={{ position: "absolute", left: r.x0 * w, width: (r.x1 - r.x0) * w, top: r.y0 * h, height: (r.y1 - r.y0) * h, alignItems: "center", justifyContent: "center" }}>
        <Text style={[styles.pillText, { fontSize: h * 0.38 }]} fontLang="en" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
          {p.acorns}
        </Text>
      </View>
    </View>
  );
}

export function Acorn({ size }: { size: number }) {
  return <ArtOrEmoji art={UI.acorn} emoji="🌰" size={size} />;
}

/** 양피지 판 (→ 패널 그림이 오면 교체) */
export function Parchment({ style, children }: { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  return <View style={[styles.parchment, style]}>{children}</View>;
}

/** 칸: 보통 / 고른 칸 / 잠긴 칸 */
export function Slot({ size, selected, locked, onPress, label, children, badge }: { size: number; selected?: boolean; locked?: boolean; onPress?: () => void; label?: string; children: React.ReactNode; badge?: React.ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={label}
      style={({ pressed }) => ({ width: size, height: size, transform: [{ scale: pressed ? 0.94 : 1 }] })}
    >
      <Img src={locked ? UI.tileLocked : selected ? UI.tileSelected : UI.tile} w={size} h={size} mode="stretch" />
      <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
      {badge}
    </Pressable>
  );
}

/** 빨간 점 */
export function Dot({ size, style }: { size: number; style?: StyleProp<ViewStyle> }) {
  return <View pointerEvents="none" style={[{ position: "absolute", width: size, height: size, borderRadius: size / 2, backgroundColor: "#E5483B", borderWidth: 2, borderColor: "#FFF" }, style]} />;
}

/** "NEW" 딱지 */
export function NewTag({ s, style }: { s: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" style={[{ position: "absolute", backgroundColor: "#E5483B", borderRadius: 6 * s, paddingHorizontal: 4 * s }, style]}>
      <Text style={{ color: "#FFF", fontSize: 10 * s, fontWeight: "900" }} fontLang="en">
        {t("menu.new")}
      </Text>
    </View>
  );
}

/** 진행 막대 */
export function Progress({ w, h, value, color = "#8FD16A" }: { w: number; h: number; value: number; color?: string }) {
  return (
    <View style={{ width: w, height: h, borderRadius: h / 2, backgroundColor: "rgba(60,32,12,0.55)", borderWidth: 1, borderColor: "rgba(255,240,210,0.5)", overflow: "hidden" }}>
      <View style={{ width: Math.max(value > 0 ? h : 0, (w - 2) * clamp(value, 0, 1)), height: "100%", borderRadius: h / 2, backgroundColor: color }} />
    </View>
  );
}

/** 초록 나무 버튼 (바꾸기 · 입기 · 좋아!) */
/** 나무 버튼 (초록 · 호박색 · 갈색) */
export function GreenButton({ label, width, onPress, disabled, icon, tone = "green" }: { label: string; width: number; onPress: () => void; disabled?: boolean; icon?: React.ReactNode; tone?: "green" | "amber" | "brown" }) {
  const h = width / (290 / 91);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ width, height: h, transform: [{ scale: pressed ? 0.95 : 1 }] })}
    >
      <Img src={tone === "amber" ? UI.amberButton : tone === "brown" ? UI.brownButton : UI.greenButton} w={width} h={h} mode="stretch" tint={disabled ? "#9C9286" : undefined} />
      <View style={[StyleSheet.absoluteFill, styles.center, { flexDirection: "row", gap: h * 0.1, paddingHorizontal: h * 0.3 }]}>
        {icon}
        <Text style={[styles.btnText, { fontSize: h * 0.4 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** 잠깐 떴다 사라지는 말 */
export function useToast(ms = 2200) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    if (!text) return;
    const id = setTimeout(() => setText(null), ms);
    return () => clearTimeout(id);
  }, [text, ms]);
  return [text, setText] as const;
}

export function Toast({ text, s, bottom }: { text: string | null; s: number; bottom: number }) {
  if (!text) return null;
  return (
    <View pointerEvents="none" style={[styles.toast, { bottom, paddingHorizontal: 18 * s, paddingVertical: 8 * s, borderRadius: 18 * s }]}>
      <Text style={[styles.toastText, { fontSize: 15 * s }]}>{text}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#E9D3AE", overflow: "hidden" },
  center: { alignItems: "center", justifyContent: "center" },
  woodTitle: { backgroundColor: WOOD, borderWidth: 3, borderColor: WOOD_DARK, alignItems: "center" },
  woodTitleText: { color: CREAM, fontWeight: "900", textShadowColor: "#3A1F0B", textShadowOffset: { width: 0, height: 1.5 }, textShadowRadius: 2 },
  pill: { flexDirection: "row", alignItems: "center", backgroundColor: PARCHMENT, borderWidth: 3, borderColor: WOOD },
  pillText: { color: WOOD_TEXT, fontWeight: "900" },
  parchment: { backgroundColor: PARCHMENT, borderWidth: 4, borderColor: WOOD, borderRadius: 18 },
  btnText: { color: CREAM, fontWeight: "900", textShadowColor: "rgba(0,0,0,0.35)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1 },
  toast: { position: "absolute", alignSelf: "center", backgroundColor: "rgba(89,64,47,0.94)" },
  toastText: { color: CREAM, fontWeight: "800" },
  title: { color: WOOD_TEXT, fontWeight: "900", textAlign: "center" },
  body: { color: MUTED, fontWeight: "700", textAlign: "center" },
});
