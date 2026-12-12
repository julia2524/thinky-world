// import React, { useEffect, useRef } from "react";
// import { Animated, Easing, Image, StyleSheet, Text, View } from "react-native";

// import { colors, radius, shadows } from "../../design-system";
// import { foxPoses } from "../../constants/gameAssets";
// import { useGameScale } from "../../hooks/useGameScale";
// import { Float } from "../common/Motion";
// import { A } from "../../constants/assets";

// export type FoxMessageKind = "intro" | "hint";

// type Props = {
//   /** 말풍선에 보여줄 문구. 줄바꿈(\n) 가능 */
//   message: string;
//   /** 같은 문구여도 새 힌트가 올 때마다 애니메이션이 다시 돌도록 바뀌는 값 */
//   messageKey: string | number;
//   kind?: FoxMessageKind;
//   /** 말풍선 표시 여부. 여우는 이 값과 상관없이 항상 보입니다. */
//   visible: boolean;
// };

// // 여우 크기와 말풍선 크기는 서로 독립적으로 조절합니다.
// const FOX_HEIGHT = 82; // 작은 여우
// const FOX_RATIO = 0.78; // fox-explorer.png 가로/세로 비율
// const BUBBLE_WIDTH = 240; // 말풍선은 읽기 편한 크기 유지
// const BUBBLE_HEIGHT = 64; // 말풍선 에셋 높이 (문구 길이에 맞게 조절)
// const BUBBLE_FONT = 14;

// /**
//  * 작은 여우 마스코트 + 말풍선.
//  * - 여우는 항상 표시, 말풍선만 visible로 켜고 끕니다.
//  * - 말풍선은 absolute로 여우 위에 떠 있어서 나타나고 사라져도 레이아웃이 변하지 않습니다.
//  * - 문구와 시각적 힌트의 내용은 각 게임의 가이드/GameBoard가 제공합니다.
//  */
// export function GameHintSystem({
//   message,
//   messageKey,
//   kind = "intro",
//   visible,
// }: Props) {
//   const s = useGameScale();

//   // 0 = 숨김, 1 = 완전히 표시
//   const show = useRef(new Animated.Value(0)).current;
//   const hop = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     if (visible) {
//       // 새 문구가 나타날 때: 작게 시작해서 통통 튀며 등장
//       show.setValue(0.35);
//       Animated.spring(show, {
//         toValue: 1,
//         friction: 6,
//         tension: 170,
//         useNativeDriver: true,
//       }).start();

//       if (kind === "hint") {
//         Animated.sequence([
//           Animated.timing(hop, {
//             toValue: -8,
//             duration: 140,
//             useNativeDriver: true,
//           }),
//           Animated.spring(hop, {
//             toValue: 0,
//             friction: 4,
//             tension: 160,
//             useNativeDriver: true,
//           }),
//         ]).start();
//       }
//     } else {
//       // 아이가 퍼즐을 만지기 시작하면: 짧고 부드럽게 사라짐
//       Animated.timing(show, {
//         toValue: 0,
//         duration: 170,
//         easing: Easing.in(Easing.quad),
//         useNativeDriver: true,
//       }).start();
//     }
//   }, [visible, messageKey, kind, show, hop]);

//   const foxH = FOX_HEIGHT * s;
//   const foxW = foxH * FOX_RATIO;

//   return (
//     <View style={{ width: foxW, height: foxH }} pointerEvents="none">
//       {/* 말풍선 (여우 위, 오른쪽 끝 정렬로 왼쪽 보드 위까지 펼쳐짐) */}
//       <Animated.View
//         style={[
//           styles.bubble,
//           shadows.card,
//           {
//             width: BUBBLE_WIDTH * s,
//             bottom: foxH + 2 * s,
//             paddingHorizontal: 12 * s,
//             paddingVertical: 8 * s,
//             borderRadius: radius.xl,
//             opacity: show.interpolate({
//               inputRange: [0, 0.6, 1],
//               outputRange: [0, 1, 1],
//               extrapolate: "clamp",
//             }),
//             transform: [
//               {
//                 translateY: show.interpolate({
//                   inputRange: [0, 1],
//                   outputRange: [8, 0],
//                 }),
//               },
//               {
//                 scale: show.interpolate({
//                   inputRange: [0, 1],
//                   outputRange: [0.8, 1],
//                 }),
//               },
//             ],
//           },
//           kind === "hint" && styles.bubbleHint,
//         ]}
//         accessible={visible}
//         accessibilityLabel={`여우: ${message.replace(/\n/g, " ")}`}
//       >
//         <View style={[styles.bubbleRow, { gap: 6 * s }]}>
//           {kind === "hint" && (
//             <Image
//               source={A.icons.hint}
//               resizeMode="contain"
//               style={{ width: 20 * s, height: 20 * s }}
//             />
//           )}
//           <Text
//             style={[
//               styles.bubbleText,
//               { fontSize: BUBBLE_FONT * s, lineHeight: 20 * s },
//             ]}
//           >
//             {message}
//           </Text>
//         </View>

//         {/* 말풍선 꼬리: 여우 머리 위를 가리킴 */}
//         <View
//           style={[
//             styles.tail,
//             kind === "hint" && styles.tailHint,
//             { right: foxW / 2 - 8 },
//           ]}
//         />
//       </Animated.View>

//       {/* 여우 (항상 표시) */}
//       <Float amplitude={2} duration={1800}>
//         <Animated.View style={{ transform: [{ translateY: hop }] }}>
//           <Image
//             source={foxPoses.guide}
//             resizeMode="contain"
//             style={{
//               width: foxW,
//               height: foxH,
//               transform: [{ scaleX: -1 }], // 보드(왼쪽)를 바라보게
//             }}
//           />
//         </Animated.View>
//       </Float>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   bubble: {
//     position: "absolute",
//     right: 0,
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
//     justifyContent: "center",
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

import { colors, radius, shadows } from "../../design-system";
import { foxPoses } from "../../constants/gameAssets";
import { useGameScale } from "../../hooks/useGameScale";
import { Float } from "../common/Motion";
import { A } from "../../constants/assets";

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
const BUBBLE_HEIGHT = 64; // 말풍선 에셋 높이 (문구 길이에 맞게 조절)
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
          {
            width: BUBBLE_WIDTH * s,
            minHeight: BUBBLE_HEIGHT * s,
            bottom: foxH + 6 * s,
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
        ]}
        accessible={visible}
        accessibilityLabel={`여우: ${message.replace(/\n/g, " ")}`}
      >
        {/* 배경 말풍선 에셋 (좌우 반전 적용) */}
        <Image
          source={A.gameScreen.speechBubble} // 실제 에셋 키 이름으로 변경
          resizeMode="stretch"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            width: "100%",
            height: "100%",
            transform: [{ scaleX: -1 }],
          }}
        />

        {/* 말풍선 내용 (반전되지 않고 정상 방향으로 표시) */}
        <View
          style={[
            styles.bubbleRow,
            {
              gap: 6 * s,
              paddingHorizontal: 14 * s,
              paddingVertical: 10 * s,
            },
          ]}
        >
          {/* {kind === "hint" && (
            <Image
              source={A.icons.hint}
              resizeMode="contain"
              style={{ width: 20 * s, height: 20 * s }}
            />
          )} */}
          <Text
            style={[
              styles.bubbleText,
              { fontSize: BUBBLE_FONT * s, lineHeight: 20 * s },
            ]}
          >
            {message}
          </Text>
        </View>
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
    justifyContent: "center",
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
});
