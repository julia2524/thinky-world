// import React, { useMemo } from "react";
// import {
//   FlatList,
//   Image,
//   ImageSourcePropType,
//   Pressable,
//   StyleSheet,
//   Text,
//   useWindowDimensions,
//   View,
// } from "react-native";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
// import type { NativeStackScreenProps } from "@react-navigation/native-stack";

// import { A } from "../constants/assets";
// import { colors, gameColors } from "../design-system";
// import { AssetImage, ratioOf } from "../components/common/AssetImage";
// import { Float, Twinkle } from "../components/common/Motion";
// import { games } from "../data/games";
// import type { RootStackParamList } from "../navigation/navigationTypes";
// import { IconButton } from "../components";

// type Props = NativeStackScreenProps<RootStackParamList, "StageMap">;

// // ───────── 조정 포인트 ─────────
// const SHOW_GUIDES = false; // true로 켜면 0.1 간격 격자가 떠서 길 위 좌표를 맞추기 쉬워요

// // 나중에 stage-world-bg 에셋이 생기면 여기만 교체하세요!
// // const STAGE_MAP_BG: ImageSourcePropType = A.bg;

// // 챕터별 스테이지 맵 배경
// const STAGE_MAP_BACKGROUNDS = [
//   A.stagemap.stagemap1,
//   A.stagemap.stagemap2,
//   A.stagemap.stagemap3,
//   A.stagemap.stagemap4,
//   A.stagemap.stagemap5,
// ] as const;

// const TOTAL_STAGES = 25;
// const STAGES_PER_CHAPTER = 5;
// const UNLOCKED_STAGES = 3; // 추후 진행도 상태와 연결

// // 한 챕터(화면 1폭) 기준 5개 발판 좌표 (0~1 비율)
// const CHAPTER_NODE_POS: Array<{ x: number; y: number }> = [
//   { x: 0.18, y: 0.76 }, // *-1
//   { x: 0.35, y: 0.68 }, // *-2
//   { x: 0.5, y: 0.54 }, // *-3
//   { x: 0.68, y: 0.55 }, // *-4
//   { x: 0.82, y: 0.4 }, // *-5
// ];
// // ──────────────────────────────

// type StageNodeItem = {
//   stageNumber: number;
//   label: string;
//   rx: number;
//   ry: number;
// };

// type ChapterPageItem = {
//   chapterIndex: number;
//   nodes: StageNodeItem[];
// };

// const clamp = (v: number, lo: number, hi: number) =>
//   Math.max(lo, Math.min(hi, v));

// import { GameId } from "../design-system";

// // 특정 에셋만 여백 때문에 작아 보일 때 미세 조정 (기본 1)
// const GAME_ICON_SCALE: Partial<Record<GameId, number>> = {
//   blockBuilder: 0.8,
//   rotateLab: 1.1,
// };

// const GAME_ICON_OFFSET: Partial<Record<GameId, { dx?: number; dy?: number }>> =
//   {
//     blockBuilder: { dx: 0, dy: 0 },
//     rotateLab: { dx: -1.5, dy: -7 },
//     secretArchitect: { dx: -2, dy: 0 },
//     patternMachine: { dx: 3, dy: -3 },
//     balanceLab: { dx: 0, dy: -13 },
//   };
// function FittedGameIcon({
//   source,
//   boxSize,
//   scale = 1,
// }: {
//   source: ImageSourcePropType;
//   boxSize: number;
//   scale?: number;
// }) {
//   const r = ratioOf(source) || 1;
//   const targetBox = boxSize * scale;

//   const width = r >= 1 ? targetBox : targetBox * r;
//   const height = r >= 1 ? targetBox / r : targetBox;

//   return (
//     <View
//       pointerEvents="none"
//       style={{
//         width: boxSize,
//         height: boxSize,
//         alignItems: "center",
//         justifyContent: "center",
//       }}
//     >
//       <AssetImage source={source} width={width} height={height} />
//     </View>
//   );
// }

// export function StageMapScreen({ navigation, route }: Props) {
//   const { gameId } = route.params;
//   const insets = useSafeAreaInsets();
//   const { width: W, height: H } = useWindowDimensions();

//   const game = games.find((item) => item.id === gameId);
//   const palette = gameColors[gameId];

//   const totalChapters = Math.ceil(TOTAL_STAGES / STAGES_PER_CHAPTER);
//   const initialChapterIndex = Math.min(
//     totalChapters - 1,
//     Math.max(
//       0,
//       Math.floor((Math.max(UNLOCKED_STAGES, 1) - 1) / STAGES_PER_CHAPTER),
//     ),
//   );

