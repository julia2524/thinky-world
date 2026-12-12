import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppNavigator } from "./src/navigation/AppNavigator";
import { A } from "./src/constants/assets";
import { colors } from "./src/design-system";
import { preloadImageAssets } from "./src/utils/preloadAssets";
import { blockBuilderAssets } from "./src/features/block-builder/theme/blockBuilderTheme";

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

    const criticalAssets = [
      A.bg,
      A.fox,
      A.foxAvatar,
      A.logo,
      A.gameScreen.titleBanner,
      A.gameScreen.blockBuilder,
      ...Object.values(A.ui),
      ...Object.values(A.icons),
      ...Object.values(A.landmarks),
      ...Object.values(A.deco),
      ...Object.values(A.stagemap),
      ...blockBuilderCellAssets,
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
