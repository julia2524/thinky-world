// import React, { useCallback, useEffect, useRef, useState } from "react";
// import {
//   AppState,
//   BackHandler,
//   Pressable,
//   StyleSheet,
//   Text,
//   View,
// } from "react-native";

// import type { NativeStackScreenProps } from "@react-navigation/native-stack";

// import type { RootStackParamList } from "../navigation/navigationTypes";
// import { colors } from "../design-system";
// import { gameBackgrounds } from "../constants/gameAssets";
// import { calcStars, gameGuides, TOTAL_STAGES } from "../data/gameGuides";
// import { getGameBoard } from "../features/gameRegistry";
// import type { GameBoardHandle } from "../features/gameBoardTypes";

// import {
//   GameLayout,
//   GameHeader,
//   GameActionBar,
//   GameHintSystem,
//   GameOverlay,
//   GameSuccessScreen,
// } from "../components";
// import type { GameOverlayType } from "../components";
// import type { FoxMessageKind } from "../components/game/GameHintSystem";

// import {
//   TOTAL_LEVELS,
//   ROUNDS_PER_LEVEL,
// } from "../features/block-builder/data/puzzles";

// type Props = NativeStackScreenProps<RootStackParamList, "Game">;

// type FoxMessage = { kind: FoxMessageKind; text: string; key: number };

// const SHOW_TEST_CONTROLS = true;

// /**
//  * 다섯 게임이 함께 쓰는 공통 플레이 화면.
//  * 공통 UI를 조립하고 진행 상태(일시정지/힌트/성공/이동)만 관리합니다.
//  * 퍼즐 규칙과 조작은 게임별 GameBoard가 담당합니다. (features/gameRegistry.ts)
//  */
// export function GameScreen({ navigation, route }: Props) {
//   const { gameId, stageNumber, levelNumber } = route.params;

//   const guide = gameGuides[gameId];
//   const Board = getGameBoard(gameId);
//   const boardRef = useRef<GameBoardHandle>(null);

//   const [overlay, setOverlay] = useState<GameOverlayType>(null);
//   const [solved, setSolved] = useState(false);
//   const [resetKey, setResetKey] = useState(0);
//   const [canUndo, setCanUndo] = useState(false);
//   const [hintsUsed, setHintsUsed] = useState(0);
//   // 여우는 항상 보이고, 말풍선만 켜고 끕니다. (진입 시 intro 표시)
//   const [speechVisible, setSpeechVisible] = useState(true);
//   const [foxMessage, setFoxMessage] = useState<FoxMessage>({
//     kind: "intro",
//     text: guide.intro,
//     key: 0,
//   });

//   const isBlockBuilder = gameId === "blockBuilder";

//   const [testRound, setTestRound] = useState(1);

//   const showTestControls = __DEV__ && SHOW_TEST_CONTROLS && isBlockBuilder;

//   // 힌트를 쓸수록 획득 가능한 별이 줄어듭니다. (재시작하면 함께 초기화)
//   const stars = calcStars(hintsUsed);
//   const isLastStage = stageNumber >= TOTAL_STAGES;
//   const inputLocked = solved || overlay !== null;

//   /* ───────── 이동 ───────── */

//   const handleExit = useCallback(() => {
//     setOverlay(null);
//     navigation.goBack();
//   }, [navigation]);

//   const handleNextStage = () => {
//     if (isLastStage) {
//       handleExit();
//       return;
//     }
//     navigation.replace("Game", {
//       gameId,
//       levelNumber,
//       stageNumber: stageNumber + 1,
//     });
//   };

//   const handleTestLevelChange = (direction: -1 | 1) => {
//     const nextLevel = levelNumber + direction;

//     if (nextLevel < 1 || nextLevel > TOTAL_LEVELS) return;

//     navigation.replace("Game", {
//       gameId,
//       levelNumber: nextLevel,
//       stageNumber: 1,
//     });
//   };

//   const handleTestRoundChange = (direction: -1 | 1) => {
//     const nextRound = testRound + direction;

//     if (nextRound < 1 || nextRound > ROUNDS_PER_LEVEL) return;

//     boardRef.current?.setTestRound?.(nextRound);

//     setTestRound(nextRound);
//     setCanUndo(false);
//     setSolved(false);
//     setOverlay(null);
//     setHintsUsed(0);
//     setSpeechVisible(true);

//     setFoxMessage((prev) => ({
//       kind: "intro",
//       text: guide.intro,
//       key: prev.key + 1,
//     }));
//   };
//   /* ───────── 게임 진행 ───────── */