//   // ── 가로형 반응형 스케일 (기준 844×390) ──
//   const s = clamp(Math.min(W / 844, H / 390), 0.75, 1.25);

//   // ── Safe Area 여백 ──
//   const padL = insets.left + Math.round(14 * s);
//   const padR = insets.right + Math.round(14 * s);
//   const padT = insets.top + Math.round(10 * s);
//   const padB = Math.max(insets.bottom, 8) + Math.round(8 * s);

//   const segmentW = W;

//   const chapters = useMemo<ChapterPageItem[]>(() => {
//     return Array.from({ length: totalChapters }, (_, chapterIndex) => {
//       const start = chapterIndex * STAGES_PER_CHAPTER;
//       const nodes: StageNodeItem[] = [];

//       for (let slotIdx = 0; slotIdx < STAGES_PER_CHAPTER; slotIdx++) {
//         const stageNumber = start + slotIdx + 1;
//         if (stageNumber > TOTAL_STAGES) break;
//         const basePos = CHAPTER_NODE_POS[slotIdx] ?? { x: 0.5, y: 0.5 };
//         nodes.push({
//           stageNumber,
//           //   label: `${chapterIndex + 1}-${slotIdx + 1}`,
//           label: `${slotIdx + 1}`,
//           rx: basePos.x,
//           ry: basePos.y,
//         });
//       }

//       return { chapterIndex, nodes };
//     });
//   }, [totalChapters]);

//   if (!game) {
//     return (
//       <View style={[styles.root, styles.center]}>
//         <Text style={styles.errorText}>게임 정보를 찾을 수 없습니다.</Text>
//       </View>
//     );
//   }

//   const handleStagePress = (levelNumber: number) => {
//     if (levelNumber > UNLOCKED_STAGES) return;

//     navigation.navigate("Game", {
//       gameId,
//       levelNumber,
//       stageNumber: 1,
//     });
//   };

//   const renderChapterPage = ({ item }: { item: ChapterPageItem }) => {
//     // 현재 챕터에 해당하는 배경 선택
//     const stageMapBg =
//       STAGE_MAP_BACKGROUNDS[item.chapterIndex] ?? STAGE_MAP_BACKGROUNDS[0];

//     // 배경 이미지 비율에 맞춰 화면 전체를 채우도록 계산
//     const bgRatio = ratioOf(stageMapBg);
//     const segBgW = Math.max(segmentW, H * bgRatio);
//     const bgLeft = (segmentW - segBgW) / 2;

//     return (
//       <View
//         style={{
//           width: segmentW,
//           height: H,
//           overflow: "hidden",
//         }}
//       >
//         {/* 배경이 화면보다 좁을 때 양옆을 흐릿하게 채우기 */}
//         {segmentW > segBgW + 1 && (
//           <Image
//             source={stageMapBg}
//             style={StyleSheet.absoluteFill}
//             resizeMode="stretch"
//             blurRadius={8}
//           />
//         )}

//         {/* 챕터별 실제 배경 */}
//         <Image
//           source={stageMapBg}
//           style={{
//             position: "absolute",
//             left: bgLeft,
//             top: 0,
//             width: segBgW,
//             height: H,
//           }}
//           resizeMode="stretch"
//         />

//         {/* 스테이지 발판 */}
//         {item.nodes.map((node) => {
//           const isUnlocked = node.stageNumber <= UNLOCKED_STAGES;
//           const isCurrent = node.stageNumber === UNLOCKED_STAGES;

//           return (
//             <StageNode
//               key={node.stageNumber}
//               label={node.label}
//               cx={node.rx * segmentW}
//               cy={node.ry * H}
//               isUnlocked={isUnlocked}
//               isCurrent={isCurrent}
//               accentColor={palette.main}
//               s={s}
//               onPress={() => handleStagePress(node.stageNumber)}
//             />
//           );
//         })}

//         {/* 좌표 확인용 격자 */}
//         {SHOW_GUIDES && <Guides segmentW={segmentW} H={H} />}
//       </View>
//     );
//   };
//   const iconOffset = GAME_ICON_OFFSET[gameId];
//   const iconLeft = (-4 + (iconOffset?.dx ?? 0)) * s;
//   const iconTop = (-5 + (iconOffset?.dy ?? 0)) * s;
//   return (
//     <View style={styles.root}>
//       {/* 1. 가로 가상화 스크롤 맵 */}
//       <FlatList
//         data={chapters}
//         keyExtractor={(item) => `chapter-${item.chapterIndex}`}
//         renderItem={renderChapterPage}
//         horizontal
//         bounces={false}
//         showsHorizontalScrollIndicator={false}
//         initialScrollIndex={initialChapterIndex}
//         getItemLayout={(_, index) => ({
//           length: segmentW,
//           offset: segmentW * index,
//           index,
//         })}
//       />

