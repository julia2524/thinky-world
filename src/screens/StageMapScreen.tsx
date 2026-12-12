// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";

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
// import { useFocusEffect } from "@react-navigation/native";

// import { A } from "../constants/assets";
// import { colors, gameColors, GameId } from "../design-system";
// import { AssetImage, ratioOf } from "../components/common/AssetImage";
// import { Float, Twinkle } from "../components/common/Motion";
// import { games } from "../data/games";
// import type { RootStackParamList } from "../navigation/navigationTypes";
// import { IconButton } from "../components";

// import {
//   getGameProgress,
//   type GameProgress,
// } from "../features/progress/progressStorage";

// type Props = NativeStackScreenProps<RootStackParamList, "StageMap">;

// // ─────────────────────────────────────
// // 1. 월드맵 설정
// // ─────────────────────────────────────

// const SHOW_GUIDES = false;

// // 배경 이미지 5장
// // 이미지 한 장이 화면 너비 하나를 차지함
// const STAGE_MAP_BACKGROUNDS: readonly ImageSourcePropType[] = [
//   A.stagemap.stagemap1,
//   A.stagemap.stagemap2,
//   A.stagemap.stagemap3,
//   A.stagemap.stagemap4,
//   A.stagemap.stagemap5,
// ];

// // 배경 이미지별 레벨 노드 위치
// // x, y 모두 0~1 비율
// const BACKGROUND_NODE_POS: Array<Array<{ x: number; y: number }>> = [
//   // 배경 1: LEVEL 1~6
//   [
//     { x: 0.16, y: 0.92 }, // LEVEL 1
//     { x: 0.36, y: 0.93 }, // LEVEL 2
//     { x: 0.56, y: 0.81 }, // LEVEL 3
//     { x: 0.62, y: 0.7 }, // LEVEL 4
//     { x: 0.75, y: 0.8 }, // LEVEL 5
//     { x: 0.94, y: 0.75 }, // LEVEL 6
//   ],

//   // 배경 2: LEVEL 7~11
//   [
//     { x: 0.13, y: 0.55 }, // LEVEL 7
//     { x: 0.24, y: 0.35 }, // LEVEL 8
//     { x: 0.32, y: 0.59 }, // LEVEL 9
//     { x: 0.48, y: 0.83 }, // LEVEL 10
//     { x: 0.68, y: 0.84 }, // LEVEL 11
//     { x: 0.89, y: 0.75 }, // LEVEL 12
//   ],

//   // 배경 3: LEVEL 12~16
//   [
//     { x: 0.07, y: 0.52 }, // LEVEL 13
//     { x: 0.25, y: 0.46 }, // LEVEL 14
//     { x: 0.47, y: 0.49 }, // LEVEL 15
//     { x: 0.65, y: 0.45 }, // LEVEL 16
//     { x: 0.86, y: 0.47 }, // LEVEL 17
//   ],

//   // 배경 4: LEVEL 17~21
//   [
//     { x: 0.06, y: 0.61 }, // LEVEL 18
//     { x: 0.25, y: 0.65 }, // LEVEL 19
//     { x: 0.45, y: 0.59 }, // LEVEL 20
//     { x: 0.66, y: 0.67 }, // LEVEL 21
//     { x: 0.85, y: 0.71 }, // LEVEL 22
//   ],

//   // 배경 5: LEVEL 22~25
//   [
//     { x: 0.06, y: 0.82 }, // LEVEL 23
//     { x: 0.24, y: 0.92 }, // LEVEL 24
//     { x: 0.44, y: 0.83 }, // LEVEL 25
//   ],
// ];

// // 전체 레벨 수 자동 계산
// const TOTAL_STAGES = BACKGROUND_NODE_POS.reduce(
//   (total, positions) => total + positions.length,
//   0,
// );

// // ─────────────────────────────────────
// // 2. 타입 및 공통 함수
// // ─────────────────────────────────────

// type StageNodeItem = {
//   stageNumber: number;
//   label: string;
//   positionIndex: number;
// };

// type WorldSection = {
//   id: string;
//   background: ImageSourcePropType;
//   stages: StageNodeItem[];
// };

// const clamp = (v: number, lo: number, hi: number) =>
//   Math.max(lo, Math.min(hi, v));

// // ─────────────────────────────────────
// // 3. 게임 아이콘 크기 조정
// // ─────────────────────────────────────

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

// // ─────────────────────────────────────
// // 4. 월드맵 화면
// // ─────────────────────────────────────

// export function StageMapScreen({ navigation, route }: Props) {
//   const { gameId } = route.params;

