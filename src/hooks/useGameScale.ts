import { useWindowDimensions } from "react-native";

/**
 * 844 × 390(가로 모드 기준 화면)을 1.0으로 보고
 * 현재 화면 크기에 맞는 배율(0.55 ~ 1.25)을 돌려줍니다.
 * (기기 설정에서 '디스플레이 크기'를 최대로 키우면 화면이 작게 잡히므로 0.55까지 줄인다)
 * 게임 화면의 모든 공통 컴포넌트가 같은 기준을 쓰도록 한 곳에서 관리합니다.
 */
export function useGameScale(): number {
  const { width, height } = useWindowDimensions();
  const raw = Math.min(width / 844, height / 390);
  return Math.max(0.55, Math.min(raw, 1.25));
}
