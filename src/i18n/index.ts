import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { DEFAULT_LANGUAGE, isRtlLanguage, LANGUAGES, matchLanguage, type LanguageCode } from "./languages";
import { DICTIONARIES } from "./locales";
import { ko, type TranslationKey as CoreKey } from "./locales/ko";
import { MENU_DICTIONARIES, koMenus, type MenuKey } from "./locales/menus";

export { LANGUAGES, type LanguageCode } from "./languages";
/** 기본 글자(38개 언어) + 메뉴 글자(한국어 · 영어, 나머지는 영어로) */
export type TranslationKey = CoreKey | MenuKey;

/**
 * 다국어
 *  - t("home.next") / t("common.stars", { n: 3 })
 *  - 화면은 useLanguage() 를 한 번 불러 두면 언어가 바뀔 때 다시 그려진다.
 *  - 고른 언어는 저장되고, 처음 켤 때는 기기 언어를 따른다 (없으면 영어).
 *  - 사전에 빠진 말은 영어 → 한국어 순으로 대신 보여 준다.
 */

const STORAGE_KEY = "@thinky_world/language_v1";

let current: LanguageCode = detectDeviceLanguage() ?? DEFAULT_LANGUAGE;
const listeners = new Set<() => void>();

function detectDeviceLanguage(): LanguageCode | null {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    return matchLanguage(locale);
  } catch {
    return null;
  }
}

/** 앱 시작 때 한 번: 저장된 언어를 불러온다 */
export async function initLanguage(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGES.some((l) => l.code === saved)) setCurrent(saved as LanguageCode);
  } catch {
    // 저장소를 못 읽으면 기기 언어 그대로
  }
}

function setCurrent(code: LanguageCode) {
  if (code === current) return;
  current = code;
  listeners.forEach((fn) => fn());
}

export async function setLanguage(code: LanguageCode): Promise<void> {
  setCurrent(code);
  try {
    await AsyncStorage.setItem(STORAGE_KEY, code);
  } catch {
    // 저장 실패해도 이번 실행에서는 바뀐 언어로
  }
}

export const getLanguage = () => current;
export const isRTL = () => isRtlLanguage(current);

/** 언어가 바뀌면 다시 그려지게 하는 훅 (현재 언어 코드를 돌려준다) */
export function useLanguage(): LanguageCode {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => current,
    () => current,
  );
}

export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  const core = key as CoreKey;
  const menu = key as MenuKey;
  const text =
    DICTIONARIES[current]?.[core] ??
    MENU_DICTIONARIES[current]?.[menu] ??
    DICTIONARIES.en[core] ??
    MENU_DICTIONARIES.en?.[menu] ??
    ko[core] ??
    koMenus[menu] ??
    key;
  if (!params) return text;
  // RTL 문장 안의 영어 게임 이름 · 숫자가 앞뒤로 튀지 않게 양방향 격리(FSI … PDI)로 감싼다
  const wrap = isRTL() ? (v: string) => `\u2068${v}\u2069` : (v: string) => v;
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in params ? wrap(String(params[name])) : m));
}

/**
 * 왼쪽 정렬로 쓰던 글자에 붙인다: RTL 언어면 오른쪽 정렬 + 오른→왼 글줄.
 * (가운데 정렬 글자는 그대로 두면 된다)
 */
export const textDirectionStyle = () =>
  isRTL()
    ? ({ writingDirection: "rtl", textAlign: "right" } as const)
    : ({ writingDirection: "ltr", textAlign: "left" } as const);