//   const [progress, setProgress] = useState<GameProgress | null>(null);

//   const listRef = useRef<FlatList<WorldSection>>(null);

//   const insets = useSafeAreaInsets();
//   const { width: W, height: H } = useWindowDimensions();

//   // 게임 진행도 불러오기
//   useFocusEffect(
//     useCallback(() => {
//       let active = true;

//       setProgress(null);

//       getGameProgress(gameId)
//         .then((result) => {
//           if (active) {
//             setProgress(result);
//           }
//         })
//         .catch((error) => {
//           console.error("[STAGE MAP PROGRESS ERROR]", error);
//         });

//       return () => {
//         active = false;
//       };
//     }, [gameId]),
//   );

//   const unlockedLevel = progress?.unlockedLevel ?? 1;
//   const totalStars = progress?.totalStars ?? 0;

//   const game = games.find((item) => item.id === gameId);
//   const palette = gameColors[gameId];

//   // ─────────────────────────────────────
//   // 반응형 스케일 (기준 844 × 390)
//   // ─────────────────────────────────────

//   const s = clamp(Math.min(W / 844, H / 390), 0.75, 1.25);

//   const padL = insets.left + Math.round(14 * s);
//   const padR = insets.right + Math.round(14 * s);
//   const padT = insets.top + Math.round(10 * s);
//   const padB = Math.max(insets.bottom, 8) + Math.round(8 * s);

//   // ─────────────────────────────────────
//   // 배경 이미지별 레벨 데이터 생성
//   // ─────────────────────────────────────

//   const worldSections = useMemo<WorldSection[]>(() => {
//     let nextStageNumber = 1;

//     return STAGE_MAP_BACKGROUNDS.map((background, backgroundIndex) => {
//       const positions = BACKGROUND_NODE_POS[backgroundIndex] ?? [];

//       const stages = positions.map((_, positionIndex) => {
//         const stageNumber = nextStageNumber++;

//         return {
//           stageNumber,
//           label: String(stageNumber),
//           positionIndex,
//         };
//       });

//       return {
//         id: `world-${backgroundIndex + 1}`,
//         background,
//         stages,
//       };
//     });
//   }, []);

//   useEffect(() => {
//     if (!progress || worldSections.length === 0) return;

//     const currentLevel = clamp(unlockedLevel, 1, TOTAL_STAGES);

//     let targetSectionIndex = 0;
//     let accumulatedStages = 0;

//     for (let i = 0; i < worldSections.length; i++) {
//       accumulatedStages += worldSections[i].stages.length;

//       if (currentLevel <= accumulatedStages) {
//         targetSectionIndex = i;
//         break;
//       }
//     }

//     listRef.current?.scrollToOffset({
//       offset: targetSectionIndex * W,
//       animated: false,
//     });
//   }, [progress, unlockedLevel, W, worldSections]);

//   // 게임 정보 확인
//   if (!game || !palette) {
//     return (
//       <View style={[styles.root, styles.center]}>
//         <Text style={styles.errorText}>게임 정보를 찾을 수 없습니다.</Text>
//       </View>
//     );
//   }

//   // ─────────────────────────────────────
//   // 레벨 선택
//   // ─────────────────────────────────────

//   const handleStagePress = (levelNumber: number) => {
//     if (levelNumber > unlockedLevel) return;

//     navigation.navigate("Game", {
//       gameId,
//       levelNumber,
//       stageNumber: 1,
//     });
//   };

//   const renderStage = (
//     node: StageNodeItem,
//     sectionWidth: number,
//     sectionIndex: number,
//   ) => {
//     // 1~5번은 기존 좌표 그대로
//     // 6~25번은 새로운 연속형 좌표 사용
//     const position = BACKGROUND_NODE_POS[sectionIndex][node.positionIndex];

//     const isUnlocked = node.stageNumber <= unlockedLevel;

//     const clearedStars = progress?.clearedLevels[String(node.stageNumber)] ?? 0;

//     const isCurrent = node.stageNumber === unlockedLevel && clearedStars === 0;

//     return (
//       <StageNode
//         key={node.stageNumber}
//         label={node.label}
//         cx={position.x * sectionWidth}
//         cy={position.y * H}
//         isUnlocked={isUnlocked}
//         isCurrent={isCurrent}
//         // accentColor={palette.main}
//         s={s}
//         onPress={() => handleStagePress(node.stageNumber)}
//         clearedStars={clearedStars}
//       />
//     );
//   };
//   // 게임 아이콘 위치
//   const iconOffset = GAME_ICON_OFFSET[gameId];

