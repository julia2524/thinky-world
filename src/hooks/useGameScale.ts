import { useWindowDimensions } from "react-native";

/**
 * 844 × 390(가로 모드 기준 화면)을 1.0으로 보고
 * 현재 화면 크기에 맞는 배율(0.75 ~ 1.25)을 돌려줍니다.
 * 게임 화면의 모든 공통 컴포넌트가 같은 기준을 쓰도록 한 곳에서 관리합니다.
 */
export function useGameScale(): number {
  const { width, height } = useWindowDimensions();
  const raw = Math.min(width / 844, height / 390);
  return Math.max(0.75, Math.min(raw, 1.25));
}
