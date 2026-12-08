// import React, { useEffect, useRef } from "react";
// import { Animated, Image, StyleSheet, Text, View } from "react-native";
// import { MaterialCommunityIcons } from "@expo/vector-icons";

// import { colors, radius, shadows } from "../../design-system";
// import { foxPoses } from "../../constants/gameAssets";
// import { useGameScale } from "../../hooks/useGameScale";
// import { Float } from "../common/Motion";

// export type FoxMessageKind = "intro" | "hint";

// type Props = {
//   /** 말풍선에 보여줄 문구. 줄바꿈(\n) 가능 */
//   message: string;
//   /** 같은 문구여도 새 힌트가 올 때마다 애니메이션이 다시 돌도록 바뀌는 값 */
//   messageKey: string | number;
//   kind?: FoxMessageKind;
//   side?: "left" | "right";
// };

// /**
//  * 여우 캐릭터 + 말풍선. 보여주는 방식만 담당합니다.
//  * 문구와 시각적 힌트의 내용은 각 게임의 가이드/GameBoard가 제공합니다.
//  */
// export function GameHintSystem({
//   message,
//   messageKey,
//   kind = "intro",
//   side = "left",
// }: Props) {
//   const s = useGameScale();

//   const pop = useRef(new Animated.Value(1)).current;
//   const hop = useRef(new Animated.Value(0)).current;

//   // 문구가 바뀔 때마다 말풍선이 통통 튀고 여우가 폴짝
//   useEffect(() => {
//     pop.setValue(0.82);
//     Animated.spring(pop, {
//       toValue: 1,
//       friction: 5,
//       tension: 150,
//       useNativeDriver: true,
//     }).start();

//     if (kind === "hint") {
//       Animated.sequence([
//         Animated.timing(hop, {
//           toValue: -14,
//           duration: 150,
//           useNativeDriver: true,
//         }),
//         Animated.spring(hop, {
//           toValue: 0,
//           friction: 4,
//           tension: 160,
//           useNativeDriver: true,
//         }),
//       ]).start();
//     }
//   }, [messageKey, kind, pop, hop]);

//   const isRight = side === "right";
//   const foxHeight = 142 * s;
//   const foxWidth = foxHeight * 0.78;

//   return (
//     <View style={[styles.container, { gap: 6 * s }]} pointerEvents="none">
//       {/* 말풍선 */}
//       <Animated.View
//         style={[
//           styles.bubble,
//           shadows.card,
//           {
//             paddingHorizontal: 12 * s,
//             paddingVertical: 10 * s,
//             borderRadius: radius.xl,
//             transform: [{ scale: pop }],
//           },
//           kind === "hint" && styles.bubbleHint,
//           { alignSelf: isRight ? "flex-end" : "flex-start" },
//         ]}
//         accessible
//         accessibilityLabel={`여우: ${message.replace(/\n/g, " ")}`}
//       >
//         <View style={[styles.bubbleRow, { gap: 6 * s }]}>
//           {kind === "hint" && (
//             <MaterialCommunityIcons
//               name="lightbulb-on"
//               size={18 * s}
//               color={colors.goldDeep}
//             />
//           )}
//           <Text
//             style={[
//               styles.bubbleText,
//               { fontSize: 14 * s, lineHeight: 20 * s },
//             ]}
//           >
//             {message}
//           </Text>
//         </View>

//         {/* 말풍선 꼬리 (여우 쪽을 가리킴) */}
//         <View
//           style={[
//             styles.tail,
//             kind === "hint" && styles.tailHint,
//             isRight ? { right: 34 * s } : { left: 34 * s },
//           ]}
//         />
//       </Animated.View>

//       {/* 여우 */}
//       <Float
//         amplitude={3}
//         duration={1800}
//         style={{ alignSelf: isRight ? "flex-end" : "flex-start" }}
//       >
//         <Animated.View style={{ transform: [{ translateY: hop }] }}>
//           <Image
//             source={foxPoses.guide}
//             resizeMode="contain"
//             style={{
//               width: foxWidth,
//               height: foxHeight,
//               transform: [{ scaleX: isRight ? -1 : 1 }],
//             }}
//           />
//         </Animated.View>
//       </Float>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     justifyContent: "flex-end",
//   },

//   bubble: {
//     maxWidth: "100%",
//     backgroundColor: colors.creamLight,
//     borderWidth: 2,
//     borderBottomWidth: 4,
//     borderColor: colors.creamDeep,
//   },

//   bubbleHint: {
//     backgroundColor: "#FFF4CC",
//     borderColor: colors.goldDeep,
//   },

//   bubbleRow: {
//     flexDirection: "row",
//     alignItems: "center",
//   },

//   bubbleText: {
//     flexShrink: 1,
//     color: colors.textPrimary,
//     fontWeight: "800",
//     textAlign: "center",
//   },

//   tail: {
//     position: "absolute",
//     bottom: -9,
//     width: 16,
//     height: 16,
//     backgroundColor: colors.creamLight,
//     borderRightWidth: 2,
//     borderBottomWidth: 2,
//     borderColor: colors.creamDeep,
//     transform: [{ rotate: "45deg" }],
//   },

//   tailHint: {
//     backgroundColor: "#FFF4CC",
//     borderColor: colors.goldDeep,
//   },
// });

import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors, radius, shadows } from "../../design-system";
import { foxPoses } from "../../constants/gameAssets";
import { useGameScale } from "../../hooks/useGameScale";
import { Float } from "../common/Motion";

