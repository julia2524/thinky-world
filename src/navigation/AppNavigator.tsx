import React from "react";

import { NavigationContainer, type NavigationState } from "@react-navigation/native";

import { playBgm, trackForRoute } from "../services/bgm";

import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { MainWorldScreen } from "../screens/MainWorldScreen";
import { StageMapScreen } from "../screens/StageMapScreen";
import { GameScreen } from "../screens/GameScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { AchievementsScreen } from "../features/menus/AchievementsScreen";
import { CollectionScreen } from "../features/menus/CollectionScreen";
import { CodexScreen } from "../features/menus/CodexScreen";
import { ShopScreen } from "../features/menus/ShopScreen";

import { colors } from "../design-system";

import type { GameId } from "../design-system";
import type { RootStackParamList } from "./navigationTypes";

const Stack = createNativeStackNavigator<RootStackParamList>();

/** 지금 보이는 화면에 맞는 배경음악 */
function bgmFor(state: NavigationState | undefined) {
  const route = state?.routes[state.index];
  if (!route) return;
  playBgm(trackForRoute(route.name, route.params as { gameId?: GameId } | undefined));
}

export function AppNavigator() {
  const handleSelectGame = (
    navigation: {
      navigate: (screen: "StageMap", params: { gameId: GameId }) => void;
    },
    gameId: GameId,
  ) => {
    navigation.navigate("StageMap", { gameId });
  };

  return (
    <NavigationContainer onReady={() => playBgm("home")} onStateChange={bgmFor}>
      <Stack.Navigator
        initialRouteName="MainWorld"
        screenOptions={{
          headerShown: false,
          animation: "fade",
          contentStyle: {
            backgroundColor: colors.creamLight,
          },
        }}
      >
        <Stack.Screen name="MainWorld">
          {({ navigation }) => (
            <MainWorldScreen
              onSelectGame={(gameId) => handleSelectGame(navigation, gameId)}
              onOpenSettings={() => navigation.navigate("Settings")}
              onOpenMenu={(key) =>
                navigation.navigate(
                  ({ achievements: "Achievements", collection: "Collection", encyclopedia: "Encyclopedia", shop: "Shop" } as const)[key],
                )
              }
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Settings">
          {({ navigation }) => <SettingsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>

        <Stack.Screen name="Achievements">
          {({ navigation }) => <AchievementsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>

        <Stack.Screen name="Collection">
          {({ navigation, route }) => <CollectionScreen onBack={() => navigation.goBack()} tryOn={route.params?.tryOn} />}
        </Stack.Screen>

        <Stack.Screen name="Encyclopedia">
          {({ navigation }) => <CodexScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>

        <Stack.Screen name="Shop">
          {({ navigation }) => (
            <ShopScreen
              onBack={() => navigation.goBack()}
              // 가게 → 컬렉션으로 바꿔 가기 (뒤로 가면 홈)
              onTryOn={(id) => navigation.replace("Collection", { tryOn: id })}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="StageMap" component={StageMapScreen} />

        <Stack.Screen name="Game" component={GameScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
