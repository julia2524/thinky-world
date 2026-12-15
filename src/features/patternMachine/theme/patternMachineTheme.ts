/**
 * Pattern Machine 색·박자 (A안: 돌판에 박힌 보석 문양 타일)
 */

/** 보석 4색: [밝은 면, 가운데, 어두운 면, 테두리] */
export const GEM_COLORS: [string, string, string, string][] = [
  ["#FF8A80", "#E0342B", "#9E1B17", "#6E0F0C"], // 0 루비
  ["#FFE08A", "#F2A91E", "#B8700A", "#7A4806"], // 1 호박
  ["#9CC8FF", "#2F6FE0", "#1A3F94", "#0F2662"], // 2 사파이어
  ["#9BEBA6", "#27A54A", "#15692C", "#0B451C"], // 3 에메랄드
];

export const GEM_NAMES = ["루비", "호박", "사파이어", "에메랄드"];
export const SHAPE_NAMES = ["동그라미", "세모", "네모", "별"];

export const pmTheme = {
  stoneLight: "#EDE4D3",
  stone: "#D3C6AE",
  stoneDark: "#A89A82",
  stoneEdge: "#7E705B",
  stoneDeep: "#5E523F",
  rivet: "#B48A4A",
  gold: "#E8B33A",
  goldLight: "#FFE08A",
  goldDeep: "#9C6B12",
  socket: "#6F6352",
  river: "#7EC3E6",
  riverDeep: "#4C9CC8",
  riverFoam: "#D8F1FB",
  wood: "#9A6435",
  woodLight: "#C98A4B",
  woodDeep: "#5B3417",
  brass: "#C89A3C",
  brassDeep: "#7D5A17",
  wall: "#E4D6BC",
  wallDark: "#B9A788",
  petal: "#E7DCC8",
  petalEdge: "#9F907A",
  glass: "rgba(170, 214, 236, 0.55)",
  lavender: "#CFC2E6",
  lavenderDeep: "#7D6AA6",
  rune: "#F6E7A8",
  leaf: "#6FAE4E",
  leafDeep: "#3F7A2C",
  cream: "#FFF6E3",
} as const;

export const pmTiming = {
  /** 힌트 1: 규칙이 드러나는 칸을 반짝이는 시간 */
  hintGlowMs: 2600,
  /** 라운드 완성 연출 뒤 다음 라운드까지 */
  solvedHoldMs: 1500,
} as const;
