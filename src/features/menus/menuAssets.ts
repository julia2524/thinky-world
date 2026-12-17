import type { ImageSourcePropType } from "react-native";

import { A } from "../../constants/assets";
import { stImages } from "../settings/settingsAssets";
import { GEM_IMAGES } from "../patternMachine/theme/patternMachineAssets";
import { BEAN_IMAGES } from "../balanceLab/theme/balanceLabAssets";
import { CODEX_BY_ID } from "../player/catalog";

/**
 * 업적 · 컬렉션 · 도감 · 상점 · 선물 그림 자리
 *
 * 지금은 이미 있는 그림(설정 창 · 홈)으로 임시로 채워 두었다.
 * 새 에셋이 오면 여기 한 곳만 바꾸면 된다. (기획: plans/home-menus-plan.md 의 파일 이름)
 *
 *   UI      : 배경 · 판 · 칸 같은 화면 틀
 *   ART     : 배지 · 아이템 · 도감 그림 (id 로 찾음). 없으면 화면이 emoji 로 대신 그린다.
 */
export const UI = {
  // 공통
  bgAchievements: require("../../../assets/menus/ac-bg.webp"),
  bgCollection: require("../../../assets/menus/cl-bg.webp"),
  bgCodex: require("../../../assets/menus/cx-bg.webp"),
  book: require("../../../assets/menus/cx-book.webp"),
  slotFound: require("../../../assets/menus/cx-slots-1.webp"),
  slotUnknown: require("../../../assets/menus/cx-slots-2.webp"),
  codexFrame: require("../../../assets/menus/cx-frame.webp"),
  textbox: require("../../../assets/menus/cx-textbox.webp"),
  thoughtCard: require("../../../assets/menus/cx-card.webp"),
  titleRibbon: require("../../../assets/menus/cm-title-ribbon.webp"),
  bubble: A.gameScreen.speechBubble,
  popupSmall: require("../../../assets/menus/cm-popup-small.webp"),
  bgShop: require("../../../assets/menus/sh-bg.webp"),
  back: A.icons.arrowBack,
  tile: require("../../../assets/menus/cl-tiles-1.webp"),
  tileSelected: require("../../../assets/menus/cl-tiles-2.webp"),
  tileLocked: require("../../../assets/menus/cl-tiles-3.webp"),
  check: require("../../../assets/menus/cl-check.webp"),
  pedestal: require("../../../assets/menus/cl-pedestal.webp"),
  colPanel: require("../../../assets/menus/cl-panel.webp"),
  tab: require("../../../assets/menus/cl-tabs-1.webp"),
  tabSelected: require("../../../assets/menus/cl-tabs-2.webp"),
  shelf: require("../../../assets/menus/ac-shelf.webp"),
  stall: require("../../../assets/menus/sh-stall.webp"),
  card: require("../../../assets/menus/sh-card.webp"),
  tag: require("../../../assets/menus/sh-tag.webp"),
  buy: require("../../../assets/menus/sh-buy-1.webp"),
  buyOff: require("../../../assets/menus/sh-buy-2.webp"),
  owned: require("../../../assets/menus/sh-owned.webp"),
  popupFrame: stImages.popupFrame,
  giftFrame: require("../../../assets/menus/gf-frame.webp"),
  achPanel: require("../../../assets/menus/ac-panel.webp"),
  acornPill: require("../../../assets/menus/cm-acorn-pill.webp"),
  envelope: require("../../../assets/menus/gf-letter-1.webp"),
  letterPaper: require("../../../assets/menus/gf-letter-2.webp"),
  closeButton: stImages.closeButton,
  greenButton: A.ui.greenButton,
  amberButton: A.ui.amberButton,
  brownButton: A.ui.brownButton,
  // 여우
  foxBase: require("../../../assets/menus/cl-fox-base.webp"),
  foxMedal: require("../../../assets/menus/ac-fox-medal.webp"),
  foxGift: require("../../../assets/menus/gf-fox-open.webp"),
  foxCodex: require("../../../assets/menus/cx-fox.webp"),
  giftClosed: require("../../../assets/menus/gf-box-closed.webp"),
  acorn: require("../../../assets/menus/cm-acorn.webp") as ImageSourcePropType | null,
  lock: require("../../../assets/menus/cm-lock.webp") as ImageSourcePropType | null,
  raccoon: require("../../../assets/menus/sh-raccoon.webp") as ImageSourcePropType | null,
};

