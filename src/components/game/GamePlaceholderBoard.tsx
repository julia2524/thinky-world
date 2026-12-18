// import React, {
//   forwardRef,
//   useEffect,
//   useImperativeHandle,
//   useState,
// } from "react";
// import { StyleSheet, Text, View } from "react-native";

// import { colors, radius, shadows, typography } from "../../design-system";
// import { games } from "../../data/games";
// import { useGameScale } from "../../hooks/useGameScale";
// import type {
//   GameBoardHandle,
//   GameBoardProps,
// } from "../../features/gameBoardTypes";

// import { JellyButton } from "../buttons/JellyButton";

// /**
//  * 실제 GameBoard가 만들어지기 전까지 쓰는 임시 보드.
//  * 공통 흐름(취소/힌트/성공)을 눈으로 확인하기 위한 용도이며,
//  * 게임별 GameBoard를 만들면 features/gameRegistry.ts에서 교체됩니다.
//  */
// export const GamePlaceholderBoard = forwardRef<GameBoardHandle, GameBoardProps>(
//   function GamePlaceholderBoard(
//     { gameId, stageNumber, onSolved, onUndoAvailableChange },
//     ref,
//   ) {
//     const s = useGameScale();
//     const [moves, setMoves] = useState(0);
//     const [hintLevel, setHintLevel] = useState(0);

//     const gameName = games.find((g) => g.id === gameId)?.name ?? gameId;

//     useImperativeHandle(
//       ref,
//       () => ({
//         undo: () => setMoves((m) => Math.max(0, m - 1)),
//         showHint: (level) => setHintLevel(level),
//       }),
//       [],
//     );

//     useEffect(() => {
//       onUndoAvailableChange?.(moves > 0);
//     }, [moves, onUndoAvailableChange]);

//     return (
//       <View style={styles.wrap}>
//         <View
//           style={[
//             styles.frame,
//             shadows.card,
//             { padding: 10 * s, borderRadius: radius.xl, gap: 8 * s },
//           ]}
//         >
//           {/* 퍼즐 보드 영역 */}
//           <View style={[styles.boardArea, { borderRadius: radius.lg }]}>
//             <Text style={[typography.subtitle, styles.title]}>{gameName}</Text>
//             <Text style={[typography.caption, styles.caption]}>
//               STAGE {String(stageNumber).padStart(2, "0")} · 실제 퍼즐 보드가
//               들어갈 자리
//             </Text>
//             <Text style={[typography.caption, styles.caption]}>
//               놓은 조각(테스트): {moves}개 · 힌트 단계: {hintLevel}
//             </Text>
//           </View>

//           {/* 게임별 조작 영역 */}
//           <View style={[styles.controlArea, { borderRadius: radius.lg }]}>
//             <View style={[styles.controlButtons, { gap: 10 * s }]}>
//               <JellyButton
//                 label="조각 놓기"
//                 variant="blue"
//                 onPress={() => setMoves((m) => m + 1)}
//                 style={styles.controlButton}
//               />
//               <JellyButton
//                 label="퍼즐 완성!"
//                 variant="green"
//                 onPress={onSolved}
//                 style={styles.controlButton}
//               />
//             </View>
//             <Text style={[typography.small, styles.caption]}>
//               하단/측면 게임별 조작 영역 (임시 테스트 버튼)
//             </Text>
//           </View>
//         </View>
//       </View>
//     );
//   },
// );

