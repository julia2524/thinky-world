import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../navigation/navigationTypes";
import { colors, typography } from "../design-system";

import {
  GameLayout,
  GameHeader,
  GameActionBar,
  GameOverlay,
  JellyButton,
} from "../components";

import type { GameOverlayType } from "../components/game/GameOverlay";

type Props = NativeStackScreenProps<RootStackParamList, "Game">;

export function GameScreen({ navigation, route }: Props) {
  const { gameId, stageNumber } = route.params;

  const [overlayType, setOverlayType] = useState<GameOverlayType>(null);
  const [progress, setProgress] = useState(0);
  const [stars, setStars] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);

  const handleRestart = () => {
    setProgress(0);
    setStars(0);
    setHintVisible(false);
    setOverlayType(null);
  };

  const handleHint = () => {
    setHintVisible(true);
  };

  const handleTestSuccess = () => {
    setProgress(1);
    setStars(3);
    setHintVisible(false);
    setOverlayType("success");
  };

  const handleNextStage = () => {
    setOverlayType(null);

    navigation.replace("Game", {
      gameId,
      stageNumber: stageNumber + 1,
    });
  };

  const handleRetry = () => {
    handleRestart();
  };

  const handleExit = () => {
    setOverlayType(null);
    navigation.goBack();
  };

  return (
    <>
      <GameLayout
        header={
          <GameHeader
            gameId={gameId}
            stageNumber={stageNumber}
            progress={progress}
            stars={stars}
            onExit={handleExit}
            onPause={() => setOverlayType("pause")}
          />
        }
        footer={<GameActionBar onHint={handleHint} onRestart={handleRestart} />}
        backgroundColor={colors.skyLight}
        contentPadding={12}
      >
        <View style={styles.gameArea}>
          <Text style={styles.fox}>🦊</Text>

          <Text style={styles.title}>{gameId}</Text>

          <Text style={styles.stage}>
            STAGE {String(stageNumber).padStart(2, "0")}
          </Text>

          <Text style={styles.description}>
            여기에 실제 퍼즐이 들어갈 거야!
          </Text>

          {hintVisible && (
            <View style={styles.hintBox}>
              <Text style={styles.hintText}>💡 주변을 천천히 살펴보자!</Text>
            </View>
          )}

          <JellyButton
            label="테스트 퍼즐 완성하기"
            onPress={handleTestSuccess}
            style={styles.successButton}
          />

          <Text style={styles.testCaption}>
            전체 게임 흐름 확인을 위한 임시 버튼
          </Text>
        </View>
      </GameLayout>

      <GameOverlay
        type={overlayType}
        stars={stars}
        onResume={() => setOverlayType(null)}
        onExit={handleExit}
        onNextStage={handleNextStage}
        onRetry={handleRetry}
        onHint={() => {
          setOverlayType(null);
          setHintVisible(true);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  gameArea: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.creamLight,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: colors.creamDeep,
    gap: 10,
    padding: 16,
  },

  fox: {
    fontSize: 54,
  },

  title: {
    ...typography.heading2,
    color: colors.textPrimary,
    textAlign: "center",
  },

  stage: {
    ...typography.subtitle,
    color: colors.ocean,
  },

  description: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
  },

  hintBox: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: colors.goldLight,
    borderRadius: 14,
  },

  hintText: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: "700",
  },

  successButton: {
    marginTop: 10,
    width: "70%",
    maxWidth: 300,
  },

  testCaption: {
    ...typography.small,
    color: colors.textMuted,
  },
});
