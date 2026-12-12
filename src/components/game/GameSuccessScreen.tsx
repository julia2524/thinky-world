// import React, { useEffect, useRef } from "react";
// import {
//   Animated,
//   Image,
//   StyleSheet,
//   Text,
//   View,
//   useWindowDimensions,
// } from "react-native";

// import { colors, radius, spacing, typography } from "../../design-system";
// import { MAX_STARS } from "../../data/gameGuides";
// import { foxPoses, sparkleIcon, starIcon } from "../../constants/gameAssets";
// import { useGameScale } from "../../hooks/useGameScale";

// import { Float, Twinkle } from "../common/Motion";
// import { CreamPanel } from "../panels/CreamPanel";
// import { JellyButton } from "../buttons/JellyButton";
// import { WoodenButton } from "../buttons/WoodenButton";

// type Props = {
//   /** 이번 스테이지에서 획득한 별 (1 ~ 3) */
//   stars: number;
//   /** 마지막 스테이지면 "다음 스테이지" 대신 "스테이지 맵으로"가 주 버튼이 됩니다 */
//   isLastStage?: boolean;
//   onNextStage: () => void;
//   onRetry: () => void;
//   onExit: () => void;
// };

// const FOX_LINES: Record<number, string> = {
//   3: "힌트 없이 풀다니, 최고야!",
//   2: "잘했어! 다음엔 별 3개도 도전해 보자!",
//   1: "끝까지 해냈어! 정말 대단해!",
// };

// /** 성공 축하 화면. 일시정지 오버레이(GameOverlay)와는 별개입니다. */
// export function GameSuccessScreen({
//   stars,
//   isLastStage = false,
//   onNextStage,
//   onRetry,
//   onExit,
// }: Props) {
//   const { width } = useWindowDimensions();
//   const s = useGameScale();

//   const panelIn = useRef(new Animated.Value(0)).current;
//   const starPops = useRef(
//     Array.from({ length: MAX_STARS }, () => new Animated.Value(0)),
//   ).current;

//   useEffect(() => {
//     Animated.spring(panelIn, {
//       toValue: 1,
//       friction: 6,
//       tension: 90,
//       useNativeDriver: true,
//     }).start();

//     // 별이 하나씩 팡! 하고 나타남
//     Animated.sequence([
//       Animated.delay(420),
//       Animated.stagger(
//         260,
//         starPops.map((v, i) =>
//           i < stars
//             ? Animated.spring(v, {
//                 toValue: 1,
//                 friction: 3.5,
//                 tension: 130,
//                 useNativeDriver: true,
//               })
//             : Animated.timing(v, {
//                 toValue: 1,
//                 duration: 220,
//                 useNativeDriver: true,
//               }),
//         ),
//       ),
//     ]).start();
//   }, [panelIn, starPops, stars]);

//   const foxHeight = 200 * s;
//   const clampedStars = Math.max(1, Math.min(MAX_STARS, stars));

//   return (
//     <View style={styles.overlay}>
//       <View style={styles.backdrop} />

//       <View style={[styles.row, { gap: 6 * s }]}>
//         {/* 축하하는 여우 */}
//         <Float amplitude={8} duration={700}>
//           <Image
//             source={foxPoses.cheer}
//             resizeMode="contain"
//             style={{ width: foxHeight * 0.78, height: foxHeight }}
//           />
//         </Float>

//         <Animated.View
//           style={{
//             opacity: panelIn,
//             transform: [
//               {
//                 scale: panelIn.interpolate({
//                   inputRange: [0, 1],
//                   outputRange: [0.8, 1],
//                 }),
//               },
//             ],
//           }}
//         >
//           <CreamPanel
//             style={{
//               width: Math.min(width * 0.52, 460),
//               padding: 18 * s,
//               borderRadius: radius.xxl,
//               alignItems: "center",
//               gap: 8 * s,
//             }}
//           >
//             <Text
//               style={[
//                 typography.heading2,
//                 styles.title,
//                 { fontSize: 26 * s, lineHeight: 34 * s },
//               ]}
//             >
//               멋지게 해냈어!
//             </Text>

