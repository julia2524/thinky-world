import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

/**
 * 진동(햅틱) 피드백 — 세 게임이 같은 느낌을 쓰도록 한곳에 모았다.
 *
 *  tap     가벼운 "똑"   : 조각 밀기, 카드 집기
 *  place   톡           : 블록을 판에 놓기, 힌트
 *  thunk   묵직한 "철컥" : Secret Architect 레버를 끝까지 당김
 *  correct 성공 진동     : 라운드 완성 · 정답
 *  wrong   살짝 경고     : 오답
 *
 * 진동이 없는 기기(iPad, 시뮬레이터, 웹)에서는 아무 일도 일어나지 않는다.
 * 나중에 설정 화면에서 끌 수 있도록 setHapticsEnabled 를 열어 두었다.
 */
let enabled = true;

export function setHapticsEnabled(value: boolean) {
  enabled = value;
}

function run(fn: () => Promise<void>) {
  if (!enabled || Platform.OS === "web") return;
  fn().catch(() => {});
}

export const haptic = {
  tap: () => run(() => Haptics.selectionAsync()),
  place: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  thunk: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  correct: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  wrong: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
