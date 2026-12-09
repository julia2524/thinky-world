// import type { ForwardRefExoticComponent, RefAttributes } from "react";

// import type { GameId } from "../design-system";

// /**
//  * 모든 GameBoard가 지켜야 하는 약속(계약).
//  * GameScreen은 이 인터페이스만 알고, 퍼즐 내부 로직은 전혀 알지 못합니다.
//  */
// export type GameBoardProps = {
//   gameId: GameId;
//   stageNumber: number;

//   /** 퍼즐을 성공적으로 완성했을 때 호출 */
//   onSolved: () => void;

//   /**
//    * 실행 취소 가능 여부가 바뀔 때 호출 (되돌릴 동작이 있으면 true).
//    * 호출하지 않으면 계속 false로 취급됩니다.
//    */
//   onUndoAvailableChange?: (canUndo: boolean) => void;

//   /**
//    * 아이가 "실제 퍼즐 조작"을 시작하는 순간 호출 (여우 말풍선이 사라짐).
//    * 예) Block Builder: 조각을 잡는 순간 / Rotate Lab: 답안·도형을 터치하는 순간
//    *     Secret Architect: 움직일 수 있는 타일을 누른 순간 / Balance Lab: 물체를 집는 순간
//    * 화면 아무 곳이나 터치했다고 호출하지 말고, 의미 있는 게임 상호작용에서만 호출하세요.
//    * 여러 번 호출해도 안전합니다.
//    */
//   onInteractionStart?: () => void;
// };

// /** GameScreen이 ref로 GameBoard에 내리는 명령 */
// export type GameBoardHandle = {
//   /** 마지막 동작 한 단계 되돌리기 */
//   undo: () => void;
//   /**
//    * 화면 위 시각적 힌트 표시 (예: 놓을 자리를 반짝이기).
//    * level은 1부터 시작하며 힌트를 쓸 때마다 1씩 커집니다.
//    */
//   showHint: (level: number) => void;
// };

// export type GameBoardComponent = ForwardRefExoticComponent<
//   GameBoardProps & RefAttributes<GameBoardHandle>
// >;

import type { ForwardRefExoticComponent, RefAttributes } from "react";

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
};

/** GameScreen이 ref로 GameBoard에 내리는 명령 */
export type GameBoardHandle = {
  /** 마지막 동작 한 단계 되돌리기 */
  undo: () => void;
  /**
   * 화면 위 시각적 힌트 표시 (예: 놓을 자리를 반짝이기).
   * level은 1부터 시작하며 힌트를 쓸 때마다 1씩 커집니다.
   */
  showHint: (level: number) => void;
  /** 개발자 테스트용 Round 강제 변경 */
  setTestRound?: (round: number) => void;
};

export type GameBoardComponent = ForwardRefExoticComponent<
  GameBoardProps & RefAttributes<GameBoardHandle>
>;