//   const iconLeft = (-4 + (iconOffset?.dx ?? 0)) * s;
//   const iconTop = (-5 + (iconOffset?.dy ?? 0)) * s;

//   // ─────────────────────────────────────
//   // 화면
//   // ─────────────────────────────────────

//   return (
//     <View style={styles.root}>
//       {/* =================================
//           1. 연속형 월드맵
//           ================================= */}

//       <FlatList
//         ref={listRef}
//         data={worldSections}
//         horizontal
//         keyExtractor={(item) => item.id}
//         bounces={false}
//         showsHorizontalScrollIndicator={false}
//         initialNumToRender={2}
//         windowSize={3}
//         getItemLayout={(_, index) => ({
//           length: W,
//           offset: W * index,
//           index,
//         })}
//         renderItem={({ item }) => (
//           <View
//             style={{
//               width: W,
//               height: H,
//               overflow: "hidden",
//             }}
//           >
//             {/* 배경 이미지 */}

//             <Image
//               source={item.background}
//               style={{
//                 position: "absolute",
//                 width: W,
//                 height: H,
//                 left: 0,
//                 top: 0,
//               }}
//               resizeMode="stretch"
//               pointerEvents="none"
//             />
//             {/* 해당 배경에 속한 레벨 5개 */}
//             {item.stages.map((node) =>
//               renderStage(node, W, Number(item.id.split("-")[1]) - 1),
//             )}

//             {/* 좌표 확인용 격자 */}
//             {SHOW_GUIDES && <Guides segmentW={W} H={H} />}
//           </View>
//         )}
//       />

//       {/* =================================
//           2. 고정 상단 좌측
//           ================================= */}

//       <View
//         style={[
//           styles.topLeft,
//           {
//             top: padT,
//             left: padL,
//             gap: 10 * s,
//           },
//         ]}
//       >
//         <IconButton
//           icon="arrow-back"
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
//           <View
//             style={{
//               position: "absolute",
//               left: iconLeft,
//               top: iconTop,
//             }}
//           >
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

//       {/* =================================
//           3. 고정 상단 우측 별 진행도
//           ================================= */}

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
//           {totalStars}
//         </Text>
//       </View>

//       {/* =================================
//           4. 고정 하단 우측 선물 상자
//           ================================= */}

//       <Pressable
//         onPress={() => console.log("stage reward gift")}
//         accessibilityRole="button"
//         accessibilityLabel="스테이지 선물"
//         style={({ pressed }) => [
//           {
//             position: "absolute",
//             right: padR - 30,
//             bottom: padB - 20,
//             width: 150 * s,
//             height: 100 * s,
//             transform: [{ scale: pressed ? 0.94 : 1 }],
//           },
//         ]}
//       >
//         <AssetImage
//           source={A.icons.giftTray}
//           width={150 * s}
//           height={100 * s}
//         />
//       </Pressable>
//     </View>
//   );
// }

// // ─────────────────────────────────────
// // 5. 스테이지 노드
// // 기존 디자인 유지
// // ─────────────────────────────────────

// // function StageNode({
// //   label,
// //   cx,
// //   cy,
// //   isUnlocked,
// //   isCurrent,
// //   accentColor,
// //   s,
// //   onPress,
// //   clearedStars,
// // }: {
// //   label: string;
// //   cx: number;
// //   cy: number;
// //   isUnlocked: boolean;
// //   isCurrent: boolean;
// //   accentColor: string;
// //   s: number;
// //   onPress: () => void;
// //   clearedStars: number;
// // }) {
// //   const isCleared = clearedStars > 0;

// //   const discW = (isCurrent ? 74 : 64) * s;
// //   const discH = (isCurrent ? 44 : 38) * s;
// //   const avatarSize = 54 * s;

// //   const discBg = isCurrent ? "#FFD54F" : isCleared ? "#FFF3D6" : "#D8D1C5";

// //   const discBorder = isCurrent
// //     ? "#F59E0B"
// //     : isCleared
// //       ? accentColor
// //       : "#A89C8A";

// //   const discDepth = isCurrent ? "#D97706" : isCleared ? "#C7B59B" : "#918575";

