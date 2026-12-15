/**
 * 지원 언어 38개.
 * - code: 사전 파일 이름 · 저장 값
 * - nativeName: 언어 선택 화면에 그 언어 글자로 보여 줌
 * - rtl: 오른쪽에서 왼쪽으로 쓰는 글자 (화면 배치는 뒤집지 않고 글줄 방향만 바꾼다)
 */
export const LANGUAGES = [
  { code: "ar", nativeName: "العربية", englishName: "Arabic", rtl: true },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali", rtl: false },
  { code: "zh-Hans", nativeName: "简体中文", englishName: "Chinese (Simplified)", rtl: false },
  { code: "zh-Hant", nativeName: "繁體中文", englishName: "Chinese (Traditional)", rtl: false },
  { code: "nl", nativeName: "Nederlands", englishName: "Dutch", rtl: false },
  { code: "arz", nativeName: "العربية المصرية", englishName: "Egyptian Arabic", rtl: true },
  { code: "en", nativeName: "English", englishName: "English", rtl: false },
  { code: "fr", nativeName: "Français", englishName: "French", rtl: false },
  { code: "de", nativeName: "Deutsch", englishName: "German", rtl: false },
  { code: "el", nativeName: "Ελληνικά", englishName: "Greek", rtl: false },
  { code: "ha", nativeName: "Hausa", englishName: "Hausa", rtl: false },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", rtl: false },
  { code: "id", nativeName: "Bahasa Indonesia", englishName: "Indonesian", rtl: false },
  { code: "it", nativeName: "Italiano", englishName: "Italian", rtl: false },
  { code: "ja", nativeName: "日本語", englishName: "Japanese", rtl: false },
  { code: "ko", nativeName: "한국어", englishName: "Korean", rtl: false },
  { code: "ms", nativeName: "Bahasa Melayu", englishName: "Malay", rtl: false },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi", rtl: false },
  { code: "ne", nativeName: "नेपाली", englishName: "Nepali", rtl: false },
  { code: "pcm", nativeName: "Naijá", englishName: "Nigerian Pidgin", rtl: false },
  { code: "fa-IR", nativeName: "فارسی", englishName: "Persian (Iran)", rtl: true },
  { code: "pl", nativeName: "Polski", englishName: "Polish", rtl: false },
  { code: "pt", nativeName: "Português", englishName: "Portuguese", rtl: false },
  { code: "ro", nativeName: "Română", englishName: "Romanian", rtl: false },
  { code: "ru", nativeName: "Русский", englishName: "Russian", rtl: false },
  { code: "es", nativeName: "Español", englishName: "Spanish", rtl: false },
  { code: "sw", nativeName: "Kiswahili", englishName: "Swahili", rtl: false },
  { code: "sv", nativeName: "Svenska", englishName: "Swedish", rtl: false },
  { code: "tl", nativeName: "Tagalog", englishName: "Tagalog", rtl: false },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil", rtl: false },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu", rtl: false },
  { code: "th", nativeName: "ไทย", englishName: "Thai", rtl: false },
  { code: "tr", nativeName: "Türkçe", englishName: "Turkish", rtl: false },
  { code: "ur", nativeName: "اردو", englishName: "Urdu", rtl: true },
  { code: "vi", nativeName: "Tiếng Việt", englishName: "Vietnamese", rtl: false },
  { code: "pnb", nativeName: "پنجابی", englishName: "Western Punjabi", rtl: true },
  { code: "wuu", nativeName: "吴语（上海话）", englishName: "Wu Chinese (Shanghainese)", rtl: false },
  { code: "yue", nativeName: "粵語", englishName: "Yue Chinese (Cantonese)", rtl: false },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANGUAGE: LanguageCode = "en";

export const isRtlLanguage = (code: LanguageCode) => LANGUAGES.find((l) => l.code === code)?.rtl ?? false;

/**
 * 기기 언어(BCP-47, 예: "zh-TW", "pt-BR", "fa-IR") → 지원 언어 코드.
 * 맞는 게 없으면 null.
 */
export function matchLanguage(tag: string | undefined | null): LanguageCode | null {
  if (!tag) return null;
  const norm = tag.replace("_", "-");
  const [lang, ...rest] = norm.split("-");
  const l = lang.toLowerCase();
  const parts = rest.map((p) => p.toLowerCase());
  if (l === "zh") {
    if (parts.includes("hant") || parts.some((p) => ["tw", "hk", "mo"].includes(p))) return "zh-Hant";
    return "zh-Hans";
  }
  if (l === "fa") return "fa-IR";
  if (l === "fil") return "tl";
  if (l === "in") return "id";
  const hit = LANGUAGES.find((x) => x.code.toLowerCase() === l);
  return hit ? hit.code : null;
}
