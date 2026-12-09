// import React, { useEffect, useState } from "react";
// import {
//   Image,
//   ImageSourcePropType,
//   Pressable,
//   StyleSheet,
//   Text,
//   useWindowDimensions,
//   View,
// } from "react-native";
// import { useSafeAreaInsets } from "react-native-safe-area-context";

// import { A } from "../constants/assets";
// import { colors, GameId } from "../design-system";
// import { AssetImage, ratioOf } from "../components/common/AssetImage";
// import { Drift, Fly, Float, Twinkle } from "../components/common/Motion";
// import { Game, games } from "../data/games";
// import { preloadImageAssets } from "../utils/preloadAssets";

// // ───────── 조정 포인트 ─────────
// const SHOW_GUIDES = false; // true: 배경 기준 0.1 격자 (pos, DECO 맞출 때만)

// // 장식 위치 (배경 기준 비율, 좌상단 기준)
// const DECO = {
//   clouds: [
//     { src: A.deco.cloud1, x: 0.05, y: 0.06, w: 0.13, drift: 26, dur: 9000 },
//     { src: A.deco.cloud2, x: 0.62, y: 0.04, w: 0.15, drift: 34, dur: 12000 },
//     { src: A.deco.cloud3, x: 0.35, y: 0.12, w: 0.1, drift: 20, dur: 10000 },
//   ],
//   bird: { y: 0.16, w: 0.04 },
//   butterfly: { x: 0.22, y: 0.5, w: 0.03 },
//   flowers: [
//     { x: 0.9, y: 0.46, w: 0.035 },
//     { x: 0.68, y: 0.68, w: 0.03 },
//   ],
//   sparkles: [
//     { x: 0.5, y: 0.1, w: 0.025 },
//     { x: 0.72, y: 0.18, w: 0.022 },
//     { x: 0.42, y: 0.2, w: 0.022 },
//   ],
//   splash: { x: 0.4, y: 0.66, w: 0.08 },
// };

// const MENU_LABEL = colors.creamLight;
// const MENU_LABEL_ACTIVE = colors.woodDeep;

// const MAIN_WORLD_ASSETS: ImageSourcePropType[] = [
//   A.bg,
//   A.fox,
//   A.foxAvatar,
//   A.logo,
//   A.icons.star,
//   A.icons.home,
//   A.icons.trophy,
//   A.icons.map,
//   A.icons.book,
//   A.icons.shop,
//   A.icons.settings,
//   A.icons.gift,
//   A.icons.album,
//   ...Object.values(A.landmarks),
//   ...Object.values(A.deco),
//   ...Object.values(A.ui),
// ];
// // ──────────────────────────────

// type Props = { onSelectGame?: (id: GameId) => void };

// const MENU: Array<{ key: string; label: string; icon: ImageSourcePropType }> = [
//   { key: "home", label: "홈", icon: A.icons.home },
//   { key: "achievements", label: "업적", icon: A.icons.trophy },
//   { key: "map", label: "모험 지도", icon: A.icons.map },
//   { key: "collection", label: "컬렉션", icon: A.icons.book },
//   { key: "shop", label: "상점", icon: A.icons.shop },
// ];

// const clamp = (v: number, lo: number, hi: number) =>
//   Math.max(lo, Math.min(hi, v));

// export function MainWorldScreen({ onSelectGame }: Props) {
//   const insets = useSafeAreaInsets();
//   const { width: W, height: H } = useWindowDimensions();
//   const [isReady, setIsReady] = useState(false);

//   useEffect(() => {
//     let mounted = true;