/** 원본 비율 (가로 / 세로). 새 그림이 오면 같이 바꾼다 */
export const ASPECT = {
  popupFrame: 1004 / 684,
  greenButton: 290 / 91,
  fox: 0.62,
  foxMedal: 563 / 640,
  foxGift: 624 / 640,
  giftFrame: 926 / 916,
  achPanel: 577 / 851,
  acornPill: 520 / 201,
  envelope: 410 / 304,
  giftClosed: 498 / 520,
  badge: 203 / 243,
  foxBase: 527 / 700,
  pedestal: 700 / 358,
  colPanel: 888 / 687,
  tab: 234 / 300,
  shelf: 921 / 910,
  stall: 821 / 886,
  raccoon: 492 / 600,
  card: 291 / 400,
  tag: 360 / 324,
  buy: 520 / 164,
  book: 1083 / 649,
  ribbon: 86 / 260,
  codexFrame: 700 / 657,
  textbox: 700 / 438,
  thoughtCard: 379 / 520,
  foxCodex: 494 / 520,
  titleRibbon: 700 / 247,
  bubble: 1056 / 374,
  popupSmall: 814 / 642,
};

/**
 * 교환 가게 배경(sh-bg) 속 자리 (배경 그림 좌표 0~1)
 *   counter: 계산대 윗판 ~ 앞면 위쪽 (너구리 아랫몸을 가리는 부분)
 *   raccoon: 너구리 가운데 아래 점 (계산대 윗판 뒤에 숨음) · 높이
 */
export const SHOP_BG = {
  w: 1344,
  h: 756,
  counter: { x0: 0.586, x1: 0.933, y0: 0.6, y1: 0.87 },
  raccoon: { u: 0.78, v: 0.655, h: 0.42 },
};

/** 그림 안쪽 자리 (그림 크기에 대한 비율, 파일을 재서 맞춘 값) */
export const INSET = {
  giftFrame: { x0: 0.15, x1: 0.85, y0: 0.15, y1: 0.86 },
  achPanel: { x0: 0.13, x1: 0.86, y0: 0.09, y1: 0.91 },
  acornPill: { x0: 0.33, x1: 0.93, y0: 0.3, y1: 0.76 },
  colPanel: { x0: 0.1, x1: 0.9, y0: 0.13, y1: 0.875 },
  /** 트로피 선반: 안쪽 가로 범위 + 칸 바닥 3줄 (빨간 받침 앞쪽 끝) */
  shelf: { x0: 0.07, x1: 0.93, floors: [0.447, 0.665, 0.88], rowH: 0.2 },
  /** 진열대: 위 간판 · 안쪽 가로 · 카드 두 줄의 바닥 (계산대 위 · 앞) */
  stall: { sign: { x0: 0.3, x1: 0.7, y0: 0.09, y1: 0.235 }, x0: 0.14, x1: 0.86, floors: [0.735, 0.985], rowH: 0.24 },
  card: { cy: 0.42, art: 0.6 },
  tag: { x0: 0.42, x1: 0.92, y0: 0.35, y1: 0.85 },
  buy: { x0: 0.27, x1: 0.92 },
  /** 펼친 책: 왼쪽 · 오른쪽 페이지 안쪽 */
  book: { left: { x0: 0.07, x1: 0.48 }, right: { x0: 0.52, x1: 0.93 }, y0: 0.05, y1: 0.88 },
  /** 금 액자: 동그라미 안 (가운데 · 지름) + 아래 리본의 글자 자리 */
  codexFrame: { cx: 0.5, cy: 0.447, d: 0.52, name: { x0: 0.24, x1: 0.76, y0: 0.79, y1: 0.9 } },
  thoughtCard: { x0: 0.12, x1: 0.88, y0: 0.24, y1: 0.9 },
  titleRibbon: { x0: 0.2, x1: 0.8, y0: 0.16, y1: 0.58 },
  /** 작은 팝업 틀 (cm-popup-small): 양피지 안쪽 */
  popupSmall: { x0: 0.07, x1: 0.93, y0: 0.09, y1: 0.92 },
};