// //   return (
// //     <Pressable
// //       onPress={onPress}
// //       disabled={!isUnlocked}
// //       accessibilityRole="button"
// //       accessibilityLabel={`스테이지 ${label}${!isUnlocked ? ", 잠김" : isCleared ? ", 클리어" : ", 도전 가능"}`}
// //       style={({ pressed }) => [
// //         styles.nodeWrap,
// //         {
// //           left: cx - discW / 2,
// //           top: cy - discH / 2,
// //           width: discW,
// //           transform: [
// //             {
// //               scale: pressed && isUnlocked ? 0.93 : 1,
// //             },
// //           ],
// //         },
// //       ]}
// //     >
// //       {/* 현재 진행 중인 레벨 여우 및 반짝임 */}
// //       {isCurrent && (
// //         <>
// //           <Twinkle
// //             delay={150}
// //             style={{
// //               position: "absolute",
// //               left: -14 * s,
// //               top: -8 * s,
// //               zIndex: 3,
// //             }}
// //           >
// //             <AssetImage source={A.deco.sparkle} width={22 * s} />
// //           </Twinkle>

// //           <Twinkle
// //             delay={550}
// //             style={{
// //               position: "absolute",
// //               right: -12 * s,
// //               top: -12 * s,
// //               zIndex: 3,
// //             }}
// //           >
// //             <AssetImage source={A.deco.sparkle} width={20 * s} />
// //           </Twinkle>

// //           <Float
// //             amplitude={3 * s}
// //             duration={1800}
// //             style={{
// //               position: "absolute",
// //               top: -avatarSize * 0.88,
// //               zIndex: 4,
// //             }}
// //           >
// //             <View
// //               style={[
// //                 styles.avatarRing,
// //                 {
// //                   width: avatarSize,
// //                   height: avatarSize,
// //                   borderRadius: avatarSize / 2,
// //                   borderWidth: 2.5 * s,
// //                 },
// //               ]}
// //             >
// //               <AssetImage source={A.foxAvatar} height={avatarSize * 0.86} />
// //             </View>
// //           </Float>
// //         </>
// //       )}

// //       {/* 레벨 발판 */}
// //       <View
// //         style={[
// //           styles.disc,
// //           {
// //             width: discW,
// //             height: discH,
// //             borderRadius: discW / 2,
// //             backgroundColor: discBg,
// //             borderColor: discBorder,
// //             borderWidth: 2.5 * s,
// //             borderBottomWidth: 7 * s,
// //             borderBottomColor: discDepth,
// //           },
// //         ]}
// //       >
// //         {isUnlocked ? (
// //           <Text
// //             style={[
// //               styles.discText,
// //               {
// //                 fontSize: (isCurrent ? 16 : 15) * s,
// //                 color: colors.woodDeep,
// //               },
// //             ]}
// //           >
// //             {label}
// //           </Text>
// //         ) : (
// //           <Text
// //             style={{
// //               fontSize: 19 * s,
// //               color: "#776B5B",
// //               fontWeight: "900",
// //             }}
// //           >
// //             🔒
// //           </Text>
// //         )}
// //       </View>

// //       {/* 클리어한 레벨 별점 */}
// //       {isCleared && (
// //         <View
// //           style={{
// //             flexDirection: "row",
// //             position: "absolute",
// //             justifyContent: "center",
// //             gap: 3 * s,
// //             marginTop: 2 * s,
// //             top: discH * 0.6,
// //             zIndex: 3,
// //           }}
// //         >
// //           {Array.from({ length: clearedStars }, (_, index) => (
// //             <AssetImage key={index} source={A.icons.star} height={20 * s} />
// //           ))}
// //         </View>
// //       )}
// //     </Pressable>
// //   );
// // }

// function StageNode({
//   label,
//   cx,
//   cy,
//   isUnlocked,
//   isCurrent,
//   s,
//   onPress,
//   clearedStars,
// }: {
//   label: string;
//   cx: number;
//   cy: number;
//   isUnlocked: boolean;
//   isCurrent: boolean;
//   s: number;
//   onPress: () => void;
//   clearedStars: number;
// }) {
//   const isCleared = clearedStars > 0;

//   // 현재 진행 중 > 클리어 완료 > 잠김 순서
//   const nodeSource = isCurrent
//     ? A.icons.unlockNode
//     : isCleared
//       ? A.icons.unlockNode
//       : A.icons.lockNode;

//   const nodeW = 70 * s;
//   const nodeH = 50 * s;

//   const avatarSize = 54 * s;

