import React, { memo } from "react";
import { ImageBackground, StyleSheet, View } from "react-native";

import type { BoardLayout } from "../logic/layout";
import { blockBuilderAssets, boardTheme } from "../theme/blockBuilderTheme";

type Props = {
  layout: BoardLayout;
  radius: number;
  /** 선택된 조각의 슬롯 번호 (강조) */
  selectedSlot: number | null;
};

/** 조각 트레이(아래쪽 나무판). 조각 자체는 그리지 않고 판과 슬롯 표시만 담당 */
export const BlockBuilderTray = memo(function BlockBuilderTray({
  layout,
  radius,
  selectedSlot,
}: Props) {
  const { trayPanel, slots, trayCell } = layout;
  const asset = blockBuilderAssets.trayPlate;
  const style = {
    position: "absolute" as const,
    left: trayPanel.x,
    top: trayPanel.y,
    width: trayPanel.w,
    height: trayPanel.h,
  };

  return (
    <>
      {asset ? (
        <ImageBackground source={asset} resizeMode="stretch" style={style} />
      ) : (
        <View style={[style, styles.tray, { borderRadius: radius }]} />
      )}
      {selectedSlot !== null && slots[selectedSlot] && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: slots[selectedSlot].x - trayCell * 0.3,
            top: slots[selectedSlot].y,
            width: slots[selectedSlot].w + trayCell * 0.6,
            height: slots[selectedSlot].h,
            borderRadius: radius * 0.6,
            backgroundColor: "rgba(255,255,255,0.28)",
          }}
        />
      )}
    </>
  );
});

const styles = StyleSheet.create({
  tray: {
    backgroundColor: boardTheme.trayFill,
    borderWidth: 4,
    borderBottomWidth: 7,
    borderColor: boardTheme.trayBorder,
    shadowColor: "#704B31",
    shadowOpacity: 0.2,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
});
