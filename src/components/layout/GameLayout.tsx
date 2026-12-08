// import React from "react";
// import {
//   Image,
//   ImageSourcePropType,
//   StyleProp,
//   StyleSheet,
//   View,
//   ViewStyle,
//   useWindowDimensions,
// } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import { useSafeAreaInsets } from "react-native-safe-area-context";

// import { colors } from "../../design-system";
// import { useGameScale } from "../../hooks/useGameScale";

// type Props = {
//   /** 상단 공통 헤더 (뒤로가기 · 스테이지 · 별 · 도움말) */
//   header: React.ReactNode;

//   /** 중앙 게임 영역: 게임별 GameBoard가 들어갑니다 */
//   children: React.ReactNode;

//   /** 여우 + 말풍선 영역 */
//   guide?: React.ReactNode;
//   /** 여우가 서는 쪽. 게임 보드와 겹치지 않도록 별도 칼럼으로 배치됩니다 */
//   guideSide?: "left" | "right";

//   /** 오른쪽 공통 액션 영역 (재시작 · 실행 취소 · 힌트) */
//   actions?: React.ReactNode;

//   /** 게임별 배경 이미지 */
//   background?: ImageSourcePropType;
//   /** 배경 이미지가 없거나 로딩 전에 보이는 색 */
//   backgroundColor?: string;

//   style?: StyleProp<ViewStyle>;
// };

// /**
//  * 16:9 가로형 게임 플레이 화면의 뼈대.
//  *
//  *  ┌──────────────────────────────────────────┐
//  *  │ ← [스테이지]   [게임 이름]    ★★★  ?    │  header
//  *  ├────────┬──────────────────────────┬──────┤
//  *  │ 말풍선 │                          │ 재시작│
//  *  │  🦊    │       GameBoard          │ 취소  │  body
//  *  │        │                          │ 힌트  │
//  *  └────────┴──────────────────────────┴──────┘
//  */
// export function GameLayout({
//   header,
//   children,
//   guide,
//   guideSide = "left",
//   actions,
//   background,
//   backgroundColor = colors.skyLight,
//   style,
// }: Props) {
//   const insets = useSafeAreaInsets();
//   const { width } = useWindowDimensions();
//   const s = useGameScale();

//   const horizontalPadding = Math.max(insets.left, insets.right, 0) + 14 * s;
//   const guideWidth = Math.round(Math.min(width * 0.25, 240));

//   const guideNode =
//     guide != null ? (
//       <View style={[styles.guide, { width: guideWidth }]}>{guide}</View>
//     ) : null;

//   return (
//     <View style={[styles.root, { backgroundColor }, style]}>
//       {background != null && (
//         <Image
//           source={background}
//           style={StyleSheet.absoluteFill}
//           resizeMode="cover"
//         />
//       )}

//       {/* 배경은 풍성하게, 위·아래만 살짝 밝혀서 UI 가독성 확보 */}
//       <View style={StyleSheet.absoluteFill} pointerEvents="none">
//         <LinearGradient
//           colors={[
//             "rgba(255,255,255,0.35)",
//             "rgba(255,255,255,0.05)",
//             "rgba(255,255,255,0.18)",
//           ]}
//           style={StyleSheet.absoluteFill}
//         />
//       </View>

//       <View
//         style={[
//           styles.safe,
//           {
//             paddingLeft: horizontalPadding,
//             paddingRight: horizontalPadding,
//             paddingTop: Math.max(insets.top, 8 * s),
//             paddingBottom: Math.max(insets.bottom, 10 * s),
//             gap: 8 * s,
//           },
//         ]}
//       >
//         <View style={styles.header}>{header}</View>

//         <View style={[styles.body, { gap: 10 * s }]}>
//           {guideSide === "left" && guideNode}

//           <View style={styles.board}>{children}</View>

//           {guideSide === "right" && guideNode}

//           {actions != null && <View style={styles.actions}>{actions}</View>}
//         </View>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   root: {
//     flex: 1,
//     overflow: "hidden",
//   },

//   safe: {
//     flex: 1,
//   },

//   header: {
//     flexShrink: 0,
//   },

//   body: {
//     flex: 1,
//     minHeight: 0,
//     flexDirection: "row",
//     alignItems: "stretch",
//   },

//   guide: {
//     flexShrink: 0,
//     justifyContent: "flex-end",
//   },

