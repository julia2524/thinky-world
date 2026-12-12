// import React from "react";
// import {
//   Image,
//   Pressable,
//   StyleSheet,
//   Text,
//   View,
//   useWindowDimensions,
// } from "react-native";
// import { MaterialCommunityIcons } from "@expo/vector-icons";

// import { GameId, spacing, typography } from "../../design-system";
// import { gameGuides } from "../../data/gameGuides";
// import { useGameScale } from "../../hooks/useGameScale";
// import { A } from "../../constants/assets";

// const MODAL_RIBBON_FRAME = require("../../../assets/ui/modal-wood-frame.png");
// const BTN_GREEN_EMPTY = A.ui.greenButton;
// const BTN_AMBER_EMPTY = A.ui.amberButton;
// const BTN_BROWN_EMPTY = A.ui.brownButton;
// const BTN_BLUE_EMPTY = A.ui.blueButton;

// export type GameOverlayType =
//   | "pause"
//   | "help"
//   | "restartConfirm"
//   | "exitConfirm"
//   | null;

// type Props = {
//   type: GameOverlayType;
//   gameId: GameId;
//   onResume: () => void;
//   onRestart: () => void;
//   onExit: () => void;
// };

// type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

// const CONTENT: Record<
//   Exclude<GameOverlayType, null>,
//   { icon: IconName; title: string; description: string }
// > = {
//   pause: {
//     icon: "pause-circle-outline",
//     title: "잠깐 쉬어갈까?",
//     description: "준비되면 다시 모험을 시작하자!",
//   },
//   help: {
//     icon: "help-circle-outline",
//     title: "이렇게 해봐!",
//     description: "",
//   },
//   restartConfirm: {
//     icon: "restart",
//     title: "처음부터 다시 할까?",
//     description: "지금까지 한 것이 모두 사라져.",
//   },
//   exitConfirm: {
//     icon: "map-outline",
//     title: "스테이지 맵으로 나갈까?",
//     description: "지금 풀던 퍼즐은 저장되지 않아.",
//   },
// };

// type WoodActionButtonProps = {
//   label: string;
//   icon?: IconName;
//   source: any;
//   onPress: () => void;
//   scale: number;
//   style?: any;
// };

// function WoodActionButton({
//   label,
//   icon,
//   source,
//   onPress,
//   scale,
//   style,
// }: WoodActionButtonProps) {
//   return (
//     <Pressable
//       onPress={onPress}
//       style={({ pressed }) => [
//         styles.actionBtn,
//         {
//           height: 100 * scale,
//           transform: [{ scale: pressed ? 0.3 : 0.5 }],
//         },
//         style,
//       ]}
//     >
//       <Image
//         source={source}
//         resizeMode="cover"
//         style={StyleSheet.absoluteFill}
//       />
//       <View style={styles.actionBtnInner}>
//         {icon && (
//           <MaterialCommunityIcons
//             name={icon}
//             size={17 * scale}
//             color="#FFF8E7"
//           />
//         )}
//         <Text
//           numberOfLines={1}
//           style={[
//             typography.bodyLarge,
//             styles.actionBtnLabel,
//             { fontSize: 40 * scale, lineHeight: 45 * scale },
//           ]}
//         >
//           {label}
//         </Text>
//       </View>
//     </Pressable>
//   );
// }

// export function GameOverlay({
//   type,
//   gameId,
//   onResume,
//   onRestart,
//   onExit,
// }: Props) {
//   const { width, height } = useWindowDimensions();
//   const s = useGameScale();

//   if (!type) return null;

//   const content = CONTENT[type];
//   const description =
//     type === "help" ? gameGuides[gameId].howTo : content.description;

//   // 모달 가로/세로를 화면 안에 딱 들어오게 고정 비율(약 4:3)로 계산
//   const modalWidth = Math.min(width * 0.62, 520);
//   const modalHeight = Math.min(modalWidth * 0.75, height * 0.78);

//   return (
//     <View style={styles.overlay}>
//       <Pressable
//         style={styles.backdrop}
//         onPress={type === "pause" || type === "help" ? onResume : undefined}
//         accessibilityLabel="닫기"
//       />

//       <View style={styles.center} pointerEvents="box-none">
//         <View
//           style={[
//             styles.modalBox,
//             {
//               width: modalWidth,
//               height: modalHeight,
//             },
//           ]}
//         >
//           {/* 배경 프레임 이미지: modalBox 크기에 딱 맞춤 */}
//           <Image
//             source={MODAL_RIBBON_FRAME}
//             resizeMode="stretch"
//             style={styles.frameImage}
//           />

