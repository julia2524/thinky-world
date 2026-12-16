import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  BackHandler,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from "react-native";
import { Text } from "../components/common/AppText";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../navigation/navigationTypes";
import { colors } from "../design-system";
import { gameBackgrounds } from "../constants/gameAssets";
import { calcStars, gameGuides, TOTAL_STAGES } from "../data/gameGuides";
import {
  getGameBoard,
  getGameRoundsPerLevel,
  getGameTotalLevels,
  isLevelBasedGame,
} from "../features/gameRegistry";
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
  getGameProgress,
  resetAllProgress,
  saveLevelResult,
} from "../features/progress/progressStorage";
import {
  recordLevelResult,
  recordLevelStart,
  type LevelRewards,
} from "../features/player/playerStore";
import { HapticPressable as Pressable } from "../components/common/HapticPressable";

type Props = NativeStackScreenProps<RootStackParamList, "Game">;

type FoxMessage = { kind: FoxMessageKind; text: string; key: number };

/** 개발자 테스트 패널 (Level · Round 바로 가기). 개발 빌드(__DEV__)에서만 보이고, false 로 바꾸면 숨김 */
const SHOW_TEST_CONTROLS = false;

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
  /** 이번에 깨서 받은 것 (도토리 · 배지 · 도감 …) — 성공 화면에 칩으로 */
  const [rewards, setRewards] = useState<LevelRewards | null>(null);
  // 헤더 제목 배너 가운데 (보드를 제목과 같은 세로선에 맞출 때 사용)
  const [titleCenterX, setTitleCenterX] = useState<number | null>(null);
  // 여우는 항상 보이고, 말풍선만 켜고 끕니다. (진입 시 intro 표시)
  const [speechVisible, setSpeechVisible] = useState(true);
  const [foxMessage, setFoxMessage] = useState<FoxMessage>({
    kind: "intro",
    text: guide.intro,
    key: 0,
  });

  // Level 안에 Round 가 있는 게임 (Block Builder, Secret Architect …)
  const levelBased = isLevelBasedGame(gameId);

  const [testRound, setTestRound] = useState(1);
  /** 보드가 정한 배경 (없으면 게임 기본 배경) */
  const [boardBackground, setBoardBackground] =
    useState<ImageSourcePropType | null>(null);

  const showTestControls = __DEV__ && SHOW_TEST_CONTROLS;
  const roundsPerLevel = getGameRoundsPerLevel(gameId);

  // 힌트를 쓸수록 획득 가능한 별이 줄어듭니다. (재시작하면 함께 초기화)
  const stars = calcStars(hintsUsed);

  const currentLevel = levelBased ? levelNumber : stageNumber;
  const totalLevels = levelBased
    ? getGameTotalLevels(gameId, TOTAL_STAGES)
    : TOTAL_STAGES;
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

    if (levelBased) {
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
    const nextLevel = currentLevel + direction;

    if (nextLevel < 1 || nextLevel > totalLevels) return;

    navigation.replace(
      "Game",
      levelBased
        ? { gameId, levelNumber: nextLevel, stageNumber: 1 }
        : { gameId, levelNumber, stageNumber: nextLevel },
    );
  };

  const handleTestRoundChange = (direction: -1 | 1) => {
    const nextRound = testRound + direction;

    if (nextRound < 1 || nextRound > roundsPerLevel) return;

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
  const [progressResetDone, setProgressResetDone] = useState(false);
  const handleTestResetProgress = () => {
    void resetAllProgress().then(() => {
      console.log("[PROGRESS RESET] 모든 게임 진행도를 지웠습니다");
      setProgressResetDone(true);
    });
  };

  /* ───────── 게임 진행 ───────── */

  const restartPuzzle = () => {
    resultSavedRef.current = false;
    recordLevelStart(gameId, currentLevel); // 다시 하기도 한 번 더 도전
    setRewards(null);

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

    // 화면 위 시각적 힌트는 GameBoard가 직접 표시
    const consumed = boardRef.current?.showHint(next);

    // 퍼즐 시작 전 안내 등 "힌트로 세지 않는" 경우: 별은 그대로, 여우가 시작 방법만 다시 안내
    if (consumed === false) {
      setFoxMessage((prev) => ({
        kind: "hint",
        text: guide.intro,
        key: prev.key + 1,
      }));
      setSpeechVisible(true);
      return;
    }

    setHintsUsed(next);

    const text = guide.hints[Math.min(next, guide.hints.length) - 1];
    setFoxMessage((prev) => ({ kind: "hint", text, key: prev.key + 1 }));
    setSpeechVisible(true);
  };

  const handleUndo = () => {
    if (inputLocked) return;
    boardRef.current?.undo();
  };

  // GameBoard가 라운드마다 다른 안내를 보낼 때 → 여우 말풍선을 그 문장으로 다시 보여 줌
  const handleGuideMessage = useCallback((text: string) => {
    setFoxMessage((prev) =>
      prev.text === text && prev.kind === "intro"
        ? prev
        : { kind: "intro", text, key: prev.key + 1 },
    );
    setSpeechVisible(true);
  }, []);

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

    void getGameProgress(gameId)
      .then(async (before) => {
        const prevStars = before.clearedLevels[String(currentLevel)] ?? 0;
        const progress = await saveLevelResult({
          gameId,
          levelNumber: currentLevel,
          stars,
          totalLevels,
        });
        setRewards(
          await recordLevelResult({
            gameId,
            level: currentLevel,
            stars,
            prevStars,
            hintsUsed,
          }),
        );
        return progress;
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
  }, [gameId, currentLevel, stars, totalLevels, hintsUsed]);

  // 레벨에 들어올 때마다 도전 1회 (두 번 이상 도전해서 깨면 "포기하지 않는 탐험가")
  // (개발 모드 StrictMode 는 effect 를 두 번 부르므로 같은 레벨은 한 번만 센다)
  const startedRef = useRef<string | null>(null);
  useEffect(() => {
    const k = `${gameId}:${currentLevel}`;
    if (startedRef.current === k) return;
    startedRef.current = k;
    recordLevelStart(gameId, currentLevel);
  }, [gameId, currentLevel]);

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

  // console.log("[LEVEL TEST]", {
  //   routeLevelNumber: levelNumber,
  //   routeStageNumber: stageNumber,
  // });
  /* ───────── 화면 ───────── */

  return (
    <View style={styles.root}>
      <GameLayout
        background={boardBackground ?? gameBackgrounds[gameId]}
        backgroundColor={colors.skyLight}
        header={
          <GameHeader
            gameId={gameId}
            levelNumber={levelNumber}
            stageNumber={stageNumber}
            stars={stars}
            onBack={() => setOverlay("exitConfirm")}
            onHelp={() => setOverlay("help")}
            onTitleCenterChange={setTitleCenterX}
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
          stageNumber={levelBased ? levelNumber : stageNumber}
          onSolved={handleSolved}
          onUndoAvailableChange={setCanUndo}
          onInteractionStart={handleInteractionStart}
          titleCenterX={titleCenterX}
          onRoundChange={setTestRound}
          onBackgroundChange={setBoardBackground}
          onGuideMessage={handleGuideMessage}
        />
      </GameLayout>
      {showTestControls && (
        <View style={styles.testControls}>
          <Text style={styles.testTitle}>🛠 TEST · {gameId}</Text>

          <View style={styles.testRow}>
            <Text style={styles.testLabel}>LEVEL</Text>

            <Pressable
              style={styles.testButton}
              onPress={() => handleTestLevelChange(-1)}
              disabled={currentLevel <= 1}
            >
              <Text style={styles.testButtonText}>−</Text>
            </Pressable>

            <Text style={styles.testValue}>
              {currentLevel} / {totalLevels}
            </Text>

            <Pressable
              style={styles.testButton}
              onPress={() => handleTestLevelChange(1)}
              disabled={currentLevel >= totalLevels}
            >
              <Text style={styles.testButtonText}>+</Text>
            </Pressable>
          </View>

          {roundsPerLevel > 1 && (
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
                {testRound} / {roundsPerLevel}
              </Text>

              <Pressable
                style={styles.testButton}
                onPress={() => handleTestRoundChange(1)}
                disabled={testRound >= roundsPerLevel}
              >
                <Text style={styles.testButtonText}>+</Text>
              </Pressable>
            </View>
          )}
          <Pressable
            style={styles.testResetButton}
            onPress={handleTestResetProgress}
          >
            <Text style={styles.testResetText}>
              {progressResetDone ? "✓ 초기화됨" : "진행도 초기화"}
            </Text>
          </Pressable>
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
          rewards={rewards}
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
  testResetButton: {
    marginTop: 6,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#FDECEC",
    borderWidth: 1,
    borderColor: "#F2B8B8",
    alignItems: "center",
  },
  testResetText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#B0413E",
  },
  testControls: {
    position: "absolute",
    bottom: 10,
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
