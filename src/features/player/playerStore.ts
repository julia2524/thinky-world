import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import type { GameId } from "../../design-system";
import { games } from "../../data/games";
import { getAllGameProgress, type GameProgress } from "../progress/progressStorage";
import {
  ITEMS as ITEMS_ALL,
  ACHIEVEMENTS,
  ACORN,
  CODEX,
  DEFAULT_EQUIPPED,
  DEFAULT_ITEMS,
  GAME_IDS,
  GIFT_ITEMS,
  ITEM_BY_ID,
  LETTER_REWARD,
  SHOP_BONUS,
  SHOP_ENTRIES,
  type AchievementDef,
  type AchievementId,
  type ItemId,
  type ShopEntry,
  type Slot,
  type ThemeId,
} from "./catalog";

/**
 * 아이가 모은 것 저장소 (도토리 · 업적 · 아이템 · 도감 · 선물)
 *
 * - 진행도 초기화(설정)는 게임 별 · 레벨만 지운다. 여기 있는 것은 남는다.
 * - 진짜 돈으로 사는 길은 없다. 도토리는 퍼즐을 풀어서만 생긴다.
 */

const STORAGE_KEY = "@thinky_world/player_v1";

export type Letter = { gameId: GameId; read: boolean; at: number };

export type PlayerState = {
  version: 1;
  acorns: number;
  stats: {
    /** 힌트 없이 깬 레벨 ("gameId:level") */
    noHint: string[];
    /** 두 번 이상 들어가서 깬 레벨 */
    retried: string[];
    /** 아직 못 깬 레벨에 들어간 횟수 */
    attempts: Record<string, number>;
  };
  /** 받은 업적 → 받은 시각 */
  achievements: Partial<Record<AchievementId, number>>;
  owned: ItemId[];
  equipped: Partial<Record<Slot, ItemId>>;
  themes: ThemeId[];
  /** 가지고 있지만 컬렉션에서 꺼 둔 테마 (가진 테마는 처음부터 켜짐) */
  themeOff: ThemeId[];
  codex: string[];
  gifts: { lastDay: string | null; count: number; letters: Letter[] };
  /** 아직 확인 안 한 새것 (메뉴 빨간 점) */
  unseen: { achievements: AchievementId[]; items: ItemId[]; codex: string[] };
};

function emptyState(): PlayerState {
  return {
    version: 1,
    acorns: 0,
    stats: { noHint: [], retried: [], attempts: {} },
    achievements: {},
    owned: [...DEFAULT_ITEMS],
    equipped: { ...DEFAULT_EQUIPPED },
    themes: [],
    themeOff: [],
    codex: [],
    gifts: { lastDay: null, count: 0, letters: [] },
    unseen: { achievements: [], items: [], codex: [] },
  };
}

/* ───────── 저장 · 구독 ───────── */

let state: PlayerState = emptyState();
const listeners = new Set<() => void>();

function set(next: PlayerState) {
  state = next;
  listeners.forEach((l) => l());
  void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
}

/** 테스트용: 앱을 켤 때마다 도토리를 이 개수로 맞춘다 (개발 모드에서만). 끄려면 null */
export const TEST_ACORNS: number | null = __DEV__ ? 100 : null;

export async function loadPlayer(): Promise<void> {
  await loadSaved();
  if (TEST_ACORNS != null) state = { ...state, acorns: TEST_ACORNS };
}

async function loadSaved(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    if (parsed.version !== 1) return;
    const base = emptyState();
    state = {
      ...base,
      ...parsed,
      stats: { ...base.stats, ...parsed.stats },
      gifts: { ...base.gifts, ...parsed.gifts },
      unseen: { ...base.unseen, ...parsed.unseen },
      owned: Array.from(new Set([...(parsed.owned ?? []), ...DEFAULT_ITEMS])),
    } as PlayerState;
  } catch {
    // 깨진 저장은 무시하고 빈 상태로
  }
}

