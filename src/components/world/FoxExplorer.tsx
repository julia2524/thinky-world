import React from "react";
import { Image, ImageSourcePropType, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, shadows } from "../../design-system";

type Props = {
  /** 여우 PNG(투명 배경)가 준비되면 넘겨 주세요. */
  source?: ImageSourcePropType;
  size?: number;
};

export function FoxExplorer({ source, size = 120 }: Props) {
  if (source) {
    return (
      <Image
        source={source}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    );
  }
  return (
    <View
      style={[
        styles.placeholder,
        { width: size, height: size, borderRadius: size / 2 },
        shadows.card,
      ]}
      accessibilityLabel="여우 탐험가"
    >
      <MaterialCommunityIcons
        name="paw"
        size={size * 0.5}
        color={colors.creamLight}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: "#F08A35",
    borderWidth: 4,
    borderBottomWidth: 8,
    borderColor: "#C2621C",
    alignItems: "center",
    justifyContent: "center",
  },
});