//             {/* 별 보상 */}
//             <View style={[styles.starRow, { gap: 8 * s }]}>
//               {starPops.map((v, i) => {
//                 const earned = i < stars;
//                 return (
//                   <Animated.View
//                     key={i}
//                     style={{
//                       opacity: earned
//                         ? v
//                         : v.interpolate({
//                             inputRange: [0, 1],
//                             outputRange: [0, 0.85],
//                           }),
//                       transform: [
//                         {
//                           scale: v.interpolate({
//                             inputRange: [0, 1],
//                             outputRange: [0.2, 1],
//                           }),
//                         },
//                         {
//                           rotate: v.interpolate({
//                             inputRange: [0, 1],
//                             outputRange: ["-25deg", "0deg"],
//                           }),
//                         },
//                       ],
//                     }}
//                   >
//                     <Image
//                       source={starIcon}
//                       resizeMode="contain"
//                       style={[
//                         { width: 52 * s, height: 52 * s },
//                         !earned && { tintColor: colors.creamDeep },
//                       ]}
//                     />
//                   </Animated.View>
//                 );
//               })}
//             </View>

//             <Text
//               style={[
//                 typography.body,
//                 styles.line,
//                 { fontSize: 15 * s, lineHeight: 22 * s },
//               ]}
//             >
//               {FOX_LINES[clampedStars]}
//             </Text>

//             <View style={[styles.buttonRow, { gap: 10 * s, marginTop: 4 * s }]}>
//               <JellyButton
//                 label={isLastStage ? "스테이지 맵으로" : "다음 스테이지"}
//                 variant="green"
//                 onPress={isLastStage ? onExit : onNextStage}
//                 style={styles.primary}
//               />
//               <WoodenButton
//                 label="다시 하기"
//                 icon="restart"
//                 onPress={onRetry}
//                 style={styles.secondary}
//               />
//               {!isLastStage && (
//                 <WoodenButton
//                   label="스테이지 맵"
//                   icon="map-outline"
//                   onPress={onExit}
//                   style={styles.secondary}
//                 />
//               )}
//             </View>
//           </CreamPanel>
//         </Animated.View>
//       </View>

