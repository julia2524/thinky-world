import React, { forwardRef } from "react";
import { Pressable, type PressableProps, type View } from "react-native";

type PressableRef = React.ComponentRef<typeof View>;

import { haptic } from "../../utils/haptics";
import { playSfx } from "../../services/sfx";

type Props = PressableProps & {
  /** 누를 때 진동 + "뽁" 소리: "place" 톡(기본, 버튼) · "tap" 아주 가벼운 똑 · "none" 진동도 소리도 없음 */
  hapticStyle?: "place" | "tap" | "none";
};

/**
 * 누르면 진동이 나는 Pressable. 앱의 모든 버튼(뒤로 가기, 물음표, 힌트, 다시하기, 창 진입 …)에 쓴다.
 * - onPress 가 있을 때만 진동 (장식용·막힌 버튼은 조용함)
 * - disabled 면 onPress 가 불리지 않으므로 진동도 없다
 * 사용: import { HapticPressable as Pressable } from ".../components/common/HapticPressable";
 */
export const HapticPressable = forwardRef<PressableRef, Props>(function HapticPressable(
  { onPress, hapticStyle = "place", ...rest },
  ref,
) {
  return (
    <Pressable
      ref={ref}
      {...rest}
      onPress={
        onPress
          ? (e) => {
              if (hapticStyle !== "none") {
                haptic[hapticStyle]();
                playSfx("tap"); // 모든 버튼: 말랑한 "뽁"
              }
              onPress(e);
            }
          : undefined
      }
    />
  );
});
