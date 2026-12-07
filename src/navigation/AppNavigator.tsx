// import React from "react";
// import { View, Text, StyleSheet, Pressable } from "react-native";

// import { NavigationContainer } from "@react-navigation/native";

// import {
//   createNativeStackNavigator,
//   type NativeStackScreenProps,
// } from "@react-navigation/native-stack";

// import { StageMapScreen } from "../screens/StageMapScreen";

// import { colors } from "../design-system";
// import { games } from "../data/games";

// import type { GameId } from "../design-system";
// import type { RootStackParamList } from "./navigationTypes";
// import { MainWorldScreen } from "../screens/MainWorldScreen";

// const Stack = createNativeStackNavigator<RootStackParamList>();

// type GameProps = NativeStackScreenProps<RootStackParamList, "Game">;

// function GamePlaceholderScreen({ navigation, route }: GameProps) {
//   const { gameId, stageNumber } = route.params;

//   const game = games.find((item) => item.id === gameId);

//   return (
//     <View style={styles.gameContainer}>
//       <Text style={styles.gameEmoji}>🦊</Text>

//       <Text style={styles.gameTitle}>{game?.name ?? "Thinky World"}</Text>

//       <Text style={styles.stageText}>STAGE {stageNumber}</Text>

//       <Text style={styles.description}>Your adventure is about to begin!</Text>

//       <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
//         <Text style={styles.backButtonText}>Back to Stage Map</Text>
//       </Pressable>
//     </View>
//   );
// }

// export function AppNavigator() {
//   const handleSelectGame = (
//     navigation: {
//       navigate: (screen: "StageMap", params: { gameId: GameId }) => void;
//     },
//     gameId: GameId,
//   ) => {
//     navigation.navigate("StageMap", { gameId });
//   };

//   return (
//     <NavigationContainer>
//       <Stack.Navigator
//         initialRouteName="MainWorld"
//         screenOptions={{
//           headerShown: false,
//           animation: "fade",
//           contentStyle: {
//             backgroundColor: colors.creamLight,
//           },
//         }}
//       >
//         <Stack.Screen name="MainWorld">
//           {({ navigation }) => (
//             <MainWorldScreen
//               onSelectGame={(gameId) => handleSelectGame(navigation, gameId)}
//             />
//           )}
//         </Stack.Screen>

//         <Stack.Screen name="StageMap" component={StageMapScreen} />

//         <Stack.Screen name="Game" component={GamePlaceholderScreen} />
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }

// const styles = StyleSheet.create({
//   gameContainer: {
//     flex: 1,
//     backgroundColor: colors.skyLight,
//     alignItems: "center",
//     justifyContent: "center",
//     padding: 24,
//   },

//   gameEmoji: {
//     fontSize: 64,
//     marginBottom: 12,
//   },

//   gameTitle: {
//     fontSize: 30,
//     fontWeight: "900",
//     color: colors.textPrimary,
//   },

//   stageText: {
//     marginTop: 12,
//     fontSize: 20,
//     fontWeight: "900",
//     color: colors.ocean,
//   },

//   description: {
//     marginTop: 12,
//     fontSize: 15,
//     color: colors.textSecondary,
//   },

//   backButton: {
//     marginTop: 30,
//     backgroundColor: colors.wood,
//     paddingHorizontal: 24,
//     paddingVertical: 14,
//     borderRadius: 18,
//     borderBottomWidth: 4,
//     borderBottomColor: colors.woodDeep,
//   },

//   backButtonText: {
//     color: "#FFFFFF",
//     fontWeight: "900",
//     fontSize: 15,
//   },
// });

import React from "react";

import { NavigationContainer } from "@react-navigation/native";

import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { MainWorldScreen } from "../screens/MainWorldScreen";
import { StageMapScreen } from "../screens/StageMapScreen";
import { GameScreen } from "../screens/GameScreen";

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
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="StageMap" component={StageMapScreen} />

        <Stack.Screen name="Game" component={GameScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