//       <View style={[styles.topLeft, { top: padT, left: padL, gap: 10 * s }]}>
//         <IconButton
//           icon="arrow-back" // 또는 "arrow-back"
//           label="뒤로 가기"
//           variant="cream"
//           size={44 * s}
//           onPress={() => navigation.goBack()}
//         />
//         <View
//           style={[
//             styles.titlePill,
//             {
//               height: 42 * s,
//               borderRadius: 21 * s,
//               paddingLeft: 44 * s,
//               paddingRight: 18 * s,
//             },
//           ]}
//         >
//           {/* <View style={{ position: "absolute", left: -4 * s, top: -5 * s }}>
//             <FittedGameIcon
//               source={A.landmarks[gameId]}
//               boxSize={50 * s}
//               scale={GAME_ICON_SCALE[gameId] ?? 1}
//             />
//           </View> */}

//           <View style={{ position: "absolute", left: iconLeft, top: iconTop }}>
//             <FittedGameIcon
//               source={A.landmarks[gameId]}
//               boxSize={50 * s}
//               scale={GAME_ICON_SCALE[gameId] ?? 1}
//             />
//           </View>
//           <Text
//             style={[styles.gameTitle, { fontSize: 18 * s }]}
//             numberOfLines={1}
//           >
//             {game.name}
//           </Text>
//         </View>
//       </View>

//       {/* 3. 고정 상단 우측: 별 진행도 뱃지 (★ 3 / 25) */}
//       <View
//         style={[
//           styles.starPill,
//           {
//             top: padT,
//             right: padR,
//             height: 42 * s,
//             borderRadius: 21 * s,
//             paddingHorizontal: 14 * s,
//             gap: 6 * s,
//           },
//         ]}
//       >
//         <AssetImage source={A.icons.star} height={22 * s} />
//         <Text style={[styles.starCount, { fontSize: 16 * s }]}>
//           {game.stars} / {TOTAL_STAGES}
//         </Text>
//       </View>

//       {/* 4. 고정 하단 우측: 나무 받침대 + 선물 상자 */}
//       <Pressable
//         onPress={() => console.log("stage reward gift")}
//         accessibilityRole="button"
//         accessibilityLabel="스테이지 선물"
//         style={({ pressed }) => [
//           styles.giftTray,
//           {
//             right: padR,
//             bottom: padB,
//             width: 84 * s,
//             height: 46 * s,
//             borderRadius: 20 * s,
//             borderBottomWidth: 5 * s,
//             transform: [{ scale: pressed ? 0.94 : 1 }],
//           },
//         ]}
//       >
//         <Float amplitude={2.5 * s} duration={2200}>
//           <View style={{ marginTop: -24 * s }}>
//             <AssetImage source={A.icons.gift} height={58 * s} />
//           </View>
//         </Float>
//       </Pressable>
//     </View>
//   );
// }

// /* ───────── 스테이지 원통형 발판 노드 ───────── */

// function StageNode({
//   label,
//   cx,
//   cy,
//   isUnlocked,
//   isCurrent,
//   accentColor,
//   s,
//   onPress,
// }: {
//   label: string;
//   cx: number;
//   cy: number;
//   isUnlocked: boolean;
//   isCurrent: boolean;
//   accentColor: string;
//   s: number;
//   onPress: () => void;
// }) {
//   const discW = (isCurrent ? 74 : 64) * s;
//   const discH = (isCurrent ? 44 : 38) * s;
//   const badgeW = 54 * s;
//   const badgeH = 22 * s;
//   const avatarSize = 54 * s;

//   const discBg = isCurrent ? "#FFD54F" : isUnlocked ? "#FFF3D6" : "#EFE8DC";
//   const discBorder = isCurrent
//     ? "#F59E0B"
//     : isUnlocked
//       ? accentColor
//       : "#C7BBA8";
//   const discDepth = isCurrent ? "#D97706" : isUnlocked ? "#C7B59B" : "#A89C8A";

