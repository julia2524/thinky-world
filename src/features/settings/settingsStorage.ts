import AsyncStorage from "@react-native-async-storage/async-storage";

import { setHapticsEnabled } from "../../utils/haptics";
import { setMusicEnabled } from "../../services/bgm";
import { setSoundEnabled } from "../../services/sfx";

/** 아이가 켜고 끄는 설정 (배경음악 → services/bgm, 효과음 → services/sfx) */
export type AppSettings = {
  music: boolean;
  sound: boolean;
  haptics: boolean;
};

const STORAGE_KEY = "@thinky_world/settings_v1";
const DEFAULTS: AppSettings = { music: true, sound: true, haptics: true };

let current: AppSettings = { ...DEFAULTS };

export const getSettings = () => current;

/** 앱 시작 때 한 번 */
export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) current = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    current = { ...DEFAULTS };
  }
  setHapticsEnabled(current.haptics);
  setMusicEnabled(current.music);
  setSoundEnabled(current.sound);
  return current;
}

export async function updateSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  current = { ...current, ...patch };
  setHapticsEnabled(current.haptics);
  setMusicEnabled(current.music);
  setSoundEnabled(current.sound);
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // 저장 실패해도 이번 실행에서는 적용
  }
  return current;
}
