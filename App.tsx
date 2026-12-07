// import React from "react";
// import { StatusBar } from "expo-status-bar";
// import { SafeAreaProvider } from "react-native-safe-area-context";

// import { AppNavigator } from "./src/navigation/AppNavigator";

// export default function App() {
//   return (
//     <SafeAreaProvider>
//       <StatusBar hidden />
//       <AppNavigator />
//     </SafeAreaProvider>
//   );
// }

import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppNavigator } from "./src/navigation/AppNavigator";
import { A } from "./src/constants/assets";
import { colors } from "./src/design-system";
import { preloadImageAssets } from "./src/utils/preloadAssets";

export default function App() {
  const [isAssetsReady, setIsAssetsReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    const criticalAssets = [
      A.bg,
      A.fox,
      A.foxAvatar,
      A.logo,
      A.icons.star,
      A.icons.gift,
      ...Object.values(A.landmarks),
      ...Object.values(A.deco),
      A.stagemap.stagemap1,
      A.stagemap.stagemap2,
      A.stagemap.stagemap3,
      A.stagemap.stagemap4,
      A.stagemap.stagemap5,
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