//   return (
//     <Pressable
//       onPress={onPress}
//       disabled={!isUnlocked}
//       accessibilityRole="button"
//       accessibilityLabel={`스테이지 ${label}${isUnlocked ? "" : ", 잠김"}`}
//       style={({ pressed }) => [
//         styles.nodeWrap,
//         {
//           left: cx - discW / 2,
//           top: cy - discH / 2,
//           width: discW,
//           transform: [{ scale: pressed && isUnlocked ? 0.93 : 1 }],
//         },
//       ]}
//     >
//       {isCurrent && (
//         <>
//           <Twinkle
//             delay={150}
//             style={{
//               position: "absolute",
//               left: -14 * s,
//               top: -8 * s,
//               zIndex: 3,
//             }}
//           >
//             <AssetImage source={A.deco.sparkle} width={22 * s} />
//           </Twinkle>
//           <Twinkle
//             delay={550}
//             style={{
//               position: "absolute",
//               right: -12 * s,
//               top: -12 * s,
//               zIndex: 3,
//             }}
//           >
//             <AssetImage source={A.deco.sparkle} width={20 * s} />
//           </Twinkle>

//           <Float
//             amplitude={3 * s}
//             duration={1800}
//             style={{
//               position: "absolute",
//               top: -avatarSize * 0.88,
//               zIndex: 4,
//             }}
//           >
//             <View
//               style={[
//                 styles.avatarRing,
//                 {
//                   width: avatarSize,
//                   height: avatarSize,
//                   borderRadius: avatarSize / 2,
//                   borderWidth: 2.5 * s,
//                 },
//               ]}
//             >
//               <AssetImage source={A.foxAvatar} height={avatarSize * 0.86} />
//             </View>
//           </Float>
//         </>
//       )}

//       <View
//         style={[
//           styles.disc,
//           {
//             width: discW,
//             height: discH,
//             borderRadius: discW / 2,
//             backgroundColor: discBg,
//             borderColor: discBorder,
//             borderWidth: 2.5 * s,
//             borderBottomWidth: 7 * s,
//             borderBottomColor: discDepth,
//           },
//         ]}
//       >
//         <Text
//           style={[
//             styles.discText,
//             {
//               fontSize: (isCurrent ? 16 : 15) * s,
//               color: isUnlocked ? colors.woodDeep : "#6E6559",
//             },
//           ]}
//         >
//           {label}
//         </Text>
//       </View>

//       {isCurrent && (
//         <View
//           style={{
//             position: "absolute",
//             left: -3 * s,
//             top: discH * 0.6,
//             zIndex: 3,
//           }}
//         >
//           <AssetImage source={A.icons.star} height={24 * s} />
//         </View>
//       )}

//       {/* <View
//         style={[
//           styles.subPill,
//           {
//             marginTop: 4 * s,
//             width: badgeW,
//             height: badgeH,
//             borderRadius: badgeH / 2,
//             backgroundColor: isCurrent ? "#2B7A78" : "rgba(62, 68, 76, 0.88)",
//             borderWidth: 1.5 * s,
//             borderColor: isCurrent ? "#A7F3D0" : "rgba(255,255,255,0.45)",
//           },
//         ]}
//       >
//         <Text style={[styles.subPillText, { fontSize: 12 * s }]}>{label}</Text>
//       </View> */}
//     </Pressable>
//   );
// }

