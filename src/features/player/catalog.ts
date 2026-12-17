import type { GameId } from "../../design-system";

/**
 * 업적 · 꾸미기 아이템 · 도감 · 선물 목록 (기획: 프로젝트 문서 plans/home-menus-plan.md)
 *
 * 이름 · 설명 글자는 i18n 키로만 둔다 (src/i18n/locales/menus).
 * emoji 는 그림이 오기 전 임시 표시용. 그림이 오면 menuAssets.ts 의 MENU_ART 에 id 로 넣으면 자동으로 바뀐다.
 */

export const GAME_IDS: GameId[] = ["blockBuilder", "rotateLab", "secretArchitect", "patternMachine", "balanceLab"];

/* ───────── 도토리 ───────── */

export const ACORN = {
  firstClearBonus: 2,
  letter: 30,
  friend: 3,
  dailyMin: 3,
  dailyMax: 5,
} as const;

/* ───────── 업적 ───────── */

export type AchievementTier = "bronze" | "silver" | "gold" | "special";

export type AchievementId =
  | "firstStep"
  | "soloThinker"
  | "neverGiveUp"
  | "allIslands"
  | "starCollector"
  | "cardCollector"
  | "blockMaster"
  | "rotateDoctor"
  | "secretArchitect"
  | "patternDetective"
  | "balanceMaster"
  | "greatExplorer";

export type AchievementDef = {
  id: AchievementId;
  emoji: string;
  tier: AchievementTier;
  goal: number;
  acorns: number;
  item?: ItemId;
  /** 게임 완주 업적이면 그 게임 */
  gameId?: GameId;
};

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "firstStep", emoji: "🐾", tier: "bronze", goal: 1, acorns: 10 },
  { id: "allIslands", emoji: "⛰️", tier: "silver", goal: 5, acorns: 15 },
  { id: "soloThinker", emoji: "💡", tier: "gold", goal: 10, acorns: 20, item: "roundGlasses" },
  { id: "neverGiveUp", emoji: "🔄", tier: "bronze", goal: 5, acorns: 20 },
  { id: "starCollector", emoji: "⭐", tier: "gold", goal: 100, acorns: 30, item: "starCape" },
  { id: "cardCollector", emoji: "🃏", tier: "silver", goal: 10, acorns: 20 },
  { id: "blockMaster", emoji: "🧱", tier: "gold", goal: 1, acorns: 30, gameId: "blockBuilder" },
  { id: "rotateDoctor", emoji: "🔁", tier: "gold", goal: 1, acorns: 30, gameId: "rotateLab" },
  { id: "secretArchitect", emoji: "📐", tier: "gold", goal: 1, acorns: 30, gameId: "secretArchitect" },
  { id: "patternDetective", emoji: "💎", tier: "gold", goal: 1, acorns: 30, gameId: "patternMachine" },
  { id: "balanceMaster", emoji: "⚖️", tier: "gold", goal: 1, acorns: 30, gameId: "balanceLab" },
  { id: "greatExplorer", emoji: "🧭", tier: "special", goal: 5, acorns: 50, item: "crown" },
];

/* ───────── 꾸미기 아이템 ───────── */

export type Slot = "hat" | "neck" | "bag" | "glasses";
export const SLOTS: Slot[] = ["hat", "neck", "bag", "glasses"];


export type ItemSource =
  | { kind: "default" }
  /** unlock: 그 섬에서 level 개를 깨면 교환 가게에 들어온다 (없으면 처음부터) */
  | { kind: "shop"; price: number; unlock?: ShopUnlock }
  /** 교환 가게 물건을 전부 모으면 너구리 아줌마가 주는 선물 */
  | { kind: "shopAll" }
  | { kind: "achievement"; id: AchievementId }
  | { kind: "gift"; nth: number }
  | { kind: "letter"; gameId: GameId };

export type ShopUnlock = { gameId: GameId; level: number };

export type ItemId =
  // 모자
  | "leafHat" | "pirateHat" | "flowerCrown" | "pithHelmet" | "beanie" | "wizardHat" | "crown"
  // 목
  | "redScarf" | "starCape" | "yellowScarf" | "bowTie" | "flowerLei"
  // 가방
  | "brownPack" | "bluePack" | "starSatchel" | "acornBag"
  // 안경
  | "roundGlasses" | "starShades" | "heartGlasses" | "goggles"
  // 색 바꾼 버전 (scripts/assets/recolor_items.py)
  | "mapleHat" | "blueBandana" | "purpleBandana" | "goldBandana" | "pinkScarf" | "mintScarf" | "blueBowTie"
  | "greenPack" | "pinkPack" | "blueStarShades"
  // 2차 입고: 새 그림 (섬을 끝까지 깨면)
  | "blockHelmet" | "blockPack" | "propellerCap" | "blueprintScarf" | "gemGlasses" | "gearPack" | "beanNecklace" | "beanPouch";