//   const restartPuzzle = () => {
//     setResetKey((k) => k + 1); // GameBoard를 새로 마운트
//     setCanUndo(false);
//     setSolved(false);
//     setOverlay(null);
//     setHintsUsed(0);
//     setSpeechVisible(true);
//     setFoxMessage((prev) => ({
//       kind: "intro",
//       text: guide.intro,
//       key: prev.key + 1,
//     }));
//   };

//   const handleHint = () => {
//     if (inputLocked) return;

//     const next = hintsUsed + 1;
//     setHintsUsed(next);

//     const text = guide.hints[Math.min(next, guide.hints.length) - 1];
//     setFoxMessage({ kind: "hint", text, key: next });
//     setSpeechVisible(true);

//     // 화면 위 시각적 힌트는 GameBoard가 직접 표시
//     boardRef.current?.showHint(next);
//   };

//   const handleUndo = () => {
//     if (inputLocked) return;
//     boardRef.current?.undo();
//   };

//   // GameBoard가 "실제 퍼즐 조작이 시작된 순간"에 호출 → 말풍선만 숨김
//   const handleInteractionStart = useCallback(() => {
//     setSpeechVisible(false);
//   }, []);

//   const handleSolved = useCallback(() => {
//     setSolved(true);
//     setSpeechVisible(false);
//     setOverlay(null);
//     // TODO: stars와 stageNumber를 진행도 저장소에 기록 (다음 스테이지 해금)
//   }, []);

//   /* ───────── 시스템 이벤트 ───────── */

//   // 안드로이드 뒤로 가기: 오버레이가 있으면 닫고, 없으면 나가기 확인
//   useEffect(() => {
//     const sub = BackHandler.addEventListener("hardwareBackPress", () => {
//       if (solved) {
//         handleExit();
//       } else if (overlay) {
//         setOverlay(null);
//       } else {
//         setOverlay("exitConfirm");
//       }
//       return true;
//     });
//     return () => sub.remove();
//   }, [overlay, solved, handleExit]);

//   // 앱이 백그라운드로 가면 자동 일시정지
//   const solvedRef = useRef(solved);
//   solvedRef.current = solved;

//   useEffect(() => {
//     const sub = AppState.addEventListener("change", (state) => {
//       if (state !== "active" && !solvedRef.current) {
//         setOverlay((prev) => prev ?? "pause");
//       }
//     });
//     return () => sub.remove();
//   }, []);

//   console.log("[LEVEL TEST]", {
//     routeLevelNumber: levelNumber,
//     routeStageNumber: stageNumber,
//     boardLevel: isBlockBuilder ? levelNumber : stageNumber,
//   });
//   /* ───────── 화면 ───────── */

//   return (
//     <View style={styles.root}>
//       <GameLayout
//         background={gameBackgrounds[gameId]}
//         backgroundColor={colors.skyLight}
//         header={
//           <GameHeader
//             gameId={gameId}
//             levelNumber={levelNumber}
//             stageNumber={stageNumber}
//             stars={stars}
//             onBack={() => setOverlay("exitConfirm")}
//             onHelp={() => setOverlay("help")}
//           />
//         }
//         guide={
//           <GameHintSystem
//             message={foxMessage.text}
//             messageKey={foxMessage.key}
//             kind={foxMessage.kind}
//             visible={speechVisible && !solved}
//           />
//         }
//         actions={
//           <GameActionBar
//             onRestart={() => setOverlay("restartConfirm")}
//             onUndo={handleUndo}
//             onHint={handleHint}
//             undoDisabled={!guide.supportsUndo || !canUndo || inputLocked}
//             hintDisabled={inputLocked}
//           />
//         }
//       >
//         <Board
//           key={resetKey}
//           ref={boardRef}
//           gameId={gameId}
//           stageNumber={isBlockBuilder ? levelNumber : stageNumber}
//           onSolved={handleSolved}
//           onUndoAvailableChange={setCanUndo}
//           onInteractionStart={handleInteractionStart}
//           onRoundChange={isBlockBuilder ? setTestRound : undefined}
//         />
//       </GameLayout>
//       {showTestControls && (
//         <View style={styles.testControls}>
//           <Text style={styles.testTitle}>🛠 BLOCK BUILDER TEST</Text>

//           <View style={styles.testRow}>
//             <Text style={styles.testLabel}>LEVEL</Text>

//             <Pressable
//               style={styles.testButton}
//               onPress={() => handleTestLevelChange(-1)}
//               disabled={levelNumber <= 1}
//             >
//               <Text style={styles.testButtonText}>−</Text>
//             </Pressable>

//             <Text style={styles.testValue}>{levelNumber}</Text>

