// import React, { useEffect, useRef } from "react";
// import {
//   Animated,
//   Image,
//   Pressable,
//   StyleSheet,
//   Text,
//   View,
// } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";

// import { colors, GameId, jelly, radius, shadows } from "../../design-system";
// import { games } from "../../data/games";
// import { MAX_STARS } from "../../data/gameGuides";
// import { starIcon } from "../../constants/gameAssets";
// import { useGameScale } from "../../hooks/useGameScale";

// import { IconButton } from "../buttons/IconButton";
// import { GameStageLabel } from "../game/GameStageLabel";
// import { A } from "../../constants/assets";

// type Props = {
//   gameId: GameId;
//   stageNumber: number;
//   levelNumber: number;
//   /** 지금 획득할 수 있는 별 개수 (0 ~ 3) */
//   stars: number;
//   onBack: () => void;
//   onHelp: () => void;
// };

// export function GameHeader({
//   gameId,
//   stageNumber,
//   levelNumber,
//   stars,
//   onBack,
//   onHelp,
// }: Props) {
//   const s = useGameScale();

//   const gameIndex = games.findIndex((item) => item.id === gameId);
//   const gameName = games[gameIndex]?.name ?? gameId;
//   // const title = gameIndex >= 0 ? `${gameIndex + 1}. ${gameName}` : gameName;

//   return (
//     <View style={[styles.container, { height: 48 * s }]}>
//       {/* 왼쪽: 뒤로가기 + 스테이지 이름 */}
//       <View style={[styles.side, { gap: 8 * s }]}>
//         <IconButton
//           icon="arrow-back"
//           label="뒤로 가기"
//           variant="cream"
//           size={44 * s}
//           onPress={onBack}
//         />
//         {/* <GameStageLabel gameId={gameId} stageNumber={stageNumber} /> */}
//       </View>

//       {/* 가운데: 게임 이름 (화면 정중앙 고정) */}
//       <View style={styles.center} pointerEvents="none">
//         {/* <LinearGradient
//           colors={[jelly.purple.light, jelly.purple.main]}
//           style={[
//             styles.titleBanner,
//             shadows.soft,
//             {
//               height: 36 * s,
//               paddingHorizontal: 20 * s,
//             },
//           ]}
//         >
//           <Text
//             numberOfLines={1}
//             style={[styles.titleText, { fontSize: 17 * s, lineHeight: 22 * s }]}
//           >
//             {gameName} · LEVEL {levelNumber}
//           </Text>
//         </LinearGradient> */}
//         <View
//           style={[
//             styles.titleBanner,
//             shadows.soft,
//             {
//               width: 176 * s,
//               height: 36 * s,
//             },
//           ]}
//         >
//           <Image
//             source={A.gameScreen.titleBanner}
//             style={StyleSheet.absoluteFill}
//             resizeMode="stretch"
//           />

//           <Text
//             numberOfLines={1}
//             adjustsFontSizeToFit
//             style={[
//               styles.titleText,
//               {
//                 fontSize: 15 * s,
//                 lineHeight: 20 * s,
//               },
//             ]}
//           >
//             {gameName} · LEVEL {levelNumber}
//           </Text>
//         </View>
//       </View>

//       {/* 오른쪽: 별 + 도움말 */}
//       <View style={[styles.side, styles.sideRight, { gap: 10 * s }]}>
//         <View
//           style={[styles.starRow, { gap: 3 * s }]}
//           accessible
//           accessibilityLabel={`별 ${stars}개`}
//         >
//           {Array.from({ length: MAX_STARS }, (_, i) => (
//             <HeaderStar key={i} filled={i < stars} size={30 * s} />
//           ))}
//         </View>

//         <Pressable
//           onPress={onHelp}
//           accessibilityRole="button"
//           accessibilityLabel="도움말"
//           hitSlop={6}
//         >
//           {({ pressed }) => (
//             <LinearGradient
//               colors={[jelly.blue.light, jelly.blue.main]}
//               style={[
//                 styles.helpButton,
//                 shadows.soft,
//                 {
//                   width: 44 * s,
//                   height: 44 * s,
//                   borderRadius: 22 * s,
//                   transform: [{ translateY: pressed ? 2 : 0 }],
//                 },
//               ]}
//             >
//               <Text
//                 style={[
//                   styles.helpText,
//                   { fontSize: 26 * s, lineHeight: 32 * s },
//                 ]}
//               >
//                 ?
//               </Text>
//             </LinearGradient>
//           )}
//         </Pressable>
//       </View>
//     </View>
//   );
// }