export type ItemDef = { id: ItemId; slot: Slot; emoji: string; source: ItemSource };

const shop = (price: number, unlock?: ShopUnlock): ItemSource => ({ kind: "shop", price, unlock });
/** 섬에서 레벨 5개를 깨면 새 물건이 들어온다 */
const NEW_STOCK_LEVEL = 5;
const after = (gameId: GameId): ShopUnlock => ({ gameId, level: NEW_STOCK_LEVEL });
/** 섬을 끝까지(25레벨) 깨면 들어오는 2차 입고 */
const ISLAND_DONE_LEVEL = 25;
const cleared = (gameId: GameId): ShopUnlock => ({ gameId, level: ISLAND_DONE_LEVEL });

export const ITEMS: ItemDef[] = [
  { id: "leafHat", slot: "hat", emoji: "🍃", source: shop(20) },
  { id: "pirateHat", slot: "hat", emoji: "🏴‍☠️", source: shop(40) },
  { id: "flowerCrown", slot: "hat", emoji: "🌼", source: { kind: "gift", nth: 3 } },
  { id: "pithHelmet", slot: "hat", emoji: "🤠", source: shop(40) },
  { id: "beanie", slot: "hat", emoji: "🧶", source: shop(20) },
  { id: "wizardHat", slot: "hat", emoji: "🧙", source: { kind: "letter", gameId: "blockBuilder" } },
  { id: "crown", slot: "hat", emoji: "👑", source: { kind: "achievement", id: "greatExplorer" } },

  { id: "redScarf", slot: "neck", emoji: "🧣", source: { kind: "default" } },
  { id: "starCape", slot: "neck", emoji: "🌟", source: { kind: "achievement", id: "starCollector" } },
  { id: "yellowScarf", slot: "neck", emoji: "💛", source: shop(20) },
  { id: "bowTie", slot: "neck", emoji: "🎀", source: shop(20) },
  { id: "flowerLei", slot: "neck", emoji: "🌺", source: { kind: "gift", nth: 7 } },

  { id: "brownPack", slot: "bag", emoji: "🎒", source: { kind: "default" } },
  { id: "bluePack", slot: "bag", emoji: "💙", source: shop(40) },
  { id: "starSatchel", slot: "bag", emoji: "👜", source: { kind: "letter", gameId: "rotateLab" } },
  { id: "acornBag", slot: "bag", emoji: "🌰", source: { kind: "gift", nth: 12 } },

  { id: "roundGlasses", slot: "glasses", emoji: "👓", source: { kind: "achievement", id: "soloThinker" } },
  { id: "starShades", slot: "glasses", emoji: "🕶️", source: shop(40) },
  { id: "heartGlasses", slot: "glasses", emoji: "💗", source: { kind: "gift", nth: 20 } },
  { id: "goggles", slot: "glasses", emoji: "🥽", source: { kind: "letter", gameId: "patternMachine" } },

  // ── 섬을 탐험하면 교환 가게에 새로 들어오는 것 (색 바꾼 버전) ──
  { id: "mapleHat", slot: "hat", emoji: "🍁", source: shop(30, after("blockBuilder")) },
  { id: "greenPack", slot: "bag", emoji: "💚", source: shop(30, after("blockBuilder")) },
  { id: "blueBowTie", slot: "neck", emoji: "💙", source: shop(30, after("rotateLab")) },
  { id: "blueStarShades", slot: "glasses", emoji: "🕶️", source: shop(30, after("rotateLab")) },
  { id: "pinkScarf", slot: "neck", emoji: "🩷", source: shop(30, after("secretArchitect")) },
  { id: "purpleBandana", slot: "neck", emoji: "💜", source: shop(30, after("secretArchitect")) },
  { id: "mintScarf", slot: "neck", emoji: "🩵", source: shop(30, after("patternMachine")) },
  { id: "pinkPack", slot: "bag", emoji: "🌸", source: shop(30, after("patternMachine")) },
  { id: "blueBandana", slot: "neck", emoji: "🔵", source: shop(30, after("balanceLab")) },
  // ── 섬을 끝까지 깨면 들어오는 새 물건 (2차 입고) ──
  { id: "blockHelmet", slot: "hat", emoji: "⛑️", source: shop(40, cleared("blockBuilder")) },
  { id: "blockPack", slot: "bag", emoji: "🧱", source: shop(40, cleared("blockBuilder")) },
  { id: "propellerCap", slot: "hat", emoji: "🧢", source: shop(40, cleared("rotateLab")) },
  { id: "blueprintScarf", slot: "neck", emoji: "📘", source: shop(40, cleared("secretArchitect")) },
  { id: "gemGlasses", slot: "glasses", emoji: "💎", source: shop(40, cleared("patternMachine")) },
  { id: "gearPack", slot: "bag", emoji: "⚙️", source: shop(40, cleared("patternMachine")) },
  { id: "beanNecklace", slot: "neck", emoji: "🫘", source: shop(40, cleared("balanceLab")) },
  { id: "beanPouch", slot: "bag", emoji: "👝", source: shop(40, cleared("balanceLab")) },
  // 교환 가게 물건을 전부 모으면 받는 특별 선물
  { id: "goldBandana", slot: "neck", emoji: "✨", source: { kind: "shopAll" } },

];