//       {/* 반짝이 장식 */}
//       <View style={StyleSheet.absoluteFill} pointerEvents="none">
//         <Twinkle style={[styles.sparkle, { top: "14%", left: "22%" }]}>
//           <Image source={sparkleIcon} style={styles.sparkleImage} />
//         </Twinkle>
//         <Twinkle
//           delay={400}
//           style={[styles.sparkle, { top: "10%", right: "20%" }]}
//         >
//           <Image source={sparkleIcon} style={styles.sparkleImage} />
//         </Twinkle>
//         <Twinkle
//           delay={800}
//           style={[styles.sparkle, { bottom: "14%", right: "14%" }]}
//         >
//           <Image source={sparkleIcon} style={styles.sparkleImage} />
//         </Twinkle>
//         <Twinkle
//           delay={1100}
//           style={[styles.sparkle, { bottom: "20%", left: "12%" }]}
//         >
//           <Image source={sparkleIcon} style={styles.sparkleImage} />
//         </Twinkle>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   overlay: {
//     ...StyleSheet.absoluteFill,
//     zIndex: 9998,
//     elevation: 9998,
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   backdrop: {
//     ...StyleSheet.absoluteFill,
//     backgroundColor: "rgba(31, 48, 63, 0.55)",
//   },

//   row: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     padding: spacing.md,
//   },

//   title: {
//     color: colors.textPrimary,
//     textAlign: "center",
//   },

//   starRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   line: {
//     color: colors.textSecondary,
//     fontWeight: "700",
//     textAlign: "center",
//   },

//   buttonRow: {
//     width: "100%",
//     flexDirection: "row",
//     alignItems: "flex-end",
//   },

//   primary: {
//     flex: 1.6,
//   },

//   secondary: {
//     flex: 1,
//   },

//   sparkle: {
//     position: "absolute",
//   },

//   sparkleImage: {
//     width: 34,
//     height: 34,
//     resizeMode: "contain",
//   },
// });

import React, { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors, spacing, typography } from "../../design-system";
import { MAX_STARS } from "../../data/gameGuides";
import { foxPoses, sparkleIcon, starIcon } from "../../constants/gameAssets";
import { A } from "../../constants/assets";
import { useGameScale } from "../../hooks/useGameScale";

import { Float, Twinkle } from "../common/Motion";

const MODAL_RIBBON_FRAME = A.ui.modalRibbonFrame;
const BTN_GREEN_EMPTY = A.ui.greenButton;
const BTN_AMBER_EMPTY = A.ui.amberButton;
const BTN_BROWN_EMPTY = A.ui.brownButton;

type Props = {
  /** 이번 스테이지에서 획득한 별 (1 ~ 3) */
  stars: number;
  /** 마지막 스테이지면 "다음 스테이지" 대신 "스테이지 맵으로"가 주 버튼이 됩니다 */
  isLastStage?: boolean;
  onNextStage: () => void;
  onRetry: () => void;
  onExit: () => void;
};

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const FOX_LINES: Record<number, string> = {
  3: "힌트 없이 풀다니, 최고야!",
  2: "잘했어! 다음엔 별 3개도 도전해 보자!",
  1: "끝까지 해냈어! 정말 대단해!",
};

type WoodActionButtonProps = {
  label: string;
  icon?: IconName;
  source: any;
  onPress: () => void;
  scale: number;
  style?: any;
};

const BTN_HEIGHT = 44;

function WoodActionButton({
  label,
  icon,
  source,
  onPress,
  scale,
  style,
}: WoodActionButtonProps) {
  const asset = Image.resolveAssetSource(source);
  const aspect = asset?.width && asset?.height ? asset.width / asset.height : 3;

  const h = BTN_HEIGHT * scale;
  const w = h * aspect;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionBtn,
        { width: w, height: h, opacity: pressed ? 0.82 : 1 },
        style,
      ]}
    >
      <Image
        source={source}
        resizeMode="contain"
        style={{ position: "absolute", width: w, height: h }}
      />
      <View style={styles.actionBtnInner}>
        {icon && (
          <MaterialCommunityIcons
            name={icon}
            size={14 * scale}
            color="#FFF8E7"
          />
        )}
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[
            typography.bodyLarge,
            styles.actionBtnLabel,
            { fontSize: 14 * scale, lineHeight: 18 * scale },
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** 성공 축하 화면. 일시정지 오버레이(GameOverlay)와는 별개입니다. */
export function GameSuccessScreen({
  stars,
  isLastStage = false,
  onNextStage,
  onRetry,
  onExit,
}: Props) {
  const { width, height } = useWindowDimensions();
  const s = useGameScale();

  const panelIn = useRef(new Animated.Value(0)).current;
  const starPops = useRef(
    Array.from({ length: MAX_STARS }, () => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    Animated.spring(panelIn, {
      toValue: 1,
      friction: 6,
      tension: 90,
      useNativeDriver: true,
    }).start();

    Animated.sequence([
      Animated.delay(420),
      Animated.stagger(
        260,
        starPops.map((v, i) =>
          i < stars
            ? Animated.spring(v, {
                toValue: 1,
                friction: 3.5,
                tension: 130,
                useNativeDriver: true,
              })
            : Animated.timing(v, {
                toValue: 1,
                duration: 220,
                useNativeDriver: true,
              }),
        ),
      ),
    ]).start();
  }, [panelIn, starPops, stars]);

  const clampedStars = Math.max(1, Math.min(MAX_STARS, stars));

  // 여우가 왼쪽에 걸치는 구도를 고려해 가로/세로 비율 설정
  // 1. 프레임 크기: 가로를 넓히고 높이는 낮게
  const modalWidth = Math.min(width * 0.72, 620);
  const modalHeight = Math.min(modalWidth * 0.64, height * 0.76);
  const foxHeight = modalHeight * 0.82;
  const foxWidth = foxHeight * 0.78;

  return (
    <View style={styles.overlay}>
      <View style={styles.backdrop} />

      <View style={styles.stageRow}>
        <Animated.View
          style={{
            opacity: panelIn,
            transform: [
              {
                scale: panelIn.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.85, 1],
                }),
              },
            ],
          }}
        >
          <View
            style={[
              styles.modalBox,
              {
                width: modalWidth,
                height: modalHeight,
              },
            ]}
          >
            <Image
              source={MODAL_RIBBON_FRAME}
              resizeMode="stretch"
              style={styles.frameImage}
            />

            {/* 양피지 안쪽 상단 제목 (리본 아래) */}
            <View
              pointerEvents="none"
              style={[
                styles.headingBox,
                {
                  top: modalHeight * 0.24,
                  left: modalWidth * 0.26,
                  right: modalWidth * 0.08,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  typography.heading2,
                  styles.headingText,
                  { fontSize: 22 * s, lineHeight: 28 * s },
                ]}
              >
                멋지게 해냈어!
              </Text>
            </View>

            {/* 별 3개 + 여우 멘트 */}
            <View
              style={[
                styles.rewardArea,
                {
                  top: modalHeight * 0.35,
                  left: modalWidth * 0.27,
                  right: modalWidth * 0.08,
                  bottom: modalHeight * 0.28,
                  gap: 4 * s,
                },
              ]}
            >
              <View style={[styles.starRow, { gap: 8 * s }]}>
                {starPops.map((v, i) => {
                  const earned = i < stars;
                  return (
                    <Animated.View
                      key={i}
                      style={{
                        opacity: earned
                          ? v
                          : v.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0, 0.85],
                            }),
                        transform: [
                          {
                            scale: v.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0.2, 1],
                            }),
                          },
                          {
                            rotate: v.interpolate({
                              inputRange: [0, 1],
                              outputRange: ["-25deg", "0deg"],
                            }),
                          },
                        ],
                      }}
                    >
                      <Image
                        source={starIcon}
                        resizeMode="contain"
                        style={[
                          { width: 42 * s, height: 42 * s },
                          !earned && { tintColor: colors.creamDeep },
                        ]}
                      />
                    </Animated.View>
                  );
                })}
              </View>

              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  typography.body,
                  styles.line,
                  { fontSize: 14 * s, lineHeight: 19 * s },
                ]}
              >
                {FOX_LINES[clampedStars]}
              </Text>
            </View>

            {/* 하단 버튼 3개 */}
            <View
              style={[
                styles.buttonRow,
                {
                  left: modalWidth * 0.25,
                  right: modalWidth * 0.07,
                  bottom: modalHeight * 0.13,
                  gap: 6 * s,
                },
              ]}
            >
              <WoodActionButton
                label={isLastStage ? "스테이지 맵으로" : "다음 스테이지"}
                source={BTN_GREEN_EMPTY}
                onPress={isLastStage ? onExit : onNextStage}
                scale={s}
              />
              <WoodActionButton
                label="다시 하기"
                icon="restart"
                source={BTN_AMBER_EMPTY}
                onPress={onRetry}
                scale={s}
              />
              {!isLastStage && (
                <WoodActionButton
                  label="스테이지 맵"
                  icon="map-outline"
                  source={BTN_BROWN_EMPTY}
                  onPress={onExit}
                  scale={s}
                />
              )}
            </View>
          </View>
        </Animated.View>

        {/* 모달 왼쪽에 살짝 걸치는 축하 여우 */}
        <View
          pointerEvents="none"
          style={[
            styles.foxAnchor,
            {
              left: -foxWidth * 0.2,
              bottom: modalHeight * 0.04,
            },
          ]}
        >
          <Float amplitude={6} duration={700}>
            <Image
              source={foxPoses.cheer}
              resizeMode="contain"
              style={{ width: foxHeight * 0.78, height: foxHeight }}
            />
          </Float>
        </View>
      </View>

      {/* 반짝이 장식 */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Twinkle style={[styles.sparkle, { top: "14%", left: "22%" }]}>
          <Image source={sparkleIcon} style={styles.sparkleImage} />
        </Twinkle>
        <Twinkle
          delay={400}
          style={[styles.sparkle, { top: "10%", right: "20%" }]}
        >
          <Image source={sparkleIcon} style={styles.sparkleImage} />
        </Twinkle>
        <Twinkle
          delay={800}
          style={[styles.sparkle, { bottom: "14%", right: "14%" }]}
        >
          <Image source={sparkleIcon} style={styles.sparkleImage} />
        </Twinkle>
        <Twinkle
          delay={1100}
          style={[styles.sparkle, { bottom: "20%", left: "12%" }]}
        >
          <Image source={sparkleIcon} style={styles.sparkleImage} />
        </Twinkle>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 9998,
    elevation: 9998,
    alignItems: "center",
    justifyContent: "center",
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(31, 48, 63, 0.55)",
  },

  stageRow: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.md,
  },

  modalBox: {
    position: "relative",
  },

  frameImage: {
    width: "100%",
    height: "100%",
  },

  headingBox: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  headingText: {
    color: "#3B2314",
    fontWeight: "700",
    textAlign: "center",
  },

  rewardArea: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  starRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  line: {
    color: "#4A2C16",
    fontWeight: "700",
    textAlign: "center",
  },

  buttonRow: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  foxAnchor: {
    position: "absolute",
  },

  actionBtn: {
    justifyContent: "center",
    alignItems: "center",
  },

  actionBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 8,
  },

  actionBtnLabel: {
    color: "#FFF8E7",
    fontWeight: "700",
    textShadowColor: "rgba(45, 24, 10, 0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  sparkle: {
    position: "absolute",
  },

  sparkleImage: {
    width: 34,
    height: 34,
    resizeMode: "contain",
  },
});