export type FoxMessageKind = "intro" | "hint";

type Props = {
  /** 말풍선에 보여줄 문구. 줄바꿈(\n) 가능 */
  message: string;
  /** 같은 문구여도 새 힌트가 올 때마다 애니메이션이 다시 돌도록 바뀌는 값 */
  messageKey: string | number;
  kind?: FoxMessageKind;
  /** 말풍선 표시 여부. 여우는 이 값과 상관없이 항상 보입니다. */
  visible: boolean;
};

// 여우 크기와 말풍선 크기는 서로 독립적으로 조절합니다.
const FOX_HEIGHT = 82; // 작은 여우
const FOX_RATIO = 0.78; // fox-explorer.png 가로/세로 비율
const BUBBLE_WIDTH = 240; // 말풍선은 읽기 편한 크기 유지
const BUBBLE_FONT = 14;

/**
 * 작은 여우 마스코트 + 말풍선.
 * - 여우는 항상 표시, 말풍선만 visible로 켜고 끕니다.
 * - 말풍선은 absolute로 여우 위에 떠 있어서 나타나고 사라져도 레이아웃이 변하지 않습니다.
 * - 문구와 시각적 힌트의 내용은 각 게임의 가이드/GameBoard가 제공합니다.
 */
export function GameHintSystem({
  message,
  messageKey,
  kind = "intro",
  visible,
}: Props) {
  const s = useGameScale();

  // 0 = 숨김, 1 = 완전히 표시
  const show = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // 새 문구가 나타날 때: 작게 시작해서 통통 튀며 등장
      show.setValue(0.35);
      Animated.spring(show, {
        toValue: 1,
        friction: 6,
        tension: 170,
        useNativeDriver: true,
      }).start();

      if (kind === "hint") {
        Animated.sequence([
          Animated.timing(hop, {
            toValue: -8,
            duration: 140,
            useNativeDriver: true,
          }),
          Animated.spring(hop, {
            toValue: 0,
            friction: 4,
            tension: 160,
            useNativeDriver: true,
          }),
        ]).start();
      }
    } else {
      // 아이가 퍼즐을 만지기 시작하면: 짧고 부드럽게 사라짐
      Animated.timing(show, {
        toValue: 0,
        duration: 170,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start();
    }
  }, [visible, messageKey, kind, show, hop]);

  const foxH = FOX_HEIGHT * s;
  const foxW = foxH * FOX_RATIO;

  return (
    <View style={{ width: foxW, height: foxH }} pointerEvents="none">
      {/* 말풍선 (여우 위, 오른쪽 끝 정렬로 왼쪽 보드 위까지 펼쳐짐) */}
      <Animated.View
        style={[
          styles.bubble,
          shadows.card,
          {
            width: BUBBLE_WIDTH * s,
            bottom: foxH + 2 * s,
            paddingHorizontal: 12 * s,
            paddingVertical: 8 * s,
            borderRadius: radius.xl,
            opacity: show.interpolate({
              inputRange: [0, 0.6, 1],
              outputRange: [0, 1, 1],
              extrapolate: "clamp",
            }),
            transform: [
              {
                translateY: show.interpolate({
                  inputRange: [0, 1],
                  outputRange: [8, 0],
                }),
              },
              {
                scale: show.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1],
                }),
              },
            ],
          },
          kind === "hint" && styles.bubbleHint,
        ]}
        accessible={visible}
        accessibilityLabel={`여우: ${message.replace(/\n/g, " ")}`}
      >
        <View style={[styles.bubbleRow, { gap: 6 * s }]}>
          {kind === "hint" && (
            <MaterialCommunityIcons
              name="lightbulb-on"
              size={18 * s}
              color={colors.goldDeep}
            />
          )}
          <Text
            style={[
              styles.bubbleText,
              { fontSize: BUBBLE_FONT * s, lineHeight: 20 * s },
            ]}
          >
            {message}
          </Text>
        </View>

        {/* 말풍선 꼬리: 여우 머리 위를 가리킴 */}
        <View
          style={[
            styles.tail,
            kind === "hint" && styles.tailHint,
            { right: foxW / 2 - 8 },
          ]}
        />
      </Animated.View>

      {/* 여우 (항상 표시) */}
      <Float amplitude={2} duration={1800}>
        <Animated.View style={{ transform: [{ translateY: hop }] }}>
          <Image
            source={foxPoses.guide}
            resizeMode="contain"
            style={{
              width: foxW,
              height: foxH,
              transform: [{ scaleX: -1 }], // 보드(왼쪽)를 바라보게
            }}
          />
        </Animated.View>
      </Float>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: "absolute",
    right: 0,
    backgroundColor: colors.creamLight,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.creamDeep,
  },

  bubbleHint: {
    backgroundColor: "#FFF4CC",
    borderColor: colors.goldDeep,
  },

  bubbleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  bubbleText: {
    flexShrink: 1,
    color: colors.textPrimary,
    fontWeight: "800",
    textAlign: "center",
  },

  tail: {
    position: "absolute",
    bottom: -9,
    width: 16,
    height: 16,
    backgroundColor: colors.creamLight,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.creamDeep,
    transform: [{ rotate: "45deg" }],
  },

  tailHint: {
    backgroundColor: "#FFF4CC",
    borderColor: colors.goldDeep,
  },
});