//             <Pressable
//               style={styles.testButton}
//               onPress={() => handleTestLevelChange(1)}
//               disabled={levelNumber >= TOTAL_LEVELS}
//             >
//               <Text style={styles.testButtonText}>+</Text>
//             </Pressable>
//           </View>

//           <View style={styles.testRow}>
//             <Text style={styles.testLabel}>ROUND</Text>

//             <Pressable
//               style={styles.testButton}
//               onPress={() => handleTestRoundChange(-1)}
//               disabled={testRound <= 1}
//             >
//               <Text style={styles.testButtonText}>−</Text>
//             </Pressable>

//             <Text style={styles.testValue}>
//               {testRound} / {ROUNDS_PER_LEVEL}
//             </Text>

//             <Pressable
//               style={styles.testButton}
//               onPress={() => handleTestRoundChange(1)}
//               disabled={testRound >= ROUNDS_PER_LEVEL}
//             >
//               <Text style={styles.testButtonText}>+</Text>
//             </Pressable>
//           </View>
//         </View>
//       )}
//       <GameOverlay
//         type={overlay}
//         gameId={gameId}
//         onResume={() => setOverlay(null)}
//         onRestart={restartPuzzle}
//         onExit={handleExit}
//       />

//       {solved && (
//         <GameSuccessScreen
//           stars={stars}
//           isLastStage={isLastStage}
//           onNextStage={handleNextStage}
//           onRetry={restartPuzzle}
//           onExit={handleExit}
//         />
//       )}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   root: {
//     flex: 1,
//     backgroundColor: colors.skyLight,
//   },
//   testControls: {
//     position: "absolute",
//     top: 110,
//     left: 12,
//     zIndex: 100,
//     elevation: 10,
//     backgroundColor: "rgba(255,255,255,0.96)",
//     borderRadius: 16,
//     padding: 10,
//     minWidth: 160,
//     borderWidth: 1,
//     borderColor: "#B8DDF0",
//   },

//   testTitle: {
//     fontSize: 11,
//     fontWeight: "800",
//     color: "#287CA5",
//     marginBottom: 8,
//   },

//   testRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginVertical: 4,
//   },

//   testLabel: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#526779",
//     width: 48,
//   },

//   testButton: {
//     width: 30,
//     height: 30,
//     borderRadius: 9,
//     backgroundColor: "#E4F4FC",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   testButtonText: {
//     fontSize: 19,
//     fontWeight: "800",
//     color: "#287CA5",
//   },

//   testValue: {
//     fontSize: 14,
//     fontWeight: "800",
//     color: "#243C50",
//     minWidth: 38,
//     textAlign: "center",
//   },
// });

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../navigation/navigationTypes";
import { colors } from "../design-system";
import { gameBackgrounds } from "../constants/gameAssets";
import { calcStars, gameGuides, TOTAL_STAGES } from "../data/gameGuides";
import { getGameBoard } from "../features/gameRegistry";
import type { GameBoardHandle } from "../features/gameBoardTypes";

import {
  GameLayout,
  GameHeader,
  GameActionBar,
  GameHintSystem,
  GameOverlay,
  GameSuccessScreen,
} from "../components";
import type { GameOverlayType } from "../components";
import type { FoxMessageKind } from "../components/game/GameHintSystem";

import {
  TOTAL_LEVELS,
  ROUNDS_PER_LEVEL,
} from "../features/block-builder/data/puzzles";

import { saveLevelResult } from "../features/progress/progressStorage";

type Props = NativeStackScreenProps<RootStackParamList, "Game">;

type FoxMessage = { kind: FoxMessageKind; text: string; key: number };

const SHOW_TEST_CONTROLS = true;

/**
 * 다섯 게임이 함께 쓰는 공통 플레이 화면.
 * 공통 UI를 조립하고 진행 상태(일시정지/힌트/성공/이동)만 관리합니다.
 * 퍼즐 규칙과 조작은 게임별 GameBoard가 담당합니다. (features/gameRegistry.ts)
 */
