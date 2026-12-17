import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";

import { Text } from "../../components/common/AppText";
import { HapticPressable as Pressable } from "../../components/common/HapticPressable";
import { Float } from "../../components/common/Motion";
import type { GameId } from "../../design-system";
import { t, type TranslationKey } from "../../i18n";
import { getAllGameProgress, type GameProgress } from "../progress/progressStorage";
import { ACHIEVEMENTS, ITEM_BY_ID, type AchievementDef, type AchievementTier } from "../player/catalog";
import { achievementProgress, markSeen, usePlayer } from "../player/playerStore";
import { ART, ASPECT, INSET, UI } from "./menuAssets";
import { Mascot } from "./Mascot";
import { Acorn, ArtOrEmoji, MenuScreen, NewTag, Parchment, Progress, styles as K, useMenuScale, WOOD, WOOD_DARK, GOLD, Img } from "./MenuKit";
import { playSfx } from "../../services/sfx";

/**
 * 🏆 업적 (시안: 다락방 + 트로피 선반 4×3 + 왼쪽 큰 배지 패널 + 메달 든 여우)
 *
 *  [◀]          [  업적  ]                    [🌰 12]
 *  ┌────────┐  ┌──────────────────────────┐
 *  │ (큰배지) │  │ 🐾   ⛰️   💡   🔄          │
 *  │  이름   │  │ ▓▓░  ▓░░  ▓▓▓  ░░░          │   🦊🏅
 *  │  조건   │  │ ⭐   🃏   🧱   🔁          │
 *  │ 3 / 10  │  │ 📐   💎   ⚖️   🧭          │
 *  │ 보상 🌰20│  └──────────────────────────┘
 *  └────────┘
 */

const TIER_COLOR: Record<AchievementTier, string> = { bronze: "#C9814B", silver: "#B9C3CC", gold: "#F2C14E", special: "#7FC6E8" };

const nameKey = (a: AchievementDef) => `ach.${a.id}.name` as TranslationKey;
const descKey = (a: AchievementDef) => `ach.${a.id}.desc` as TranslationKey;