export const ITEM_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i])) as Record<ItemId, ItemDef>;

/** 처음부터 가진 것 · 처음부터 입은 것 */
export const DEFAULT_ITEMS: ItemId[] = ITEMS.filter((i) => i.source.kind === "default").map((i) => i.id);
export const DEFAULT_EQUIPPED: Partial<Record<Slot, ItemId>> = { neck: "redScarf", bag: "brownPack" };

/* ───────── 상점 (교환 가게) ───────── */

export type ThemeId = "animalBeans" | "sparkleGems" | "colorBlocks";
/** 퍼즐 테마: 교환 가게에서 바꾸거나 (price), 섬 완주 편지로 받는다 (letter) */
export type ThemeDef = { id: ThemeId; emoji: string; price: number; gameId: GameId; letter?: GameId };

export const THEMES: ThemeDef[] = [
  { id: "animalBeans", emoji: "🐻", price: 80, gameId: "balanceLab", letter: "balanceLab" },
  { id: "sparkleGems", emoji: "💎", price: 80, gameId: "patternMachine", letter: "secretArchitect" },
  { id: "colorBlocks", emoji: "🧱", price: 80, gameId: "blockBuilder" },
];

export type ShopEntry =
  | { kind: "item"; id: ItemId; price: number; unlock?: ShopUnlock }
  | { kind: "theme"; id: ThemeId; price: number; unlock?: ShopUnlock };

/** 교환 가게 물건을 전부 모으면 받는 선물 */
export const SHOP_BONUS: ItemId = "goldBandana";

/** 진열 순서 (산 것은 빠지고 다음 것이 올라온다) */
export const SHOP_ENTRIES: ShopEntry[] = [
  ...ITEMS.flatMap((i) => (i.source.kind === "shop" ? [{ kind: "item" as const, id: i.id, price: i.source.price, unlock: i.source.unlock }] : [])),
  ...THEMES.filter((th) => !th.letter).map((th) => ({ kind: "theme" as const, id: th.id, price: th.price })),
].sort((a, b) => a.price - b.price);

export const SHOP_SHELF_SIZE = 6;

/* ───────── 도감 ───────── */

export type CodexTab = "gems" | "beans" | "critters" | "cards";
export const CODEX_TABS: CodexTab[] = ["gems", "beans", "critters", "cards"];

export const GEM_COLORS = ["ruby", "amber", "sapphire", "emerald"] as const;
export const GEM_SHAPES = ["circle", "triangle", "square", "star"] as const;

export type CodexEntry = {
  id: string;
  tab: CodexTab;
  /** 이 레벨을 처음 깨면 열린다 */
  gameId: GameId;
  level: number;
  /** 보석 [색, 모양] 번호 / 콩 무게 */
  gem?: [number, number];
  bean?: 1 | 2 | 3;
  emoji?: string;
  /** 섬 친구: 레벨이 아니라 스테이지 지도에서 찾아 눌러야 열린다 */
  friend?: FriendId;
};

/** Pattern Machine 1~16레벨을 깰 때마다 보석이 하나씩 (색마다 모양 네 개 순서) */
const GEM_ENTRIES: CodexEntry[] = GEM_COLORS.flatMap((c, ci) =>
  GEM_SHAPES.map((sh, si) => ({ id: `gem.${c}.${sh}`, tab: "gems" as const, gameId: "patternMachine" as GameId, level: ci * 4 + si + 1, gem: [ci, si] as [number, number] })),
);

/** Balance Lab 1·2·3레벨 */
const BEAN_ENTRIES: CodexEntry[] = [
  { id: "bean.green", tab: "beans", gameId: "balanceLab", level: 1, bean: 1 },
  { id: "bean.blue", tab: "beans", gameId: "balanceLab", level: 2, bean: 2 },
  { id: "bean.red", tab: "beans", gameId: "balanceLab", level: 3, bean: 3 },
];