// function Guides({ segmentW, H }: { segmentW: number; H: number }) {
//   const ticks = Array.from({ length: 9 }, (_, i) => (i + 1) / 10);
//   return (
//     <View style={{ width: segmentW, height: H }} pointerEvents="none">
//       {ticks.map((t) => (
//         <React.Fragment key={t}>
//           <View
//             style={{
//               position: "absolute",
//               left: t * segmentW,
//               top: 0,
//               height: H,
//               width: 1,
//               backgroundColor: "rgba(255,0,0,0.35)",
//             }}
//           />
//           <View
//             style={{
//               position: "absolute",
//               top: t * H,
//               left: 0,
//               width: segmentW,
//               height: 1,
//               backgroundColor: "rgba(255,0,0,0.35)",
//             }}
//           />
//         </React.Fragment>
//       ))}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   root: {
//     flex: 1,
//     backgroundColor: colors.skyLight,
//     overflow: "hidden",
//   },
//   center: {
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   errorText: {
//     color: colors.textPrimary,
//     fontSize: 16,
//     fontWeight: "700",
//   },
//   topLeft: {
//     position: "absolute",
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   backCircle: {
//     backgroundColor: "#FFF3D6",
//     borderWidth: 2,
//     borderColor: "#E5C687",
//     borderBottomColor: "#C59B56",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   backArrow: {
//     color: colors.woodDeep,
//     fontWeight: "900",
//   },
//   titlePill: {
//     backgroundColor: "rgba(44, 62, 76, 0.86)",
//     borderWidth: 2,
//     borderColor: "rgba(255,255,255,0.45)",
//     justifyContent: "center",
//   },
//   gameTitle: {
//     color: "#FFFFFF",
//     fontWeight: "900",
//     textShadowColor: "rgba(0,0,0,0.35)",
//     textShadowOffset: { width: 0, height: 1 },
//     textShadowRadius: 2,
//   },
//   starPill: {
//     position: "absolute",
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "rgba(44, 62, 76, 0.82)",
//     borderWidth: 2,
//     borderColor: "rgba(255,255,255,0.45)",
//   },
//   starCount: {
//     color: "#FFFFFF",
//     fontWeight: "900",
//   },
//   nodeWrap: {
//     position: "absolute",
//     alignItems: "center",
//   },
//   avatarRing: {
//     backgroundColor: "#FFF8E7",
//     borderColor: "#F59E0B",
//     alignItems: "center",
//     justifyContent: "center",
//     overflow: "hidden",
//   },
//   disc: {
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   discText: {
//     fontWeight: "900",
//   },
//   subPill: {
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   subPillText: {
//     color: "#FFFFFF",
//     fontWeight: "900",
//   },
//   giftTray: {
//     position: "absolute",
//     backgroundColor: "#B7793E",
//     borderWidth: 2,
//     borderColor: "#E2A86B",
//     borderBottomColor: "#78471C",
//     alignItems: "center",
//     justifyContent: "center",
//   },
// });

import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { A } from "../constants/assets";
import { colors, gameColors } from "../design-system";
import { AssetImage, ratioOf } from "../components/common/AssetImage";
import { Float, Twinkle } from "../components/common/Motion";
import { games } from "../data/games";
import type { RootStackParamList } from "../navigation/navigationTypes";
import { IconButton } from "../components";

import {
  getGameProgress,
  type GameProgress,
} from "../features/progress/progressStorage";

type Props = NativeStackScreenProps<RootStackParamList, "StageMap">;

// ───────── 조정 포인트 ─────────
const SHOW_GUIDES = false; // true로 켜면 0.1 간격 격자가 떠서 길 위 좌표를 맞추기 쉬워요

// 나중에 stage-world-bg 에셋이 생기면 여기만 교체하세요!
// const STAGE_MAP_BG: ImageSourcePropType = A.bg;

// 챕터별 스테이지 맵 배경
const STAGE_MAP_BACKGROUNDS = [
  A.stagemap.stagemap1,
  A.stagemap.stagemap2,
  A.stagemap.stagemap3,
  A.stagemap.stagemap4,
  A.stagemap.stagemap5,
] as const;

const TOTAL_STAGES = 25;
const STAGES_PER_CHAPTER = 5;

// 한 챕터(화면 1폭) 기준 5개 발판 좌표 (0~1 비율)
const CHAPTER_NODE_POS: Array<{ x: number; y: number }> = [
  { x: 0.18, y: 0.76 }, // *-1
  { x: 0.35, y: 0.68 }, // *-2
  { x: 0.5, y: 0.54 }, // *-3
  { x: 0.68, y: 0.55 }, // *-4
  { x: 0.82, y: 0.4 }, // *-5
];
// ──────────────────────────────

type StageNodeItem = {
  stageNumber: number;
  label: string;
  rx: number;
  ry: number;
};

type ChapterPageItem = {
  chapterIndex: number;
  nodes: StageNodeItem[];
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

import { GameId } from "../design-system";
import { useFocusEffect } from "@react-navigation/native";

// 특정 에셋만 여백 때문에 작아 보일 때 미세 조정 (기본 1)
const GAME_ICON_SCALE: Partial<Record<GameId, number>> = {
  blockBuilder: 0.8,
  rotateLab: 1.1,
};

const GAME_ICON_OFFSET: Partial<Record<GameId, { dx?: number; dy?: number }>> =
  {
    blockBuilder: { dx: 0, dy: 0 },
    rotateLab: { dx: -1.5, dy: -7 },
    secretArchitect: { dx: -2, dy: 0 },
    patternMachine: { dx: 3, dy: -3 },
    balanceLab: { dx: 0, dy: -13 },
  };
function FittedGameIcon({
  source,
  boxSize,
  scale = 1,
}: {
  source: ImageSourcePropType;
  boxSize: number;
  scale?: number;
}) {
  const r = ratioOf(source) || 1;
  const targetBox = boxSize * scale;

  const width = r >= 1 ? targetBox : targetBox * r;
  const height = r >= 1 ? targetBox / r : targetBox;

  return (
    <View
      pointerEvents="none"
      style={{
        width: boxSize,
        height: boxSize,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AssetImage source={source} width={width} height={height} />
    </View>
  );
}

export function StageMapScreen({ navigation, route }: Props) {
  const { gameId } = route.params;

  const [progress, setProgress] = useState<GameProgress | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getGameProgress(gameId)
        .then((result) => {
          if (active) {
            setProgress(result);
          }
        })
        .catch((error) => {
          console.error("[STAGE MAP PROGRESS ERROR]", error);
        });

      return () => {
        active = false;
      };
    }, [gameId]),
  );

  const unlockedLevel = progress?.unlockedLevel ?? 1;
  const totalStars = progress?.totalStars ?? 0;
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();

  const game = games.find((item) => item.id === gameId);
  const palette = gameColors[gameId];

  const totalChapters = Math.ceil(TOTAL_STAGES / STAGES_PER_CHAPTER);
  const initialChapterIndex = Math.min(
    totalChapters - 1,
    Math.max(
      0,
      Math.floor((Math.max(unlockedLevel, 1) - 1) / STAGES_PER_CHAPTER),
    ),
  );

  // ── 가로형 반응형 스케일 (기준 844×390) ──
  const s = clamp(Math.min(W / 844, H / 390), 0.75, 1.25);

  // ── Safe Area 여백 ──
  const padL = insets.left + Math.round(14 * s);
  const padR = insets.right + Math.round(14 * s);
  const padT = insets.top + Math.round(10 * s);
  const padB = Math.max(insets.bottom, 8) + Math.round(8 * s);

  const segmentW = W;

  const chapters = useMemo<ChapterPageItem[]>(() => {
    return Array.from({ length: totalChapters }, (_, chapterIndex) => {
      const start = chapterIndex * STAGES_PER_CHAPTER;
      const nodes: StageNodeItem[] = [];

      for (let slotIdx = 0; slotIdx < STAGES_PER_CHAPTER; slotIdx++) {
        const stageNumber = start + slotIdx + 1;
        if (stageNumber > TOTAL_STAGES) break;
        const basePos = CHAPTER_NODE_POS[slotIdx] ?? { x: 0.5, y: 0.5 };
        nodes.push({
          stageNumber,
          //   label: `${chapterIndex + 1}-${slotIdx + 1}`,
          label: `${slotIdx + 1}`,
          rx: basePos.x,
          ry: basePos.y,
        });
      }

      return { chapterIndex, nodes };
    });
  }, [totalChapters]);

  if (!game) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.errorText}>게임 정보를 찾을 수 없습니다.</Text>
      </View>
    );
  }

  const handleStagePress = (levelNumber: number) => {
    if (levelNumber > unlockedLevel) return;

    navigation.navigate("Game", {
      gameId,
      levelNumber,
      stageNumber: 1,
    });
  };

  const renderChapterPage = ({ item }: { item: ChapterPageItem }) => {
    // 현재 챕터에 해당하는 배경 선택
    const stageMapBg =
      STAGE_MAP_BACKGROUNDS[item.chapterIndex] ?? STAGE_MAP_BACKGROUNDS[0];

    // 배경 이미지 비율에 맞춰 화면 전체를 채우도록 계산
    const bgRatio = ratioOf(stageMapBg);
    const segBgW = Math.max(segmentW, H * bgRatio);
    const bgLeft = (segmentW - segBgW) / 2;

    return (
      <View
        style={{
          width: segmentW,
          height: H,
          overflow: "hidden",
        }}
      >
        {/* 배경이 화면보다 좁을 때 양옆을 흐릿하게 채우기 */}
        {segmentW > segBgW + 1 && (
          <Image
            source={stageMapBg}
            style={StyleSheet.absoluteFill}
            resizeMode="stretch"
            blurRadius={8}
          />
        )}

        {/* 챕터별 실제 배경 */}
        <Image
          source={stageMapBg}
          style={{
            position: "absolute",
            left: bgLeft,
            top: 0,
            width: segBgW,
            height: H,
          }}
          resizeMode="stretch"
        />

        {/* 스테이지 발판 */}
        {item.nodes.map((node) => {
          const isUnlocked = node.stageNumber <= unlockedLevel;
          const clearedStars =
            progress?.clearedLevels[String(node.stageNumber)] ?? 0;

          const isCurrent =
            node.stageNumber === unlockedLevel && clearedStars === 0;

          return (
            <StageNode
              key={node.stageNumber}
              label={node.label}
              cx={node.rx * segmentW}
              cy={node.ry * H}
              isUnlocked={isUnlocked}
              isCurrent={isCurrent}
              accentColor={palette.main}
              s={s}
              onPress={() => handleStagePress(node.stageNumber)}
              clearedStars={clearedStars}
            />
          );
        })}

        {/* 좌표 확인용 격자 */}
        {SHOW_GUIDES && <Guides segmentW={segmentW} H={H} />}
      </View>
    );
  };
  const iconOffset = GAME_ICON_OFFSET[gameId];
  const iconLeft = (-4 + (iconOffset?.dx ?? 0)) * s;
  const iconTop = (-5 + (iconOffset?.dy ?? 0)) * s;
  return (
    <View style={styles.root}>
      {/* 1. 가로 가상화 스크롤 맵 */}
      <FlatList
        data={chapters}
        keyExtractor={(item) => `chapter-${item.chapterIndex}`}
        renderItem={renderChapterPage}
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={initialChapterIndex}
        getItemLayout={(_, index) => ({
          length: segmentW,
          offset: segmentW * index,
          index,
        })}
      />

      <View style={[styles.topLeft, { top: padT, left: padL, gap: 10 * s }]}>
        <IconButton
          icon="arrow-back" // 또는 "arrow-back"
          label="뒤로 가기"
          variant="cream"
          size={44 * s}
          onPress={() => navigation.goBack()}
        />
        <View
          style={[
            styles.titlePill,
            {
              height: 42 * s,
              borderRadius: 21 * s,
              paddingLeft: 44 * s,
              paddingRight: 18 * s,
            },
          ]}
        >
          {/* <View style={{ position: "absolute", left: -4 * s, top: -5 * s }}>
            <FittedGameIcon
              source={A.landmarks[gameId]}
              boxSize={50 * s}
              scale={GAME_ICON_SCALE[gameId] ?? 1}
            />
          </View> */}

          <View style={{ position: "absolute", left: iconLeft, top: iconTop }}>
            <FittedGameIcon
              source={A.landmarks[gameId]}
              boxSize={50 * s}
              scale={GAME_ICON_SCALE[gameId] ?? 1}
            />
          </View>
          <Text
            style={[styles.gameTitle, { fontSize: 18 * s }]}
            numberOfLines={1}
          >
            {game.name}
          </Text>
        </View>
      </View>

      {/* 3. 고정 상단 우측: 별 진행도 뱃지 (★ 3 / 25) */}
      <View
        style={[
          styles.starPill,
          {
            top: padT,
            right: padR,
            height: 42 * s,
            borderRadius: 21 * s,
            paddingHorizontal: 14 * s,
            gap: 6 * s,
          },
        ]}
      >
        <AssetImage source={A.icons.star} height={22 * s} />
        <Text style={[styles.starCount, { fontSize: 16 * s }]}>
          {totalStars} / {TOTAL_STAGES}
        </Text>
      </View>

      {/* 4. 고정 하단 우측: 나무 받침대 + 선물 상자 */}
      <Pressable
        onPress={() => console.log("stage reward gift")}
        accessibilityRole="button"
        accessibilityLabel="스테이지 선물"
        style={({ pressed }) => [
          styles.giftTray,
          {
            right: padR,
            bottom: padB,
            width: 84 * s,
            height: 46 * s,
            borderRadius: 20 * s,
            borderBottomWidth: 5 * s,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}
      >
        <Float amplitude={2.5 * s} duration={2200}>
          <View style={{ marginTop: -24 * s }}>
            <AssetImage source={A.icons.gift} height={58 * s} />
          </View>
        </Float>
      </Pressable>
    </View>
  );
}

/* ───────── 스테이지 원통형 발판 노드 ───────── */

function StageNode({
  label,
  cx,
  cy,
  isUnlocked,
  isCurrent,
  accentColor,
  s,
  onPress,
  clearedStars,
}: {
  label: string;
  cx: number;
  cy: number;
  isUnlocked: boolean;
  isCurrent: boolean;
  accentColor: string;
  s: number;
  onPress: () => void;
  clearedStars: number;
}) {
  const discW = (isCurrent ? 74 : 64) * s;
  const discH = (isCurrent ? 44 : 38) * s;
  const badgeW = 54 * s;
  const badgeH = 22 * s;
  const avatarSize = 54 * s;

  const discBg = isCurrent ? "#FFD54F" : isUnlocked ? "#FFF3D6" : "#EFE8DC";
  const discBorder = isCurrent
    ? "#F59E0B"
    : isUnlocked
      ? accentColor
      : "#C7BBA8";
  const discDepth = isCurrent ? "#D97706" : isUnlocked ? "#C7B59B" : "#A89C8A";

  return (
    <Pressable
      onPress={onPress}
      disabled={!isUnlocked}
      accessibilityRole="button"
      accessibilityLabel={`스테이지 ${label}${isUnlocked ? "" : ", 잠김"}`}
      style={({ pressed }) => [
        styles.nodeWrap,
        {
          left: cx - discW / 2,
          top: cy - discH / 2,
          width: discW,
          transform: [{ scale: pressed && isUnlocked ? 0.93 : 1 }],
        },
      ]}
    >
      {isCurrent && (
        <>
          <Twinkle
            delay={150}
            style={{
              position: "absolute",
              left: -14 * s,
              top: -8 * s,
              zIndex: 3,
            }}
          >
            <AssetImage source={A.deco.sparkle} width={22 * s} />
          </Twinkle>
          <Twinkle
            delay={550}
            style={{
              position: "absolute",
              right: -12 * s,
              top: -12 * s,
              zIndex: 3,
            }}
          >
            <AssetImage source={A.deco.sparkle} width={20 * s} />
          </Twinkle>

          <Float
            amplitude={3 * s}
            duration={1800}
            style={{
              position: "absolute",
              top: -avatarSize * 0.88,
              zIndex: 4,
            }}
          >
            <View
              style={[
                styles.avatarRing,
                {
                  width: avatarSize,
                  height: avatarSize,
                  borderRadius: avatarSize / 2,
                  borderWidth: 2.5 * s,
                },
              ]}
            >
              <AssetImage source={A.foxAvatar} height={avatarSize * 0.86} />
            </View>
          </Float>
        </>
      )}

      <View
        style={[
          styles.disc,
          {
            width: discW,
            height: discH,
            borderRadius: discW / 2,
            backgroundColor: discBg,
            borderColor: discBorder,
            borderWidth: 2.5 * s,
            borderBottomWidth: 7 * s,
            borderBottomColor: discDepth,
          },
        ]}
      >
        <Text
          style={[
            styles.discText,
            {
              fontSize: (isCurrent ? 16 : 15) * s,
              color: isUnlocked ? colors.woodDeep : "#6E6559",
            },
          ]}
        >
          {label}
        </Text>
      </View>
      {/* 클리어한 스테이지 별점 */}
      {clearedStars > 0 && (
        <View
          style={{
            flexDirection: "row",
            position: "absolute",
            justifyContent: "center",
            gap: 3 * s,
            marginTop: 2 * s,
            top: discH * 0.6,
            zIndex: 3,
          }}
        >
          {Array.from({ length: clearedStars }, (_, index) => (
            <AssetImage key={index} source={A.icons.star} height={20 * s} />
          ))}
        </View>
      )}
    </Pressable>
  );
}

function Guides({ segmentW, H }: { segmentW: number; H: number }) {
  const ticks = Array.from({ length: 9 }, (_, i) => (i + 1) / 10);
  return (
    <View style={{ width: segmentW, height: H }} pointerEvents="none">
      {ticks.map((t) => (
        <React.Fragment key={t}>
          <View
            style={{
              position: "absolute",
              left: t * segmentW,
              top: 0,
              height: H,
              width: 1,
              backgroundColor: "rgba(255,0,0,0.35)",
            }}
          />
          <View
            style={{
              position: "absolute",
              top: t * H,
              left: 0,
              width: segmentW,
              height: 1,
              backgroundColor: "rgba(255,0,0,0.35)",
            }}
          />
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.skyLight,
    overflow: "hidden",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
  topLeft: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
  },
  backCircle: {
    backgroundColor: "#FFF3D6",
    borderWidth: 2,
    borderColor: "#E5C687",
    borderBottomColor: "#C59B56",
    alignItems: "center",
    justifyContent: "center",
  },
  backArrow: {
    color: colors.woodDeep,
    fontWeight: "900",
  },
  titlePill: {
    backgroundColor: "rgba(44, 62, 76, 0.86)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.45)",
    justifyContent: "center",
  },
  gameTitle: {
    color: "#FFFFFF",
    fontWeight: "900",
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  starPill: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(44, 62, 76, 0.82)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.45)",
  },
  starCount: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
  nodeWrap: {
    position: "absolute",
    alignItems: "center",
  },
  avatarRing: {
    backgroundColor: "#FFF8E7",
    borderColor: "#F59E0B",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  disc: {
    alignItems: "center",
    justifyContent: "center",
  },
  discText: {
    fontWeight: "900",
  },
  subPill: {
    alignItems: "center",
    justifyContent: "center",
  },
  subPillText: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
  giftTray: {
    position: "absolute",
    backgroundColor: "#B7793E",
    borderWidth: 2,
    borderColor: "#E2A86B",
    borderBottomColor: "#78471C",
    alignItems: "center",
    justifyContent: "center",
  },
});
