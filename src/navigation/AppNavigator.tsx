import React from "react";

import { NavigationContainer } from "@react-navigation/native";

import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { MainWorldScreen } from "../screens/MainWorldScreen";
import { StageMapScreen } from "../screens/StageMapScreen";
import { GameScreen } from "../screens/GameScreen";
import { SettingsScreen } from "../screens/SettingsScreen";

import { colors } from "../design-system";

import type { GameId } from "../design-system";
import type { RootStackParamList } from "./navigationTypes";

const Stack = createNativeStackNavigator<RootStackParamList>();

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
    <NavigationContainer>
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
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Settings">
          {({ navigation }) => <SettingsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>

        <Stack.Screen name="StageMap" component={StageMapScreen} />

        <Stack.Screen name="Game" component={GameScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