//           {/* 1. 상단 리본 제목 */}
//           <View
//             pointerEvents="none"
//             style={[
//               styles.ribbonTitleBox,
//               {
//                 top: modalHeight * 0.21,
//                 height: modalHeight * 0.14,
//               },
//             ]}
//           >
//             <Text
//               numberOfLines={1}
//               style={[
//                 typography.heading3,
//                 styles.ribbonTitle,
//                 { fontSize: 28 * s, lineHeight: 40 * s },
//               ]}
//             >
//               {content.title}
//             </Text>
//           </View>

//           {/* 2. 중앙 양지 영역 (아이콘 + 설명) */}
//           <View
//             style={[
//               styles.bodyRow,
//               {
//                 top: modalHeight * 0.24,
//                 left: modalWidth * 0.11,
//                 right: modalWidth * 0.11,
//                 bottom: modalHeight * 0.27,
//                 gap: 12 * s,
//               },
//             ]}
//           >
//             {/* <View
//               style={[
//                 styles.iconBadge,
//                 {
//                   width: 44 * s,
//                   height: 44 * s,
//                   borderRadius: 22 * s,
//                 },
//               ]}
//             >
//               <MaterialCommunityIcons
//                 name={content.icon}
//                 size={24 * s}
//                 color="#6B3E1E"
//               />
//             </View> */}

//             <Text
//               style={[
//                 typography.body,
//                 styles.description,
//                 { fontSize: 20 * s, lineHeight: 20 * s },
//               ]}
//             >
//               {description}
//             </Text>
//           </View>

//           {/* 3. 하단 버튼 영역 */}
//           <View
//             style={[
//               styles.buttonRow,
//               {
//                 left: modalWidth * 0.16,
//                 right: modalWidth * 0.16,
//                 bottom: modalHeight * 0.2,
//                 gap: 10 * s,
//               },
//             ]}
//           >
//             {type === "pause" && (
//               <>
//                 <WoodActionButton
//                   label="계속하기"
//                   source={BTN_GREEN_EMPTY}
//                   onPress={onResume}
//                   scale={s}
//                   style={styles.primary}
//                 />
//                 <WoodActionButton
//                   label="다시 시작"
//                   icon="restart"
//                   source={BTN_AMBER_EMPTY}
//                   onPress={onRestart}
//                   scale={s}
//                   style={styles.secondary}
//                 />
//                 <WoodActionButton
//                   label="나가기"
//                   icon="map-outline"
//                   source={BTN_BROWN_EMPTY}
//                   onPress={onExit}
//                   scale={s}
//                   style={styles.secondary}
//                 />
//               </>
//             )}

//             {type === "help" && (
//               <WoodActionButton
//                 label="알겠어!"
//                 source={BTN_BLUE_EMPTY}
//                 onPress={onResume}
//                 scale={s}
//                 style={styles.soloBtn}
//               />
//             )}

//             {type === "restartConfirm" && (
//               <>
//                 <WoodActionButton
//                   label="계속 풀기"
//                   source={BTN_GREEN_EMPTY}
//                   onPress={onResume}
//                   scale={s}
//                   style={styles.primary}
//                 />
//                 <WoodActionButton
//                   label="다시 시작"
//                   icon="restart"
//                   source={BTN_AMBER_EMPTY}
//                   onPress={onRestart}
//                   scale={s}
//                   style={styles.secondary}
//                 />
//               </>
//             )}

//             {type === "exitConfirm" && (
//               <>
//                 <WoodActionButton
//                   label="계속 풀기"
//                   source={BTN_GREEN_EMPTY}
//                   onPress={onResume}
//                   scale={s}
//                   style={styles.primary}
//                 />
//                 <WoodActionButton
//                   label="나가기"
//                   icon="map-outline"
//                   source={BTN_BROWN_EMPTY}
//                   onPress={onExit}
//                   scale={s}
//                   style={styles.secondary}
//                 />
//               </>
//             )}
//           </View>
//         </View>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   overlay: {
//     ...StyleSheet.absoluteFill,
//     zIndex: 9999,
//     elevation: 9999,
//   },

//   backdrop: {
//     ...StyleSheet.absoluteFill,
//     backgroundColor: "rgba(31, 48, 63, 0.58)",
//   },

//   center: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     padding: spacing.lg,
//   },

//   modalBox: {
//     position: "relative",
//     overflow: "visible",
//     backgroundColor: "red",
//   },

//   frameImage: {
//     width: "100%",
//     height: "100%",
//   },

