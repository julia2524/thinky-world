import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { ImageSourcePropType } from "react-native";

import type { GameId } from "../design-system";

/**
 * 모든 GameBoard가 지켜야 하는 약속(계약).
 * GameScreen은 이 인터페이스만 알고, 퍼즐 내부 로직은 전혀 알지 못합니다.
 */
export type GameBoardProps = {
  gameId: GameId;
  stageNumber: number;

  /** 퍼즐을 성공적으로 완성했을 때 호출 */
  onSolved: () => void;
  onRoundChange?: (round: number) => void;

  /**
   * 실행 취소 가능 여부가 바뀔 때 호출 (되돌릴 동작이 있으면 true).
   * 호출하지 않으면 계속 false로 취급됩니다.
   */
  onUndoAvailableChange?: (canUndo: boolean) => void;

  /**
   * 아이가 "실제 퍼즐 조작"을 시작하는 순간 호출 (여우 말풍선이 사라짐).
   * 예) Block Builder: 조각을 잡는 순간 / Rotate Lab: 답안·도형을 터치하는 순간
   *     Secret Architect: 움직일 수 있는 타일을 누른 순간 / Balance Lab: 물체를 집는 순간
   * 화면 아무 곳이나 터치했다고 호출하지 말고, 의미 있는 게임 상호작용에서만 호출하세요.
   * 여러 번 호출해도 안전합니다.
   */
  onInteractionStart?: () => void;

  /**
   * 헤더 제목 배너 가운데의 화면 x 좌표 (px). 보드를 제목과 같은 세로선에 맞추고 싶을 때 사용.
   * 아직 재지 못했으면 null.
   */
  titleCenterX?: number | null;

  /**
   * 게임 화면 전체 배경을 바꾸고 싶을 때 호출 (예: Pattern Machine 은 장면마다 배경이 다름).
   * null 이면 게임 기본 배경으로 돌아간다.
   */
  onBackgroundChange?: (background: ImageSourcePropType | null) => void;

  /**
   * 라운드마다 할 일이 달라서 여우가 다르게 안내해야 할 때 호출 (예: Pattern Machine 25레벨 종합).
   * 말풍선이 이 문장으로 바뀌어 다시 보인다.
   */
  onGuideMessage?: (text: string) => void;
};

/** GameScreen이 ref로 GameBoard에 내리는 명령 */
export type GameBoardHandle = {
  /** 마지막 동작 한 단계 되돌리기 */
  undo: () => void;
  /**
   * 화면 위 시각적 힌트 표시 (예: 놓을 자리를 반짝이기).
   * level은 1부터 시작하며 힌트를 쓸 때마다 1씩 커집니다.
   * false 를 돌려주면 "퍼즐 힌트가 아님"(예: 아직 시작 전 안내)으로 보고 별을 깎지 않습니다.
   * 아무것도 돌려주지 않으면 기존처럼 힌트 1회로 셉니다.
   */
  showHint: (level: number) => boolean | void;
  /** 개발자 테스트용 Round 강제 변경 */
  setTestRound?: (round: number) => void;
};

export type GameBoardComponent = ForwardRefExoticComponent<
  GameBoardProps & RefAttributes<GameBoardHandle>
>;