//   board: {
//     flex: 1,
//     minWidth: 0,
//     minHeight: 0,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   actions: {
//     flexShrink: 0,
//     justifyContent: "flex-end",
//   },
// });

import React from "react";
import {
  Image,
  ImageSourcePropType,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../../design-system";
import { useGameScale } from "../../hooks/useGameScale";

type Props = {
  /** 상단 공통 헤더 (뒤로가기 · 스테이지 · 별 · 도움말) */
  header: React.ReactNode;

  /** 중앙 게임 영역: 게임별 GameBoard가 들어갑니다 */
  children: React.ReactNode;

  /** 여우 마스코트 (오른쪽 칼럼, 액션 버튼 위) */
  guide?: React.ReactNode;

  /** 오른쪽 공통 액션 영역 (재시작 · 실행 취소 · 힌트) */
  actions?: React.ReactNode;

  /** 게임별 배경 이미지 */
  background?: ImageSourcePropType;
  /** 배경 이미지가 없거나 로딩 전에 보이는 색 */
  backgroundColor?: string;

  style?: StyleProp<ViewStyle>;
};

/**
 * 16:9 가로형 게임 플레이 화면의 뼈대.
 *
 *  ┌──────────────────────────────────────────┐
 *  │ ← [스테이지]   [게임 이름]    ★★★  ?    │  header
 *  ├──────┬────────────────────────────┬──────┤
 *  │      │                            │ 🦊   │
 *  │(빈칸)│        GameBoard           │ 재시작│
 *  │      │   (화면 정중앙, 좌우 대칭) │ 취소  │
 *  │      │                            │ 힌트  │
 *  └──────┴────────────────────────────┴──────┘
 *
 * 왼쪽 빈 칼럼과 오른쪽 칼럼의 폭이 같아서 보드가 항상 화면 한가운데에 놓입니다.
 * 말풍선은 오른쪽 칼럼 위에 겹쳐서 그려지므로(absolute) 보였다 사라져도 보드 크기는 변하지 않습니다.
 */
export function GameLayout({
  header,
  children,
  guide,
  actions,
  background,
  backgroundColor = colors.skyLight,
  style,
}: Props) {
  const insets = useSafeAreaInsets();
  const s = useGameScale();

  const horizontalPadding = Math.max(insets.left, insets.right, 0) + 14 * s;
  const sideWidth = Math.round(70 * s);
  const gap = 10 * s;

  return (
    <View style={[styles.root, { backgroundColor }, style]}>
      {background != null && (
        <Image
          source={background}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      )}

      {/* 배경은 풍성하게, 위·아래만 살짝 밝혀서 UI 가독성 확보 */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <LinearGradient
          colors={[
            "rgba(255,255,255,0.35)",
            "rgba(255,255,255,0.05)",
            "rgba(255,255,255,0.18)",
          ]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <View
        style={[
          styles.safe,
          {
            paddingLeft: horizontalPadding,
            paddingRight: horizontalPadding,
            paddingTop: Math.max(insets.top, 8 * s),
            paddingBottom: Math.max(insets.bottom, 10 * s),
            gap: 8 * s,
          },
        ]}
      >
        <View style={styles.header}>{header}</View>

        <View style={[styles.body, { gap }]}>
          {/* 왼쪽 대칭용 빈 칼럼을 없애거나 아주 얇게만 두어 보드 공간을 확보 */}
          <View style={{ width: Math.round(8 * s) }} pointerEvents="none" />

          <View style={styles.board}>{children}</View>

          {/* 오른쪽: 여우 + 공통 액션 */}
          <View
            style={[
              styles.side,
              {
                width: sideWidth,
                justifyContent: "space-between",
                paddingTop: 48 * s,
              },
            ]}
          >
            {guide}
            {actions}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: "hidden",
  },

  safe: {
    flex: 1,
  },

  header: {
    flexShrink: 0,
  },

  body: {
    flex: 1,
    minHeight: 0,
    flexDirection: "row",
    alignItems: "stretch",
  },

  board: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    justifyContent: "center",
    alignItems: "center",
  },

  // 말풍선이 보드 위로 겹쳐 보이도록 보드보다 위에 그림
  side: {
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "flex-end",
    zIndex: 5,
  },
});

// import React from "react";
// import {
//   Image,
//   ImageSourcePropType,
//   StyleProp,
//   StyleSheet,
//   View,
//   ViewStyle,
// } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import { useSafeAreaInsets } from "react-native-safe-area-context";

// import { colors } from "../../design-system";
// import { useGameScale } from "../../hooks/useGameScale";

// type Props = {
//   /** 상단 공통 헤더 (뒤로가기 · 스테이지 · 별 · 도움말) */
//   header: React.ReactNode;

//   /** 중앙 게임 영역: 게임별 GameBoard가 들어갑니다 */
//   children: React.ReactNode;

//   /** 여우 마스코트 (오른쪽 칼럼, 액션 버튼 위) */
//   guide?: React.ReactNode;

//   /** 오른쪽 공통 액션 영역 (재시작 · 실행 취소 · 힌트) */
//   actions?: React.ReactNode;

//   /** 게임별 배경 이미지 */
//   background?: ImageSourcePropType;
//   /** 배경 이미지가 없거나 로딩 전에 보이는 색 */
//   backgroundColor?: string;

//   style?: StyleProp<ViewStyle>;
// };

// /**
//  * 16:9 가로형 게임 플레이 화면의 뼈대.
//  *
//  *  ┌──────────────────────────────────────────┐
//  *  │ ← [스테이지]   [게임 이름]    ★★★  ?    │  header
//  *  ├──────┬────────────────────────────┬──────┤
//  *  │      │                            │ 🦊   │
//  *  │(빈칸)│        GameBoard           │ 재시작│
//  *  │      │   (화면 정중앙, 좌우 대칭) │ 취소  │
//  *  │      │                            │ 힌트  │
//  *  └──────┴────────────────────────────┴──────┘
//  *
//  * 왼쪽 빈 칼럼과 오른쪽 칼럼의 폭이 같아서 보드가 항상 화면 한가운데에 놓입니다.
//  * 말풍선은 오른쪽 칼럼 위에 겹쳐서 그려지므로(absolute) 보였다 사라져도 보드 크기는 변하지 않습니다.
//  */
// export function GameLayout({
//   header,
//   children,
//   guide,
//   actions,
//   background,
//   backgroundColor = colors.skyLight,
//   style,
// }: Props) {
//   const insets = useSafeAreaInsets();
//   const s = useGameScale();

//   const horizontalPadding = Math.max(insets.left, insets.right, 0) + 14 * s;
//   const sideWidth = Math.round(70 * s);
//   const gap = 10 * s;

//   return (
//     <View style={[styles.root, { backgroundColor }, style]}>
//       {background != null && (
//         <Image
//           source={background}
//           style={StyleSheet.absoluteFill}
//           resizeMode="cover"
//         />
//       )}

//       {/* 배경은 풍성하게, 위·아래만 살짝 밝혀서 UI 가독성 확보 */}
//       <View style={StyleSheet.absoluteFill} pointerEvents="none">
//         <LinearGradient
//           colors={[
//             "rgba(255,255,255,0.35)",
//             "rgba(255,255,255,0.05)",
//             "rgba(255,255,255,0.18)",
//           ]}
//           style={StyleSheet.absoluteFill}
//         />
//       </View>

//       <View
//         style={[
//           styles.safe,
//           {
//             paddingLeft: horizontalPadding,
//             paddingRight: horizontalPadding,
//             paddingTop: Math.max(insets.top, 8 * s),
//             paddingBottom: Math.max(insets.bottom, 10 * s),
//             gap: 8 * s,
//           },
//         ]}
//       >
//         <View style={styles.header}>{header}</View>

//         <View style={[styles.body, { gap }]}>
//           {/* 왼쪽 대칭용 빈 칼럼 */}
//           <View style={{ width: sideWidth }} pointerEvents="none" />

//           <View style={styles.board}>{children}</View>

//           {/* 오른쪽: 여우 + 공통 액션 */}
//           <View style={[styles.side, { width: sideWidth, gap: 6 * s }]}>
//             {guide}
//             {actions}
//           </View>
//         </View>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   root: {
//     flex: 1,
//     overflow: "hidden",
//   },

//   safe: {
//     flex: 1,
//   },

//   header: {
//     flexShrink: 0,
//   },

//   body: {
//     flex: 1,
//     minHeight: 0,
//     flexDirection: "row",
//     alignItems: "stretch",
//   },

//   board: {
//     flex: 1,
//     minWidth: 0,
//     minHeight: 0,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   // 말풍선이 보드 위로 겹쳐 보이도록 보드보다 위에 그림
//   side: {
//     flexShrink: 0,
//     alignItems: "center",
//     justifyContent: "flex-end",
//     zIndex: 5,
//   },
// });
