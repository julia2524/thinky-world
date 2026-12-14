import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppNavigator } from "./src/navigation/AppNavigator";
import { A } from "./src/constants/assets";
import { colors } from "./src/design-system";
import { preloadImageAssets } from "./src/utils/preloadAssets";
import { blockBuilderAssets } from "./src/features/block-builder/theme/blockBuilderTheme";
import { secretArchitectAssets } from "./src/features/secretArchitect/theme/secretArchitectTheme";
import { getLevelPicture } from "./src/features/secretArchitect/stages/levelPictures";

export default function App() {
  const [isAssetsReady, setIsAssetsReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    const blockBuilderCellAssets = [
      blockBuilderAssets.boardPlate,
      blockBuilderAssets.targetCell,
      blockBuilderAssets.trayPlate,
      ...Object.values(blockBuilderAssets.pieceCells),
      ...Object.values(A.pieceCells),
    ].filter((src): src is NonNullable<typeof src> => Boolean(src));

    // Secret Architect 퍼즐판 틀 · 레버(받침·손잡이·축 덮개) — secretArchitectAssets 에 넣은 이미지는 자동으로 포함
    // + 첫 레벨 그림 (나머지 레벨 그림은 각 레벨에 들어갈 때 불러오고, 다음 레벨 그림은 미리 받아 둠)
    const secretArchitectChrome = [
      ...Object.values(secretArchitectAssets),
      getLevelPicture(1),
    ].filter((src): src is NonNullable<typeof src> => Boolean(src));

    const criticalAssets = [
      A.bg,
      A.fox,
      A.foxAvatar,
      A.foxSuccess,
      A.logo,
      ...Object.values(A.gameScreen),
      ...Object.values(A.ui),
      ...Object.values(A.icons),
      ...Object.values(A.landmarks),
      ...Object.values(A.deco),
      ...Object.values(A.stagemap),
      ...blockBuilderCellAssets,
      ...secretArchitectChrome,
    ];

    preloadImageAssets(criticalAssets).finally(() => {
      if (mounted) {
        setIsAssetsReady(true);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar hidden />
      {isAssetsReady ? (
        <AppNavigator />
      ) : (
        <View style={styles.splashFallback} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashFallback: {
    flex: 1,
    backgroundColor: colors.skyLight,
  },
});
