// import React, {
//   forwardRef,
//   useCallback,
//   useEffect,
//   useImperativeHandle,
//   useRef,
//   useState,
// } from "react";
// import { StyleSheet, View, type LayoutChangeEvent } from "react-native";

// import type { GameBoardHandle, GameBoardProps } from "../../gameBoardTypes";
// import { getPuzzle, ROUNDS_PER_LEVEL } from "../data/puzzles";
// import {
//   BlockBuilderRound,
//   type BlockBuilderRoundHandle,
// } from "./BlockBuilderRound";

// /**
//  * Block Builder GameBoard (GameScreen 이 알고 있는 유일한 진입점).
//  *
//  * - stageNumber(1~25) = Level. 한 Level 은 3개 Round 이고, 라운드는 이 컴포넌트 안에서 이어서 진행한다.
//  *   (GameScreen/스테이지 맵은 수정하지 않아도 되며, 3라운드를 모두 풀었을 때만 onSolved 를 호출한다.)
//  * - 재시작(GameScreen의 key 변경)은 Level 의 1라운드부터 다시 시작한다.
//  */
// export const BlockBuilderBoard = forwardRef<GameBoardHandle, GameBoardProps>(
//   function BlockBuilderBoard(
//     {
//       stageNumber,
//       onSolved,
//       onUndoAvailableChange,
//       onInteractionStart,
//       onRoundChange,
//     },
//     ref,
//   ) {
//     const [size, setSize] = useState<{ width: number; height: number } | null>(
//       null,
//     );
//     const [round, setRound] = useState(1);
//     const roundRef = useRef<BlockBuilderRoundHandle>(null);
//     const solvedCalled = useRef(false);

//     const puzzle = getPuzzle(stageNumber, round);

//     // console.log("[PUZZLE TEST]", {
//     //   receivedLevel: stageNumber,
//     //   round,
//     //   puzzleLevel: puzzle.level,
//     //   puzzleId: puzzle.id,
//     // });

//     useImperativeHandle(
//       ref,
//       () => ({
//         undo: () => roundRef.current?.undo(),
//         showHint: (level) => roundRef.current?.showHint(level),

//         setTestRound: (nextRound) => {
//           const safeRound = Math.min(
//             Math.max(1, Math.round(nextRound)),
//             ROUNDS_PER_LEVEL,
//           );

//           solvedCalled.current = false;
//           setRound(safeRound);
//         },
//       }),
//       [],
//     );

//     const handleLayout = (e: LayoutChangeEvent) => {
//       const { width, height } = e.nativeEvent.layout;
//       setSize((prev) =>
//         prev &&
//         Math.abs(prev.width - width) < 1 &&
//         Math.abs(prev.height - height) < 1
//           ? prev
//           : { width: Math.floor(width), height: Math.floor(height) },
//       );
//     };

//     const handleRoundCleared = useCallback(() => {
//       if (round < ROUNDS_PER_LEVEL) {
//         setRound((r) => r + 1);
//         return;
//       }
//       if (solvedCalled.current) return;
//       solvedCalled.current = true;
//       onSolved();
//     }, [round, onSolved]);

//     // 새 라운드가 시작되면 되돌리기 버튼을 끈다 (새 Round 컴포넌트가 다시 알려 줌)
//     useEffect(() => {
//       onUndoAvailableChange?.(false);
//       onRoundChange?.(round);
//     }, [round, onUndoAvailableChange, onRoundChange]);

//     return (
//       <View style={styles.root} onLayout={handleLayout}>
//         {size && size.width > 0 && size.height > 0 && (
//           <BlockBuilderRound
//             key={puzzle.id}
//             ref={roundRef}
//             puzzle={puzzle}
//             round={round}
//             totalRounds={ROUNDS_PER_LEVEL}
//             width={size.width}
//             height={size.height}
//             onRoundCleared={handleRoundCleared}
//             onUndoAvailableChange={onUndoAvailableChange}
//             onInteractionStart={onInteractionStart}
//           />
//         )}
//       </View>
//     );
//   },
// );

// const styles = StyleSheet.create({
//   root: { flex: 1, width: "100%", alignSelf: "stretch" },
// });

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";

import type { GameBoardHandle, GameBoardProps } from "../../gameBoardTypes";
import { createLevelPuzzles, ROUNDS_PER_LEVEL } from "../data/puzzles";
import {
  BlockBuilderRound,
  type BlockBuilderRoundHandle,
} from "./BlockBuilderRound";

/**
 * Block Builder GameBoard (GameScreen 이 알고 있는 유일한 진입점).
 *
 * - stageNumber(1~25) = Level. 한 Level 은 3개 Round 이고, 라운드는 이 컴포넌트 안에서 이어서 진행한다.
 *   (GameScreen/스테이지 맵은 수정하지 않아도 되며, 3라운드를 모두 풀었을 때만 onSolved 를 호출한다.)
 * - 퍼즐은 고정이 아니다: 입장/재시작할 때마다 레벨별 풀에서 무작위로 3개를 뽑아 변형해서 사용한다.
 *   (재시작은 GameScreen의 key 변경 → Board 재마운트 → 1라운드부터 새 퍼즐)
 */
export const BlockBuilderBoard = forwardRef<GameBoardHandle, GameBoardProps>(
  function BlockBuilderBoard(
    { stageNumber, onSolved, onUndoAvailableChange, onInteractionStart },
    ref,
  ) {
    const [size, setSize] = useState<{ width: number; height: number } | null>(
      null,
    );
    const [round, setRound] = useState(1);
    const roundRef = useRef<BlockBuilderRoundHandle>(null);
    const solvedCalled = useRef(false);

    // 이 Level 의 라운드 3개를 "입장할 때마다 새로" 무작위로 만든다.
    // (재시작하면 Board 가 새로 마운트되므로 다시 새 퍼즐이 나온다)
    const [levelPuzzles] = useState(() => createLevelPuzzles(stageNumber));
    const puzzle = levelPuzzles[Math.min(round, levelPuzzles.length) - 1];

    useImperativeHandle(
      ref,
      () => ({
        undo: () => roundRef.current?.undo(),
        showHint: (level) => roundRef.current?.showHint(level),
      }),
      [],
    );

    const handleLayout = (e: LayoutChangeEvent) => {
      const { width, height } = e.nativeEvent.layout;
      setSize((prev) =>
        prev &&
        Math.abs(prev.width - width) < 1 &&
        Math.abs(prev.height - height) < 1
          ? prev
          : { width: Math.floor(width), height: Math.floor(height) },
      );
    };

    const handleRoundCleared = useCallback(() => {
      if (round < ROUNDS_PER_LEVEL) {
        setRound((r) => r + 1);
        return;
      }
      if (solvedCalled.current) return;
      solvedCalled.current = true;
      onSolved();
    }, [round, onSolved]);

    // 새 라운드가 시작되면 되돌리기 버튼을 끈다 (새 Round 컴포넌트가 다시 알려 줌)
    useEffect(() => {
      onUndoAvailableChange?.(false);
    }, [round, onUndoAvailableChange]);

    return (
      <View style={styles.root} onLayout={handleLayout}>
        {size && size.width > 0 && size.height > 0 && (
          <BlockBuilderRound
            key={puzzle.id}
            ref={roundRef}
            puzzle={puzzle}
            round={round}
            totalRounds={ROUNDS_PER_LEVEL}
            width={size.width}
            height={size.height}
            onRoundCleared={handleRoundCleared}
            onUndoAvailableChange={onUndoAvailableChange}
            onInteractionStart={onInteractionStart}
          />
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  root: { flex: 1, width: "100%", alignSelf: "stretch" },
});
