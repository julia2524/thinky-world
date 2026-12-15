import type { BalanceType, LabKind, LevelSpec } from "../types/balanceLab.types";

/**
 * Balance Lab 25레벨 난이도 표 (기획서 "25레벨 난이도 표"와 같게 유지).
 * 5레벨마다 실험실 하나: 무게 → 거리 → 설계 → 고수 설계 → 비밀 상자.
 * 한 레벨의 3라운드는 같은 유형·같은 난이도이고, 무게·자리만 매번 새로 만든다.
 */
const L = (type: BalanceType, variant: number, lab: LabKind, tags: string[]) => ({ type, variant, lab, tags });

const TABLE = [
  // 1~5 무게의 비밀 (숲속 나무 실험실) — 양쪽 거리를 같게(거울처럼) 두어 무게만 보이게
  L("match", 1, "forest", ["같은 거리", "같은 무게 고르기"]),
  L("spot", 1, "forest", ["같은 무게", "맞은편 자리 찾기"]),
  L("match", 2, "forest", ["거울 배치", "표시된 칸 2개"]),
  L("all", 1, "forest", ["같은 거리 칸만 열림", "고정 1 + 콩 2"]),
  L("all", 9, "forest", ["같은 거리 칸만 열림", "고정 2 + 콩 2"]),
  // 6~10 거리의 비밀 (바람 부는 절벽)
  L("spot", 2, "cliff", ["가벼운 콩을 멀리"]),
  L("spot", 3, "cliff", ["고정 2", "콩 1개 자리 찾기"]),
  L("move", 1, "cliff", ["콩 3개 중 하나만 옮기기"]),
  L("all", 2, "cliff", ["빈 시소", "콩 2"]),
  L("match", 3, "cliff", ["표시된 칸 2개", "거리가 다름"]),
  // 11~15 균형 설계소 (발명 공방)
  L("all", 3, "workshop", ["고정 1 + 콩 2"]),
  L("all", 4, "workshop", ["고정 1 + 콩 3"]),
  L("move", 2, "workshop", ["콩 4개 중 하나만", "고정 콩 섞임"]),
  L("all", 5, "workshop", ["고정 2 + 콩 3", "막힌 칸 2"]),
  L("all", 6, "workshop", ["고정 1 + 콩 4"]),
  // 16~20 고수 실험실 (별빛 천문대)
  L("all", 7, "observatory", ["고정 2 + 콩 4", "막힌 칸 3"]),
  L("move", 3, "observatory", ["콩 5개 중 하나만", "고정 콩 2"]),
  L("all", 8, "observatory", ["고정 2 + 콩 5", "막힌 칸 2"]),
  L("spot", 4, "observatory", ["고정 3", "콩 1개 자리 찾기"]),
  L("all", 10, "observatory", ["고정 3 + 콩 5", "막힌 칸 1"]),
  // 21~25 비밀 상자 연구소
  L("box", 1, "vault", ["상자 1", "콩 1개 자리 찾기"]),
  L("box", 2, "vault", ["상자 1 + 콩 2"]),
  L("box", 3, "vault", ["상자 1 + 고정 1 + 콩 3"]),
  L("box", 4, "vault", ["상자 2 + 콩 3"]),
  L("all", 8, "vault", ["종합"]),
];

export const levelConfigs: LevelSpec[] = TABLE.map((t, i) => ({ level: i + 1, ...t }));

// 25레벨 종합: 라운드마다 다른 실험
levelConfigs[24].rounds = [
  { type: "move", variant: 3, lab: "vault" },
  { type: "all", variant: 8, lab: "observatory" },
  { type: "box", variant: 4, lab: "vault" },
];

export const TOTAL_LEVELS = levelConfigs.length;
export const ROUNDS_PER_LEVEL = 3;

export function getLevelSpec(level: number): LevelSpec {
  const l = Math.min(Math.max(1, Math.round(level)), TOTAL_LEVELS);
  return levelConfigs[l - 1];
}
