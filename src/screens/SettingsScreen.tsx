import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
} from "react-native";
import { Text } from "../components/common/AppText";
import { Mascot } from "../features/menus/Mascot";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { A } from "../constants/assets";
import { colors, type GameId } from "../design-system";
import { games } from "../data/games";
import { AssetImage } from "../components/common/AssetImage";
import { Float } from "../components/common/Motion";
import { HapticPressable as Pressable } from "../components/common/HapticPressable";
import { LANGUAGES, setLanguage, t, textDirectionStyle, useLanguage, type LanguageCode } from "../i18n";
import { getSettings, updateSettings, type AppSettings } from "../features/settings/settingsStorage";
import { ST, stBadges, stImages, type BadgeName } from "../features/settings/settingsAssets";
import {
  getAllGameProgress,
  resetAllProgress,
  resetGameProgress,
  type GameProgress,
} from "../features/progress/progressStorage";
import { haptic } from "../utils/haptics";

type Props = { onBack: () => void };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const CREAM = "#FFF4DC";
const WOOD_TEXT = "#5B3A1E";
const RED = "#D9583B";

/** 게임 그림 크기 보정 (블록 빌더는 그림이 꽉 차 보여서 조금 작게) */
const ICON_SCALE: Partial<Record<GameId, number>> = { blockBuilder: 0.8 };

/** 그림은 항상 너비 · 높이를 직접 준다 (absoluteFill 만 주면 안드로이드에서 원본 크기로 커진다) */
function Img({ src, x = 0, y = 0, w, h, mode = "stretch" }: { src: ImageSourcePropType; x?: number; y?: number; w: number; h: number; mode?: "stretch" | "contain" }) {
  return <Image source={src} resizeMode={mode} style={{ position: "absolute", left: x, top: y, width: w, height: h }} />;
}

/**
 * 설정 (시안: 나무 게시판 + 밧줄 + 판자 줄)
 *
 *            ★ [   설정   ]
 *   ┌──────────────────────────────────┐
 *   │ (🎵)[▓ 배경음악 ▓]  (●═)  │ 🔒 부모님 영역 👤 │
 *   │ (🔊)[▓ 효과음   ▓]  (●═)  │ (⏰) 놀이 시간 …  │
 *   │ (📳)[▓ 진동     ▓]  (═●)  │ (📊) 놀이 기록 …  │
 *   │ (🌐)[▓ 언어     ▓] [한국어] │ (↺) 진행도 초기화 ▶│
 *   └──────────────────────────────────┘
 */