/**
 * 생각 카드: 그 원리를 쓰는 레벨을 처음 깼을 때.
 * Pattern Machine · Balance Lab 은 레벨 표를 보고 정함. 나머지 셋은 임시(1·6·11) — 레벨 표를 보고 고친다.
 */
const CARD_LEVELS: Record<GameId, [number, number, number]> = {
  blockBuilder: [1, 6, 11],
  rotateLab: [1, 6, 11],
  secretArchitect: [1, 6, 11],
  patternMachine: [1, 3, 7],
  balanceLab: [1, 6, 11],
};

const CARD_ENTRIES: CodexEntry[] = GAME_IDS.flatMap((g) =>
  CARD_LEVELS[g].map((level, i) => ({ id: `card.${g}.${i + 1}`, tab: "cards" as const, gameId: g, level, emoji: "💡" })),
);

/* ───────── 섬 친구 (스테이지 지도 숨은 친구 찾기) ───────── */

export type FriendId =
  | "squirrel" | "turtle" | "snail" | "pinwheelBird" | "mole" | "owl" | "chameleon" | "bee" | "penguin" | "hamster";

/**
 * section: 스테이지 지도 배경 몇 번째 장 (0~4), x · y: 그 배경 위 자리 (0~1, 친구 발밑)
 * 다섯 게임이 같은 배경을 써서, 게임마다 다른 자리에 숨긴다. 레벨 버튼 · 위쪽 메뉴를 피한 곳.
 */
export type FriendDef = { id: FriendId; gameId: GameId; section: number; x: number; y: number; emoji: string };

export const FRIENDS: FriendDef[] = [
  { id: "squirrel", gameId: "blockBuilder", section: 0, x: 0.22, y: 0.66, emoji: "🐿️" }, // 버섯 옆
  { id: "turtle", gameId: "blockBuilder", section: 2, x: 0.8, y: 0.86, emoji: "🐢" }, // 다리 건너 풀밭
  { id: "snail", gameId: "rotateLab", section: 1, x: 0.82, y: 0.62, emoji: "🐌" }, // 소나무 밑
  { id: "pinwheelBird", gameId: "rotateLab", section: 4, x: 0.17, y: 0.42, emoji: "🐦" }, // 나뭇가지 위
  { id: "mole", gameId: "secretArchitect", section: 3, x: 0.1, y: 0.44, emoji: "🦫" }, // 오두막 옆
  { id: "owl", gameId: "secretArchitect", section: 0, x: 0.06, y: 0.36, emoji: "🦉" }, // 큰 나무
  { id: "chameleon", gameId: "patternMachine", section: 1, x: 0.58, y: 0.97, emoji: "🦎" }, // 폭포 아래 바위
  { id: "bee", gameId: "patternMachine", section: 3, x: 0.93, y: 0.45, emoji: "🐝" }, // 버드나무 옆 (날아다님)
  { id: "penguin", gameId: "balanceLab", section: 2, x: 0.14, y: 0.76, emoji: "🐧" }, // 언덕 비탈
  { id: "hamster", gameId: "balanceLab", section: 4, x: 0.62, y: 0.72, emoji: "🐹" }, // 성 가는 길
];

const FRIEND_ENTRIES: CodexEntry[] = FRIENDS.map((f) => ({ id: `friend.${f.id}`, tab: "critters" as const, gameId: f.gameId, level: 0, friend: f.id, emoji: f.emoji }));

export const CODEX: CodexEntry[] = [...GEM_ENTRIES, ...BEAN_ENTRIES, ...CARD_ENTRIES, ...FRIEND_ENTRIES];
export const CODEX_BY_ID = Object.fromEntries(CODEX.map((e) => [e.id, e])) as Record<string, CodexEntry>;

/* ───────── 선물 ───────── */

/** 누적 n번째 매일 상자에 들어 있는 아이템 */
export const GIFT_ITEMS: Record<number, ItemId> = Object.fromEntries(
  ITEMS.flatMap((i) => (i.source.kind === "gift" ? [[i.source.nth, i.id]] : [])),
);

/** 섬 완주 편지의 선물: 꾸미기 아이템 또는 퍼즐 테마 */
export type LetterReward = { kind: "item"; id: ItemId } | { kind: "theme"; id: ThemeId };
export const LETTER_REWARD: Partial<Record<GameId, LetterReward>> = Object.fromEntries([
  ...ITEMS.flatMap((i) => (i.source.kind === "letter" ? [[i.source.gameId, { kind: "item", id: i.id }]] : [])),
  ...THEMES.flatMap((th) => (th.letter ? [[th.letter, { kind: "theme", id: th.id }]] : [])),
]);
