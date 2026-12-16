import { Jua_400Regular } from "@expo-google-fonts/jua";

import type { LanguageCode } from "./languages";

/**
 * 언어별 귀여운 글꼴 (모두 OFL 무료 글꼴 — assets/fonts/README.md)
 *  - 한국어: Jua
 *  - 라틴 문자 언어 + 힌디 · 마라티 · 네팔어: Baloo 2 Bold
 *  - 간체 · 오어: ZCOOL KuaiLe /  번체 · 광둥어: Chiron GoRound TC Bold
 *  - 아랍 문자 언어: Baloo Bhaijaan 2 Bold
 *  - 나머지(일본어 · 그리스어 · 러시아어 · 벵골어 · 타밀어 · 텔루구어 · 태국어 · 하우사어): 휴대폰 기본 글꼴
 * 글꼴에 없는 글자는 휴대폰 기본 글꼴로 자동으로 대신 보인다.
 */
export const FONT_FILES = {
  "TW-Ko": Jua_400Regular,
  "TW-Latin": require("../../assets/fonts/Baloo2-Bold.ttf"),
  "TW-ZhHans": require("../../assets/fonts/ZCOOLKuaiLe-Regular.ttf"),
  "TW-ZhHant": require("../../assets/fonts/ChironGoRoundTC-Bold-subset.ttf"),
  "TW-Arabic": require("../../assets/fonts/BalooBhaijaan2-Bold.ttf"),
} as const;

export type FontFamily = keyof typeof FONT_FILES;

const BY_LANG: Partial<Record<LanguageCode, FontFamily>> = {
  ko: "TW-Ko",
  en: "TW-Latin",
  es: "TW-Latin",
  fr: "TW-Latin",
  de: "TW-Latin",
  it: "TW-Latin",
  pt: "TW-Latin",
  nl: "TW-Latin",
  sv: "TW-Latin",
  pl: "TW-Latin",
  ro: "TW-Latin",
  tr: "TW-Latin",
  id: "TW-Latin",
  ms: "TW-Latin",
  tl: "TW-Latin",
  sw: "TW-Latin",
  pcm: "TW-Latin",
  vi: "TW-Latin",
  hi: "TW-Latin",
  mr: "TW-Latin",
  ne: "TW-Latin",
  "zh-Hans": "TW-ZhHans",
  wuu: "TW-ZhHans",
  "zh-Hant": "TW-ZhHant",
  yue: "TW-ZhHant",
  ar: "TW-Arabic",
  arz: "TW-Arabic",
  "fa-IR": "TW-Arabic",
  ur: "TW-Arabic",
  pnb: "TW-Arabic",
};

let fontsReady = false;
export const markFontsReady = (ok: boolean) => {
  fontsReady = ok;
};

/** 이 언어에 쓸 글꼴 이름 (없으면 기본 글꼴) */
export function fontFamilyFor(code: LanguageCode): FontFamily | undefined {
  return fontsReady ? BY_LANG[code] : undefined;
}