/** 배지 · 아이템 그림 (id → 그림). 비어 있으면 emoji */
export const ART: Partial<Record<string, ImageSourcePropType>> = {
  // 배지 12개 (ac-badges 시트를 자른 것, catalog 의 ACHIEVEMENTS 순서)
  "badge.firstStep": require("../../../assets/menus/ac-badges-1.webp"),
  "badge.allIslands": require("../../../assets/menus/ac-badges-2.webp"),
  "badge.soloThinker": require("../../../assets/menus/ac-badges-3.webp"),
  "badge.neverGiveUp": require("../../../assets/menus/ac-badges-4.webp"),
  "badge.starCollector": require("../../../assets/menus/ac-badges-5.webp"),
  "badge.cardCollector": require("../../../assets/menus/ac-badges-6.webp"),
  "badge.blockMaster": require("../../../assets/menus/ac-badges-7.webp"),
  "badge.rotateDoctor": require("../../../assets/menus/ac-badges-8.webp"),
  "badge.secretArchitect": require("../../../assets/menus/ac-badges-9.webp"),
  "badge.patternDetective": require("../../../assets/menus/ac-badges-10.webp"),
  "badge.balanceMaster": require("../../../assets/menus/ac-badges-11.webp"),
  "badge.greatExplorer": require("../../../assets/menus/ac-badges-12.webp"),
  // 잠긴 배지 (은회색으로 바랜 것)
  "badge.firstStep.locked": require("../../../assets/menus/ac-badges-1-locked.webp"),
  "badge.allIslands.locked": require("../../../assets/menus/ac-badges-2-locked.webp"),
  "badge.soloThinker.locked": require("../../../assets/menus/ac-badges-3-locked.webp"),
  "badge.neverGiveUp.locked": require("../../../assets/menus/ac-badges-4-locked.webp"),
  "badge.starCollector.locked": require("../../../assets/menus/ac-badges-5-locked.webp"),
  "badge.cardCollector.locked": require("../../../assets/menus/ac-badges-6-locked.webp"),
  "badge.blockMaster.locked": require("../../../assets/menus/ac-badges-7-locked.webp"),
  "badge.rotateDoctor.locked": require("../../../assets/menus/ac-badges-8-locked.webp"),
  "badge.secretArchitect.locked": require("../../../assets/menus/ac-badges-9-locked.webp"),
  "badge.patternDetective.locked": require("../../../assets/menus/ac-badges-10-locked.webp"),
  "badge.balanceMaster.locked": require("../../../assets/menus/ac-badges-11-locked.webp"),
  "badge.greatExplorer.locked": require("../../../assets/menus/ac-badges-12-locked.webp"),
  // 꾸미기 아이템 (it-* 시트를 자른 것)
  "item.leafHat": require("../../../assets/menus/it-hats-1.webp"),
  "item.pirateHat": require("../../../assets/menus/it-hats-2.webp"),
  "item.flowerCrown": require("../../../assets/menus/it-hats-3.webp"),
  "item.pithHelmet": require("../../../assets/menus/it-hats-4.webp"),
  "item.beanie": require("../../../assets/menus/it-hats-5.webp"),
  "item.wizardHat": require("../../../assets/menus/it-hats-6.webp"),
  "item.crown": require("../../../assets/menus/it-hats-7.webp"),
  "item.redScarf": require("../../../assets/menus/it-neck-1.webp"),
  "item.starCape": require("../../../assets/menus/it-neck-2.webp"),
  "item.yellowScarf": require("../../../assets/menus/it-neck-3.webp"),
  "item.bowTie": require("../../../assets/menus/it-neck-4.webp"),
  "item.flowerLei": require("../../../assets/menus/it-neck-5.webp"),
  "item.brownPack": require("../../../assets/menus/it-bags-1.webp"),
  "item.bluePack": require("../../../assets/menus/it-bags-2.webp"),
  "item.starSatchel": require("../../../assets/menus/it-bags-3.webp"),
  "item.acornBag": require("../../../assets/menus/it-bags-4.webp"),
  "item.roundGlasses": require("../../../assets/menus/it-glasses-1.webp"),
  "item.starShades": require("../../../assets/menus/it-glasses-2.webp"),
  "item.heartGlasses": require("../../../assets/menus/it-glasses-3.webp"),
  "item.goggles": require("../../../assets/menus/it-glasses-4.webp"),
  // 색 바꾼 버전 (scripts/assets/recolor_items.py)
  "item.mapleHat": require("../../../assets/menus/it-x-mapleHat.webp"),
  "item.blueBandana": require("../../../assets/menus/it-x-blueBandana.webp"),
  "item.purpleBandana": require("../../../assets/menus/it-x-purpleBandana.webp"),
  "item.goldBandana": require("../../../assets/menus/it-x-goldBandana.webp"),
  "item.pinkScarf": require("../../../assets/menus/it-x-pinkScarf.webp"),
  "item.mintScarf": require("../../../assets/menus/it-x-mintScarf.webp"),
  "item.blueBowTie": require("../../../assets/menus/it-x-blueBowTie.webp"),
  "item.greenPack": require("../../../assets/menus/it-x-greenPack.webp"),
  "item.pinkPack": require("../../../assets/menus/it-x-pinkPack.webp"),
  "item.blueStarShades": require("../../../assets/menus/it-x-blueStarShades.webp"),
  // 2차 입고 새 물건 (it-new 시트를 자른 것)
  "item.blockHelmet": require("../../../assets/menus/it-new-1.webp"),
  "item.blockPack": require("../../../assets/menus/it-new-2.webp"),
  "item.propellerCap": require("../../../assets/menus/it-new-3.webp"),
  "item.blueprintScarf": require("../../../assets/menus/it-new-4.webp"),
  "item.gemGlasses": require("../../../assets/menus/it-new-5.webp"),
  "item.gearPack": require("../../../assets/menus/it-new-6.webp"),
  "item.beanNecklace": require("../../../assets/menus/it-new-7.webp"),
  "item.beanPouch": require("../../../assets/menus/it-new-8.webp"),
  // 입은 모양 층 (scripts/assets/extract_wear.py 로 만든 것, 여우 그림과 같은 크기 · 같은 자리)
  "wear.redScarf": require("../../../assets/menus/wear-redScarf.webp"),
  "wear.brownPack": require("../../../assets/menus/wear-brownPack.webp"),
  "wear.leafHat": require("../../../assets/menus/wear-leafHat.webp"),
  "wear.pirateHat": require("../../../assets/menus/wear-pirateHat.webp"),
  "wear.flowerCrown": require("../../../assets/menus/wear-flowerCrown.webp"),
  "wear.pithHelmet": require("../../../assets/menus/wear-pithHelmet.webp"),
  "wear.beanie": require("../../../assets/menus/wear-beanie.webp"),
  "wear.wizardHat": require("../../../assets/menus/wear-wizardHat.webp"),
  "wear.crown": require("../../../assets/menus/wear-crown.webp"),
  "wear.starCape": require("../../../assets/menus/wear-starCape.webp"),
  "wear.yellowScarf": require("../../../assets/menus/wear-yellowScarf.webp"),
  "wear.bowTie": require("../../../assets/menus/wear-bowTie.webp"),
  "wear.flowerLei": require("../../../assets/menus/wear-flowerLei.webp"),
  "wear.bluePack": require("../../../assets/menus/wear-bluePack.webp"),
  "wear.starSatchel": require("../../../assets/menus/wear-starSatchel.webp"),
  "wear.acornBag": require("../../../assets/menus/wear-acornBag.webp"),
  "wear.roundGlasses": require("../../../assets/menus/wear-roundGlasses.webp"),
  "wear.starShades": require("../../../assets/menus/wear-starShades.webp"),
  "wear.heartGlasses": require("../../../assets/menus/wear-heartGlasses.webp"),
  "wear.goggles": require("../../../assets/menus/wear-goggles.webp"),
  "wear.mapleHat": require("../../../assets/menus/wear-mapleHat.webp"),
  "wear.blueBandana": require("../../../assets/menus/wear-blueBandana.webp"),
  "wear.purpleBandana": require("../../../assets/menus/wear-purpleBandana.webp"),
  "wear.goldBandana": require("../../../assets/menus/wear-goldBandana.webp"),
  "wear.pinkScarf": require("../../../assets/menus/wear-pinkScarf.webp"),
  "wear.mintScarf": require("../../../assets/menus/wear-mintScarf.webp"),
  "wear.blueBowTie": require("../../../assets/menus/wear-blueBowTie.webp"),
  "wear.greenPack": require("../../../assets/menus/wear-greenPack.webp"),
  "wear.pinkPack": require("../../../assets/menus/wear-pinkPack.webp"),
  "wear.blueStarShades": require("../../../assets/menus/wear-blueStarShades.webp"),
  "wear.blockHelmet": require("../../../assets/menus/wear-blockHelmet.webp"),
  "wear.blockPack": require("../../../assets/menus/wear-blockPack.webp"),
  "wear.propellerCap": require("../../../assets/menus/wear-propellerCap.webp"),
  "wear.blueprintScarf": require("../../../assets/menus/wear-blueprintScarf.webp"),
  "wear.gemGlasses": require("../../../assets/menus/wear-gemGlasses.webp"),
  "wear.gearPack": require("../../../assets/menus/wear-gearPack.webp"),
  "wear.beanNecklace": require("../../../assets/menus/wear-beanNecklace.webp"),
  "wear.beanPouch": require("../../../assets/menus/wear-beanPouch.webp"),
  // 섬 친구 (fr-<섬> 시트를 자른 것)
  "friend.squirrel": require("../../../assets/menus/fr-blockBuilder-1.webp"),
  "friend.turtle": require("../../../assets/menus/fr-blockBuilder-2.webp"),
  "friend.snail": require("../../../assets/menus/fr-rotateLab-1.webp"),
  "friend.pinwheelBird": require("../../../assets/menus/fr-rotateLab-2.webp"),
  "friend.mole": require("../../../assets/menus/fr-secretArchitect-1.webp"),
  "friend.owl": require("../../../assets/menus/fr-secretArchitect-2.webp"),
  "friend.chameleon": require("../../../assets/menus/fr-patternMachine-1.webp"),
  "friend.bee": require("../../../assets/menus/fr-patternMachine-2.webp"),
  "friend.penguin": require("../../../assets/menus/fr-balanceLab-1.webp"),
  "friend.hamster": require("../../../assets/menus/fr-balanceLab-2.webp"),
  // 퍼즐 테마
  "theme.animalBeans": require("../../../assets/menus/sh-themes-1.webp"),
  "theme.sparkleGems": require("../../../assets/menus/sh-themes-2.webp"),
  "theme.colorBlocks": require("../../../assets/menus/sh-themes-3.webp"),
  // 도감 책갈피 (보석 · 콩 · 섬 친구 · 생각 카드)
  "codexTab.gems": require("../../../assets/menus/cx-ribbons-1.webp"),
  "codexTab.beans": require("../../../assets/menus/cx-ribbons-2.webp"),
  "codexTab.critters": require("../../../assets/menus/cx-ribbons-3.webp"),
  "codexTab.cards": require("../../../assets/menus/cx-ribbons-4.webp"),
  // 컬렉션 탭 아이콘 (모자 · 목 · 가방 · 안경)
  "tab.hat": require("../../../assets/menus/cl-tab-icons-1.webp"),
  "tab.neck": require("../../../assets/menus/cl-tab-icons-2.webp"),
  "tab.bag": require("../../../assets/menus/cl-tab-icons-3.webp"),
  "tab.glasses": require("../../../assets/menus/cl-tab-icons-4.webp"),
};