export function AchievementsScreen({ onBack }: { onBack: () => void }) {
  const player = usePlayer();
  const { W, H, s, padL, padR, padT, padB } = useMenuScale();
  const [progress, setProgress] = useState<Partial<Record<GameId, GameProgress>>>({});
  const [picked, setPicked] = useState<AchievementDef>(ACHIEVEMENTS[0]);

  // 이번에 새로 받은 것은 NEW 로 한 번 보여 주고, 들어온 순간 확인 처리
  const fresh = useRef(player.unseen.achievements).current;
  useEffect(() => {
    void getAllGameProgress().then(setProgress);
    if (fresh.length > 0) {
      playSfx("achieve"); // 새로 받은 게 있으면 반짝
      setPicked(ACHIEVEMENTS.find((a) => a.id === fresh[0]) ?? ACHIEVEMENTS[0]);
      markSeen("achievements");
    }
  }, [fresh]);

  // ── 자리: 왼쪽 패널 · 가운데 선반 · 오른쪽 여우 ──
  // ✏️ 직접 고치기: PANEL_SHIFT = 왼쪽 패널을 오른쪽으로 옮기는 양 (클수록 오른쪽)
  //               TEXT = 패널 안 글자 크기 배율 (1 = 처음 크기, 1.2 = 20% 크게)
  const PANEL_SHIFT = 22;
  const TEXT = 1.18;
  const panelX = padL + PANEL_SHIFT * s;
  const top = padT + 58 * s;
  const areaH = H - top - padB;
  const panelH = areaH - 4 * s;
  const panelW = Math.min((W - padL - padR) * 0.27, panelH * ASPECT.achPanel);
  const pin = INSET.achPanel;
  const innerW = (pin.x1 - pin.x0) * panelW;
  const foxH = Math.min(areaH * 0.62, 190 * s);
  const foxW = foxH * ASPECT.foxMedal;
  // 트로피 선반 (ac-shelf): 패널과 여우 사이 가운데
  // 화면 가운데에 맞추되, 왼쪽 패널·오른쪽 여우와 겹치지 않는 폭까지만
  const leftRoom = W / 2 - (panelX + panelW) - 10 * s;
  const rightRoom = W - padR - 10 * s - foxW * 0.8 - W / 2;
  const half = Math.max(40 * s, Math.min(leftRoom, rightRoom));
  const shelfH = Math.min(areaH + 4 * s, (half * 2) / ASPECT.shelf);
  const shelfW = shelfH * ASPECT.shelf;
  const shelfY = top + (areaH - shelfH) / 2 + 2 * s;
  const sh = INSET.shelf;
  const cols = 4;
  const cellW = ((sh.x1 - sh.x0) * shelfW) / cols;
  const badge = Math.min(cellW * 0.78, sh.rowH * shelfH * 0.82);

  const pp = achievementProgress(picked, player, progress);
  const pickedItem = picked.item ? ITEM_BY_ID[picked.item] : null;

  return (
    <MenuScreen bg={UI.bgAchievements} title={t("ach.title")} onBack={onBack}>
      {/* 왼쪽: 고른 배지 크게 */}
      <View style={{ position: "absolute", left: panelX, top: top + (areaH - 4 * s - panelW / ASPECT.achPanel) / 2, width: panelW, height: panelW / ASPECT.achPanel }}>
        <Img src={UI.achPanel} w={panelW} h={panelW / ASPECT.achPanel} mode="stretch" />
      </View>
      <View style={{ position: "absolute", left: panelX + pin.x0 * panelW, top: top + (areaH - 4 * s - panelW / ASPECT.achPanel) / 2 + pin.y0 * (panelW / ASPECT.achPanel), width: innerW, height: (pin.y1 - pin.y0) * (panelW / ASPECT.achPanel), alignItems: "center", paddingVertical: 6 * s, gap: 5 * s }}>
        <BadgeArt a={picked} size={innerW * 0.58} locked={!pp.done} />
        <View style={{ backgroundColor: WOOD, borderRadius: 10 * s, paddingHorizontal: 12 * s, paddingVertical: 3 * s, maxWidth: "100%" }}>
          <Text style={[K.woodTitleText, { fontSize: 17 * s * TEXT }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
            {t(nameKey(picked))}
          </Text>
        </View>
        <Text style={[K.body, { fontSize: 14 * s * TEXT }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>
          {t(descKey(picked))}
        </Text>
        {pp.done ? (
          <Text style={[K.title, { fontSize: 16 * s * TEXT, color: "#4E9A2E" }]}>{t("ach.got")}</Text>
        ) : (
          <View style={{ alignItems: "center", gap: 3 * s }}>
            <Progress w={innerW * 0.85} h={10 * s} value={pp.cur / pp.goal} color={TIER_COLOR[picked.tier]} />
            <Text style={[K.title, { fontSize: 14 * s * TEXT }]} fontLang="en">
              {pp.cur} / {pp.goal}
            </Text>
          </View>
        )}
        <View style={{ flex: 1 }} />
        <Text style={[K.body, { fontSize: 12 * s * TEXT }]}>{t("ach.reward")}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 * s }}>
          <Acorn size={24 * s * TEXT} />
          <Text style={[K.title, { fontSize: 16 * s * TEXT }]} fontLang="en">
            {picked.acorns}
          </Text>
          {pickedItem && (
            <>
              <Text style={[K.title, { fontSize: 16 * s * TEXT }]}>+</Text>
              <ArtOrEmoji art={ART[`item.${pickedItem.id}`]} emoji={pickedItem.emoji} size={26 * s * TEXT} />
            </>
          )}
        </View>
      </View>

      {/* 가운데: 트로피 선반 — 칸마다 배지가 빨간 받침 위에 서고, 받침 앞에 진행 막대 */}
      {/* 제목 리본과 같은 기준(실제 화면 전체 너비)의 가운데. useWindowDimensions 너비는 안드로이드 내비게이션 바 폭이 빠져 있어서 W/2 로 잡으면 왼쪽으로 밀린다 */}
      <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, top: shelfY, height: shelfH, alignItems: "center" }}>
      <View style={{ width: shelfW, height: shelfH }}>
        <Img src={UI.shelf} w={shelfW} h={shelfH} mode="stretch" />
        {ACHIEVEMENTS.map((a, i) => {
          const p = achievementProgress(a, player, progress);
          const isPicked = a.id === picked.id;
          const floor = sh.floors[Math.floor(i / cols)] * shelfH;
          const x = (sh.x0 * shelfW) + (i % cols) * cellW;
          return (
            <Pressable
              key={a.id}
              onPress={() => setPicked(a)}
              accessibilityRole="button"
              accessibilityState={{ selected: isPicked }}
              accessibilityLabel={`${t(nameKey(a))}, ${p.cur} / ${p.goal}`}
              style={({ pressed }) => ({ position: "absolute", left: x, top: floor - badge - 10 * s, width: cellW, height: badge + 14 * s, alignItems: "center", transform: [{ scale: pressed ? 0.92 : isPicked ? 1.08 : 1 }] })}
            >
              <BadgeArt a={a} size={badge} locked={!p.done} />
              {/* 진행 막대: 받침 앞쪽 */}
              <View style={{ position: "absolute", bottom: 0 }}>
                <Progress w={cellW * 0.66} h={6 * s} value={p.cur / p.goal} color={TIER_COLOR[a.tier]} />
              </View>
              {fresh.includes(a.id) && <NewTag s={s} style={{ top: -2 * s, right: cellW * 0.06 }} />}
            </Pressable>
          );
        })}
      </View>
      </View>

      {/* 오른쪽 아래: 메달 든 여우 */}
      <Float amplitude={3 * s} duration={2400} style={{ position: "absolute", right: padR + 10 * s, bottom: padB - 4 * s, width: foxW, height: foxH }}>
        <Mascot pose="medal" height={foxH} />
      </Float>
    </MenuScreen>
  );
}

/** 배지 하나 (그림이 없으면 등급 색 동그라미 + emoji, 잠겼으면 회색 + 자물쇠) */
function BadgeArt({ a, size, locked }: { a: AchievementDef; size: number; locked: boolean }) {
  const art = ART[locked ? `badge.${a.id}.locked` : `badge.${a.id}`] ?? ART[`badge.${a.id}`];
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {art ? (
        <ArtOrEmoji art={art} emoji={a.emoji} size={size} />
      ) : (
        <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: locked ? "#A59C92" : TIER_COLOR[a.tier], borderWidth: size * 0.06, borderColor: locked ? "#8A8178" : "#FFF3D0", alignItems: "center", justifyContent: "center" }}>
          <ArtOrEmoji emoji={a.emoji} size={size * 0.62} grey={locked} />
        </View>
      )}
      {locked && (
        <View style={{ position: "absolute", right: -size * 0.04, bottom: -size * 0.02 }}>
          <ArtOrEmoji art={UI.lock} emoji="🔒" size={size * 0.38} />
        </View>
      )}
    </View>
  );
}