//   return (
//     <Pressable
//       onPress={onPress}
//       disabled={!isUnlocked}
//       accessibilityRole="button"
//       accessibilityLabel={`스테이지 ${label}${
//         !isUnlocked ? ", 잠김" : isCleared ? ", 클리어" : ", 도전 가능"
//       }`}
//       style={({ pressed }) => [
//         styles.nodeWrap,
//         {
//           left: cx - nodeW / 2,
//           top: cy - nodeH / 2,
//           width: nodeW,
//           transform: [
//             {
//               scale: pressed && isUnlocked ? 0.93 : 1,
//             },
//           ],
//         },
//       ]}
//     >
//       {/* 현재 진행 중인 레벨 여우 및 반짝임 */}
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
//               top: -avatarSize * 0.75,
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

//       {/* 에셋 발판 */}
//       <View
//         style={{
//           width: nodeW,
//           height: nodeH,
//           alignItems: "center",
//           justifyContent: "center",
//         }}
//       >
//         <AssetImage source={nodeSource} width={nodeW} height={nodeH} />

//         {/* 클리어한 스테이지 번호 */}
//         {(isCleared || isCurrent) && (
//           <Text
//             style={{
//               position: "absolute",
//               fontSize: 16 * s,
//               fontWeight: "900",
//               color: colors.woodDeep,
//             }}
//           >
//             {label}
//           </Text>
//         )}
//       </View>

//       {/* 클리어한 레벨 별점 */}
//       {isCleared && (
//         <View
//           style={{
//             flexDirection: "row",
//             position: "absolute",
//             justifyContent: "center",
//             gap: 3 * s,
//             marginTop: 2 * s,
//             top: nodeH * 0.6,
//             zIndex: 3,
//           }}
//         >
//           {Array.from({ length: clearedStars }, (_, index) => (
//             <AssetImage key={index} source={A.icons.star} height={20 * s} />
//           ))}
//         </View>
//       )}
//     </Pressable>
//   );
// }

// // ─────────────────────────────────────
// // 6. 좌표 확인용 격자
// // ─────────────────────────────────────

// function Guides({ segmentW, H }: { segmentW: number; H: number }) {
//   const ticks = Array.from({ length: 9 }, (_, i) => (i + 1) / 10);

//   return (
//     <View
//       style={{
//         width: segmentW,
//         height: H,
//       }}
//       pointerEvents="none"
//     >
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

// // ─────────────────────────────────────
// // 7. 스타일
// // ─────────────────────────────────────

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
//     textShadowOffset: {
//       width: 0,
//       height: 1,
//     },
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

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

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
import { useFocusEffect } from "@react-navigation/native";

import { A } from "../constants/assets";
import { colors, gameColors, GameId } from "../design-system";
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

// ─────────────────────────────────────
// 1. 월드맵 설정
// ─────────────────────────────────────

const SHOW_GUIDES = false;

// 배경 이미지 5장
// 이미지 한 장이 화면 너비 하나를 차지함
const STAGE_MAP_BACKGROUNDS: readonly ImageSourcePropType[] = [
  A.stagemap.stagemap1,
  A.stagemap.stagemap2,
  A.stagemap.stagemap3,
  A.stagemap.stagemap4,
  A.stagemap.stagemap5,
];

// 배경 이미지별 레벨 노드 위치
// x, y 모두 0~1 비율
const BACKGROUND_NODE_POS: Array<Array<{ x: number; y: number }>> = [
  // 배경 1: LEVEL 1~6
  [
    { x: 0.16, y: 0.92 }, // LEVEL 1
    { x: 0.36, y: 0.93 }, // LEVEL 2
    { x: 0.56, y: 0.81 }, // LEVEL 3
    { x: 0.62, y: 0.7 }, // LEVEL 4
    { x: 0.75, y: 0.8 }, // LEVEL 5
    { x: 0.94, y: 0.75 }, // LEVEL 6
  ],

  // 배경 2: LEVEL 7~11
  [
    { x: 0.13, y: 0.55 }, // LEVEL 7
    { x: 0.24, y: 0.35 }, // LEVEL 8
    { x: 0.32, y: 0.59 }, // LEVEL 9
    { x: 0.48, y: 0.83 }, // LEVEL 10
    { x: 0.68, y: 0.84 }, // LEVEL 11
    { x: 0.89, y: 0.75 }, // LEVEL 12
  ],

  // 배경 3: LEVEL 12~16
  [
    { x: 0.07, y: 0.52 }, // LEVEL 13
    { x: 0.25, y: 0.46 }, // LEVEL 14
    { x: 0.47, y: 0.49 }, // LEVEL 15
    { x: 0.65, y: 0.45 }, // LEVEL 16
    { x: 0.86, y: 0.47 }, // LEVEL 17
  ],

  // 배경 4: LEVEL 17~21
  [
    { x: 0.06, y: 0.61 }, // LEVEL 18
    { x: 0.25, y: 0.65 }, // LEVEL 19
    { x: 0.45, y: 0.59 }, // LEVEL 20
    { x: 0.66, y: 0.67 }, // LEVEL 21
    { x: 0.85, y: 0.71 }, // LEVEL 22
  ],

  // 배경 5: LEVEL 22~25
  [
    { x: 0.06, y: 0.82 }, // LEVEL 23
    { x: 0.24, y: 0.92 }, // LEVEL 24
    { x: 0.44, y: 0.83 }, // LEVEL 25
  ],
];

