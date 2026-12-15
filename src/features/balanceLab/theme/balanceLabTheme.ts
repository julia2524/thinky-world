/**
 * Balance Lab 색 · 박자.
 * 보석 콩: 1개짜리 초록 · 2개짜리 파랑 · 3개짜리 빨강 (그림은 balanceLabAssets).
 */
export const blTheme = {
  wood: "#B9824A",
  woodLight: "#D9A86A",
  woodDark: "#7E5228",
  woodDeep: "#5B3417",
  socket: "#8A5C30",
  socketDeep: "#5E3A1A",
  stone: "#A9A08F",
  stoneLight: "#D3CCBD",
  stoneDark: "#6F6656",
  gold: "#E8B33A",
  goldLight: "#FFE08A",
  goldDeep: "#9C6B12",
  holder: "#F1DFC0",
  holderEdge: "#9A6B3C",
  box: "#9A5E2C",
  boxLight: "#C98A4B",
  boxDark: "#5B3417",
  cream: "#FFF6E3",
} as const;

export const blTiming = {
  /** 놓을 때마다 시소가 기울기를 바꾸는 스프링 */
  tiltFriction: 6,
  tiltTension: 40,
  /** 예측이 틀렸을 때 실제 결과를 보여 주는 시간 */
  revealMs: 1400,
  /** 균형 완성 연출 뒤 다음 라운드까지 */
  solvedHoldMs: 1700,
  /** 힌트 1·2 를 보여 주는 시간 */
  hintGlowMs: 2600,
} as const;
