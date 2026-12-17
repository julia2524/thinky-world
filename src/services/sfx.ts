import { createAudioPlayer, type AudioPlayer } from "expo-audio";

/**
 * 효과음 (SFX)
 *
 *  - 파일은 assets/sounds/fx/ (원본은 assets/sounds/sfx/: 앞뒤 무음을 자르고 크기를 맞춘 사본)
 *  - 앱 시작 때 모두 미리 불러 둬서 누르는 순간 바로 난다
 *  - 같은 소리를 아주 빠르게 연타하면 한 번만 (THROTTLE_MS)
 *  - 버튼 · 놓기 같은 자주 나는 소리는 높이를 아주 조금씩 바꿔서 기계적으로 들리지 않게
 *  - 설정의 "효과음"을 끄면 조용
 *
 * 아직 파일이 없는 소리는 FALLBACK 의 소리로 대신 (그것도 없으면 조용).
 */

export type SfxName =
  | "tap"
  | "pick"
  | "place"
  | "rotate"
  | "correct"
  | "wrong"
  | "clear"
  | "star"
  | "acorn"
  | "popup"
  | "gift"
  | "achieve"
  | "friend"
  | "exchange"
  | "wear"
  | "lever"
  | "slide"
  | "seesaw"
  | "machine";

/** 파일이 생기면 여기에 한 줄 추가 */
const FILES: Partial<Record<SfxName, number>> = {
  tap: require("../../assets/sounds/fx/tap.mp3"),
  pick: require("../../assets/sounds/fx/pick.mp3"),
  place: require("../../assets/sounds/fx/place.mp3"),
  rotate: require("../../assets/sounds/fx/rotate.mp3"),
  correct: require("../../assets/sounds/fx/correct.mp3"),
  clear: require("../../assets/sounds/fx/clear.mp3"),
  star: require("../../assets/sounds/fx/star.mp3"),
  acorn: require("../../assets/sounds/fx/acorn.mp3"),
  popup: require("../../assets/sounds/fx/popup.mp3"),
  achieve: require("../../assets/sounds/fx/achieve.mp3"),
  exchange: require("../../assets/sounds/fx/exchange.mp3"),
  wear: require("../../assets/sounds/fx/wear.mp3"),
  lever: require("../../assets/sounds/fx/lever.mp3"),
  slide: require("../../assets/sounds/fx/slide.mp3"),
  wrong: require("../../assets/sounds/fx/wrong.mp3"),
  friend: require("../../assets/sounds/fx/friend.mp3"),
  gift: require("../../assets/sounds/fx/gift.mp3"),
  seesaw: require("../../assets/sounds/fx/seesaw.mp3"),
  // 직접 만든 소리 (나무 톱니 "찰-칵" + 작은 띵 합성)
  machine: require("../../assets/sounds/fx/machine.mp3"),
};

/** 파일이 없을 때 대신 낼 소리 */
const FALLBACK: Partial<Record<SfxName, SfxName>> = {};

/** 소리별 크기 (파일끼리는 이미 비슷하게 맞춤). 자주 나는 소리는 작게, 칭찬은 크게 */
const VOLUME: Partial<Record<SfxName, number>> = {
  tap: 0.45,
  pick: 0.55,
  place: 0.6,
  rotate: 0.5,
  slide: 0.55,
  popup: 0.6,
  wrong: 0.55,
  machine: 0.9,
  seesaw: 0.7,
  wear: 0.25, // 옷 갈아입기 "쫘라란": 자주 듣는 소리라 작게
};

/** 높이를 살짝 흔드는 소리 (±4%) */
const VARY: ReadonlySet<SfxName> = new Set([
  "tap",
  "pick",
  "place",
  "rotate",
  "slide",
]);

/** 겹쳐 울릴 수 있게 소리마다 플레이어를 몇 개 (연달아 놓기 · 별 세 개) */
const VOICES: Partial<Record<SfxName, number>> = {
  place: 2,
  pick: 2,
  star: 3,
  tap: 2,
};

const THROTTLE_MS = 45;

let enabled = true;
const pool = new Map<
  SfxName,
  { players: AudioPlayer[]; next: number; last: number }
>();

function resolve(name: SfxName): SfxName | null {
  if (FILES[name] != null) return name;
  const alt = FALLBACK[name];
  return alt && FILES[alt] != null ? alt : null;
}

function voicesOf(name: SfxName) {
  let v = pool.get(name);
  if (!v) {
    const src = FILES[name]!;
    const players = Array.from({ length: VOICES[name] ?? 1 }, () => {
      const p = createAudioPlayer(src);
      p.shouldCorrectPitch = false; // 빠르기를 바꾸면 높이도 같이 바뀌게
      return p;
    });
    v = { players, next: 0, last: 0 };
    pool.set(name, v);
  }
  return v;
}

/** 앱 시작 때 한 번: 모든 소리를 미리 불러 둔다 */
export function preloadSfx() {
  for (const name of Object.keys(FILES) as SfxName[]) {
    try {
      voicesOf(name);
    } catch (e) {
      console.warn("[SFX]", name, e);
    }
  }
}

/**
 * 효과음 내기. pitch 로 높이를 직접 줄 수도 있다 (예: 별 1·2·3 → 1, 1.12, 1.25)
 */
export function playSfx(
  want: SfxName,
  opts?: { pitch?: number; volume?: number },
) {
  if (!enabled) return;
  const name = resolve(want);
  if (!name) return;
  try {
    const v = voicesOf(name);
    const now = Date.now();
    if (now - v.last < THROTTLE_MS && opts?.pitch == null) return;
    v.last = now;
    const p = v.players[v.next];
    v.next = (v.next + 1) % v.players.length;
    const rate =
      opts?.pitch ?? (VARY.has(name) ? 0.96 + Math.random() * 0.08 : 1);
    p.volume = (opts?.volume ?? 1) * (VOLUME[want] ?? VOLUME[name] ?? 1);
    p.setPlaybackRate(rate);
    // 한 번 울린 플레이어는 끝에 멈춰 있으니 처음으로 되감고 튼다
    if (p.currentTime > 0.01)
      p.seekTo(0)
        .then(() => p.play())
        .catch(() => p.play());
    else p.play();
  } catch (e) {
    console.warn("[SFX]", want, e);
  }
}

/** 설정의 효과음 켜기/끄기 */
export function setSoundEnabled(on: boolean) {
  enabled = on;
}
