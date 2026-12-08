// import React from "react";
// import { Pressable, StyleSheet, View } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import { MaterialCommunityIcons } from "@expo/vector-icons";

// import { colors, radius, shadows } from "../../design-system";
// import { useGameScale } from "../../hooks/useGameScale";

// type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

// type Props = {
//   onRestart: () => void;
//   onUndo: () => void;
//   onHint: () => void;

//   restartDisabled?: boolean;
//   /** 게임이 지원하지 않거나 되돌릴 동작이 없을 때 true */
//   undoDisabled?: boolean;
//   hintDisabled?: boolean;
// };

// /**
//  * 오른쪽 공통 액션 영역. 위 → 아래: 재시작 · 실행 취소 · 힌트
//  * 외형과 배치만 담당하고 실제 동작은 GameScreen이 연결합니다.
//  */
// export function GameActionBar({
//   onRestart,
//   onUndo,
//   onHint,
//   restartDisabled = false,
//   undoDisabled = false,
//   hintDisabled = false,
// }: Props) {
//   const s = useGameScale();

//   return (
//     <View style={[styles.container, { gap: 10 * s }]}>
//       <ActionButton
//         icon="restart"
//         label="다시 시작"
//         onPress={onRestart}
//         disabled={restartDisabled}
//         size={54 * s}
//       />
//       <ActionButton
//         icon="undo-variant"
//         label="실행 취소"
//         onPress={onUndo}
//         disabled={undoDisabled}
//         size={54 * s}
//       />
//       <ActionButton
//         icon="lightbulb-on"
//         label="힌트"
//         onPress={onHint}
//         disabled={hintDisabled}
//         size={54 * s}
//         accent
//       />
//     </View>
//   );
// }

// type ActionButtonProps = {
//   icon: IconName;
//   label: string;
//   onPress: () => void;
//   disabled: boolean;
//   size: number;
//   accent?: boolean;
// };

// function ActionButton({
//   icon,
//   label,
//   onPress,
//   disabled,
//   size,
//   accent = false,
// }: ActionButtonProps) {
//   const gradient: [string, string] = accent
//     ? [colors.goldLight, colors.gold]
//     : [colors.creamLight, colors.cream];
//   const borderColor = accent ? colors.goldDeep : colors.creamDeep;
//   const iconColor = accent ? colors.woodDeep : colors.wood;

//   return (
//     <Pressable
//       onPress={onPress}
//       disabled={disabled}
//       accessibilityRole="button"
//       accessibilityLabel={label}
//       accessibilityState={{ disabled }}
//       hitSlop={4}
//     >
//       {({ pressed }) => (
//         <LinearGradient
//           colors={gradient}
//           style={[
//             styles.button,
//             shadows.soft,
//             {
//               width: size,
//               height: size,
//               borderRadius: radius.lg,
//               borderColor,
//               opacity: disabled ? 0.45 : 1,
//               transform: [{ translateY: pressed ? 3 : 0 }],
//             },
//             pressed && { borderBottomWidth: 2 },
//           ]}
//         >
//           <MaterialCommunityIcons
//             name={icon}
//             size={size * 0.56}
//             color={iconColor}
//           />
//         </LinearGradient>
//       )}
//     </Pressable>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     alignItems: "center",
//     justifyContent: "flex-end",
//   },

//   button: {
//     alignItems: "center",
//     justifyContent: "center",
//     borderWidth: 2,
//     borderBottomWidth: 5,
//   },
// });

import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors, radius, shadows } from "../../design-system";
import { useGameScale } from "../../hooks/useGameScale";

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

type Props = {
  onRestart: () => void;
  onUndo: () => void;
  onHint: () => void;

  restartDisabled?: boolean;
  /** 게임이 지원하지 않거나 되돌릴 동작이 없을 때 true */
  undoDisabled?: boolean;
  hintDisabled?: boolean;
};

/**
 * 오른쪽 공통 액션 영역. 위 → 아래: 재시작 · 실행 취소 · 힌트
 * 외형과 배치만 담당하고 실제 동작은 GameScreen이 연결합니다.
 */
export function GameActionBar({
  onRestart,
  onUndo,
  onHint,
  restartDisabled = false,
  undoDisabled = false,
  hintDisabled = false,
}: Props) {
  const s = useGameScale();

  return (
    <View style={[styles.container, { gap: 8 * s }]}>
      <ActionButton
        icon="restart"
        label="다시 시작"
        onPress={onRestart}
        disabled={restartDisabled}
        size={46 * s}
      />
      <ActionButton
        icon="undo-variant"
        label="실행 취소"
        onPress={onUndo}
        disabled={undoDisabled}
        size={46 * s}
      />
      <ActionButton
        icon="lightbulb-on"
        label="힌트"
        onPress={onHint}
        disabled={hintDisabled}
        size={46 * s}
        accent
      />
    </View>
  );
}

type ActionButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled: boolean;
  size: number;
  accent?: boolean;
};

function ActionButton({
  icon,
  label,
  onPress,
  disabled,
  size,
  accent = false,
}: ActionButtonProps) {
  const gradient: [string, string] = accent
    ? [colors.goldLight, colors.gold]
    : [colors.creamLight, colors.cream];
  const borderColor = accent ? colors.goldDeep : colors.creamDeep;
  const iconColor = accent ? colors.woodDeep : colors.wood;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={4}
    >
      {({ pressed }) => (
        <LinearGradient
          colors={gradient}
          style={[
            styles.button,
            shadows.soft,
            {
              width: size,
              height: size,
              borderRadius: radius.lg,
              borderColor,
              opacity: disabled ? 0.45 : 1,
              transform: [{ translateY: pressed ? 3 : 0 }],
            },
            pressed && { borderBottomWidth: 2 },
          ]}
        >
          <MaterialCommunityIcons
            name={icon}
            size={size * 0.56}
            color={iconColor}
          />
        </LinearGradient>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "flex-end",
  },

  button: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderBottomWidth: 5,
  },
});