// /** 별 한 개. 획득 가능한 별이 줄어들면 톡 하고 작아졌다가 회색이 됩니다. */
// function HeaderStar({ filled, size }: { filled: boolean; size: number }) {
//   const scale = useRef(new Animated.Value(1)).current;
//   const first = useRef(true);

//   useEffect(() => {
//     if (first.current) {
//       first.current = false;
//       return;
//     }
//     scale.setValue(1.35);
//     Animated.spring(scale, {
//       toValue: 1,
//       friction: 4,
//       tension: 140,
//       useNativeDriver: true,
//     }).start();
//   }, [filled, scale]);

//   return (
//     <Animated.View style={{ transform: [{ scale }] }}>
//       <Image
//         source={starIcon}
//         resizeMode="contain"
//         style={[
//           { width: size, height: size },
//           !filled && { tintColor: colors.creamDeep, opacity: 0.85 },
//         ]}
//       />
//     </Animated.View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },

//   side: {
//     flexDirection: "row",
//     alignItems: "center",
//     zIndex: 2,
//   },

//   sideRight: {
//     justifyContent: "flex-end",
//   },

//   center: {
//     ...StyleSheet.absoluteFill,
//     alignItems: "center",
//     justifyContent: "center",
//     zIndex: 1,
//   },

//   titleBanner: {
//     justifyContent: "center",
//     alignItems: "center",
//     borderRadius: radius.round,
//     borderWidth: 2,
//     borderBottomWidth: 4,
//     borderColor: jelly.purple.edge,
//   },

//   titleText: {
//     color: colors.textInverse,
//     fontWeight: "800",
//   },

//   starRow: {
//     flexDirection: "row",
//     alignItems: "center",
//   },

//   helpButton: {
//     alignItems: "center",
//     justifyContent: "center",
//     borderWidth: 2,
//     borderBottomWidth: 4,
//     borderColor: jelly.blue.edge,
//   },

//   helpText: {
//     color: colors.textInverse,
//     fontWeight: "900",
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
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { colors, GameId, jelly, shadows } from "../../design-system";
import { games } from "../../data/games";
import { MAX_STARS } from "../../data/gameGuides";
import { starIcon } from "../../constants/gameAssets";
import { useGameScale } from "../../hooks/useGameScale";

import { IconButton } from "../buttons/IconButton";
import { GameStageLabel } from "../game/GameStageLabel";
import { A } from "../../constants/assets";

type Props = {
  gameId: GameId;
  stageNumber: number;
  levelNumber: number;
  /** 지금 획득할 수 있는 별 개수 (0 ~ 3) */
  stars: number;
  onBack: () => void;
  onHelp: () => void;
};

// 원본 리본 비율: 764 x 156 (~4.9 : 1)
const BANNER_ASPECT = 764 / 156;

