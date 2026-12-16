import type { LanguageCode } from "../../languages";
import { koMenus, type MenuDictionary } from "./ko";
import { enMenus } from "./en";
import { arMenus } from "./ar";
import { arzMenus } from "./arz";
import { bnMenus } from "./bn";
import { deMenus } from "./de";
import { elMenus } from "./el";
import { esMenus } from "./es";
import { fa_IRMenus } from "./fa-IR";
import { frMenus } from "./fr";
import { haMenus } from "./ha";
import { hiMenus } from "./hi";
import { idMenus } from "./id";
import { itMenus } from "./it";
import { jaMenus } from "./ja";
import { mrMenus } from "./mr";
import { msMenus } from "./ms";
import { neMenus } from "./ne";
import { nlMenus } from "./nl";
import { pcmMenus } from "./pcm";
import { plMenus } from "./pl";
import { pnbMenus } from "./pnb";
import { ptMenus } from "./pt";
import { roMenus } from "./ro";
import { ruMenus } from "./ru";
import { svMenus } from "./sv";
import { swMenus } from "./sw";
import { taMenus } from "./ta";
import { teMenus } from "./te";
import { thMenus } from "./th";
import { tlMenus } from "./tl";
import { trMenus } from "./tr";
import { urMenus } from "./ur";
import { viMenus } from "./vi";
import { wuuMenus } from "./wuu";
import { yueMenus } from "./yue";
import { zh_HansMenus } from "./zh-Hans";
import { zh_HantMenus } from "./zh-Hant";

/** 메뉴 글자 사전 (38개 언어). 빠진 키는 영어 → 한국어 순서로 보인다. */
export const MENU_DICTIONARIES: Partial<Record<LanguageCode, MenuDictionary>> = {
  ko: koMenus,
  en: enMenus,
  ar: arMenus,
  arz: arzMenus,
  bn: bnMenus,
  de: deMenus,
  el: elMenus,
  es: esMenus,
  "fa-IR": fa_IRMenus,
  fr: frMenus,
  ha: haMenus,
  hi: hiMenus,
  id: idMenus,
  it: itMenus,
  ja: jaMenus,
  mr: mrMenus,
  ms: msMenus,
  ne: neMenus,
  nl: nlMenus,
  pcm: pcmMenus,
  pl: plMenus,
  pnb: pnbMenus,
  pt: ptMenus,
  ro: roMenus,
  ru: ruMenus,
  sv: svMenus,
  sw: swMenus,
  ta: taMenus,
  te: teMenus,
  th: thMenus,
  tl: tlMenus,
  tr: trMenus,
  ur: urMenus,
  vi: viMenus,
  wuu: wuuMenus,
  yue: yueMenus,
  "zh-Hans": zh_HansMenus,
  "zh-Hant": zh_HantMenus,
};

export { koMenus };
export type { MenuKey } from "./ko";
