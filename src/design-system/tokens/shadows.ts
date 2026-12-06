import { ViewStyle } from "react-native";

const shadowColor = "#704B31";
const make = (
  y: number,
  opacity: number,
  r: number,
  elevation: number,
): ViewStyle => ({
  shadowColor,
  shadowOffset: { width: 0, height: y },
  shadowOpacity: opacity,
  shadowRadius: r,
  elevation,
});

export const shadows = {
  subtle: make(2, 0.1, 4, 2),
  soft: make(3, 0.13, 6, 3),
  card: make(5, 0.16, 9, 5),
  raised: make(6, 0.2, 12, 7),
  floating: make(9, 0.22, 16, 10),
};
