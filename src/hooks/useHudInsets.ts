import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * 가로 화면용 안전 여백 (홈 · 지도 · 메뉴 · 게임 헤더가 같이 쓴다)
 *
 *  - 위: 상태 표시줄을 숨기므로 위쪽 시스템 여백은 거의 쓰지 않는다.
 *        (가로 화면에서 노치는 보통 좌우에 있고, 태블릿 노치도 가운데라 양 끝 버튼과 안 겹침)
 *  - 아래: 제스처 막대(얇음, 가운데만)는 조금만 피하고,
 *          버튼 내비게이션 · 삼성 태블릿 작업 표시줄(화면 전체 너비)은 다 피한다.
 *  - 좌우: 그대로 (가로 화면의 노치 · 내비게이션 바)
 */
const TOP_MAX = 4;
/** 이보다 두꺼운 아래 여백은 "전체 너비 막대"로 본다 */
const FULL_BAR = 32;
const GESTURE_MAX = 10;

export function useHudInsets() {
  const i = useSafeAreaInsets();
  return {
    top: Math.min(i.top, TOP_MAX),
    bottom: i.bottom >= FULL_BAR ? i.bottom : Math.min(i.bottom, GESTURE_MAX),
    left: i.left,
    right: i.right,
  };
}
