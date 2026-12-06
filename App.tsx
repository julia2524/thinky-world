import React from "react";
import { Alert } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MainWorldScreen } from "./src/screens/MainWorldScreen";

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <MainWorldScreen onSelectGame={(id) => Alert.alert("게임 선택", id)} />
    </SafeAreaProvider>
  );
}
