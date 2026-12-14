import React, { memo } from "react";
import { View } from "react-native";

import type { Shape } from "../types/rotateLab.types";
import { bounds } from "../engine/shape";
import { rlTheme } from "../theme/rotateLabTheme";

type Props = {
  /** 이미 원하는 방향으로 돌린 블록들 (왼쪽 위 0,0) */
  cells: Shape;
  /** cells 와 같은 순서의 색 */
  colors: string[];
  /** 블록 한 칸 크기 (px) */
  cell: number;
  /** 이 크기의 정사각형 한가운데에 그린다. 없으면 도형 크기 그대로 */
  box?: number;
};

/**
 * 블록 도형 (평면 · 실루엣이 그대로 보이게: 그림자나 장식이 모양을 가리지 않음).
 */
export const ShapeView = memo(function ShapeView({ cells, colors, cell, box }: Props) {
  const { width, height } = bounds(cells);
  const w = box ?? width * cell;
  const h = box ?? height * cell;
  const ox = (w - width * cell) / 2;
  const oy = (h - height * cell) / 2;
  const inset = Math.max(1, cell * 0.05);
  const radius = Math.max(2, cell * 0.16);

  return (
    <View pointerEvents="none" style={{ width: w, height: h }}>
      {cells.map((c, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: ox + c.x * cell + inset,
            top: oy + c.y * cell + inset,
            width: cell - inset * 2,
            height: cell - inset * 2,
            borderRadius: radius,
            backgroundColor: colors[i],
            borderWidth: Math.max(1, cell * 0.05),
            borderColor: rlTheme.blockEdge,
            overflow: "hidden",
          }}
        >
          {/* 위쪽 광택 */}
          <View
            style={{
              position: "absolute",
              left: cell * 0.12,
              right: cell * 0.12,
              top: cell * 0.08,
              height: cell * 0.16,
              borderRadius: cell * 0.08,
              backgroundColor: rlTheme.blockShine,
            }}
          />
        </View>
      ))}
    </View>
  );
});

/** 도형이 몇 칸짜리 정사각형 안에 들어가야 하는지 (회전해도 넘치지 않도록 긴 변 기준) */
export function shapeSpan(cells: Shape): number {
  const { width, height } = bounds(cells);
  return Math.max(width, height);
}
