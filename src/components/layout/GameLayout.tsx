import React from "react";
import {
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../../design-system";

type Props = {
  /** 상단 공통 헤더 */
  header?: React.ReactNode;

  /** 실제 게임 화면 */
  children: React.ReactNode;

  /** 하단 게임별 조작 영역 */
  footer?: React.ReactNode;

  /** 게임별 배경색 */
  backgroundColor?: string;

  /** 중앙 게임 영역 스타일 */
  contentStyle?: StyleProp<ViewStyle>;

  /** 전체 화면 스타일 */
  style?: StyleProp<ViewStyle>;

  /** 콘텐츠 영역 내부 여백 */
  contentPadding?: number;
};

export function GameLayout({
  header,
  children,
  footer,
  backgroundColor = colors.skyLight,
  contentStyle,
  style,
  contentPadding = 8,
}: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  // 844 × 390 기준 반응형 스케일
  const scale = Math.min(width / 844, height / 390);
  const s = Math.max(0.75, Math.min(scale, 1.25));

  const horizontalPadding = Math.max(insets.left, insets.right) + 12 * s;
  const verticalPadding = 8 * s;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor,
          paddingLeft: horizontalPadding,
          paddingRight: horizontalPadding,
          paddingTop: Math.max(insets.top, verticalPadding),
          paddingBottom: Math.max(insets.bottom, verticalPadding),
          gap: 8 * s,
        },
        style,
      ]}
    >
      {/* 상단 공통 영역 */}
      {header != null && (
        <View style={styles.header}>
          {header}
        </View>
      )}

      {/* 실제 퍼즐 영역 */}
      <View
        style={[
          styles.content,
          {
            padding: contentPadding * s,
          },
          contentStyle,
        ]}
      >
        {children}
      </View>

      {/* 하단 조작 영역 */}
      {footer != null && (
        <View style={styles.footer}>
          {footer}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: "hidden",
  },

  header: {
    flexShrink: 0,
    justifyContent: "center",
  },

  content: {
    flex: 1,
    minHeight: 0,
    justifyContent: "center",
    alignItems: "center",
  },

  footer: {
    flexShrink: 0,
    justifyContent: "center",
  },
});