//   ribbonTitleBox: {
//     position: "absolute",
//     left: "25%",
//     right: "25%",
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   ribbonTitle: {
//     color: "#72482d",
//     fontWeight: "700",
//     textShadowColor: "rgba(52, 27, 10, 0.75)",
//     textShadowOffset: { width: 0, height: 1 },
//     textShadowRadius: 2,
//   },

//   bodyRow: {
//     position: "absolute",
//     flexDirection: "row",
//     alignItems: "center",
//   },

//   iconBadge: {
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "rgba(255, 248, 231, 0.85)",
//     borderWidth: 2,
//     borderColor: "#8C5828",
//   },

//   description: {
//     flex: 1,
//     color: "#4A2C16",
//     textAlign: "center",
//   },

//   buttonRow: {
//     position: "absolute",
//     flexDirection: "row", // 👈 주석 풀고 가로 배치 유지
//     alignItems: "center",
//     justifyContent: "center",
//   },

//   primary: {
//     flex: 1.3,
//   },

//   secondary: {
//     flex: 1,
//   },

//   soloBtn: {
//     width: "100%",
//   },

//   actionBtn: {
//     justifyContent: "center",
//     alignItems: "center",
//     overflow: "hidden",

//     backgroundColor: "lime",
//   },

//   actionBtnInner: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 6,
//     paddingHorizontal: 10,
//   },

//   actionBtnLabel: {
//     color: "#FFF8E7",
//     fontWeight: "700",
//     textShadowColor: "rgba(45, 24, 10, 0.7)",
//     textShadowOffset: { width: 0, height: 1 },
//     textShadowRadius: 2,
//   },
// });

import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { GameId, spacing, typography } from "../../design-system";
import { gameGuides } from "../../data/gameGuides";
import { useGameScale } from "../../hooks/useGameScale";
import { A } from "../../constants/assets";

const MODAL_RIBBON_FRAME = require("../../../assets/ui/modal-wood-frame.png");
const BTN_GREEN_EMPTY = A.ui.greenButton;
const BTN_AMBER_EMPTY = A.ui.amberButton;
const BTN_BROWN_EMPTY = A.ui.brownButton;
const BTN_BLUE_EMPTY = A.ui.blueButton;

export type GameOverlayType =
  | "pause"
  | "help"
  | "restartConfirm"
  | "exitConfirm"
  | null;

type Props = {
  type: GameOverlayType;
  gameId: GameId;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
};

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const CONTENT: Record<
  Exclude<GameOverlayType, null>,
  { icon: IconName; title: string; description: string }
> = {
  pause: {
    icon: "pause-circle-outline",
    title: "잠깐 쉬어갈까?",
    description: "준비되면 다시 모험을 시작하자!",
  },
  help: {
    icon: "help-circle-outline",
    title: "이렇게 해봐!",
    description: "",
  },
  restartConfirm: {
    icon: "restart",
    title: "처음부터 다시 할까?",
    description: "지금까지 한 것이 모두 사라져.",
  },
  exitConfirm: {
    icon: "map-outline",
    title: "스테이지 맵으로 나갈까?",
    description: "지금 풀던 퍼즐은 저장되지 않아.",
  },
};

type WoodActionButtonProps = {
  label: string;
  icon?: IconName;
  source: any;
  onPress: () => void;
  scale: number;
  style?: any;
};

const BTN_HEIGHT = 56; // 버튼 높이 기준값 (크기 조절은 여기서)

function WoodActionButton({
  label,
  icon,
  source,
  onPress,
  scale,
  style,
}: WoodActionButtonProps) {
  // 이미지 원본 비율로 버튼 크기 계산 → 늘어나거나 잘리지 않음
  const asset = Image.resolveAssetSource(source);
  const aspect = asset?.width && asset?.height ? asset.width / asset.height : 3;

  const h = BTN_HEIGHT * scale;
  const w = h * aspect;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionBtn,
        { width: w, height: h, opacity: pressed ? 0.8 : 1 },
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
            size={16 * scale}
            color="#FFF8E7"
          />
        )}
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[
            typography.bodyLarge,
            styles.actionBtnLabel,
            { fontSize: 18 * scale, lineHeight: 24 * scale },
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

export function GameOverlay({
  type,
  gameId,
  onResume,
  onRestart,
  onExit,
}: Props) {
  const { width, height } = useWindowDimensions();
  const s = useGameScale();

  if (!type) return null;

  const content = CONTENT[type];
  const description =
    type === "help" ? gameGuides[gameId].howTo : content.description;

  // 모달 가로/세로를 화면 안에 딱 들어오게 고정 비율(약 4:3)로 계산
  const modalWidth = Math.min(width * 0.62, 520);
  const modalHeight = Math.min(modalWidth * 0.75, height * 0.78);

  return (
    <View style={styles.overlay}>
      <Pressable
        style={styles.backdrop}
        onPress={type === "pause" || type === "help" ? onResume : undefined}
        accessibilityLabel="닫기"
      />

      <View style={styles.center} pointerEvents="box-none">
        <View
          style={[
            styles.modalBox,
            {
              width: modalWidth,
              height: modalHeight,
            },
          ]}
        >
          {/* 배경 프레임 이미지: modalBox 크기에 딱 맞춤 */}
          <Image
            source={MODAL_RIBBON_FRAME}
            resizeMode="stretch"
            style={styles.frameImage}
          />

          {/* 1. 상단 리본 제목 */}
          <View
            pointerEvents="none"
            style={[
              styles.ribbonTitleBox,
              {
                top: modalHeight * 0.21,
                height: modalHeight * 0.14,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                typography.heading3,
                styles.ribbonTitle,
                { fontSize: 28 * s, lineHeight: 40 * s },
              ]}
            >
              {content.title}
            </Text>
          </View>

          {/* 2. 중앙 양지 영역 (아이콘 + 설명) */}
          <View
            style={[
              styles.bodyRow,
              {
                top: modalHeight * 0.24,
                left: modalWidth * 0.11,
                right: modalWidth * 0.11,
                bottom: modalHeight * 0.27,
                gap: 12 * s,
              },
            ]}
          >
            {/* <View
              style={[
                styles.iconBadge,
                {
                  width: 44 * s,
                  height: 44 * s,
                  borderRadius: 22 * s,
                },
              ]}
            >
              <MaterialCommunityIcons
                name={content.icon}
                size={24 * s}
                color="#6B3E1E"
              />
            </View> */}

            <Text
              style={[
                typography.body,
                styles.description,
                { fontSize: 20 * s, lineHeight: 20 * s },
              ]}
            >
              {description}
            </Text>
          </View>

          {/* 3. 하단 버튼 영역 */}
          <View
            style={[
              styles.buttonRow,
              {
                left: modalWidth * 0.16,
                right: modalWidth * 0.16,
                bottom: modalHeight * 0.2,
                gap: 10 * s,
              },
            ]}
          >
            {type === "pause" && (
              <>
                <WoodActionButton
                  label="계속하기"
                  source={BTN_GREEN_EMPTY}
                  onPress={onResume}
                  scale={s}
                  style={styles.primary}
                />
                <WoodActionButton
                  label="다시 시작"
                  icon="restart"
                  source={BTN_AMBER_EMPTY}
                  onPress={onRestart}
                  scale={s}
                  style={styles.secondary}
                />
                <WoodActionButton
                  label="나가기"
                  icon="map-outline"
                  source={BTN_BROWN_EMPTY}
                  onPress={onExit}
                  scale={s}
                  style={styles.secondary}
                />
              </>
            )}

            {type === "help" && (
              <WoodActionButton
                label="알겠어!"
                source={BTN_BLUE_EMPTY}
                onPress={onResume}
                scale={s}
                style={styles.soloBtn}
              />
            )}

            {type === "restartConfirm" && (
              <>
                <WoodActionButton
                  label="계속 풀기"
                  source={BTN_GREEN_EMPTY}
                  onPress={onResume}
                  scale={s}
                  style={styles.primary}
                />
                <WoodActionButton
                  label="다시 시작"
                  icon="restart"
                  source={BTN_AMBER_EMPTY}
                  onPress={onRestart}
                  scale={s}
                  style={styles.secondary}
                />
              </>
            )}

            {type === "exitConfirm" && (
              <>
                <WoodActionButton
                  label="계속 풀기"
                  source={BTN_GREEN_EMPTY}
                  onPress={onResume}
                  scale={s}
                  style={styles.primary}
                />
                <WoodActionButton
                  label="나가기"
                  icon="map-outline"
                  source={BTN_BROWN_EMPTY}
                  onPress={onExit}
                  scale={s}
                  style={styles.secondary}
                />
              </>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    elevation: 9999,
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(31, 48, 63, 0.58)",
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },

  modalBox: {
    position: "relative",
    overflow: "visible",
    // backgroundColor: "red",
  },

  frameImage: {
    width: "100%",
    height: "100%",
  },

  ribbonTitleBox: {
    position: "absolute",
    left: "25%",
    right: "25%",
    alignItems: "center",
    justifyContent: "center",
  },

  ribbonTitle: {
    color: "#72482d",
    fontWeight: "700",
    textShadowColor: "rgba(52, 27, 10, 0.75)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  bodyRow: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
  },

  iconBadge: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 248, 231, 0.85)",
    borderWidth: 2,
    borderColor: "#8C5828",
  },

  description: {
    flex: 1,
    color: "#4A2C16",
    textAlign: "center",
  },

  buttonRow: {
    position: "absolute",
    left: 0,
    right: 0, // 가로 전체 사용 → 정확히 가운데 정렬
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  primary: {},
  secondary: {},
  soloBtn: {},
  actionBtn: {
    justifyContent: "center",
    alignItems: "center",
    // overflow: "hidden",

    // backgroundColor: "lime",
  },

  actionBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 10,
  },

  actionBtnLabel: {
    color: "#FFF8E7",
    fontWeight: "700",
    textShadowColor: "rgba(45, 24, 10, 0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