// const styles = StyleSheet.create({
//   wrap: {
//     flex: 1,
//     width: "100%",
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   frame: {
//     flex: 1,
//     width: "100%",
//     maxWidth: 620,
//     backgroundColor: colors.woodLight,
//     borderWidth: 3,
//     borderBottomWidth: 6,
//     borderColor: colors.wood,
//   },

//   boardArea: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 4,
//     backgroundColor: colors.creamLight,
//     borderWidth: 2,
//     borderColor: colors.creamDeep,
//   },

//   controlArea: {
//     alignItems: "center",
//     gap: 4,
//     paddingVertical: 8,
//     paddingHorizontal: 12,
//     backgroundColor: colors.cream,
//     borderWidth: 2,
//     borderColor: colors.creamDeep,
//   },

//   controlButtons: {
//     width: "100%",
//     flexDirection: "row",
//   },

//   controlButton: {
//     flex: 1,
//   },

//   title: {
//     color: colors.textPrimary,
//     fontWeight: "800",
//   },

//   caption: {
//     color: colors.textSecondary,
//     textAlign: "center",
//   },
// });

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../common/AppText";

import { colors, radius, shadows, typography } from "../../design-system";
import { games } from "../../data/games";
import { useGameScale } from "../../hooks/useGameScale";
import type {
  GameBoardHandle,
  GameBoardProps,
} from "../../features/gameBoardTypes";

import { JellyButton } from "../buttons/JellyButton";

/**
 * 실제 GameBoard가 만들어지기 전까지 쓰는 임시 보드.
 * 공통 흐름(취소/힌트/성공)을 눈으로 확인하기 위한 용도이며,
 * 게임별 GameBoard를 만들면 features/gameRegistry.ts에서 교체됩니다.
 */
export const GamePlaceholderBoard = forwardRef<GameBoardHandle, GameBoardProps>(
  function GamePlaceholderBoard(
    {
      gameId,
      stageNumber,
      onSolved,
      onUndoAvailableChange,
      onInteractionStart,
    },
    ref,
  ) {
    const s = useGameScale();
    const [moves, setMoves] = useState(0);
    const [hintLevel, setHintLevel] = useState(0);

    const gameName = games.find((g) => g.id === gameId)?.name ?? gameId;

    useImperativeHandle(
      ref,
      () => ({
        undo: () => setMoves((m) => Math.max(0, m - 1)),
        showHint: (level) => setHintLevel(level),
      }),
      [],
    );

    useEffect(() => {
      onUndoAvailableChange?.(moves > 0);
    }, [moves, onUndoAvailableChange]);

    return (
      <View style={styles.wrap}>
        <View
          style={[
            styles.frame,
            shadows.card,
            { padding: 10 * s, borderRadius: radius.xl, gap: 8 * s },
          ]}
        >
          {/* 퍼즐 보드 영역 */}
          <View style={[styles.boardArea, { borderRadius: radius.lg }]}>
            <Text style={[typography.subtitle, styles.title]}>{gameName}</Text>
            <Text style={[typography.caption, styles.caption]}>
              STAGE {String(stageNumber).padStart(2, "0")} · 실제 퍼즐 보드가
              들어갈 자리
            </Text>
            <Text style={[typography.caption, styles.caption]}>
              놓은 조각(테스트): {moves}개 · 힌트 단계: {hintLevel}
            </Text>
          </View>

          {/* 게임별 조작 영역 */}
          <View style={[styles.controlArea, { borderRadius: radius.lg }]}>
            <View style={[styles.controlButtons, { gap: 10 * s }]}>
              <JellyButton
                label="조각 놓기"
                variant="blue"
                onPress={() => {
                  onInteractionStart?.();
                  setMoves((m) => m + 1);
                }}
                style={styles.controlButton}
              />
              <JellyButton
                label="퍼즐 완성!"
                variant="green"
                onPress={() => {
                  onInteractionStart?.();
                  onSolved();
                }}
                style={styles.controlButton}
              />
            </View>
            <Text style={[typography.small, styles.caption]}>
              하단/측면 게임별 조작 영역 (임시 테스트 버튼)
            </Text>
          </View>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  frame: {
    flex: 1,
    width: "100%",
    maxWidth: 1000,
    backgroundColor: colors.woodLight,
    borderWidth: 3,
    borderBottomWidth: 6,
    borderColor: colors.wood,
  },

  boardArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: colors.creamLight,
    borderWidth: 2,
    borderColor: colors.creamDeep,
  },

  controlArea: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.cream,
    borderWidth: 2,
    borderColor: colors.creamDeep,
  },

  controlButtons: {
    width: "100%",
    flexDirection: "row",
  },

  controlButton: {
    flex: 1,
  },

  title: {
    color: colors.textPrimary,
    fontWeight: "800",
  },

  caption: {
    color: colors.textSecondary,
    textAlign: "center",
  },
});