/** 미리 불러 둘 그림 (App.tsx 의 preload 목록에 넣는다) */
export const menuPreload: ImageSourcePropType[] = [
  ...Object.values(UI).filter((v): v is ImageSourcePropType => v != null),
  ...Object.values(ART).filter((v): v is ImageSourcePropType => v != null),
];

/** 도감 항목 그림: 보석 · 콩은 이미 있는 게임 그림을 쓴다 */
export function codexArt(id: string): ImageSourcePropType | undefined {
  if (ART[id]) return ART[id];
  const e = CODEX_BY_ID[id];
  if (e?.gem) return GEM_IMAGES[e.gem[0]]?.[e.gem[1]];
  if (e?.bean) return BEAN_IMAGES[e.bean];
  return undefined;
}

/**
 * 여우 위 아이템 자리 (여우 그림 상자에 대한 비율).
 * cl-fox-base 가 오면 그 그림에 맞게 다시 맞춘다.
 */
/** cx · cy: 아이템 가운데 (여우 그림 비율), w: 아이템 폭 (여우 그림 폭 비율) — cl-fox-base 에 맞춘 값 */
export const WEAR_ANCHORS = {
  hat: { cx: 0.56, cy: 0.12, w: 0.56 },
  glasses: { cx: 0.69, cy: 0.355, w: 0.36 },
  neck: { cx: 0.56, cy: 0.585, w: 0.3 },
  bag: { cx: 0.3, cy: 0.6, w: 0.44 },
} as const;

/** 오두막 방 안 자리 (방 영역에 대한 비율) */
/*
 * 집 꾸미기는 뺐다 (2026-12-16). 집 물건 그림(it-home-1~8)은 assets/menus 에 남겨 두었다 — 나중에 "여우 오두막"을 따로 만들면 다시 쓴다.
 */
