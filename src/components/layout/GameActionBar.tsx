import { t } from "../../i18n";
import React from "react";
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  View,
} from "react-native";

import { useGameScale } from "../../hooks/useGameScale";
import { A } from "../../constants/assets";
import { HapticPressable as Pressable } from "../common/HapticPressable";

type Props = {
  onRestart: () => void;
  onUndo: () => void;
  onHint: () => void;

  restartDisabled?: boolean;
  /** 게임이 지원하지 않거나 되돌릴 동작이 없을 때 true */
  undoDisabled?: boolean;
  hintDisabled?: boolean;
};

/**
 * 오른쪽 공통 액션 영역. 위 → 아래: 재시작 · 실행 취소 · 힌트
 * 외형과 배치만 담당하고 실제 동작은 GameScreen이 연결합니다.
 */
export function GameActionBar({
  onRestart,
  onUndo,
  onHint,
  restartDisabled = false,
  undoDisabled = false,
  hintDisabled = false,
}: Props) {
  const s = useGameScale();

  return (
    <View style={[styles.container, { gap: 8 * s }]}>
      <ActionButton
        source={A.icons.restart}
        label={t("action.restart")}
        onPress={onRestart}
        disabled={restartDisabled}
        size={46 * s}
      />
      <ActionButton
        source={A.icons.undo}
        label={t("action.undo")}
        onPress={onUndo}
        disabled={undoDisabled}
        size={46 * s}
      />
      <ActionButton
        source={A.icons.hint}
        label={t("action.hint")}
        onPress={onHint}
        disabled={hintDisabled}
        size={46 * s}
      />
    </View>
  );
}

type ActionButtonProps = {
  source: ImageSourcePropType;
  label: string;
  onPress: () => void;
  disabled: boolean;
  size: number;
};

function ActionButton({
  source,
  label,
  onPress,
  disabled,
  size,
}: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        {
          width: size,
          height: size,
          opacity: disabled ? 0.45 : 1,
          transform: [{ scale: pressed ? 0.93 : 1 }],
        },
      ]}
    >
      <Image
        source={source}
        resizeMode="contain"
        style={{ width: size, height: size }}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "flex-end",
  },

  button: {
    alignItems: "center",
    justifyContent: "center",
  },
});
