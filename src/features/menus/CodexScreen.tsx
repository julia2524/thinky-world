import React, { useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";

import { Text } from "../../components/common/AppText";
import { HapticPressable as Pressable } from "../../components/common/HapticPressable";
import { Float } from "../../components/common/Motion";
import { games } from "../../data/games";
import { t, type TranslationKey } from "../../i18n";
import { CODEX, CODEX_TABS, GEM_COLORS, GEM_SHAPES, type CodexEntry, type CodexTab } from "../player/catalog";
import { markSeen, usePlayer } from "../player/playerStore";
import { ART, ASPECT, INSET, UI, codexArt } from "./menuAssets";
import { Mascot } from "./Mascot";
import { ArtOrEmoji, Img, MenuScreen, NewTag, styles as K, useMenuScale } from "./MenuKit";

/**
 * 📖 도감 (시안: 책상 위 펼친 책 · 왼쪽 위 책갈피 4개 · 왼쪽 동그란 칸 · 오른쪽 금 액자 + 설명)
 *
 *    ▼💎 ▼🫘 ▼🌱 ▼💡                         [🌰 12]
 *  ┌───────────────┬───────────────┐
 *  │ (💎)(💎)(?)(?) │    ( 금 액자 )    │
 *  │ (💎)(?) (?)(?) │   [  이름  ]      │
 *  │ 보석 · 3 / 16   │  [ 설명 상자 ]     │
 * 🦊└───────────────┴───────────────┘
 *
 * 책 자체가 제목 역할이라 나무 리본 제목은 숨긴다.
 */

const gameName = (id: string) => games.find((g) => g.id === id)?.name ?? "";

function entryName(e: CodexEntry) {
  if (e.gem) return t("codex.gemName", { color: t(`gem.${GEM_COLORS[e.gem[0]]}` as TranslationKey), shape: t(`shape.${GEM_SHAPES[e.gem[1]]}` as TranslationKey) });
  if (e.friend) return t(`friend.${e.friend}.name` as TranslationKey);
  return t(e.id as TranslationKey);
}

function entryDesc(e: CodexEntry) {
  if (e.tab === "gems") return t("codex.gemDesc");
  if (e.tab === "beans") return t("codex.beanDesc");
  if (e.friend) return t(`friend.${e.friend}.desc` as TranslationKey);
  return t("codex.cardDesc", { game: gameName(e.gameId) });
}

export function CodexScreen({ onBack }: { onBack: () => void }) {
  const player = usePlayer();
  const { W, H, s, padL, padR, padT, padB } = useMenuScale();
  const [tab, setTab] = useState<CodexTab>("gems");
  const [picked, setPicked] = useState<CodexEntry | null>(null);

  const fresh = useRef(player.unseen.codex).current;
  useEffect(() => {
    if (fresh.length > 0) {
      const first = CODEX.find((e) => e.id === fresh[0]);
      if (first) {
        setTab(first.tab);
        setPicked(first);
      }
      markSeen("codex");
    }
  }, [fresh]);

  // ── 자리: 펼친 책 (cx-book) ──
  // 책갈피: 아이콘이 그림 위쪽에 있어서 자르지 않고 조금 작게
  const ribW = 35 * s;
  const ribImgH = ribW / ASPECT.ribbon;
  const ribH = ribImgH;
  const ribAbove = ribH * 0.3; // 책갈피가 책 위로 나온 길이
  const topGap = 14 * s; // 화면 위쪽과 책갈피 사이 여백
  const bookTop = padT + topGap + ribAbove;
  const bookH = Math.min(H - bookTop - padB, (W - padL - padR - 60 * s) / ASPECT.book);
  const bookW = bookH * ASPECT.book;
  const bookX = (W - bookW) / 2;
  const bi = INSET.book;
  const pageY = bookTop + bi.y0 * bookH;
  const pageH = (bi.y1 - bi.y0) * bookH;
  const left = { x: bookX + bi.left.x0 * bookW, w: (bi.left.x1 - bi.left.x0) * bookW };
  const right = { x: bookX + bi.right.x0 * bookW, w: (bi.right.x1 - bi.right.x0) * bookW };

  // 왼쪽 페이지: 책갈피 아래부터 칸
  const gridTop = bookTop + (ribH - ribAbove) + 6 * s;
  const countH = 22 * s;
  const gridH = pageY + pageH - gridTop - countH;
  const cols = 3; // 한 줄에 3개 (덜 답답하게)
  const gap = 8 * s;
  const cell = Math.min((left.w - 24 * s - (cols - 1) * gap) / cols - 0.5, (gridH - 2 * gap) / 3);
  const gridW = cell * cols + gap * (cols - 1) + 1;

  const list = CODEX.filter((e) => e.tab === tab);
  const found = (e: CodexEntry) => player.codex.includes(e.id);
  const sel = picked && picked.tab === tab ? picked : list.find(found) ?? null;

  const foxH = Math.min(H * 0.36, 130 * s);
  const foxW = foxH * ASPECT.foxCodex;

  return (
    <MenuScreen bg={UI.bgCodex} title={t("codex.title")} onBack={onBack} hideTitle>
      <View pointerEvents="none" style={{ position: "absolute", left: bookX, top: bookTop, width: bookW, height: bookH }}>
        <Img src={UI.book} w={bookW} h={bookH} />
      </View>

      {/* 왼쪽 페이지: 동그란 칸 */}
      <View style={{ position: "absolute", left: left.x, top: gridTop, width: left.w, height: gridH }}>
        <ScrollView contentContainerStyle={{ width: gridW, alignSelf: "center", flexDirection: "row", flexWrap: "wrap", gap, paddingVertical: 4 * s }} showsVerticalScrollIndicator={false}>
            {list.map((e) => {
              const ok = found(e);
              const on = sel?.id === e.id;
              return (
                <Pressable
                  key={e.id}
                  onPress={() => setPicked(e)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={ok ? entryName(e) : t("codex.unknown")}
                  style={({ pressed }) => ({ width: cell, height: cell, alignItems: "center", justifyContent: "center", transform: [{ scale: pressed ? 0.92 : on ? 1.1 : 1 }] })}
                >
                  <Img src={ok ? UI.slotFound : UI.slotUnknown} w={cell} h={cell} />
                  {ok && <ArtOrEmoji art={codexArt(e.id)} emoji={e.emoji ?? "❔"} size={cell * 0.6} />}
                  {fresh.includes(e.id) && <NewTag s={s} style={{ top: -2 * s, right: -2 * s }} />}
                </Pressable>
              );
            })}
        </ScrollView>
      </View>
      <View pointerEvents="none" style={{ position: "absolute", left: left.x, width: left.w, top: pageY + pageH - countH, height: countH, alignItems: "center", justifyContent: "center" }}>
        <Text style={[K.title, { fontSize: 14 * s }]}>
          {t(`codex.tab.${tab}` as TranslationKey)} · {list.filter(found).length} / {list.length}
        </Text>
      </View>

      {/* 오른쪽 페이지: 고른 것 */}
      <View style={{ position: "absolute", left: right.x, top: pageY, width: right.w, height: pageH, alignItems: "center", justifyContent: "center" }}>
        {sel ? <Detail e={sel} found={found(sel)} w={right.w} h={pageH} s={s} /> : <Text style={[K.body, { fontSize: 15 * s, paddingHorizontal: 12 * s }]}>{t("codex.empty")}</Text>}
      </View>

      {/* 책갈피 4개 (cx-ribbons): 책 위로 튀어나와 왼쪽 페이지에 걸침 */}
      <View style={{ position: "absolute", left: left.x + 4 * s, top: bookTop - ribAbove, flexDirection: "row", gap: 8 * s }}>
        {CODEX_TABS.map((tb) => {
          const on = tb === tab;
          const hasNew = fresh.some((id) => CODEX.find((e) => e.id === id)?.tab === tb);
          return (
            <Pressable
              key={tb}
              onPress={() => {
                setTab(tb);
                setPicked(null);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t(`codex.tab.${tb}` as TranslationKey)}
              style={{ width: ribW, height: ribH, marginTop: on ? 0 : -8 * s, opacity: on ? 1 : 0.92, overflow: "hidden" }}
            >
              <Img src={ART[`codexTab.${tb}`]!} w={ribW} h={ribImgH} />
              {hasNew && <NewTag s={s} style={{ bottom: 6 * s, right: -6 * s }} />}
            </Pressable>
          );
        })}
      </View>

      {/* 돋보기 여우 (cx-fox): 책 왼쪽 아래 모서리 */}
      <Float amplitude={3 * s} duration={2400} style={{ position: "absolute", left: Math.max(padL - 4 * s, bookX - foxW * 0.55), bottom: padB - 6 * s, width: foxW, height: foxH }}>
        <Mascot pose="codex" height={foxH} />
      </Float>
    </MenuScreen>
  );
}

function Detail({ e, found, w, h, s }: { e: CodexEntry; found: boolean; w: number; h: number; s: number }) {
  const fr = INSET.codexFrame;
  const frameW = Math.min(w * 0.8, h * 0.6 * ASPECT.codexFrame);
  const frameH = frameW / ASPECT.codexFrame;
  const d = fr.d * frameW;
  const boxW = w * 0.9;
  const boxH = Math.min(h - frameH - 8 * s, boxW / ASPECT.textbox);

  if (!found) {
    return (
      <View style={{ alignItems: "center", gap: 10 * s }}>
        <View style={{ width: d * 1.3, height: d * 1.3 }}>
          <Img src={UI.slotUnknown} w={d * 1.3} h={d * 1.3} />
        </View>
        <Text style={[K.title, { fontSize: 18 * s }]}>{t("codex.unknown")}</Text>
        <Text style={[K.body, { fontSize: 14 * s, paddingHorizontal: 10 * s }]}>{e.friend ? t("codex.friendWhere", { game: gameName(e.gameId) }) : t("codex.where", { game: gameName(e.gameId), level: e.level })}</Text>
      </View>
    );
  }

  if (e.tab === "cards") {
    // 생각 카드 (cx-card): 전구 아래에 문장
    const cardH = h * 0.92;
    const cardW = Math.min(w * 0.82, cardH * ASPECT.thoughtCard);
    const ch = cardW / ASPECT.thoughtCard;
    const ci = INSET.thoughtCard;
    return (
      <View style={{ width: cardW, height: ch }}>
        <Img src={UI.thoughtCard} w={cardW} h={ch} />
        <View style={{ position: "absolute", left: ci.x0 * cardW, width: (ci.x1 - ci.x0) * cardW, top: ci.y0 * ch, height: (ci.y1 - ci.y0) * ch, alignItems: "center", justifyContent: "center", gap: 10 * s }}>
          <Text style={[K.title, { fontSize: 18 * s, lineHeight: 26 * s }]} adjustsFontSizeToFit minimumFontScale={0.7}>
            {t(e.id as TranslationKey)}
          </Text>
          <Text style={[K.body, { fontSize: 12 * s }]}>{entryDesc(e)}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ alignItems: "center", gap: 4 * s }}>
      {/* 금 액자 (cx-frame): 동그라미 안에 그림, 아래 리본에 이름 */}
      <View style={{ width: frameW, height: frameH }}>
        <Img src={UI.codexFrame} w={frameW} h={frameH} />
        <View style={{ position: "absolute", left: fr.cx * frameW - d / 2, top: fr.cy * frameH - d / 2, width: d, height: d, alignItems: "center", justifyContent: "center" }}>
          <ArtOrEmoji art={codexArt(e.id)} emoji={e.emoji ?? "❔"} size={d * 0.72} />
        </View>
        <View style={{ position: "absolute", left: fr.name.x0 * frameW, width: (fr.name.x1 - fr.name.x0) * frameW, top: fr.name.y0 * frameH, height: (fr.name.y1 - fr.name.y0) * frameH, alignItems: "center", justifyContent: "center" }}>
          <Text style={[K.woodTitleText, { fontSize: frameH * 0.075 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}>
            {entryName(e)}
          </Text>
        </View>
      </View>
      {/* 설명 상자 (cx-textbox) */}
      <View style={{ width: boxW, height: boxH, alignItems: "center", justifyContent: "center", paddingHorizontal: boxW * 0.08 }}>
        <Img src={UI.textbox} w={boxW} h={boxH} mode="stretch" />
        <Text style={[K.body, { fontSize: 14 * s, color: "#6E5642" }]} numberOfLines={3} adjustsFontSizeToFit minimumFontScale={0.7}>
          {entryDesc(e)}
        </Text>
      </View>
    </View>
  );
}
