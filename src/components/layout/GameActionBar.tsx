import React from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";

import { spacing } from "../../design-system";
import { JellyButton } from "../buttons/JellyButton";
import { WoodenButton } from "../buttons/WoodenButton";

type Props = {
  onHint: () => void;
  onRestart: () => void;
  hintDisabled?: boolean;
  restartDisabled?: boolean;
};

export function GameActionBar({
  onHint,
  onRestart,
  hintDisabled = false,
  restartDisabled = false,
}: Props) {
  const { width, height } = useWindowDimensions();

  const scale = Math.min(width / 844, height / 390);
  const s = Math.max(0.75, Math.min(scale, 1.25));

  return (
    <View
      style={[
        styles.container,
        {
          gap: 12 * s,
          paddingVertical: 2 * s,
        },
      ]}
    >
      <JellyButton
        label="힌트"
        variant="gold"
        onPress={onHint}
        disabled={hintDisabled}
        style={styles.button}
      />

      <WoodenButton
        label="다시 시작"
        icon="refresh"
        onPress={onRestart}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  button: {
    flex: 1,
    maxWidth: 220,
  },
});