export function GameHeader({
  gameId,
  stageNumber,
  levelNumber,
  stars,
  onBack,
  onHelp,
}: Props) {
  const s = useGameScale();

  const gameIndex = games.findIndex((item) => item.id === gameId);
  const gameName = games[gameIndex]?.name ?? gameId;

  // 좌우 버튼(44*s)과 겹치지 않도록 기준 너비 설정 (필요시 145~175 사이로 조절)
  const bannerWidth = 156 * s;
  const bannerHeight = bannerWidth / BANNER_ASPECT;

  return (
    <View style={[styles.container, { height: 48 * s }]}>
      {/* 왼쪽: 뒤로가기 + 스테이지 이름 */}
      <View style={[styles.side, { gap: 8 * s }]}>
        <IconButton
          icon="arrow-back"
          label="뒤로 가기"
          variant="cream"
          size={44 * s}
          onPress={onBack}
        />
        {/* <GameStageLabel gameId={gameId} stageNumber={stageNumber} /> */}
      </View>

      {/* 가운데: 게임 이름 (화면 정중앙 고정) */}
      {/* <View style={styles.center} pointerEvents="none">
        <View
          style={[
            styles.titleBanner,
            shadows.soft,
            {
              width: bannerWidth,
              height: Math.max(bannerHeight, 36 * s),
            },
          ]}
        >
          <Image
            source={A.gameScreen.titleBanner}
            style={{
              width: bannerWidth,
              height: bannerHeight,
            }}
            resizeMode="contain"
          />

          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={[
              styles.titleText,
              {
                fontSize: 13 * s,
                lineHeight: 17 * s,
                paddingHorizontal: 22 * s,
                marginTop: -2 * s, // 리본 중앙 양피지 위치에 맞춰 살짝 조절
              },
            ]}
          >
            {gameName} · LEVEL {levelNumber}
          </Text>
        </View>
      </View> */}
      {/* 가운데: 게임 이름 (화면 정중앙 고정) */}
      <View style={styles.center} pointerEvents="none">
        {(() => {
          const bannerWidth = 220 * s;
          const bannerHeight = bannerWidth / (764 / 156);

          return (
            <View
              style={[
                styles.titleBanner,
                shadows.soft,
                {
                  width: bannerWidth,
                  height: bannerHeight,
                },
              ]}
            >
              {/* 1. 리본 이미지가 먼저 깔림 */}
              <Image
                source={A.gameScreen.titleBanner}
                style={{ width: bannerWidth, height: bannerHeight }}
                resizeMode="contain"
              />

              {/* 2. 리본 이미지 위로 title 텍스트가 올라감 */}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={[
                  styles.titleText,
                  {
                    position: "absolute",
                    fontSize: 16 * s,
                    lineHeight: 20 * s,
                    paddingHorizontal: 22 * s,
                    color: "#4A2E1B",
                  },
                ]}
              >
                {gameName} · LEVEL {levelNumber}
              </Text>
            </View>
          );
        })()}
      </View>
      {/* 오른쪽: 별 + 도움말 */}
      <View style={[styles.side, styles.sideRight, { gap: 10 * s }]}>
        <View
          style={[styles.starRow, { gap: 3 * s }]}
          accessible
          accessibilityLabel={`별 ${stars}개`}
        >
          {Array.from({ length: MAX_STARS }, (_, i) => (
            <HeaderStar key={i} filled={i < stars} size={30 * s} />
          ))}
        </View>

        <Pressable
          onPress={onHelp}
          accessibilityRole="button"
          accessibilityLabel="도움말"
          hitSlop={6}
        >
          {({ pressed }) => (
            <LinearGradient
              colors={[jelly.blue.light, jelly.blue.main]}
              style={[
                styles.helpButton,
                shadows.soft,
                {
                  width: 44 * s,
                  height: 44 * s,
                  borderRadius: 22 * s,
                  transform: [{ translateY: pressed ? 2 : 0 }],
                },
              ]}
            >
              <Text
                style={[
                  styles.helpText,
                  { fontSize: 26 * s, lineHeight: 32 * s },
                ]}
              >
                ?
              </Text>
            </LinearGradient>
          )}
        </Pressable>
      </View>
    </View>
  );
}

/** 별 한 개. 획득 가능한 별이 줄어들면 톡 하고 작아졌다가 회색이 됩니다. */
function HeaderStar({ filled, size }: { filled: boolean; size: number }) {
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    scale.setValue(1.35);
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [filled, scale]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Image
        source={starIcon}
        resizeMode="contain"
        style={[
          { width: size, height: size },
          !filled && { tintColor: colors.creamDeep, opacity: 0.85 },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  side: {
    flexDirection: "row",
    alignItems: "center",
    zIndex: 2,
  },

  sideRight: {
    justifyContent: "flex-end",
  },

  center: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  titleBanner: {
    justifyContent: "center",
    alignItems: "center",
  },

  titleText: {
    position: "absolute",
    color: colors.textInverse, // 양피지 위라 짙은 갈색(예: #5C3A21)으로 바꾸면 가독성이 훨씬 좋아요
    fontWeight: "800",
    textAlign: "center",
  },

  starRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  helpButton: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: jelly.blue.edge,
  },

  helpText: {
    color: colors.textInverse,
    fontWeight: "900",
  },
});
