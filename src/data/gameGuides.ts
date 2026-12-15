import type { GameId } from "../design-system";
import { t, type TranslationKey } from "../i18n";

/** StageMapScreen의 값과 동일하게 유지하세요. */
export const TOTAL_STAGES = 25;
export const STAGES_PER_CHAPTER = 5;

export const MAX_STARS = 3;

export type GameGuide = {
  /** 스테이지 라벨에 쓰는 지역 이름 (예: 푸른 숲 · 1-1) */
  areaName: string;
  /** 게임 시작 시 여우가 하는 말 */
  intro: string;
  /** 힌트 단계별 여우의 말. 정답을 알려주지 않고 생각의 방향만 안내한다. */
  hints: string[];
  /** 도움말(?) 팝업에 보여줄 설명 */
  howTo: string;
  /** 실행 취소 지원 여부 (false면 버튼이 비활성으로 표시됨) */
  supportsUndo: boolean;
};

const SUPPORTS_UNDO: Record<GameId, boolean> = {
  blockBuilder: true,
  rotateLab: false,
  secretArchitect: true,
  patternMachine: false,
  balanceLab: false,
};

/** 글자는 읽을 때마다 지금 언어로 (src/i18n/locales 의 guide.* 키) */
function guideOf(id: GameId): GameGuide {
  const k = (part: string) => `guide.${id}.${part}` as TranslationKey;
  return {
    get areaName() {
      return t(k("area"));
    },
    get intro() {
      return t(k("intro"));
    },
    get hints() {
      return [t(k("hint1")), t(k("hint2")), t(k("hint3"))];
    },
    get howTo() {
      return t(k("howTo"));
    },
    supportsUndo: SUPPORTS_UNDO[id],
  };
}

export const gameGuides = Object.fromEntries(
  (Object.keys(SUPPORTS_UNDO) as GameId[]).map((id) => [id, guideOf(id)]),
) as Record<GameId, GameGuide>;

/** 스테이지 번호(1~25) → "1-1" 형태의 챕터 라벨 */
export function getChapterLabel(stageNumber: number): string {
  const index = Math.max(1, stageNumber) - 1;
  const chapter = Math.floor(index / STAGES_PER_CHAPTER) + 1;
  const slot = (index % STAGES_PER_CHAPTER) + 1;
  //   return `${chapter}-${slot}`;
  return `${slot}`;
}

/** 힌트를 쓴 횟수에 따라 획득 가능한 별 개수 (0회 3개 / 1회 2개 / 2회 이상 1개) */
export function calcStars(hintsUsed: number): number {
  return Math.max(1, MAX_STARS - hintsUsed);
}
