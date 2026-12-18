import React, { memo, useMemo } from "react";
import { Image, StyleSheet, View } from "react-native";

import type { Cell } from "../types/blockBuilder.types";
import { getBounds } from "../logic/cells";
import {
  blockBuilderAssets,
  pieceColors,
  type PieceColorKey,
} from "../theme/blockBuilderTheme";
import { COLOR_BLOCK_CELLS, useTheme } from "../../player/themeArt";

type Props = {
  /** 회전이 적용된 정규화 셀 */
  cells: Cell[];
  cellSize: number;
  colorKey: PieceColorKey;
  /** 선택된 조각 강조 */
  selected?: boolean;
  /** 실루엣만 (트레이에서 조각이 나간 자리 표시 / 힌트 외곽선) */
  silhouette?: { fill: string; border?: string };
  opacity?: number;
};

/**
 * 조각 하나를 그린다. (렌더링 전용 — 퍼즐 로직과 무관)
 * 이웃한 칸끼리는 테두리 없이 이어 붙이고, 바깥쪽 면에만 테두리/윤곽을 그려 하나의 덩어리로 보이게 한다.
 * 이미지 에셋이 등록되어 있으면 칸마다 이미지를 쓴다.
 */
export const BlockBuilderPiece = memo(function BlockBuilderPiece({
  cells,
  cellSize,
  colorKey,
  selected,
  silhouette,
  opacity = 1,
}: Props) {
  const { width, height } = getBounds(cells);
  const color = pieceColors[colorKey];
  // 알록달록 블록 테마를 켜 두면 테마 그림 (없는 색은 원래 나무 블록)
  const themed = useTheme("colorBlocks");
  const tile = (themed ? COLOR_BLOCK_CELLS[colorKey] : undefined) ?? blockBuilderAssets.pieceCells[colorKey];

  const nodes = useMemo(() => {
    const set = new Set(cells.map((c) => `${c.x},${c.y}`));
    const has = (x: number, y: number) => set.has(`${x},${y}`);
    const bw = Math.max(1.5, Math.round(cellSize * 0.07));
    const r = Math.max(3, Math.round(cellSize * 0.22));

    return cells.map((c) => {
      const up = has(c.x, c.y - 1);
      const down = has(c.x, c.y + 1);
      const left = has(c.x - 1, c.y);
      const right = has(c.x + 1, c.y);

      const left_ = c.x * cellSize;
      const top_ = c.y * cellSize;

      if (tile && !silhouette) {
        return (
          <Image
            key={`${c.x},${c.y}`}
            source={tile}
            style={{ position: "absolute", left: left_, top: top_, width: cellSize, height: cellSize }}
          />
        );
      }

      const face = silhouette ? silhouette.fill : color.main;
      const edge = silhouette?.border ?? (selected ? "#FFFFFF" : color.edge);

      return (
        <View
          key={`${c.x},${c.y}`}
          style={{
            position: "absolute",
            left: left_,
            top: top_,
            width: cellSize,
            height: cellSize,
            backgroundColor: face,
            borderColor: edge,
            borderTopWidth: up ? 0 : bw,
            borderLeftWidth: left ? 0 : bw,
            borderRightWidth: right ? 0 : bw,
            // 아래쪽은 두껍게 → 살짝 입체감
            borderBottomWidth: down ? 0 : silhouette ? bw : bw * 2.2,
            borderTopLeftRadius: !up && !left ? r : 0,
            borderTopRightRadius: !up && !right ? r : 0,
            borderBottomLeftRadius: !down && !left ? r : 0,
            borderBottomRightRadius: !down && !right ? r : 0,
          }}
        >
          {!silhouette && !up && (
            <View
              style={{
                position: "absolute",
                left: cellSize * 0.12,
                top: cellSize * 0.08,
                width: cellSize * 0.4,
                height: Math.max(2, cellSize * 0.13),
                borderRadius: cellSize,
                backgroundColor: color.light,
                opacity: 0.85,
              }}
            />
          )}
        </View>
      );
    });
  }, [cells, cellSize, color, tile, silhouette, selected]);

  return (
    <View
      pointerEvents="none"
      style={[
        { width: width * cellSize, height: height * cellSize, opacity },
        selected && !silhouette ? styles.selectedGlow : null,
      ]}
    >
      {nodes}
    </View>
  );
});

const styles = StyleSheet.create({
  selectedGlow: {
    shadowColor: "#FFFFFF",
    shadowOpacity: 0.95,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
});
