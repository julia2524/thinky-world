import { AppState } from "react-native";
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";

import type { GameId } from "../design-system";

/**
 * 배경음악 (BGM)
 *
 *  - 화면마다 곡 하나. 곡이 바뀌면 앞 곡은 천천히 줄고(fade out) 새 곡은 0에서 천천히 커진다(fade in).
 *  - 같은 곡이 이어지는 화면(설정 등)에서는 끊지 않고 계속 튼다.
 *  - 앱이 뒤로 가면 줄이며 멈추고, 돌아오면 다시 키운다.
 *  - 설정의 "배경음악"을 끄면 줄이며 멈춘다.
 *
 * 곡 파일은 assets/sounds/bgm/ (원본은 assets/sounds/ 에 그대로: 앞뒤 무음을 자르고 소리 크기를 맞춘 사본)
 */

export type BgmTrack = "home" | "mapA" | "mapB" | `game.${GameId}` | "achievements" | "codex" | "collection" | "shop";

const FILES: Record<BgmTrack, number> = {
  home: require("../../assets/sounds/bgm/home.mp3"),
  mapA: require("../../assets/sounds/bgm/map-a.mp3"),
  mapB: require("../../assets/sounds/bgm/map-b.mp3"),
  // 게임마다 다른 곡
  "game.blockBuilder": require("../../assets/sounds/bgm/game-blockBuilder.mp3"),
  "game.rotateLab": require("../../assets/sounds/bgm/game-rotateLab.mp3"),
  "game.secretArchitect": require("../../assets/sounds/bgm/game-secretArchitect.mp3"),
  "game.patternMachine": require("../../assets/sounds/bgm/game-patternMachine.mp3"),
  "game.balanceLab": require("../../assets/sounds/bgm/game-balanceLab.mp3"),
  achievements: require("../../assets/sounds/bgm/achievements.mp3"),
  codex: require("../../assets/sounds/bgm/codex.mp3"),
  collection: require("../../assets/sounds/bgm/collection.mp3"),
  shop: require("../../assets/sounds/bgm/shop.mp3"),
};

/** 전체 음량 (곡끼리는 이미 같은 크기로 맞춰 둠). 효과음보다 뒤에 깔리도록 살짝 낮게 */
const MASTER = 0.55;
const FADE_IN_MS = 1200;
const FADE_OUT_MS = 700;
const STEP_MS = 40;

/** 스테이지 맵 곡: 섬마다 번갈아 (블록·비밀건축가·균형 = A, 회전·패턴 = B) */
const MAP_TRACK: Record<GameId, BgmTrack> = {
  blockBuilder: "mapA",
  rotateLab: "mapB",
  secretArchitect: "mapA",
  patternMachine: "mapB",
  balanceLab: "mapA",
};

/** 화면 이름 → 곡. 목록에 없는 화면(설정)은 듣던 곡을 그대로 */
export function trackForRoute(name: string, params?: { gameId?: GameId }): BgmTrack | null {
  switch (name) {
    case "MainWorld":
      return "home";
    case "StageMap":
      return params?.gameId ? MAP_TRACK[params.gameId] : "mapA";
    case "Game":
      return params?.gameId ? `game.${params.gameId}` : null;
    case "Achievements":
      return "achievements";
    case "Encyclopedia":
      return "codex";
    case "Collection":
      return "collection";
    case "Shop":
      return "shop";
    default:
      return null;
  }
}

type Voice = { track: BgmTrack; player: AudioPlayer; timer: ReturnType<typeof setInterval> | null; level: number };

let enabled = true;
let active = AppState.currentState === "active";
let wanted: BgmTrack | null = null;
let voice: Voice | null = null;
let modeSet = false;

function stopTimer(v: Voice) {
  if (v.timer) clearInterval(v.timer);
  v.timer = null;
}

/** v 의 음량을 to 까지 ms 동안 천천히 바꾸고, 끝나면 done */
function fade(v: Voice, to: number, ms: number, done?: () => void) {
  stopTimer(v);
  const from = v.level;
  const steps = Math.max(1, Math.round(ms / STEP_MS));
  let i = 0;
  v.timer = setInterval(() => {
    i += 1;
    const k = i / steps;
    // 귀에 자연스럽게: 커질 때는 천천히 시작, 줄 때는 천천히 끝
    const e = to > from ? k * k : 1 - (1 - k) * (1 - k);
    v.level = from + (to - from) * Math.min(1, e);
    try {
      v.player.volume = v.level * MASTER;
    } catch {
      // 이미 정리된 플레이어
    }
    if (i >= steps) {
      stopTimer(v);
      done?.();
    }
  }, STEP_MS);
}

function release(v: Voice, now = false) {
  const end = () => {
    stopTimer(v);
    try {
      v.player.pause();
      v.player.remove();
    } catch {
      // 무시
    }
  };
  // 앱이 뒤로 가면 JS 타이머가 멈출 수 있어서 바로 끈다 (돌아오면 다시 fade in)
  if (now) end();
  else fade(v, 0, FADE_OUT_MS, end);
}

function start(track: BgmTrack) {
  if (!modeSet) {
    modeSet = true;
    // 무음 모드에서는 소리 안 남 · 다른 앱 음악이 있으면 같이 섞이지 않고 우리 곡이 이어받음
    void setAudioModeAsync({ playsInSilentMode: false, shouldPlayInBackground: false }).catch(() => {});
  }
  try {
    const player = createAudioPlayer(FILES[track]);
    player.loop = true;
    player.volume = 0;
    player.play();
    const v: Voice = { track, player, timer: null, level: 0 };
    voice = v;
    fade(v, 1, FADE_IN_MS);
  } catch (e) {
    console.warn("[BGM]", e);
    voice = null;
  }
}

/** 지금 상태(켜짐 · 앱이 앞 · 원하는 곡)에 맞게 맞춘다 */
function sync() {
  const target = enabled && active ? wanted : null;
  if (voice && voice.track === target) {
    // 같은 곡: 줄어들던 중이면 다시 키움
    if (voice.level < 1) fade(voice, 1, FADE_IN_MS);
    return;
  }
  if (voice) {
    release(voice, !active);
    voice = null;
  }
  if (target) start(target);
}

/** 화면이 바뀔 때. null 이면 듣던 곡 유지 */
export function playBgm(track: BgmTrack | null) {
  if (track === null || track === wanted) return;
  wanted = track;
  sync();
}

/** 설정의 배경음악 켜기/끄기 */
export function setMusicEnabled(on: boolean) {
  if (enabled === on) return;
  enabled = on;
  sync();
}

AppState.addEventListener("change", (state) => {
  const now = state === "active";
  if (now === active) return;
  active = now;
  sync();
});
