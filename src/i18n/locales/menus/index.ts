import type { LanguageCode } from "../../languages";
import { koMenus, type MenuDictionary } from "./ko";
import { enMenus } from "./en";

/** 메뉴 글자 사전. 아직 없는 언어는 영어 → 한국어 순서로 보인다. */
export const MENU_DICTIONARIES: Partial<Record<LanguageCode, MenuDictionary>> = {
  ko: koMenus,
  en: enMenus,
};

export { koMenus };
export type { MenuKey } from "./ko";
