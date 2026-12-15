/**
 * 광고 설정 — 광고 SDK 를 붙일 때 여기만 바꾸면 된다.
 *
 * 원칙 (아이 앱)
 *  - 배너는 스테이지 맵에만. 게임 화면 · 팝업 · 설정에는 절대 넣지 않는다.
 *  - 아이 대상 광고만: 맞춤형(개인화) 광고 끄기, 아동 대상 표시(child-directed) 켜기.
 *  - 광고를 못 받아오면 자리도 접어서 빈 상자를 보여 주지 않는다.
 */
export const AD_CONFIG = {
  /** 실제 광고 SDK 를 붙이면 true */
  enabled: false,
  /** 개발 중 자리 확인용 점선 상자 (__DEV__ 에서만 보임) */
  showPlaceholderInDev: true,

  banner: {
    /** 표준 배너 크기 (dp). 화면 비율로 키우지 않는다 — 광고 SDK 규격 그대로 */
    width: 320,
    height: 50,
    /** 왼쪽 버튼 · 오른쪽 별 표시와 떨어뜨릴 최소 간격 (잘못 누르기 방지) */
    minGap: 16,
  },

  /** 나중에 전면 광고를 붙일 때: 레벨 성공 화면에서 다음으로 넘어갈 때만, 15분에 한 번 */
  interstitial: {
    cooldownMs: 15 * 60 * 1000,
  },

  /** 아동 대상 요청 설정 (SDK 초기화 때 그대로 넘긴다) */
  childSafety: {
    childDirected: true,
    nonPersonalizedOnly: true,
    maxAdContentRating: "G",
  },
} as const;