export function GameScreen({ navigation, route }: Props) {
  const { gameId, stageNumber, levelNumber } = route.params;

  const guide = gameGuides[gameId];
  const Board = getGameBoard(gameId);
  const boardRef = useRef<GameBoardHandle>(null);

  const [overlay, setOverlay] = useState<GameOverlayType>(null);
  const [solved, setSolved] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [canUndo, setCanUndo] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  // 여우는 항상 보이고, 말풍선만 켜고 끕니다. (진입 시 intro 표시)
  const [speechVisible, setSpeechVisible] = useState(true);
  const [foxMessage, setFoxMessage] = useState<FoxMessage>({
    kind: "intro",
    text: guide.intro,
    key: 0,
  });

  const isBlockBuilder = gameId === "blockBuilder";

  const [testRound, setTestRound] = useState(1);

  const showTestControls = __DEV__ && SHOW_TEST_CONTROLS && isBlockBuilder;

  // 힌트를 쓸수록 획득 가능한 별이 줄어듭니다. (재시작하면 함께 초기화)
  const stars = calcStars(hintsUsed);

  const currentLevel = isBlockBuilder ? levelNumber : stageNumber;
  const totalLevels = isBlockBuilder ? TOTAL_LEVELS : TOTAL_STAGES;
  const isLastStage = currentLevel >= totalLevels;

  // 같은 클리어 결과가 중복 저장되는 것을 방지
  const resultSavedRef = useRef(false);

  const inputLocked = solved || overlay !== null;

  /* ───────── 이동 ───────── */

  const handleExit = useCallback(() => {
    setOverlay(null);
    navigation.goBack();
  }, [navigation]);

  const handleNextStage = () => {
    if (isLastStage) {
      handleExit();
      return;
    }

    if (isBlockBuilder) {
      navigation.replace("Game", {
        gameId,
        levelNumber: levelNumber + 1,
        stageNumber: 1,
      });
      return;
    }

    navigation.replace("Game", {
      gameId,
      levelNumber,
      stageNumber: stageNumber + 1,
    });
  };

  const handleTestLevelChange = (direction: -1 | 1) => {
    const nextLevel = levelNumber + direction;

    if (nextLevel < 1 || nextLevel > TOTAL_LEVELS) return;

    navigation.replace("Game", {
      gameId,
      levelNumber: nextLevel,
      stageNumber: 1,
    });
  };

  const handleTestRoundChange = (direction: -1 | 1) => {
    const nextRound = testRound + direction;

    if (nextRound < 1 || nextRound > ROUNDS_PER_LEVEL) return;

    boardRef.current?.setTestRound?.(nextRound);

    setTestRound(nextRound);
    setCanUndo(false);
    setSolved(false);
    setOverlay(null);
    setHintsUsed(0);
    setSpeechVisible(true);

    setFoxMessage((prev) => ({
      kind: "intro",
      text: guide.intro,
      key: prev.key + 1,
    }));
  };
  /* ───────── 게임 진행 ───────── */

  const restartPuzzle = () => {
    resultSavedRef.current = false;

    setResetKey((k) => k + 1); // GameBoard를 새로 마운트
    setCanUndo(false);
    setSolved(false);
    setOverlay(null);
    setHintsUsed(0);
    setSpeechVisible(true);
    setFoxMessage((prev) => ({
      kind: "intro",
      text: guide.intro,
      key: prev.key + 1,
    }));
  };

  const handleHint = () => {
    if (inputLocked) return;

    const next = hintsUsed + 1;
    setHintsUsed(next);

    const text = guide.hints[Math.min(next, guide.hints.length) - 1];
    setFoxMessage({ kind: "hint", text, key: next });
    setSpeechVisible(true);

    // 화면 위 시각적 힌트는 GameBoard가 직접 표시
    boardRef.current?.showHint(next);
  };

  const handleUndo = () => {
    if (inputLocked) return;
    boardRef.current?.undo();
  };

  // GameBoard가 "실제 퍼즐 조작이 시작된 순간"에 호출 → 말풍선만 숨김
  const handleInteractionStart = useCallback(() => {
    setSpeechVisible(false);
  }, []);

  const handleSolved = useCallback(() => {
    if (resultSavedRef.current) return;

    resultSavedRef.current = true;

    setSolved(true);
    setSpeechVisible(false);
    setOverlay(null);

    void saveLevelResult({
      gameId,
      levelNumber: currentLevel,
      stars,
      totalLevels,
    })
      .then((progress) => {
        console.log("[PROGRESS SAVED]", {
          gameId,
          level: currentLevel,
          stars,
          totalStars: progress.totalStars,
          unlockedLevel: progress.unlockedLevel,
        });
      })
      .catch((error) => {
        console.error("[PROGRESS SAVE ERROR]", error);
      });
  }, [gameId, currentLevel, stars, totalLevels]);

  /* ───────── 시스템 이벤트 ───────── */

  // 안드로이드 뒤로 가기: 오버레이가 있으면 닫고, 없으면 나가기 확인
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (solved) {
        handleExit();
      } else if (overlay) {
        setOverlay(null);
      } else {
        setOverlay("exitConfirm");
      }
      return true;
    });
    return () => sub.remove();
  }, [overlay, solved, handleExit]);

  // 앱이 백그라운드로 가면 자동 일시정지
  const solvedRef = useRef(solved);
  solvedRef.current = solved;

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active" && !solvedRef.current) {
        setOverlay((prev) => prev ?? "pause");
      }
    });
    return () => sub.remove();
  }, []);

  console.log("[LEVEL TEST]", {
    routeLevelNumber: levelNumber,
    routeStageNumber: stageNumber,
    boardLevel: isBlockBuilder ? levelNumber : stageNumber,
  });
  /* ───────── 화면 ───────── */

  return (
    <View style={styles.root}>
      <GameLayout
        background={gameBackgrounds[gameId]}
        backgroundColor={colors.skyLight}
        header={
          <GameHeader
            gameId={gameId}
            levelNumber={levelNumber}
            stageNumber={stageNumber}
            stars={stars}
            onBack={() => setOverlay("exitConfirm")}
            onHelp={() => setOverlay("help")}
          />
        }
        guide={
          <GameHintSystem
            message={foxMessage.text}
            messageKey={foxMessage.key}
            kind={foxMessage.kind}
            visible={speechVisible && !solved}
          />
        }
        actions={
          <GameActionBar
            onRestart={() => setOverlay("restartConfirm")}
            onUndo={handleUndo}
            onHint={handleHint}
            undoDisabled={!guide.supportsUndo || !canUndo || inputLocked}
            hintDisabled={inputLocked}
          />
        }
      >
        <Board
          key={resetKey}
          ref={boardRef}
          gameId={gameId}
          stageNumber={isBlockBuilder ? levelNumber : stageNumber}
          onSolved={handleSolved}
          onUndoAvailableChange={setCanUndo}
          onInteractionStart={handleInteractionStart}
          onRoundChange={isBlockBuilder ? setTestRound : undefined}
        />
      </GameLayout>
      {showTestControls && (
        <View style={styles.testControls}>
          <Text style={styles.testTitle}>🛠 BLOCK BUILDER TEST</Text>

          <View style={styles.testRow}>
            <Text style={styles.testLabel}>LEVEL</Text>

            <Pressable
              style={styles.testButton}
              onPress={() => handleTestLevelChange(-1)}
              disabled={levelNumber <= 1}
            >
              <Text style={styles.testButtonText}>−</Text>
            </Pressable>

            <Text style={styles.testValue}>{levelNumber}</Text>

            <Pressable
              style={styles.testButton}
              onPress={() => handleTestLevelChange(1)}
              disabled={levelNumber >= TOTAL_LEVELS}
            >
              <Text style={styles.testButtonText}>+</Text>
            </Pressable>
          </View>

          <View style={styles.testRow}>
            <Text style={styles.testLabel}>ROUND</Text>

            <Pressable
              style={styles.testButton}
              onPress={() => handleTestRoundChange(-1)}
              disabled={testRound <= 1}
            >
              <Text style={styles.testButtonText}>−</Text>
            </Pressable>

            <Text style={styles.testValue}>
              {testRound} / {ROUNDS_PER_LEVEL}
            </Text>

            <Pressable
              style={styles.testButton}
              onPress={() => handleTestRoundChange(1)}
              disabled={testRound >= ROUNDS_PER_LEVEL}
            >
              <Text style={styles.testButtonText}>+</Text>
            </Pressable>
          </View>
        </View>
      )}
      <GameOverlay
        type={overlay}
        gameId={gameId}
        onResume={() => setOverlay(null)}
        onRestart={restartPuzzle}
        onExit={handleExit}
      />

      {solved && (
        <GameSuccessScreen
          stars={stars}
          isLastStage={isLastStage}
          onNextStage={handleNextStage}
          onRetry={restartPuzzle}
          onExit={handleExit}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.skyLight,
  },
  testControls: {
    position: "absolute",
    top: 110,
    left: 12,
    zIndex: 100,
    elevation: 10,
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 16,
    padding: 10,
    minWidth: 160,
    borderWidth: 1,
    borderColor: "#B8DDF0",
  },

  testTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#287CA5",
    marginBottom: 8,
  },

  testRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 4,
  },

  testLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#526779",
    width: 48,
  },

  testButton: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: "#E4F4FC",
    alignItems: "center",
    justifyContent: "center",
  },

  testButtonText: {
    fontSize: 19,
    fontWeight: "800",
    color: "#287CA5",
  },

  testValue: {
    fontSize: 14,
    fontWeight: "800",
    color: "#243C50",
    minWidth: 38,
    textAlign: "center",
  },
});