//     preloadImageAssets(MAIN_WORLD_ASSETS).finally(() => {
//       if (mounted) {
//         setIsReady(true);
//       }
//     });

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   if (!isReady) {
//     return <View style={styles.root} />;
//   }

//   // ── 단일 스케일 (기준 844×390) ──
//   const s = clamp(Math.min(W / 844, H / 390), 0.75, 1.25);

//   // ── stage: 높이를 화면에 맞춘 배경 영역 ──
//   const bgRatio = ratioOf(A.bg);
//   const stageH = H;
//   const stageW = H * bgRatio;
//   const stageLeft = (W - stageW) / 2;
//   const sx = (r: number) => stageLeft + r * stageW;
//   const sy = (r: number) => r * stageH;

//   // ── HUD 영역 ──
//   const gap = Math.round(12 * s);
//   const padL = insets.left + gap;
//   const padR = insets.right + gap;
//   const padB = Math.max(insets.bottom, 8) + Math.round(6 * s);
//   const padT = insets.top + Math.round(8 * s);
//   const safeW = W - padL - padR;

//   const totalStars = 120 + games.reduce((sum, g) => sum + g.stars, 0);

//   // 하단: 메뉴바와 미션 카드를 조금 더 큼직하게 확보
//   const barW = Math.min(safeW * 0.62, 580 * s);
//   const barH = barW / ratioOf(A.ui.menuBar);
//   const missionRatio = ratioOf(A.ui.missionCard);
//   let missionW = Math.min(safeW * 0.33, 285 * s);
//   missionW = Math.min(missionW, safeW - barW - gap);
//   missionW = Math.min(missionW, barH * 1.15 * missionRatio);
//   const missionH = missionW / missionRatio;

//   // 좌측 세로 예산: 프로필 → 로고 → 여우
//   const pillW = Math.min(safeW * 0.28, 240 * s);
//   const pillH = pillW / ratioOf(A.ui.profilePill);

//   const logoRatio = ratioOf(A.logo);
//   const logoTop = padT + pillH + Math.round(4 * s);
//   const logoW = Math.min(W * 0.24, 240 * s, H * 0.28 * logoRatio);
//   const logoH = logoW / logoRatio;

//   const foxBottom = padB + barH * 0.82;
//   const foxRoom = H - foxBottom - (logoTop + logoH) - Math.round(4 * s);
//   const foxH = clamp(Math.min(stageH * 0.36, 175 * s, foxRoom), 60, 400);

//   // 랜드마크 & 명판 크기 확대 (가독성 개선)
//   const lmH = stageH * 0.21;
//   const plaqueW = lmH * 1.75;

//   return (
//     <View style={styles.root}>
//       {/* 배경: 넓은 폰의 남는 좌우는 같은 그림을 흐리게 깔아서 채움 */}
//       {W > stageW + 1 && (
//         <Image
//           source={A.bg}
//           style={StyleSheet.absoluteFill}
//           resizeMode="stretch"
//           blurRadius={8}
//         />
//       )}
//       <Image
//         source={A.bg}
//         style={{
//           position: "absolute",
//           left: stageLeft,
//           top: 0,
//           width: stageW,
//           height: stageH,
//         }}
//         resizeMode="stretch"
//       />

//       {/* 하늘 장식 */}
//       {DECO.clouds.map((c, i) => (
//         <Drift
//           key={i}
//           distance={c.drift * s}
//           duration={c.dur}
//           delay={i * 800}
//           style={{ position: "absolute", left: sx(c.x), top: sy(c.y) }}
//         >
//           <AssetImage source={c.src} width={c.w * stageW} />
//         </Drift>
//       ))}
//       <Fly
//         from={stageLeft - 60}
//         to={stageLeft + stageW + 60}
//         duration={16000}
//         pause={5000}
//         style={{ position: "absolute", top: sy(DECO.bird.y) }}
//       >
//         <AssetImage source={A.deco.bird} width={DECO.bird.w * stageW} />
//       </Fly>

//       {/* 물보라 / 꽃 / 나비 */}
//       <Float
//         amplitude={3 * s}
//         duration={1800}
//         style={{
//           position: "absolute",
//           left: sx(DECO.splash.x),
//           top: sy(DECO.splash.y),
//         }}
//       >
//         <AssetImage source={A.deco.splash} width={DECO.splash.w * stageW} />
//       </Float>
//       {DECO.flowers.map((f, i) => (
//         <View
//           key={i}
//           style={{ position: "absolute", left: sx(f.x), top: sy(f.y) }}
//         >
//           <AssetImage source={A.deco.flower} width={f.w * stageW} />
//         </View>
//       ))}
//       <Float
//         amplitude={8 * s}
//         duration={1700}
//         style={{
//           position: "absolute",
//           left: sx(DECO.butterfly.x),
//           top: sy(DECO.butterfly.y),
//         }}
//       >
//         <AssetImage
//           source={A.deco.butterfly}
//           width={DECO.butterfly.w * stageW}
//         />
//       </Float>

//       {/* 랜드마크 */}
//       {games.map((g, i) => (
//         <Landmark
//           key={g.id}
//           game={g}
//           cx={sx(g.pos.x)}
//           cy={sy(g.pos.y)}
//           lmH={lmH}
//           plaqueW={plaqueW}
//           s={s}
//           index={i}
//           onPress={() => onSelectGame?.(g.id)}
//         />
//       ))}

//       {/* 앞쪽 나뭇잎 */}
//       <View
//         pointerEvents="none"
//         style={{
//           position: "absolute",
//           left: stageLeft,
//           width: stageW,
//           bottom: 0,
//           height: stageH * 0.22,
//           justifyContent: "flex-end",
//           overflow: "hidden",
//         }}
//       >
//         <AssetImage source={A.deco.leaves} width={stageW} />
//       </View>

//       {/* 반짝임 */}
//       {DECO.sparkles.map((sp, i) => (
//         <Twinkle
//           key={i}
//           delay={i * 400}
//           style={{ position: "absolute", left: sx(sp.x), top: sy(sp.y) }}
//         >
//           <AssetImage source={A.deco.sparkle} width={sp.w * stageW} />
//         </Twinkle>
//       ))}

//       {/* 여우: 메뉴바 바로 위 */}
//       <Float
//         amplitude={3 * s}
//         duration={2400}
//         style={{ position: "absolute", left: padL, bottom: foxBottom }}
//       >
//         <AssetImage source={A.fox} height={foxH} />
//       </Float>

//       {/* 로고 */}
//       <View style={{ position: "absolute", left: padL, top: logoTop }}>
//         <AssetImage source={A.logo} width={logoW} />
//       </View>

//       {/* 프로필 */}
//       <View style={{ position: "absolute", left: padL, top: padT }}>
//         <AssetImage source={A.ui.profilePill} width={pillW} />
//         <View
//           style={[
//             StyleSheet.absoluteFill,
//             styles.pillRow,
//             { paddingLeft: pillW * 0.05 },
//           ]}
//         >
//           <AssetImage source={A.foxAvatar} height={pillH * 0.84} />
//           <View style={{ marginLeft: 8 * s }}>
//             <Text style={[styles.pillName, { fontSize: 12.5 * s }]}>
//               Little Explorer
//             </Text>
//             <View style={styles.starRow}>
//               <AssetImage source={A.icons.star} height={16 * s} />
//               <Text style={[styles.pillStars, { fontSize: 13.5 * s }]}>
//                 {totalStars}
//               </Text>
//             </View>
//           </View>
//         </View>
//       </View>

//       {/* 우측 상단 버튼 (라벨 추가) */}
//       <View style={[styles.topRight, { top: padT, right: padR, gap: 8 * s }]}>
//         <RoundIconButton
//           icon={A.icons.settings}
//           label="설정"
//           size={46 * s}
//           s={s}
//         />
//         <RoundIconButton icon={A.icons.gift} label="선물" size={46 * s} s={s} />
//         <RoundIconButton
//           icon={A.icons.album}
//           label="도감"
//           size={46 * s}
//           s={s}
//         />
//       </View>

//       {/* 하단 메뉴 */}
//       <View style={{ position: "absolute", left: padL, bottom: padB }}>
//         <AssetImage source={A.ui.menuBar} width={barW} />
//         <View
//           style={[
//             StyleSheet.absoluteFill,
//             styles.menuRow,
//             { paddingHorizontal: barW * 0.035 },
//           ]}
//         >
//           {MENU.map((m) => (
//             <MenuButton
//               key={m.key}
//               item={m}
//               active={m.key === "home"}
//               maxW={(barW * 0.93) / MENU.length}
//               maxH={barH * 0.9}
//               s={s}
//             />
//           ))}
//         </View>
//       </View>

//       {/* 오늘의 미션 */}
//       <View style={{ position: "absolute", right: padR, bottom: padB }}>
//         <AssetImage source={A.ui.missionCard} width={missionW} />
//         <View
//           style={[
//             StyleSheet.absoluteFill,
//             styles.missionRow,
//             {
//               paddingHorizontal: missionW * 0.07,
//               paddingVertical: missionH * 0.1,
//             },
//           ]}
//         >
//           <AssetImage
//             source={A.icons.star}
//             height={Math.min(missionH * 0.44, 34 * s)}
//           />
//           <View style={{ flex: 1, marginLeft: 8 * s }}>
//             <Text
//               style={[styles.missionTitle, { fontSize: 15 * s }]}
//               numberOfLines={1}
//               adjustsFontSizeToFit
//               minimumFontScale={0.8}
//             >
//               오늘의 미션
//             </Text>
//             <Text
//               style={[
//                 styles.missionBody,
//                 { fontSize: 13 * s, lineHeight: 15 * s, marginTop: 2 * s },
//               ]}
//               numberOfLines={1}
//               adjustsFontSizeToFit
//               minimumFontScale={0.8}
//             >
//               퍼즐 한 판을 완성해 보세요!
//             </Text>
//           </View>
//         </View>
//       </View>

//       {SHOW_GUIDES && (
//         <Guides stageW={stageW} stageH={stageH} stageLeft={stageLeft} />
//       )}
//     </View>
//   );
// }

// /* ───────── 하위 컴포넌트 ───────── */

// function Landmark({
//   game,
//   cx,
//   cy,
//   lmH,
//   plaqueW,
//   s,
//   index,
//   onPress,
// }: {
//   game: Game;
//   cx: number;
//   cy: number;
//   lmH: number;
//   plaqueW: number;
//   s: number;
//   index: number;
//   onPress: () => void;
// }) {
//   const plaqueH = plaqueW / ratioOf(A.ui.namePlaque);
//   const overlap = lmH * 0.1;
//   const groupH = lmH + plaqueH - overlap;
//   const lmW = lmH * ratioOf(A.landmarks[game.id]);
//   const groupW = Math.max(plaqueW, lmW);

//   return (
//     <Pressable
//       onPress={onPress}
//       accessibilityRole="button"
//       accessibilityLabel={`${game.name}, 별 ${game.stars} / ${game.total}`}
//       style={({ pressed }) => [
//         styles.landmark,
//         {
//           width: groupW,
//           left: cx - groupW / 2,
//           top: cy - groupH / 2,
//           transform: [{ scale: pressed ? 0.93 : 1 }],
//         },
//       ]}
//     >
//       <Float
//         amplitude={5 * s}
//         duration={2000 + index * 250}
//         delay={index * 300}
//       >
//         <AssetImage source={A.landmarks[game.id]} height={lmH} />
//       </Float>

//       <View style={{ marginTop: -overlap }}>
//         <AssetImage source={A.ui.namePlaque} width={plaqueW} />
//         <View style={[StyleSheet.absoluteFill, styles.center]}>
//           <View style={{ width: plaqueW * 0.84, alignItems: "center" }}>
//             <Text
//               style={[
//                 styles.plaqueName,
//                 { fontSize: Math.max(12, plaqueH * 0.31) },
//               ]}
//               numberOfLines={1}
//               adjustsFontSizeToFit
//               minimumFontScale={0.75}
//             >
//               {game.name}
//             </Text>
//             <View style={[styles.starRow, { marginTop: 1 * s }]}>
//               <AssetImage
//                 source={A.icons.star}
//                 height={Math.max(11, plaqueH * 0.25)}
//               />
//               <Text
//                 style={[
//                   styles.plaqueCount,
//                   { fontSize: Math.max(11, plaqueH * 0.25) },
//                 ]}
//               >
//                 {game.stars} / {game.total}
//               </Text>
//             </View>
//           </View>
//         </View>
//       </View>
//     </Pressable>
//   );
// }

// function RoundIconButton({
//   icon,
//   label,
//   onPress,
//   size,
//   s,
// }: {
//   icon: ImageSourcePropType;
//   label: string;
//   onPress?: () => void;
//   size: number;
//   s: number;
// }) {
//   return (
//     <Pressable
//       onPress={onPress}
//       accessibilityRole="button"
//       accessibilityLabel={label}
//       hitSlop={6}
//       style={({ pressed }) => [
//         styles.roundBtnWrap,
//         { transform: [{ scale: pressed ? 0.92 : 1 }] },
//       ]}
//     >
//       <View>
//         <AssetImage source={A.ui.roundButton} width={size} />
//         <View style={[StyleSheet.absoluteFill, styles.center]}>
//           <AssetImage source={icon} width={size * 0.5} />
//         </View>
//       </View>
//       <View
//         style={[
//           styles.roundBtnBadge,
//           {
//             marginTop: -6 * s,
//             paddingHorizontal: 6 * s,
//             paddingVertical: 1.5 * s,
//             borderRadius: 8 * s,
//           },
//         ]}
//       >
//         <Text style={[styles.roundBtnLabel, { fontSize: 10 * s }]}>
//           {label}
//         </Text>
//       </View>
//     </Pressable>
//   );
// }

// function MenuButton({
//   item,
//   active,
//   maxW,
//   maxH,
//   s,
// }: {
//   item: { key: string; label: string; icon: ImageSourcePropType };
//   active: boolean;
//   maxW: number;
//   maxH: number;
//   s: number;
// }) {
//   const bg = active ? A.ui.menuButtonActive : A.ui.menuButton;
//   const w = Math.min(maxW - 4, maxH * ratioOf(bg));
//   return (
//     <Pressable
//       onPress={() => console.log("menu", item.key)}
//       accessibilityRole="button"
//       accessibilityLabel={item.label}
//       accessibilityState={{ selected: active }}
//       style={({ pressed }) => ({
//         transform: [{ translateY: pressed ? 2 : 0 }],
//       })}
//     >
//       <AssetImage source={bg} width={w} />
//       <View style={[StyleSheet.absoluteFill, styles.center]}>
//         <AssetImage source={item.icon} width={w * 0.36} />
//         <View style={{ width: w * 0.9, alignItems: "center" }}>
//           <Text
//             style={[
//               styles.menuLabel,
//               {
//                 fontSize: 12 * s,
//                 color: active ? MENU_LABEL_ACTIVE : MENU_LABEL,
//               },
//             ]}
//             numberOfLines={1}
//             adjustsFontSizeToFit
//             minimumFontScale={0.75}
//           >
//             {item.label}
//           </Text>
//         </View>
//       </View>
//     </Pressable>
//   );
// }

// function Guides({
//   stageW,
//   stageH,
//   stageLeft,
// }: {
//   stageW: number;
//   stageH: number;
//   stageLeft: number;
// }) {
//   const ticks = Array.from({ length: 9 }, (_, i) => (i + 1) / 10);
//   return (
//     <View style={StyleSheet.absoluteFill} pointerEvents="none">
//       <View
//         style={{
//           position: "absolute",
//           left: stageLeft,
//           top: 0,
//           width: stageW,
//           height: stageH,
//           borderWidth: 2,
//           borderColor: "rgba(255,0,0,0.8)",
//         }}
//       />
//       {ticks.map((t) => (
//         <React.Fragment key={t}>
//           <View
//             style={{
//               position: "absolute",
//               left: stageLeft + t * stageW,
//               top: 0,
//               height: stageH,
//               width: 1,
//               backgroundColor: "rgba(255,0,0,0.4)",
//             }}
//           />
//           <View
//             style={{
//               position: "absolute",
//               top: t * stageH,
//               left: stageLeft,
//               width: stageW,
//               height: 1,
//               backgroundColor: "rgba(255,0,0,0.4)",
//             }}
//           />
//           <Text
//             style={{
//               position: "absolute",
//               left: stageLeft + t * stageW + 2,
//               top: 2,
//               color: "red",
//               fontSize: 10,
//             }}
//           >
//             {t.toFixed(1)}
//           </Text>
//           <Text
//             style={{
//               position: "absolute",
//               top: t * stageH + 2,
//               left: stageLeft + 2,
//               color: "red",
//               fontSize: 10,
//             }}
//           >
//             {t.toFixed(1)}
//           </Text>
//         </React.Fragment>
//       ))}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   root: { flex: 1, backgroundColor: colors.skyLight, overflow: "hidden" },
//   center: { alignItems: "center", justifyContent: "center" },
//   landmark: { position: "absolute", alignItems: "center" },
//   plaqueName: {
//     color: colors.creamLight,
//     fontWeight: "900",
//     textShadowColor: colors.woodDeep,
//     textShadowOffset: { width: 0, height: 1.5 },
//     textShadowRadius: 1.5,
//   },
//   plaqueCount: { color: colors.goldLight, fontWeight: "800" },
//   starRow: { flexDirection: "row", alignItems: "center", gap: 4 },
//   pillRow: { flexDirection: "row", alignItems: "center" },
//   pillName: { color: colors.textPrimary, fontWeight: "800" },
//   pillStars: { color: colors.textPrimary, fontWeight: "900" },
//   topRight: { position: "absolute", flexDirection: "row" },
//   roundBtnWrap: { alignItems: "center" },
//   roundBtnBadge: {
//     backgroundColor: colors.woodDeep,
//     borderWidth: 1,
//     borderColor: colors.creamLight,
//   },
//   roundBtnLabel: {
//     color: colors.creamLight,
//     fontWeight: "800",
//   },
//   menuRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
//   menuLabel: {
//     fontWeight: "800",
//     marginTop: 2,
//     textShadowColor: "rgba(0,0,0,0.3)",
//     textShadowOffset: { width: 0, height: 1 },
//     textShadowRadius: 1,
//   },
//   missionRow: { flexDirection: "row", alignItems: "center" },
//   missionTitle: { color: colors.textPrimary, fontWeight: "900" },
//   missionBody: { color: colors.textPrimary, fontWeight: "600" },
// });

import React, { useCallback, useEffect, useState } from "react";
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { A } from "../constants/assets";
import { colors, GameId } from "../design-system";
import { AssetImage, ratioOf } from "../components/common/AssetImage";
import { Drift, Fly, Float, Twinkle } from "../components/common/Motion";
import { Game, games } from "../data/games";
import { preloadImageAssets } from "../utils/preloadAssets";

import { useFocusEffect } from "@react-navigation/native";
import {
  getAllGameProgress,
  type GameProgress,
} from "../features/progress/progressStorage";

// ───────── 조정 포인트 ─────────
const SHOW_GUIDES = false; // true: 배경 기준 0.1 격자 (pos, DECO 맞출 때만)

// 장식 위치 (배경 기준 비율, 좌상단 기준)
const DECO = {
  clouds: [
    { src: A.deco.cloud1, x: 0.05, y: 0.06, w: 0.13, drift: 26, dur: 9000 },
    { src: A.deco.cloud2, x: 0.62, y: 0.04, w: 0.15, drift: 34, dur: 12000 },
    { src: A.deco.cloud3, x: 0.35, y: 0.12, w: 0.1, drift: 20, dur: 10000 },
  ],
  bird: { y: 0.16, w: 0.04 },
  butterfly: { x: 0.22, y: 0.5, w: 0.03 },
  flowers: [
    { x: 0.9, y: 0.46, w: 0.035 },
    { x: 0.68, y: 0.68, w: 0.03 },
  ],
  sparkles: [
    { x: 0.5, y: 0.1, w: 0.025 },
    { x: 0.72, y: 0.18, w: 0.022 },
    { x: 0.42, y: 0.2, w: 0.022 },
  ],
  splash: { x: 0.4, y: 0.66, w: 0.08 },
};

const MENU_LABEL = colors.creamLight;
const MENU_LABEL_ACTIVE = colors.woodDeep;

const MAIN_WORLD_ASSETS: ImageSourcePropType[] = [
  A.bg,
  A.fox,
  A.foxAvatar,
  A.logo,
  A.icons.star,
  A.icons.home,
  A.icons.trophy,
  A.icons.map,
  A.icons.book,
  A.icons.shop,
  A.icons.settings,
  A.icons.gift,
  A.icons.album,
  ...Object.values(A.landmarks),
  ...Object.values(A.deco),
  ...Object.values(A.ui),
];
// ──────────────────────────────

type Props = { onSelectGame?: (id: GameId) => void };

const MENU: Array<{ key: string; label: string; icon: ImageSourcePropType }> = [
  { key: "home", label: "홈", icon: A.icons.home },
  { key: "achievements", label: "업적", icon: A.icons.trophy },
  { key: "map", label: "모험 지도", icon: A.icons.map },
  { key: "collection", label: "컬렉션", icon: A.icons.book },
  { key: "shop", label: "상점", icon: A.icons.shop },
];

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

export function MainWorldScreen({ onSelectGame }: Props) {
  const insets = useSafeAreaInsets();
  const { width: W, height: H } = useWindowDimensions();
  const [isReady, setIsReady] = useState(false);

  const [progressByGame, setProgressByGame] = useState<
    Partial<Record<GameId, GameProgress>>
  >({});

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getAllGameProgress()
        .then((result) => {
          if (active) {
            setProgressByGame(result);
          }
        })
        .catch((error) => {
          console.error("[MAIN WORLD PROGRESS ERROR]", error);
        });

      return () => {
        active = false;
      };
    }, []),
  );

  useEffect(() => {
    let mounted = true;

    preloadImageAssets(MAIN_WORLD_ASSETS).finally(() => {
      if (mounted) {
        setIsReady(true);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  if (!isReady) {
    return <View style={styles.root} />;
  }

  // ── 단일 스케일 (기준 844×390) ──
  const s = clamp(Math.min(W / 844, H / 390), 0.75, 1.25);

  // ── stage: 높이를 화면에 맞춘 배경 영역 ──
  const bgRatio = ratioOf(A.bg);
  const stageH = H;
  const stageW = H * bgRatio;
  const stageLeft = (W - stageW) / 2;
  const sx = (r: number) => stageLeft + r * stageW;
  const sy = (r: number) => r * stageH;

  // ── HUD 영역 ──
  const gap = Math.round(12 * s);
  const padL = insets.left + gap;
  const padR = insets.right + gap;
  const padB = Math.max(insets.bottom, 8) + Math.round(6 * s);
  const padT = insets.top + Math.round(8 * s);
  const safeW = W - padL - padR;
  const totalStars = games.reduce(
    (sum, game) => sum + (progressByGame[game.id]?.totalStars ?? 0),
    0,
  );
  // 하단: 메뉴바와 미션 카드를 조금 더 큼직하게 확보
  const barW = Math.min(safeW * 0.62, 580 * s);
  const barH = barW / ratioOf(A.ui.menuBar);
  const missionRatio = ratioOf(A.ui.missionCard);
  let missionW = Math.min(safeW * 0.33, 285 * s);
  missionW = Math.min(missionW, safeW - barW - gap);
  missionW = Math.min(missionW, barH * 1.15 * missionRatio);
  const missionH = missionW / missionRatio;

  // 좌측 세로 예산: 프로필 → 로고 → 여우
  const pillW = Math.min(safeW * 0.28, 240 * s);
  const pillH = pillW / ratioOf(A.ui.profilePill);

  const logoRatio = ratioOf(A.logo);
  const logoTop = padT + pillH + Math.round(4 * s);
  const logoW = Math.min(W * 0.24, 240 * s, H * 0.28 * logoRatio);
  const logoH = logoW / logoRatio;

  const foxBottom = padB + barH * 0.82;
  const foxRoom = H - foxBottom - (logoTop + logoH) - Math.round(4 * s);
  const foxH = clamp(Math.min(stageH * 0.36, 175 * s, foxRoom), 60, 400);

  // 랜드마크 & 명판 크기 확대 (가독성 개선)
  const lmH = stageH * 0.21;
  const plaqueW = lmH * 1.75;

  return (
    <View style={styles.root}>
      {/* 배경: 넓은 폰의 남는 좌우는 같은 그림을 흐리게 깔아서 채움 */}
      {W > stageW + 1 && (
        <Image
          source={A.bg}
          style={StyleSheet.absoluteFill}
          resizeMode="stretch"
          blurRadius={8}
        />
      )}
      <Image
        source={A.bg}
        style={{
          position: "absolute",
          left: stageLeft,
          top: 0,
          width: stageW,
          height: stageH,
        }}
        resizeMode="stretch"
      />

      {/* 하늘 장식 */}
      {DECO.clouds.map((c, i) => (
        <Drift
          key={i}
          distance={c.drift * s}
          duration={c.dur}
          delay={i * 800}
          style={{ position: "absolute", left: sx(c.x), top: sy(c.y) }}
        >
          <AssetImage source={c.src} width={c.w * stageW} />
        </Drift>
      ))}
      <Fly
        from={stageLeft - 60}
        to={stageLeft + stageW + 60}
        duration={16000}
        pause={5000}
        style={{ position: "absolute", top: sy(DECO.bird.y) }}
      >
        <AssetImage source={A.deco.bird} width={DECO.bird.w * stageW} />
      </Fly>

      {/* 물보라 / 꽃 / 나비 */}
      <Float
        amplitude={3 * s}
        duration={1800}
        style={{
          position: "absolute",
          left: sx(DECO.splash.x),
          top: sy(DECO.splash.y),
        }}
      >
        <AssetImage source={A.deco.splash} width={DECO.splash.w * stageW} />
      </Float>
      {DECO.flowers.map((f, i) => (
        <View
          key={i}
          style={{ position: "absolute", left: sx(f.x), top: sy(f.y) }}
        >
          <AssetImage source={A.deco.flower} width={f.w * stageW} />
        </View>
      ))}
      <Float
        amplitude={8 * s}
        duration={1700}
        style={{
          position: "absolute",
          left: sx(DECO.butterfly.x),
          top: sy(DECO.butterfly.y),
        }}
      >
        <AssetImage
          source={A.deco.butterfly}
          width={DECO.butterfly.w * stageW}
        />
      </Float>

      {/* 랜드마크 */}
      {games.map((g, i) => (
        <Landmark
          key={g.id}
          game={g}
          currentLevel={progressByGame[g.id]?.unlockedLevel ?? 1}
          cx={sx(g.pos.x)}
          cy={sy(g.pos.y)}
          lmH={lmH}
          plaqueW={plaqueW}
          s={s}
          index={i}
          onPress={() => onSelectGame?.(g.id)}
        />
      ))}

      {/* 앞쪽 나뭇잎 */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: stageLeft,
          width: stageW,
          bottom: 0,
          height: stageH * 0.22,
          justifyContent: "flex-end",
          overflow: "hidden",
        }}
      >
        <AssetImage source={A.deco.leaves} width={stageW} />
      </View>

      {/* 반짝임 */}
      {DECO.sparkles.map((sp, i) => (
        <Twinkle
          key={i}
          delay={i * 400}
          style={{ position: "absolute", left: sx(sp.x), top: sy(sp.y) }}
        >
          <AssetImage source={A.deco.sparkle} width={sp.w * stageW} />
        </Twinkle>
      ))}

      {/* 여우: 메뉴바 바로 위 */}
      <Float
        amplitude={3 * s}
        duration={2400}
        style={{ position: "absolute", left: padL, bottom: foxBottom }}
      >
        <AssetImage source={A.fox} height={foxH} />
      </Float>

      {/* 로고 */}
      <View style={{ position: "absolute", left: padL, top: logoTop }}>
        <AssetImage source={A.logo} width={logoW} />
      </View>

      {/* 프로필 */}
      <View style={{ position: "absolute", left: padL, top: padT }}>
        <AssetImage source={A.ui.profilePill} width={pillW} />
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.pillRow,
            { paddingLeft: pillW * 0.05 },
          ]}
        >
          <AssetImage source={A.foxAvatar} height={pillH * 0.84} />
          <View style={{ marginLeft: 8 * s }}>
            <Text style={[styles.pillName, { fontSize: 12.5 * s }]}>
              Little Explorer
            </Text>
            <View style={styles.starRow}>
              <AssetImage source={A.icons.star} height={16 * s} />
              <Text style={[styles.pillStars, { fontSize: 13.5 * s }]}>
                {totalStars}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* 우측 상단 버튼 (라벨 추가) */}
      <View style={[styles.topRight, { top: padT, right: padR, gap: 8 * s }]}>
        <RoundIconButton
          icon={A.icons.settings}
          label="설정"
          size={46 * s}
          s={s}
        />
        <RoundIconButton icon={A.icons.gift} label="선물" size={46 * s} s={s} />
        <RoundIconButton
          icon={A.icons.album}
          label="도감"
          size={46 * s}
          s={s}
        />
      </View>

      {/* 하단 메뉴 */}
      <View style={{ position: "absolute", left: padL, bottom: padB }}>
        <AssetImage source={A.ui.menuBar} width={barW} />
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.menuRow,
            { paddingHorizontal: barW * 0.035 },
          ]}
        >
          {MENU.map((m) => (
            <MenuButton
              key={m.key}
              item={m}
              active={m.key === "home"}
              maxW={(barW * 0.93) / MENU.length}
              maxH={barH * 0.9}
              s={s}
            />
          ))}
        </View>
      </View>

      {/* 오늘의 미션 */}
      <View style={{ position: "absolute", right: padR, bottom: padB }}>
        <AssetImage source={A.ui.missionCard} width={missionW} />
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.missionRow,
            {
              paddingHorizontal: missionW * 0.07,
              paddingVertical: missionH * 0.1,
            },
          ]}
        >
          <AssetImage
            source={A.icons.star}
            height={Math.min(missionH * 0.44, 34 * s)}
          />
          <View style={{ flex: 1, marginLeft: 8 * s }}>
            <Text
              style={[styles.missionTitle, { fontSize: 15 * s }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              오늘의 미션
            </Text>
            <Text
              style={[
                styles.missionBody,
                { fontSize: 13 * s, lineHeight: 15 * s, marginTop: 2 * s },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              퍼즐 한 판을 완성해 보세요!
            </Text>
          </View>
        </View>
      </View>

      {SHOW_GUIDES && (
        <Guides stageW={stageW} stageH={stageH} stageLeft={stageLeft} />
      )}
    </View>
  );
}

/* ───────── 하위 컴포넌트 ───────── */

function Landmark({
  game,
  currentLevel,
  cx,
  cy,
  lmH,
  plaqueW,
  s,
  index,
  onPress,
}: {
  game: Game;
  currentLevel: number;
  cx: number;
  cy: number;
  lmH: number;
  plaqueW: number;
  s: number;
  index: number;
  onPress: () => void;
}) {
  const plaqueH = plaqueW / ratioOf(A.ui.namePlaque);
  const overlap = lmH * 0.1;
  const groupH = lmH + plaqueH - overlap;
  const lmW = lmH * ratioOf(A.landmarks[game.id]);
  const groupW = Math.max(plaqueW, lmW);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${game.name}, 별 ${game.stars} / ${game.total}`}
      style={({ pressed }) => [
        styles.landmark,
        {
          width: groupW,
          left: cx - groupW / 2,
          top: cy - groupH / 2,
          transform: [{ scale: pressed ? 0.93 : 1 }],
        },
      ]}
    >
      <Float
        amplitude={5 * s}
        duration={2000 + index * 250}
        delay={index * 300}
      >
        <AssetImage source={A.landmarks[game.id]} height={lmH} />
      </Float>

      <View style={{ marginTop: -overlap }}>
        <AssetImage source={A.ui.namePlaque} width={plaqueW} />
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <View style={{ width: plaqueW * 0.84, alignItems: "center" }}>
            <Text
              style={[
                styles.plaqueName,
                { fontSize: Math.max(12, plaqueH * 0.31) },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {game.name}
            </Text>
            <View style={[styles.starRow, { marginTop: 1 * s }]}>
              <AssetImage
                source={A.icons.star}
                height={Math.max(11, plaqueH * 0.25)}
              />
              <Text
                style={[
                  styles.plaqueCount,
                  { fontSize: Math.max(11, plaqueH * 0.25) },
                ]}
              >
                {currentLevel} / {game.total}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function RoundIconButton({
  icon,
  label,
  onPress,
  size,
  s,
}: {
  icon: ImageSourcePropType;
  label: string;
  onPress?: () => void;
  size: number;
  s: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        styles.roundBtnWrap,
        { transform: [{ scale: pressed ? 0.92 : 1 }] },
      ]}
    >
      <View>
        <AssetImage source={A.ui.roundButton} width={size} />
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <AssetImage source={icon} width={size * 0.5} />
        </View>
      </View>
      <View
        style={[
          styles.roundBtnBadge,
          {
            marginTop: -6 * s,
            paddingHorizontal: 6 * s,
            paddingVertical: 1.5 * s,
            borderRadius: 8 * s,
          },
        ]}
      >
        <Text style={[styles.roundBtnLabel, { fontSize: 10 * s }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

function MenuButton({
  item,
  active,
  maxW,
  maxH,
  s,
}: {
  item: { key: string; label: string; icon: ImageSourcePropType };
  active: boolean;
  maxW: number;
  maxH: number;
  s: number;
}) {
  const bg = active ? A.ui.menuButtonActive : A.ui.menuButton;
  const w = Math.min(maxW - 4, maxH * ratioOf(bg));
  return (
    <Pressable
      onPress={() => console.log("menu", item.key)}
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => ({
        transform: [{ translateY: pressed ? 2 : 0 }],
      })}
    >
      <AssetImage source={bg} width={w} />
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <AssetImage source={item.icon} width={w * 0.36} />
        <View style={{ width: w * 0.9, alignItems: "center" }}>
          <Text
            style={[
              styles.menuLabel,
              {
                fontSize: 12 * s,
                color: active ? MENU_LABEL_ACTIVE : MENU_LABEL,
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {item.label}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function Guides({
  stageW,
  stageH,
  stageLeft,
}: {
  stageW: number;
  stageH: number;
  stageLeft: number;
}) {
  const ticks = Array.from({ length: 9 }, (_, i) => (i + 1) / 10);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View
        style={{
          position: "absolute",
          left: stageLeft,
          top: 0,
          width: stageW,
          height: stageH,
          borderWidth: 2,
          borderColor: "rgba(255,0,0,0.8)",
        }}
      />
      {ticks.map((t) => (
        <React.Fragment key={t}>
          <View
            style={{
              position: "absolute",
              left: stageLeft + t * stageW,
              top: 0,
              height: stageH,
              width: 1,
              backgroundColor: "rgba(255,0,0,0.4)",
            }}
          />
          <View
            style={{
              position: "absolute",
              top: t * stageH,
              left: stageLeft,
              width: stageW,
              height: 1,
              backgroundColor: "rgba(255,0,0,0.4)",
            }}
          />
          <Text
            style={{
              position: "absolute",
              left: stageLeft + t * stageW + 2,
              top: 2,
              color: "red",
              fontSize: 10,
            }}
          >
            {t.toFixed(1)}
          </Text>
          <Text
            style={{
              position: "absolute",
              top: t * stageH + 2,
              left: stageLeft + 2,
              color: "red",
              fontSize: 10,
            }}
          >
            {t.toFixed(1)}
          </Text>
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.skyLight, overflow: "hidden" },
  center: { alignItems: "center", justifyContent: "center" },
  landmark: { position: "absolute", alignItems: "center" },
  plaqueName: {
    color: colors.creamLight,
    fontWeight: "900",
    textShadowColor: colors.woodDeep,
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 1.5,
  },
  plaqueCount: { color: colors.goldLight, fontWeight: "800" },
  starRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  pillRow: { flexDirection: "row", alignItems: "center" },
  pillName: { color: colors.textPrimary, fontWeight: "800" },
  pillStars: { color: colors.textPrimary, fontWeight: "900" },
  topRight: { position: "absolute", flexDirection: "row" },
  roundBtnWrap: { alignItems: "center" },
  roundBtnBadge: {
    backgroundColor: colors.woodDeep,
    borderWidth: 1,
    borderColor: colors.creamLight,
  },
  roundBtnLabel: {
    color: colors.creamLight,
    fontWeight: "800",
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  menuLabel: {
    fontWeight: "800",
    marginTop: 2,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  missionRow: { flexDirection: "row", alignItems: "center" },
  missionTitle: { color: colors.textPrimary, fontWeight: "900" },
  missionBody: { color: colors.textPrimary, fontWeight: "600" },
});