export function getPlayer(): PlayerState {
  return state;
}

export function usePlayer(): PlayerState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

/* ───────── 계산 ───────── */

const key = (g: GameId, level: number) => `${g}:${level}`;
const totalOf = (g: GameId) => games.find((x) => x.id === g)?.total ?? 25;

export function localDay(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 업적 진행 (cur / goal). 이미 받았으면 goal / goal */
export function achievementProgress(a: AchievementDef, s: PlayerState, progress: Partial<Record<GameId, GameProgress>>): { cur: number; goal: number; done: boolean } {
  if (s.achievements[a.id]) return { cur: a.goal, goal: a.goal, done: true };
  const p = (g: GameId) => progress[g];
  const complete = (g: GameId) => (p(g)?.clearedCount ?? 0) >= totalOf(g);
  let cur = 0;
  switch (a.id) {
    case "firstStep":
      cur = GAME_IDS.some((g) => (p(g)?.clearedCount ?? 0) > 0) ? 1 : 0;
      break;
    case "allIslands":
      cur = GAME_IDS.filter((g) => (p(g)?.clearedCount ?? 0) > 0).length;
      break;
    case "soloThinker":
      cur = s.stats.noHint.length;
      break;
    case "neverGiveUp":
      cur = s.stats.retried.length;
      break;
    case "starCollector":
      cur = GAME_IDS.reduce((n, g) => n + (p(g)?.totalStars ?? 0), 0);
      break;
    case "cardCollector":
      cur = s.codex.filter((id) => id.startsWith("card.")).length;
      break;
    case "greatExplorer":
      cur = GAME_IDS.filter(complete).length;
      break;
    default:
      cur = a.gameId && complete(a.gameId) ? 1 : 0;
  }
  cur = Math.min(cur, a.goal);
  return { cur, goal: a.goal, done: cur >= a.goal };
}

/** 메뉴 빨간 점 */
export function menuDots(s: PlayerState) {
  return {
    achievements: s.unseen.achievements.length > 0,
    collection: s.unseen.items.length > 0,
    encyclopedia: s.unseen.codex.length > 0,
    shop: false,
    gift: s.gifts.lastDay !== localDay() || s.gifts.letters.some((l) => !l.read),
  };
}

/* ───────── 레벨 ───────── */

/** 레벨 화면에 들어갈 때 (재도전 업적용) */
export function recordLevelStart(gameId: GameId, level: number) {
  const k = key(gameId, level);
  set({ ...state, stats: { ...state.stats, attempts: { ...state.stats.attempts, [k]: (state.stats.attempts[k] ?? 0) + 1 } } });
}

export type LevelRewards = {
  acorns: number;
  achievements: AchievementId[];
  codex: string[];
  items: ItemId[];
  letter: GameId | null;
};

/**
 * 레벨을 깼을 때 한 번. saveLevelResult 다음에 부른다.
 * prevStars: 저장 전 이 레벨의 최고 별 (처음이면 0)
 */
export async function recordLevelResult({
  gameId,
  level,
  stars,
  prevStars,
  hintsUsed,
}: {
  gameId: GameId;
  level: number;
  stars: number;
  prevStars: number;
  hintsUsed: number;
}): Promise<LevelRewards> {
  const k = key(gameId, level);
  const s: PlayerState = structuredCloneSafe(state);
  const rewards: LevelRewards = { acorns: 0, achievements: [], codex: [], items: [], letter: null };

  // 도토리: 처음 깨면 별 + 2, 다시 깨면 늘어난 별만큼
  const gained = Math.max(0, stars - prevStars) + (prevStars === 0 ? ACORN.firstClearBonus : 0);
  rewards.acorns += gained;

  // 기록
  if (hintsUsed === 0 && !s.stats.noHint.includes(k)) s.stats.noHint.push(k);
  if ((s.stats.attempts[k] ?? 0) >= 2 && !s.stats.retried.includes(k)) s.stats.retried.push(k);
  delete s.stats.attempts[k];

  // 도감
  for (const e of CODEX) {
    if (e.gameId === gameId && e.level === level && !s.codex.includes(e.id)) {
      s.codex.push(e.id);
      s.unseen.codex.push(e.id);
      rewards.codex.push(e.id);
    }
  }

  // 섬 완주 편지
  const progress = await getAllGameProgress();
  const doneNow = (progress[gameId]?.clearedCount ?? 0) >= totalOf(gameId);
  if (doneNow && !s.gifts.letters.some((l) => l.gameId === gameId)) {
    s.gifts.letters.push({ gameId, read: false, at: Date.now() });
    rewards.letter = gameId;
  }

  // 업적
  for (const a of ACHIEVEMENTS) {
    if (s.achievements[a.id]) continue;
    if (!achievementProgress(a, s, progress).done) continue;
    s.achievements[a.id] = Date.now();
    s.unseen.achievements.push(a.id);
    rewards.achievements.push(a.id);
    rewards.acorns += a.acorns;
    if (a.item && giveItem(s, a.item)) rewards.items.push(a.item);
  }

  s.acorns += rewards.acorns;
  set(s);
  return rewards;
}

/* ───────── 아이템 ───────── */

/**
 * 테스트용: 꾸미기 아이템을 전부 가진 것처럼 (컬렉션에서 다 입어 볼 수 있음).
 * 출시 전에 false 로! (개발 모드에서만 켜지지만, 확인용으로 한 번 더 끈다)
 */
export const TEST_UNLOCK_ALL_ITEMS = __DEV__ && true;

/** 이 아이템을 쓸 수 있나 (가졌거나, 테스트용으로 전부 열었거나) */
export function canUse(id: ItemId, s = state) {
  return TEST_UNLOCK_ALL_ITEMS || s.owned.includes(id);
}

function giveItem(s: PlayerState, id: ItemId): boolean {
  if (s.owned.includes(id)) return false;
  s.owned.push(id);
  s.unseen.items.push(id);
  return true;
}

export function canAfford(entry: ShopEntry) {
  return state.acorns >= entry.price;
}

export function isOwned(entry: ShopEntry) {
  return entry.kind === "item" ? state.owned.includes(entry.id) : state.themes.includes(entry.id);
}

/** 도토리로 바꾸기. 성공하면 true */
export function exchange(entry: ShopEntry): boolean {
  if (isOwned(entry) || !canAfford(entry)) return false;
  const s = structuredCloneSafe(state);
  s.acorns -= entry.price;
  if (entry.kind === "item") giveItem(s, entry.id);
  else s.themes.push(entry.id);
  set(s);
  return true;
}

/** 이 테마를 게임에서 쓰는지: 가졌고 꺼 두지 않았으면 */
export function themeOn(id: ThemeId, s: PlayerState = state) {
  return s.themes.includes(id) && !(s.themeOff ?? []).includes(id);
}

/** 컬렉션에서 테마 켜기 / 끄기 */
export function toggleTheme(id: ThemeId) {
  if (!state.themes.includes(id)) return;
  const s = structuredCloneSafe(state);
  s.themeOff = s.themeOff.includes(id) ? s.themeOff.filter((x) => x !== id) : [...s.themeOff, id];
  set(s);
}

/** 교환 가게 물건(잠긴 것까지)을 전부 모았으면 특별 선물을 준다. 준 아이템 (이미 받았거나 아직이면 null) */
export function claimShopBonus(): ItemId | null {
  if (state.owned.includes(SHOP_BONUS)) return null;
  if (!SHOP_ENTRIES.every((e) => isOwned(e))) return null;
  const s = structuredCloneSafe(state);
  giveItem(s, SHOP_BONUS);
  set(s);
  return SHOP_BONUS;
}

/** 입기 / 벗기 (같은 걸 다시 누르면 벗는다) */
export function toggleItem(id: ItemId) {
  const item = ITEM_BY_ID[id];
  if (!item || !canUse(id)) return;
  const s = structuredCloneSafe(state);
  if (s.equipped[item.slot] === id) delete s.equipped[item.slot];
  else s.equipped[item.slot] = id;
  set(s);
}

export function isWorn(id: ItemId) {
  const item = ITEM_BY_ID[id];
  if (!item) return false;
  return state.equipped[item.slot] === id;
}

/* ───────── 선물 ───────── */

export type DailyGift = { acorns: number; item: ItemId | null; nth: number };

/** 오늘 상자를 열 수 있나 */
export function dailyAvailable(s = state) {
  return s.gifts.lastDay !== localDay();
}

/** 오늘 상자 열기 (하루 한 번). 누적 3·7·12·20번째엔 아이템 */
export function openDailyGift(): DailyGift | null {
  if (!dailyAvailable()) return null;
  const s = structuredCloneSafe(state);
  const nth = s.gifts.count + 1;
  const span = ACORN.dailyMax - ACORN.dailyMin + 1;
  const acorns = ACORN.dailyMin + (nth % span);
  const item = GIFT_ITEMS[nth] && !s.owned.includes(GIFT_ITEMS[nth]) ? GIFT_ITEMS[nth] : null;
  s.gifts.count = nth;
  s.gifts.lastDay = localDay();
  s.acorns += acorns;
  if (item) giveItem(s, item);
  set(s);
  return { acorns, item, nth };
}

/** 편지 읽기: 처음 읽을 때 도토리 + 특별 선물 (아이템 또는 퍼즐 테마) */
export function readLetter(gameId: GameId): { acorns: number; gotGift: boolean } | null {
  const idx = state.gifts.letters.findIndex((l) => l.gameId === gameId);
  if (idx < 0) return null;
  if (state.gifts.letters[idx].read) return { acorns: 0, gotGift: false };
  const s = structuredCloneSafe(state);
  s.gifts.letters[idx].read = true;
  s.acorns += ACORN.letter;
  const r = LETTER_REWARD[gameId];
  let gotGift = false;
  if (r?.kind === "item") gotGift = giveItem(s, r.id);
  if (r?.kind === "theme" && !s.themes.includes(r.id)) {
    s.themes.push(r.id);
    gotGift = true;
  }
  set(s);
  return { acorns: ACORN.letter, gotGift };
}

/* ───────── 섬 친구 ───────── */

/** 지도에서 숨은 친구를 눌렀을 때. 처음이면 도감에 넣고 도토리 */
export function findFriend(id: string): { isNew: boolean; acorns: number } {
  const key = `friend.${id}`;
  if (state.codex.includes(key)) return { isNew: false, acorns: 0 };
  const s = structuredCloneSafe(state);
  s.codex.push(key);
  s.unseen.codex.push(key);
  s.acorns += ACORN.friend;
  set(s);
  return { isNew: true, acorns: ACORN.friend };
}

/* ───────── 확인 표시 ───────── */

export function markSeen(what: keyof PlayerState["unseen"], ids?: string[]) {
  const list = state.unseen[what] as string[];
  if (list.length === 0) return;
  const rest = ids ? list.filter((x) => !ids.includes(x)) : [];
  set({ ...state, unseen: { ...state.unseen, [what]: rest } });
}

/* ───────── 개발용 ───────── */

/** 개발용: 아이템 전부 + 도토리 200 */
export function devUnlockAll() {
  if (!__DEV__) return;
  const s = structuredCloneSafe(state);
  s.owned = ITEMS_ALL.map((i) => i.id);
  s.acorns += 200;
  set(s);
}

export function devGiveAcorns(n: number) {
  if (!__DEV__) return;
  set({ ...state, acorns: state.acorns + n });
}

function structuredCloneSafe<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}
