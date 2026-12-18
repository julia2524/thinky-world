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
import { rotateLabAssets } from "./src/features/rotateLab/theme/rotateLabTheme";
import { patternMachineAssets } from "./src/features/patternMachine/theme/patternMachineAssets";
import { balanceLabAssets } from "./src/features/balanceLab/theme/balanceLabAssets";
import * as Font from "expo-font";
import { initLanguage } from "./src/i18n";
import { FONT_FILES, markFontsReady } from "./src/i18n/fonts";
import { loadPlayer } from "./src/features/player/playerStore";
import { loadSettings } from "./src/features/settings/settingsStorage";
import { settingsAssets } from "./src/features/settings/settingsAssets";
import { menuPreload } from "./src/features/menus/menuAssets";
import { preloadSfx } from "./src/services/sfx";
import { themePreload } from "./src/features/player/themeArt";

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
      // Rotate Lab 원형 장치 · 선택지 카드
      ...Object.values(rotateLabAssets).filter((src): src is NonNullable<typeof src> => Boolean(src)),
      // Pattern Machine 보석 · 돌판 · 장면 판 · 장면 배경
      ...patternMachineAssets,
      ...balanceLabAssets,
      ...settingsAssets,
      ...menuPreload,
      // 퍼즐 테마 그림 (넣은 것만)
      ...themePreload,
    ];

    // 언어별 귀여운 글꼴 (못 불러오면 기본 글꼴로 그대로 진행)
    const fonts = Font.loadAsync(FONT_FILES)
      .then(() => markFontsReady(true))
      .catch((e) => console.warn("[FONTS]", e));

    // 효과음을 미리 불러 둔다 (누르는 순간 바로 나게)
    preloadSfx();

    Promise.all([preloadImageAssets(criticalAssets), initLanguage(), loadSettings(), loadPlayer(), fonts]).finally(() => {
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