// 전체 레벨 수 자동 계산
const TOTAL_STAGES = BACKGROUND_NODE_POS.reduce(
  (total, positions) => total + positions.length,
  0,
);

// ─────────────────────────────────────
// 2. 타입 및 공통 함수
// ─────────────────────────────────────

type StageNodeItem = {
  stageNumber: number;
  label: string;
  positionIndex: number;
};

type WorldSection = {
  id: string;
  background: ImageSourcePropType;
  stages: StageNodeItem[];
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

// ─────────────────────────────────────
// 3. 게임 아이콘 크기 조정
// ─────────────────────────────────────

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

// ─────────────────────────────────────
// 4. 월드맵 화면
// ─────────────────────────────────────

export function StageMapScreen({ navigation, route }: Props) {
  const { gameId } = route.params;

  const [progress, setProgress] = useState<GameProgress | null>(null);

  const listRef = useRef<FlatList<WorldSection>>(null);

  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();

  // 게임 진행도 불러오기
  useFocusEffect(
    useCallback(() => {
      let active = true;

      setProgress(null);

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

  const game = games.find((item) => item.id === gameId);
  const palette = gameColors[gameId];

  // ─────────────────────────────────────
  // 반응형 스케일 (기준 844 × 390)
  // ─────────────────────────────────────

  const s = clamp(Math.min(W / 844, H / 390), 0.75, 1.25);

  const padL = insets.left + Math.round(14 * s);
  const padR = insets.right + Math.round(14 * s);
  const padT = insets.top + Math.round(10 * s);
  const padB = Math.max(insets.bottom, 8) + Math.round(8 * s);

  // ─────────────────────────────────────
  // 배경 이미지별 레벨 데이터 생성
  // ─────────────────────────────────────

  const worldSections = useMemo<WorldSection[]>(() => {
    let nextStageNumber = 1;

    return STAGE_MAP_BACKGROUNDS.map((background, backgroundIndex) => {
      const positions = BACKGROUND_NODE_POS[backgroundIndex] ?? [];

      const stages = positions.map((_, positionIndex) => {
        const stageNumber = nextStageNumber++;

        return {
          stageNumber,
          label: String(stageNumber),
          positionIndex,
        };
      });

      return {
        id: `world-${backgroundIndex + 1}`,
        background,
        stages,
      };
    });
  }, []);

  useEffect(() => {
    if (!progress || worldSections.length === 0) return;

    const currentLevel = clamp(unlockedLevel, 1, TOTAL_STAGES);

    let targetSectionIndex = 0;
    let accumulatedStages = 0;

    for (let i = 0; i < worldSections.length; i++) {
      accumulatedStages += worldSections[i].stages.length;

      if (currentLevel <= accumulatedStages) {
        targetSectionIndex = i;
        break;
      }
    }

    listRef.current?.scrollToOffset({
      offset: targetSectionIndex * W,
      animated: false,
    });
  }, [progress, unlockedLevel, W, worldSections]);

  // 게임 정보 확인
  if (!game || !palette) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.errorText}>게임 정보를 찾을 수 없습니다.</Text>
      </View>
    );
  }

  // ─────────────────────────────────────
  // 레벨 선택
  // ─────────────────────────────────────

  const handleStagePress = (levelNumber: number) => {
    if (levelNumber > unlockedLevel) return;

    navigation.navigate("Game", {
      gameId,
      levelNumber,
      stageNumber: 1,
    });
  };

  const renderStage = (
    node: StageNodeItem,
    sectionWidth: number,
    sectionIndex: number,
  ) => {
    // 1~5번은 기존 좌표 그대로
    // 6~25번은 새로운 연속형 좌표 사용
    const position = BACKGROUND_NODE_POS[sectionIndex][node.positionIndex];

    const isUnlocked = node.stageNumber <= unlockedLevel;

    const clearedStars = progress?.clearedLevels[String(node.stageNumber)] ?? 0;

    const isCurrent = node.stageNumber === unlockedLevel && clearedStars === 0;

    return (
      <StageNode
        key={node.stageNumber}
        label={node.label}
        cx={position.x * sectionWidth}
        cy={position.y * H}
        isUnlocked={isUnlocked}
        isCurrent={isCurrent}
        // accentColor={palette.main}
        s={s}
        onPress={() => handleStagePress(node.stageNumber)}
        clearedStars={clearedStars}
      />
    );
  };
  // 게임 아이콘 위치
  const iconOffset = GAME_ICON_OFFSET[gameId];

  const iconLeft = (-4 + (iconOffset?.dx ?? 0)) * s;
  const iconTop = (-5 + (iconOffset?.dy ?? 0)) * s;

  // ─────────────────────────────────────
  // 화면
  // ─────────────────────────────────────

  return (
    <View style={styles.root}>
      {/* =================================
          1. 연속형 월드맵
          ================================= */}

      <FlatList
        ref={listRef}
        data={worldSections}
        horizontal
        keyExtractor={(item) => item.id}
        bounces={false}
        showsHorizontalScrollIndicator={false}
        initialNumToRender={2}
        windowSize={3}
        getItemLayout={(_, index) => ({
          length: W,
          offset: W * index,
          index,
        })}
        renderItem={({ item }) => (
          <View
            style={{
              width: W,
              height: H,
              overflow: "hidden",
            }}
          >
            {/* 배경 이미지 */}

            <Image
              source={item.background}
              style={{
                position: "absolute",
                width: W,
                height: H,
                left: 0,
                top: 0,
              }}
              resizeMode="stretch"
              pointerEvents="none"
            />
            {/* 해당 배경에 속한 레벨 5개 */}
            {item.stages.map((node) =>
              renderStage(node, W, Number(item.id.split("-")[1]) - 1),
            )}

            {/* 좌표 확인용 격자 */}
            {SHOW_GUIDES && <Guides segmentW={W} H={H} />}
          </View>
        )}
      />

      {/* =================================
          2. 고정 상단 좌측
          ================================= */}

      <View
        style={[
          styles.topLeft,
          {
            top: padT,
            left: padL,
            gap: 10 * s,
          },
        ]}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          hitSlop={6}
          style={({ pressed }) => ({
            width: 44 * s,
            height: 44 * s,
            alignItems: "center",
            justifyContent: "center",
            transform: [{ scale: pressed ? 0.93 : 1 }],
          })}
        >
          <AssetImage
            source={A.icons.arrowBack}
            width={44 * s}
            height={44 * s}
          />
        </Pressable>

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
          <View
            style={{
              position: "absolute",
              left: iconLeft,
              top: iconTop,
            }}
          >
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

      {/* =================================
          3. 고정 상단 우측 별 진행도
          ================================= */}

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
          {totalStars}
        </Text>
      </View>

      {/* =================================
          4. 고정 하단 우측 선물 상자
          ================================= */}

      <Pressable
        onPress={() => console.log("stage reward gift")}
        accessibilityRole="button"
        accessibilityLabel="스테이지 선물"
        style={({ pressed }) => [
          {
            position: "absolute",
            right: padR - 30,
            bottom: padB - 20,
            width: 150 * s,
            height: 100 * s,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}
      >
        <AssetImage
          source={A.icons.giftTray}
          width={150 * s}
          height={100 * s}
        />
      </Pressable>
    </View>
  );
}

// ─────────────────────────────────────
// 5. 스테이지 노드
// 기존 디자인 유지
// ─────────────────────────────────────

// function StageNode({
//   label,
//   cx,
//   cy,
//   isUnlocked,
//   isCurrent,
//   accentColor,
//   s,
//   onPress,
//   clearedStars,
// }: {
//   label: string;
//   cx: number;
//   cy: number;
//   isUnlocked: boolean;
//   isCurrent: boolean;
//   accentColor: string;
//   s: number;
//   onPress: () => void;
//   clearedStars: number;
// }) {
//   const isCleared = clearedStars > 0;

//   const discW = (isCurrent ? 74 : 64) * s;
//   const discH = (isCurrent ? 44 : 38) * s;
//   const avatarSize = 54 * s;

//   const discBg = isCurrent ? "#FFD54F" : isCleared ? "#FFF3D6" : "#D8D1C5";

//   const discBorder = isCurrent
//     ? "#F59E0B"
//     : isCleared
//       ? accentColor
//       : "#A89C8A";

//   const discDepth = isCurrent ? "#D97706" : isCleared ? "#C7B59B" : "#918575";

//   return (
//     <Pressable
//       onPress={onPress}
//       disabled={!isUnlocked}
//       accessibilityRole="button"
//       accessibilityLabel={`스테이지 ${label}${!isUnlocked ? ", 잠김" : isCleared ? ", 클리어" : ", 도전 가능"}`}
//       style={({ pressed }) => [
//         styles.nodeWrap,
//         {
//           left: cx - discW / 2,
//           top: cy - discH / 2,
//           width: discW,
//           transform: [
//             {
//               scale: pressed && isUnlocked ? 0.93 : 1,
//             },
//           ],
//         },
//       ]}
//     >
//       {/* 현재 진행 중인 레벨 여우 및 반짝임 */}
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

//       {/* 레벨 발판 */}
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
//         {isUnlocked ? (
//           <Text
//             style={[
//               styles.discText,
//               {
//                 fontSize: (isCurrent ? 16 : 15) * s,
//                 color: colors.woodDeep,
//               },
//             ]}
//           >
//             {label}
//           </Text>
//         ) : (
//           <Text
//             style={{
//               fontSize: 19 * s,
//               color: "#776B5B",
//               fontWeight: "900",
//             }}
//           >
//             🔒
//           </Text>
//         )}
//       </View>

//       {/* 클리어한 레벨 별점 */}
//       {isCleared && (
//         <View
//           style={{
//             flexDirection: "row",
//             position: "absolute",
//             justifyContent: "center",
//             gap: 3 * s,
//             marginTop: 2 * s,
//             top: discH * 0.6,
//             zIndex: 3,
//           }}
//         >
//           {Array.from({ length: clearedStars }, (_, index) => (
//             <AssetImage key={index} source={A.icons.star} height={20 * s} />
//           ))}
//         </View>
//       )}
//     </Pressable>
//   );
// }

function StageNode({
  label,
  cx,
  cy,
  isUnlocked,
  isCurrent,
  s,
  onPress,
  clearedStars,
}: {
  label: string;
  cx: number;
  cy: number;
  isUnlocked: boolean;
  isCurrent: boolean;
  s: number;
  onPress: () => void;
  clearedStars: number;
}) {
  const isCleared = clearedStars > 0;

  // 현재 진행 중 > 클리어 완료 > 잠김 순서
  const nodeSource = isCurrent
    ? A.icons.unlockNode
    : isCleared
      ? A.icons.unlockNode
      : A.icons.lockNode;

  const nodeW = 70 * s;
  const nodeH = 50 * s;

  const avatarSize = 54 * s;

  return (
    <Pressable
      onPress={onPress}
      disabled={!isUnlocked}
      accessibilityRole="button"
      accessibilityLabel={`스테이지 ${label}${
        !isUnlocked ? ", 잠김" : isCleared ? ", 클리어" : ", 도전 가능"
      }`}
      style={({ pressed }) => [
        styles.nodeWrap,
        {
          left: cx - nodeW / 2,
          top: cy - nodeH / 2,
          width: nodeW,
          transform: [
            {
              scale: pressed && isUnlocked ? 0.93 : 1,
            },
          ],
        },
      ]}
    >
      {/* 현재 진행 중인 레벨 여우 및 반짝임 */}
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
              top: -avatarSize * 0.75,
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

      {/* 에셋 발판 */}
      <View
        style={{
          width: nodeW,
          height: nodeH,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AssetImage source={nodeSource} width={nodeW} height={nodeH} />

        {/* 클리어한 스테이지 번호 */}
        {(isCleared || isCurrent) && (
          <Text
            style={{
              position: "absolute",
              fontSize: 16 * s,
              fontWeight: "900",
              color: colors.woodDeep,
            }}
          >
            {label}
          </Text>
        )}
      </View>

      {/* 클리어한 레벨 별점 */}
      {isCleared && (
        <View
          style={{
            flexDirection: "row",
            position: "absolute",
            justifyContent: "center",
            gap: 3 * s,
            marginTop: 2 * s,
            top: nodeH * 0.6,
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

// ─────────────────────────────────────
// 6. 좌표 확인용 격자
// ─────────────────────────────────────

function Guides({ segmentW, H }: { segmentW: number; H: number }) {
  const ticks = Array.from({ length: 9 }, (_, i) => (i + 1) / 10);

  return (
    <View
      style={{
        width: segmentW,
        height: H,
      }}
      pointerEvents="none"
    >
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

// ─────────────────────────────────────
// 7. 스타일
// ─────────────────────────────────────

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
    textShadowOffset: {
      width: 0,
      height: 1,
    },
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
