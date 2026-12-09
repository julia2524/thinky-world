import React, { memo } from "react";
import { Image, ImageBackground, StyleSheet, View } from "react-native";

import type { Cell } from "../types/blockBuilder.types";
import type { BoardLayout } from "../logic/layout";
import { blockBuilderAssets, boardTheme } from "../theme/blockBuilderTheme";

type Props = {
  layout: BoardLayout;
  targetCells: Cell[];
  radius: number;
};

/** 보드 판 + 채워야 하는 목표 칸들 */
export const BlockBuilderBoardPlate = memo(function BlockBuilderBoardPlate({
  layout,
  targetCells,
  radius,
}: Props) {
  const { boardPanel, cellSize, gridOrigin } = layout;
  const plateAsset = blockBuilderAssets.boardPlate;
  const tileAsset = blockBuilderAssets.targetCell;
  const inset = Math.max(1, Math.round(cellSize * 0.04));

  const cells = targetCells.map((c) => {
    const style = {
      position: "absolute" as const,
      left: gridOrigin.x + c.x * cellSize,
      top: gridOrigin.y + c.y * cellSize,
      width: cellSize,
      height: cellSize,
    };
    if (tileAsset) return <Image key={`${c.x},${c.y}`} source={tileAsset} style={style} />;
    return (
      <View key={`${c.x},${c.y}`} style={style}>
        <View
          style={{
            flex: 1,
            margin: inset,
            borderRadius: Math.max(2, cellSize * 0.1),
            backgroundColor: boardTheme.targetFill,
            borderWidth: 1,
            borderColor: boardTheme.targetEdge,
          }}
        >
          <View
            style={{
              position: "absolute",
              left: 2,
              right: 2,
              top: 2,
              height: Math.max(2, cellSize * 0.12),
              borderRadius: 2,
              backgroundColor: boardTheme.targetInner,
              opacity: 0.7,
            }}
          />
        </View>
      </View>
    );
  });

  const panelStyle = {
    position: "absolute" as const,
    left: boardPanel.x,
    top: boardPanel.y,
    width: boardPanel.w,
    height: boardPanel.h,
  };

  return (
    <>
      {plateAsset ? (
        <ImageBackground source={plateAsset} resizeMode="stretch" style={panelStyle} />
      ) : (
        <View style={[panelStyle, styles.plate, { borderRadius: radius }]} />
      )}
      {cells}
    </>
  );
});

const styles = StyleSheet.create({
  plate: {
    backgroundColor: boardTheme.plateFill,
    borderWidth: 4,
    borderBottomWidth: 7,
    borderColor: boardTheme.plateBorder,
    shadowColor: "#704B31",
    shadowOpacity: 0.2,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
});