export function SettingsScreen({ onBack }: Props) {
  const lang = useLanguage();
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const s = clamp(Math.min(W / 844, H / 390), 0.75, 1.25);

  const [settings, setSettings] = useState<AppSettings>(getSettings());
  const [langOpen, setLangOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), 2200);
    return () => clearTimeout(id);
  }, [notice]);

  const toggle = (key: keyof AppSettings) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    void updateSettings({ [key]: next[key] });
    if (key === "haptics" && next.haptics) haptic.tap();
  };

  const langName = LANGUAGES.find((l) => l.code === lang)?.nativeName ?? lang;

  // ── 큰 판: 왼쪽 뒤로 버튼 · 여우 자리를 비우고 가운데 ──
  const side = Math.max(insets.left, insets.right) + 70 * s;
  const boardH = Math.min(H * 0.92, (W - side * 2) / ST.board.aspect);
  const boardW = boardH * ST.board.aspect;
  const bx = (W - boardW) / 2;
  const by = (H - boardH) / 2 + boardH * 0.02;
  const c = ST.board.content;
  const cx0 = bx + c.x0 * boardW;
  const cy0 = by + c.y0 * boardH;
  const cw = (c.x1 - c.x0) * boardW;
  const ch = (c.y1 - c.y0) * boardH;

  const leftW = cw * 0.54;
  const gapX = cw * 0.035;
  const rightW = cw - leftW - gapX + boardW * 0.025; // 양피지 오른쪽 여백까지 조금 더 쓴다

  // 판자 줄 4개: 판자 그림 비율대로, 높이가 모자라면 줄인다
  const rowW = Math.min(leftW * 0.9, (ch / 4.9) * ST.row.aspect);
  const rowH = rowW / ST.row.aspect;
  const rowGap = (ch - rowH * 4) / 3.4;
  const badge = rowH * 1.45;
  const rowX = cx0 + badge * 0.42;
  const rowsTop = cy0 + ch * 0.05; // 판자 줄 4개를 살짝 아래로
  const u = rowH / 40;

  // 부모님 판
  const ppH = ch * 1.04;
  const ppW = Math.min(rightW, ppH * 0.98);
  const ppX = cx0 + leftW + gapX + (rightW - ppW) / 2;
  const ppY = cy0 + (ch - ppH) / 2;

  const foxH = Math.min(H * 0.42, 150 * s);
  const foxW = foxH * ST.fox.aspect;

  return (
    <View style={styles.root}>
      <Img src={stImages.bg} w={W} h={H} mode="stretch" />

      {/* 큰 판 */}
      <Img src={stImages.board} x={bx} y={by} w={boardW} h={boardH} />
      <TitleOn x={bx} y={by} w={boardW} h={boardH} spec={ST.board.title} text={t("settings.title")} size={28 * s} />

      {/* 아이 설정 */}
      {(
        [
          { key: "music", badge: "music", label: t("settings.music") },
          { key: "sound", badge: "sound", label: t("settings.sound") },
          { key: "haptics", badge: "vibrate", label: t("settings.haptics") },
        ] as const
      ).map((r, i) => (
        <PlankRow key={r.key} x={rowX} y={rowsTop + i * (rowH + rowGap)} w={rowW} h={rowH} badge={r.badge} badgeD={badge} label={r.label} u={u} onPress={() => toggle(r.key)}>
          <Toggle on={settings[r.key]} h={rowH * 0.7} label={r.label} />
        </PlankRow>
      ))}
      <PlankRow x={rowX} y={rowsTop + 3 * (rowH + rowGap)} w={rowW} h={rowH} badge="language" badgeD={badge} label={t("settings.language")} u={u} onPress={() => setLangOpen(true)}>
        <View style={{ width: rowW * 0.3, height: rowH * 0.86, alignItems: "center", justifyContent: "center" }}>
          <Img src={stImages.langPlaque} w={rowW * 0.3} h={rowH * 0.86} />
          <Text style={[styles.plaqueText, { fontSize: 15 * u, maxWidth: rowW * 0.25 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
            {langName}
          </Text>
        </View>
      </PlankRow>

      {/* 부모님 영역 */}
      <View style={{ position: "absolute", left: ppX, top: ppY, width: ppW, height: ppH }}>
        <Img src={stImages.parentPanel} w={ppW} h={ppH} />
        <View
          style={[
            styles.center,
            {
              position: "absolute",
              left: ST.parentPanel.header.x0 * ppW,
              width: (ST.parentPanel.header.x1 - ST.parentPanel.header.x0) * ppW,
              top: ST.parentPanel.header.cy * ppH - 14 * u,
              height: 28 * u,
            },
          ]}
        >
          <Text style={[styles.headerText, { fontSize: 20 * u }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
            {t("settings.parents")}
          </Text>
        </View>
        <ParentRows w={ppW} h={ppH} u={u} onReset={() => setGateOpen(true)} />
      </View>

      {/* 뒤로 */}
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={t("common.back")}
        hitSlop={8}
        style={({ pressed }) => ({ position: "absolute", left: insets.left + 12 * s, top: Math.max(insets.top, 8) + 4 * s, transform: [{ scale: pressed ? 0.92 : 1 }] })}
      >
        <AssetImage source={A.icons.arrowBack} width={50 * s} height={50 * s} />
      </Pressable>

      {/* 여우 */}
      <Float amplitude={3 * s} duration={2400} style={{ position: "absolute", left: Math.max(insets.left, 4) + 2 * s, bottom: Math.max(insets.bottom, 2), width: foxW, height: foxH }}>
        <Mascot pose="wrench" height={foxH} />
      </Float>

      {notice && (
        <View pointerEvents="none" style={[styles.toast, { bottom: Math.max(insets.bottom, 10) + 8 * s, paddingHorizontal: 18 * s, paddingVertical: 8 * s, borderRadius: 18 * s }]}>
          <Text style={[styles.toastText, { fontSize: 14 * s }]}>{notice}</Text>
        </View>
      )}

      <LanguagePicker
        visible={langOpen}
        current={lang}
        onClose={() => setLangOpen(false)}
        onPick={(code) => {
          void setLanguage(code);
          setLangOpen(false);
        }}
      />
      <ParentGate
        visible={gateOpen}
        onCancel={() => setGateOpen(false)}
        onPass={() => {
          setGateOpen(false);
          setResetOpen(true);
        }}
      />
      <ResetSheet visible={resetOpen} onClose={() => setResetOpen(false)} onDone={setNotice} />
    </View>
  );
}

/* ───────── 조각들 ───────── */

/** 리본 위 제목 */
function TitleOn({ x, y, w, h, spec, text, size }: { x: number; y: number; w: number; h: number; spec: { cx: number; cy: number; w: number; h: number }; text: string; size: number }) {
  return (
    <View pointerEvents="none" style={[styles.center, { position: "absolute", left: x + (spec.cx - spec.w / 2) * w, top: y + (spec.cy - spec.h / 2) * h, width: spec.w * w, height: spec.h * h }]}>
      <Text style={[styles.ribbonText, { fontSize: size }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>
        {text}
      </Text>
    </View>
  );
}

/** 판자 한 줄: 왼쪽 큰 배지 + 판자 홈 속 글자 + 오른쪽 조작 */
function PlankRow({
  x,
  y,
  w,
  h,
  badge,
  badgeD,
  label,
  u,
  onPress,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  badge: BadgeName;
  badgeD: number;
  label: string;
  u: number;
  onPress: () => void;
  children: React.ReactNode;
}) {
  const slot = ST.row.slot;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ position: "absolute", left: x, top: y, width: w, height: h, transform: [{ scale: pressed ? 0.97 : 1 }] })}
    >
      <Img src={stImages.row} w={w} h={h} />
      {/* 홈 속 글자 (배지에 가린 부분은 비우고) */}
      <View style={{ position: "absolute", left: badgeD * 0.62, width: slot.x1 * w - badgeD * 0.62 - 4 * u, top: 0, height: h, justifyContent: "center" }}>
        <Text style={[styles.slotText, textDirectionStyle(), { fontSize: 19 * u }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
          {label}
        </Text>
      </View>
      {/* 오른쪽 조작 */}
      <View style={{ position: "absolute", left: slot.x1 * w, right: 0, top: 0, height: h, alignItems: "center", justifyContent: "center" }}>{children}</View>
      {/* 배지 (판자 왼쪽 끝에 겹쳐서) */}
      <Img src={stBadges[badge]} x={-badgeD * 0.42} y={(h - badgeD) / 2} w={badgeD} h={badgeD} mode="contain" />
    </Pressable>
  );
}

function Toggle({ on, h, label }: { on: boolean; h: number; label: string }) {
  const w = h * ST.toggle.aspect;
  const k = h * 1.22;
  const kw = k * ST.knob.aspect;
  return (
    <View accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={`${label} ${on ? t("settings.on") : t("settings.off")}`} style={{ width: w, height: h }}>
      <Img src={on ? stImages.toggleOn : stImages.toggleOff} w={w} h={h} />
      <Img src={stImages.toggleKnob} x={on ? w - kw * 0.92 : -kw * 0.08} y={(h - k) / 2 - k * 0.04} w={kw} h={k} mode="contain" />
    </View>
  );
}

function ParentRows({ w, h, onReset }: { w: number; h: number; u: number; onReset: () => void }) {
  const inn = ST.parentPanel.inner;
  const iw = (inn.x1 - inn.x0) * w;
  const ih = (inn.y1 - inn.y0) * h;
  const bd0 = Math.min(iw * 0.3, ih / 3.6); // 배지 지름
  const rh = bd0 / 1.25;
  const rw = iw * 0.94 - bd0 * 0.3;
  const gap = (ih - rh * 3) / 3.3;
  const pu = rh / 30;
  const rows: { badge: BadgeName; label: string; soon?: boolean; onPress?: () => void }[] = [
    { badge: "clock", label: t("settings.playTime"), soon: true },
    { badge: "report", label: t("settings.report"), soon: true },
    { badge: "reset", label: t("settings.reset"), onPress: onReset },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <Pressable
          key={r.badge}
          onPress={r.onPress}
          disabled={!r.onPress}
          accessibilityRole="button"
          accessibilityLabel={r.label}
          style={({ pressed }) => ({
            position: "absolute",
            left: inn.x0 * w + iw * 0.03 + bd0 * 0.3,
            top: inn.y0 * h + gap * 0.75 + i * (rh + gap),
            width: rw,
            height: rh,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          })}
        >
          <View style={{ opacity: r.soon ? 0.7 : 1 }}>
            <Img src={stImages.parentRow} w={rw} h={rh} />
          </View>
          <View style={{ position: "absolute", left: bd0 * 0.8, right: r.soon ? rh * 0.3 : rh * 1.05, top: 0, bottom: 0, justifyContent: "center" }}>
            <Text style={[styles.parentLabel, textDirectionStyle(), { fontSize: 13 * pu, opacity: r.soon ? 0.7 : 1 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
              {r.label}
            </Text>
          </View>
          {!r.soon && (
            <View style={{ position: "absolute", right: rh * 0.08, top: rh * 0.06, width: rh * 0.88, height: rh * 0.88 }}>
              <Img src={stImages.arrowButton} w={rh * 0.88} h={rh * 0.88} mode="contain" />
            </View>
          )}
          {r.soon && (
            <Text style={[styles.soon, { position: "absolute", right: rh * 0.25, top: -rh * 0.36, fontSize: 9 * pu, paddingHorizontal: 5 * pu, borderRadius: 6 * pu }]} numberOfLines={1}>
              {t("settings.soon")}
            </Text>
          )}
          <View style={{ position: "absolute", left: -bd0 * 0.3, top: (rh - bd0) / 2, width: bd0, height: bd0, opacity: r.soon ? 0.8 : 1 }}>
            <Img src={stBadges[r.badge]} w={bd0} h={bd0} mode="contain" />
          </View>
        </Pressable>
      ))}
    </>
  );
}

/* ───────── 팝업 (밧줄 나무 판) ───────── */

function useSheetSize(scale = 1) {
  const { width: W, height: H } = useWindowDimensions();
  const h = Math.min(H * 0.94 * scale, (W * 0.84) / ST.popup.aspect);
  return { w: h * ST.popup.aspect, h };
}

function Sheet({ visible, onClose, size, title, children }: { visible: boolean; onClose: () => void; size: { w: number; h: number }; title?: string; children: React.ReactNode }) {
  const { w, h } = size;
  const win = useWindowDimensions();
  const c = ST.popup.content;
  const cb = h * 0.15;
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent supportedOrientations={["landscape", "landscape-left", "landscape-right"]} onRequestClose={onClose}>
      <Pressable style={styles.dim} onPress={onClose} accessibilityLabel={t("common.close")}>
        {/* 뒤 설정판이 비치지 않게 배경 그림을 한 장 더 깔고 살짝 어둡게 */}
        <Img src={stImages.bg} w={win.width} h={win.height} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(40,24,10,0.35)" }]} />
        <Pressable onPress={() => {}} style={{ width: w, height: h }}>
          <Img src={stImages.popupFrame} w={w} h={h} />
          {title && <TitleOn x={0} y={0} w={w} h={h} spec={ST.popup.title} text={title} size={h * 0.075} />}
          <View style={{ position: "absolute", left: c.x0 * w, top: c.y0 * h, width: (c.x1 - c.x0) * w, height: (c.y1 - c.y0) * h }}>{children}</View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
            hitSlop={8}
            style={({ pressed }) => ({ position: "absolute", right: -cb * 0.2, top: h * 0.07, width: cb, height: cb, transform: [{ scale: pressed ? 0.9 : 1 }] })}
          >
            <Img src={stImages.closeButton} w={cb} h={cb} mode="contain" />
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** 판 · 칸 그림 위에 글자 */
function Tile({ w, h, selected, children, onPress, label, disabled }: { w: number; h: number; selected?: boolean; children: React.ReactNode; onPress?: () => void; label?: string; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      accessibilityLabel={label}
      style={({ pressed }) => ({ width: w, height: h, opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.95 : 1 }] })}
    >
      <Img src={selected ? stImages.tileSelected : stImages.tile} w={w} h={h} />
      <View style={[StyleSheet.absoluteFill, styles.center, { paddingHorizontal: w * 0.08 }]}>{children}</View>
    </Pressable>
  );
}

function LanguagePicker({ visible, current, onClose, onPick }: { visible: boolean; current: LanguageCode; onClose: () => void; onPick: (c: LanguageCode) => void }) {
  const size = useSheetSize();
  const innerW = (ST.popup.content.x1 - ST.popup.content.x0) * size.w;
  const cols = 4;
  const gap = innerW * 0.02;
  const itemW = (innerW - gap * (cols - 1) - 2) / cols;
  const itemH = itemW / 2.9;
  const fs = itemH * 0.36;
  return (
    <Sheet visible={visible} onClose={onClose} size={size} title={t("settings.language")}>
      <ScrollView contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", gap, paddingVertical: 2 }} showsVerticalScrollIndicator={false}>
        {LANGUAGES.map((l) => (
          <Tile key={l.code} w={itemW} h={itemH} selected={l.code === current} onPress={() => onPick(l.code)} label={`${l.nativeName} (${l.englishName})`}>
            <Text fontLang={l.code} style={[styles.tileText, { fontSize: fs }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
              {l.nativeName}
            </Text>
          </Tile>
        ))}
      </ScrollView>
    </Sheet>
  );
}

/** 어른 확인: 곱셈 답 고르기 */
function ParentGate({ visible, onCancel, onPass }: { visible: boolean; onCancel: () => void; onPass: () => void }) {
  const size = useSheetSize(0.86);
  const innerW = (ST.popup.content.x1 - ST.popup.content.x0) * size.w;
  const innerH = (ST.popup.content.y1 - ST.popup.content.y0) * size.h;
  const [seed, setSeed] = useState(0);
  const [wrong, setWrong] = useState(false);
  useEffect(() => {
    if (visible) setWrong(false);
  }, [visible]);
  const q = useMemo(() => {
    const a = 3 + Math.floor(Math.random() * 7);
    const b = 6 + Math.floor(Math.random() * 4);
    const ans = a * b;
    const opts = new Set<number>([ans]);
    while (opts.size < 4) {
      const d = (1 + Math.floor(Math.random() * 3)) * (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.5 ? 1 : a);
      if (ans + d > 0) opts.add(ans + d);
    }
    return { a, b, ans, opts: [...opts].sort(() => Math.random() - 0.5) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, visible]);
  const fs = innerH / 9;
  const tw = Math.min(innerW / 4.6, fs * 4.4);
  return (
    <Sheet visible={visible} onClose={onCancel} size={size} title={t("gate.title")}>
      <View style={{ flex: 1, justifyContent: "space-around", alignItems: "center" }}>
        <Text style={[styles.sheetDesc, { fontSize: fs * 0.85, color: wrong ? RED : "#876D56" }]} numberOfLines={1} adjustsFontSizeToFit>
          {wrong ? t("gate.wrong") : t("gate.desc")}
        </Text>
        <Text style={[styles.gateQ, { fontSize: fs * 1.9 }]}>
          {q.a} × {q.b} = ?
        </Text>
        <View style={[styles.rowCenter, { gap: innerW * 0.03 }]}>
          {q.opts.map((n) => (
            <Tile
              key={n}
              w={tw}
              h={tw / 1.5}
              onPress={() => {
                if (n === q.ans) onPass();
                else {
                  haptic.wrong();
                  setWrong(true);
                  setSeed((x) => x + 1);
                }
              }}
              label={String(n)}
            >
              <Text style={[styles.gateNum, { fontSize: fs * 1.3 }]}>{n}</Text>
            </Tile>
          ))}
        </View>
      </View>
    </Sheet>
  );
}

/** 게임별 진행도 지우기 */
function ResetSheet({ visible, onClose, onDone }: { visible: boolean; onClose: () => void; onDone: (msg: string) => void }) {
  const size = useSheetSize();
  const innerW = (ST.popup.content.x1 - ST.popup.content.x0) * size.w;
  const innerH = (ST.popup.content.y1 - ST.popup.content.y0) * size.h;
  const [progress, setProgress] = useState<Partial<Record<GameId, GameProgress>>>({});
  const [confirm, setConfirm] = useState<GameId | "all" | null>(null);

  const load = useCallback(() => {
    getAllGameProgress().then(setProgress).catch(() => setProgress({}));
  }, []);
  useEffect(() => {
    if (visible) load();
  }, [visible, load]);

  const gap = innerW * 0.012;
  const cardW = (innerW - gap * (games.length - 1)) / games.length;
  const fs = clamp(cardW / 6.4, 11, 18);
  const descFs = fs * 1.45;
  const descH = descFs * 1.35 + innerH * 0.03;
  const allW = Math.min(innerW * 0.36, 210);
  const allH = allW / 3.2;
  const cardH = innerH - descH - allH - innerH * 0.035 - 2;
  const anyProgress = games.some((g) => (progress[g.id]?.clearedCount ?? 0) > 0);
  const confirmGame = confirm && confirm !== "all" ? games.find((g) => g.id === confirm) : null;

  return (
    <>
      <Sheet visible={visible && !confirm} onClose={onClose} size={size} title={t("settings.reset")}>
        <Text style={[styles.sheetDesc, { fontSize: descFs, height: descH }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {t("settings.resetPick")}
        </Text>
        <View style={{ flexDirection: "row", gap }}>
          {games.map((g) => {
            const p = progress[g.id];
            const cleared = p?.clearedCount ?? 0;
            const stars = p?.totalStars ?? 0;
            const has = cleared > 0;
            // 블록 빌더 그림은 다른 섬보다 꽉 차 보여서 조금 작게 (스테이지 맵과 같은 비율)
            const iconBox = Math.min(cardW * 0.68, cardH * 0.34);
            const icon = iconBox * (ICON_SCALE[g.id] ?? 1);
            const bdg = Math.min(cardW * 0.5, cardH * 0.26);
            return (
              <View key={g.id} style={{ width: cardW, height: cardH }}>
                <Img src={has ? stImages.tile : stImages.tile} w={cardW} h={cardH} />
                <View style={{ flex: 1, alignItems: "center", justifyContent: "space-between", paddingTop: cardH * 0.1, paddingBottom: cardH * 0.08, paddingHorizontal: cardW * 0.1 }}>
                  <View style={{ width: iconBox, height: iconBox, alignItems: "center", justifyContent: "center", opacity: has ? 1 : 0.45 }}>
                    <View style={{ width: icon, height: icon }}>
                      <Img src={A.landmarks[g.id]} w={icon} h={icon} mode="contain" />
                    </View>
                  </View>
                  <Text style={[styles.cardName, { fontSize: fs * 1.05, lineHeight: fs * 1.2 }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>
                    {g.name}
                  </Text>
                  <View style={[styles.rowCenter, { gap: 3 }]}>
                    <AssetImage source={A.icons.star} height={fs * 1.15} />
                    <Text style={[styles.cardStars, { fontSize: fs * 1.05 }]}>
                      {stars}/{g.total * 3}
                    </Text>
                  </View>
                  {has ? (
                    <Pressable
                      onPress={() => setConfirm(g.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`${g.name} ${t("settings.resetOne")}`}
                      hitSlop={10}
                      style={({ pressed }) => ({ width: bdg, height: bdg, transform: [{ scale: pressed ? 0.9 : 1 }] })}
                    >
                      <Img src={stBadges.reset} w={bdg} h={bdg} mode="contain" />
                    </Pressable>
                  ) : (
                    <View style={{ height: bdg, justifyContent: "center" }}>
                      <Text style={[styles.noRecord, { fontSize: fs * 0.95 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
                        {t("settings.noRecord")}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
        <View style={{ alignItems: "center", marginTop: innerH * 0.035 }}>
          <WoodButton kind="amber" label={t("settings.resetAll")} width={allW} disabled={!anyProgress} onPress={() => setConfirm("all")} />
        </View>
      </Sheet>

      <ConfirmDialog
        visible={visible && confirm !== null}
        title={confirm === "all" ? t("settings.resetTitle") : t("settings.resetGameTitle", { game: confirmGame?.name ?? "" })}
        desc={confirm === "all" ? t("settings.resetDesc") : t("settings.resetGameDesc")}
        icon={confirmGame ? A.landmarks[confirmGame.id] : undefined}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const target = confirm;
          setConfirm(null);
          if (!target) return;
          const job = target === "all" ? resetAllProgress() : resetGameProgress(target);
          void job.then(() => {
            haptic.place();
            load();
            onDone(target === "all" ? t("settings.resetDone") : t("settings.resetGameDone", { game: confirmGame?.name ?? "" }));
          });
        }}
      />
    </>
  );
}

const WOOD_BUTTONS = { green: A.ui.greenButton, amber: A.ui.amberButton, brown: A.ui.brownButton } as const;

function WoodButton({ kind, label, width, onPress, disabled }: { kind: keyof typeof WOOD_BUTTONS; label: string; width: number; onPress: () => void; disabled?: boolean }) {
  const h = width / (290 / 91);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ width, height: h, opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.95 : 1 }] })}
    >
      <Img src={WOOD_BUTTONS[kind]} w={width} h={h} />
      <View style={[StyleSheet.absoluteFill, styles.center, { paddingHorizontal: h * 0.3 }]}>
        <Text style={[styles.btnText, { fontSize: h * 0.38 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

function ConfirmDialog({ visible, title, desc, icon, onCancel, onConfirm }: { visible: boolean; title: string; desc: string; icon?: ImageSourcePropType; onCancel: () => void; onConfirm: () => void }) {
  const size = useSheetSize(0.82);
  const innerW = (ST.popup.content.x1 - ST.popup.content.x0) * size.w;
  const innerH = (ST.popup.content.y1 - ST.popup.content.y0) * size.h;
  const fs = innerH / 9;
  const btnW = Math.min(innerW * 0.38, 190);
  return (
    <Sheet visible={visible} onClose={onCancel} size={size} title={t("settings.reset")}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "space-around" }}>
        <View style={[styles.rowCenter, { gap: fs * 0.5, maxWidth: innerW }]}>
          {icon && (
            <View style={{ width: fs * 2.4, height: fs * 2.4 }}>
              <Img src={icon} w={fs * 2.4} h={fs * 2.4} mode="contain" />
            </View>
          )}
          <Text style={[styles.sheetTitle, { fontSize: fs * 1.15, flexShrink: 1 }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>
            {title}
          </Text>
        </View>
        <Text style={[styles.sheetDesc, { fontSize: fs * 0.82 }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>
          {desc}
        </Text>
        <View style={[styles.rowCenter, { gap: innerW * 0.05 }]}>
          <WoodButton kind="brown" label={t("common.cancel")} width={btnW} onPress={onCancel} />
          <WoodButton kind="amber" label={t("common.confirm")} width={btnW} onPress={onConfirm} />
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.skyLight, overflow: "hidden" },
  center: { alignItems: "center", justifyContent: "center" },
  rowCenter: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  ribbonText: { color: CREAM, fontWeight: "900", textShadowColor: "#4A2C12", textShadowOffset: { width: 0, height: 1.5 }, textShadowRadius: 2 },
  slotText: { color: CREAM, fontWeight: "900", textShadowColor: "rgba(0,0,0,0.35)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1 },
  plaqueText: { color: WOOD_TEXT, fontWeight: "900" },
  headerText: { color: CREAM, fontWeight: "900", textShadowColor: "#4A2C12", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1.5 },
  parentLabel: { color: WOOD_TEXT, fontWeight: "800" },
  soon: { color: "#FFFFFF", backgroundColor: "#B09B83", fontWeight: "800", overflow: "hidden", paddingVertical: 1 },
  toast: { position: "absolute", alignSelf: "center", backgroundColor: "rgba(89,64,47,0.92)" },
  toastText: { color: colors.creamLight, fontWeight: "800" },
  dim: { flex: 1, backgroundColor: "rgba(40,24,10,0.5)", alignItems: "center", justifyContent: "center" },
  tileText: { color: WOOD_TEXT, fontWeight: "800" },
  sheetTitle: { color: WOOD_TEXT, fontWeight: "900", textAlign: "center" },
  sheetDesc: { color: "#876D56", fontWeight: "800", textAlign: "center", textAlignVertical: "center" },
  gateQ: { color: WOOD_TEXT, fontWeight: "900", textAlign: "center" },
  gateNum: { color: WOOD_TEXT, fontWeight: "900" },
  btnText: { color: "#FFFFFF", fontWeight: "900", textShadowColor: "rgba(0,0,0,0.3)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1 },
  cardName: { color: WOOD_TEXT, fontWeight: "900", textAlign: "center" },
  cardStars: { color: WOOD_TEXT, fontWeight: "900" },
  track: { width: "90%", backgroundColor: "rgba(89,64,47,0.18)", overflow: "hidden" },
  cardBtn: { alignSelf: "stretch", alignItems: "center", justifyContent: "center", backgroundColor: RED, paddingHorizontal: 4 },
  cardBtnText: { color: "#FFFFFF", fontWeight: "900" },
  noRecord: { color: "#A08A70", fontWeight: "800" },
});
