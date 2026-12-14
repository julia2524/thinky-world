import React, { memo, useId, useMemo } from "react";
import { View } from "react-native";
import Svg, { Defs, Line, LinearGradient, Polygon, Stop } from "react-native-svg";

import type { Cell } from "../types/rotateLab.types";
import { GEM_PALETTES, rlTheme, type GemKind } from "../theme/rotateLabTheme";

type Props = {
  /** 이미 원하는 방향으로 돌린 꼭짓점들 (왼쪽 위 0,0) */
  poly: Cell[];
  /** 모눈 한 변의 칸 수 */
  grid: number;
  /** 모눈을 그릴지 */
  showGrid: boolean;
  /** 이 크기의 정사각형 안에 그린다 */
  size: number;
  /** 보석 종류 (기준 도형과 카드 4장은 늘 같은 보석 — 색으로 답을 알 수 없게) */
  gem: GemKind;
  /** 모눈 선 색 (카드 위 / 장치 위에서 다르게) */
  gridColor?: string;
  /**
   * 그릴 층: "all" 모눈 + 도형 / "gem" 도형만 / "grid" 모눈만.
   * 카드에서는 모눈은 카드 판에, 도형은 손가락을 따라 움직이는 층에 따로 그린다.
   */
  layer?: "all" | "gem" | "grid";
  /**
   * 모양: "gem" 색이 있는 보석 / "shadow" 색 없는 그림자 자리 (장치 속 기준 도형:
   * 정답 카드를 꽂으면 이 자리에 보석이 촥 채워진다)
   */
  variant?: "gem" | "shadow";
};

type P = { x: number; y: number };

const rgb = (c: readonly number[]) => `rgb(${c.map((v) => Math.round(v)).join(",")})`;
const mixc = (a: readonly number[], b: readonly number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const pts = (ps: P[]) => ps.map((p) => `${p.x},${p.y}`).join(" ");

/** 위쪽 왼편에서 비치는 빛 (화면 기준) */
const LIGHT = { x: -0.6, y: -0.8 };

/**
 * 안쪽으로 d 만큼 들어간 다각형 (각 변과 나란한 선의 교점) + 변마다 바깥쪽 방향.
 * 뾰족한 꼭짓점에서 너무 멀리 튀지 않도록 꼭짓점에서 3d 이내로 묶는다.
 */
function insetPolygon(poly: P[], d: number): { inner: P[]; outward: P[] } {
  const n = poly.length;
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    area2 += a.x * b.y - b.x * a.y;
  }
  // 화면 좌표(y 아래)에서 area2 > 0 이면 시계 방향 → 안쪽은 진행 방향의 오른쪽
  const cw = area2 > 0;
  const lines = poly.map((a, i) => {
    const b = poly[(i + 1) % n];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = cw ? -dy / len : dy / len;
    const ny = cw ? dx / len : -dx / len;
    return { p: { x: a.x + nx * d, y: a.y + ny * d }, dir: { x: dx, y: dy }, n: { x: nx, y: ny } };
  });
  const inner = poly.map((v, i) => {
    const l1 = lines[(i - 1 + n) % n];
    const l2 = lines[i];
    const den = l1.dir.x * l2.dir.y - l1.dir.y * l2.dir.x;
    let q: P;
    if (Math.abs(den) < 1e-9) q = l2.p;
    else {
      const t = ((l2.p.x - l1.p.x) * l2.dir.y - (l2.p.y - l1.p.y) * l2.dir.x) / den;
      q = { x: l1.p.x + l1.dir.x * t, y: l1.p.y + l1.dir.y * t };
    }
    const dist = Math.hypot(q.x - v.x, q.y - v.y);
    const max = d * 3;
    if (dist > max) q = { x: v.x + ((q.x - v.x) * max) / dist, y: v.y + ((q.y - v.y) * max) / dist };
    return q;
  });
  return { inner, outward: lines.map((l) => ({ x: -l.n.x, y: -l.n.y })) };
}

/**
 * 모눈 위 평면도형 (교과서 "평면도형의 이동" 도형).
 *  - gem: 왼쪽 위가 밝고 오른쪽 아래가 짙은 부드러운 그라데이션 + 빛 받는 모서리 안쪽에 가는 밝은 테,
 *         반대쪽 모서리 안쪽에 옅은 그늘 테 + 진한 바깥 윤곽
 *  - shadow: 색 없는 반투명 그림자 + 점선 윤곽 ("여기에 맞는 보석을 넣어 봐")
 * 꼭짓점이 늘 모눈점 위에 오도록, 남는 칸은 정수 칸 단위로만 비켜 놓는다.
 */
export const PolygonView = memo(function PolygonView({
  poly,
  grid,
  showGrid,
  size,
  gem,
  gridColor = rlTheme.polyGrid,
  layer = "all",
  variant = "gem",
}: Props) {
  const gradId = `g${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const palette = GEM_PALETTES[gem];

  const g = useMemo(() => {
    const stroke = Math.max(1.5, size * 0.022);
    const pad = stroke * 1.5;
    const cell = (size - pad * 2) / grid;
    const maxX = Math.max(...poly.map((p) => p.x));
    const maxY = Math.max(...poly.map((p) => p.y));
    const offX = Math.floor((grid - maxX) / 2);
    const offY = Math.floor((grid - maxY) / 2);
    const outer = poly.map((p) => ({ x: pad + (p.x + offX) * cell, y: pad + (p.y + offY) * cell }));
    const xs = outer.map((p) => p.x);
    const ys = outer.map((p) => p.y);
    const box = { x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) };

    // 모서리 안쪽 테: 빛을 받는 변은 밝게, 반대쪽 변은 옅은 그늘
    const { inner, outward } = insetPolygon(outer, cell * 0.11);
    const rims = outer
      .map((_, i) => {
        const o = outward[i];
        const facing = o.x * LIGHT.x + o.y * LIGHT.y; // 1 = 빛을 정면으로 받음
        return { a: inner[i], b: inner[(i + 1) % inner.length], facing };
      })
      .filter((r) => Math.abs(r.facing) > 0.2);

    return { stroke, pad, cell, outer, box, rims };
  }, [poly, grid, size]);

  const showGem = layer !== "grid";

  return (
    <View pointerEvents="none" style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {showGrid &&
          layer !== "gem" &&
          Array.from({ length: grid + 1 }, (_, i) => {
            const v = g.pad + i * g.cell;
            return (
              <React.Fragment key={i}>
                <Line x1={v} y1={g.pad} x2={v} y2={size - g.pad} stroke={gridColor} strokeWidth={1} strokeDasharray="3,3" />
                <Line x1={g.pad} y1={v} x2={size - g.pad} y2={v} stroke={gridColor} strokeWidth={1} strokeDasharray="3,3" />
              </React.Fragment>
            );
          })}

        {showGem && variant === "shadow" && (
          <Polygon
            points={pts(g.outer)}
            fill={rlTheme.polyShadowFill}
            stroke={rlTheme.polyShadowEdge}
            strokeWidth={g.stroke}
            strokeDasharray={`${g.cell * 0.18},${g.cell * 0.12}`}
            strokeLinejoin="round"
          />
        )}

        {showGem && variant === "gem" && (
          <>
            <Defs>
              <LinearGradient
                id={gradId}
                x1={g.box.x1}
                y1={g.box.y1}
                x2={g.box.x2}
                y2={g.box.y2}
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset="0" stopColor={rgb(mixc(palette.base, palette.light, 0.55))} />
                <Stop offset="0.55" stopColor={rgb(palette.base)} />
                <Stop offset="1" stopColor={rgb(mixc(palette.base, palette.dark, 0.45))} />
              </LinearGradient>
            </Defs>
            <Polygon points={pts(g.outer)} fill={`url(#${gradId})`} />
            {g.rims.map((r, i) =>
              r.facing > 0 ? (
                <Line
                  key={i}
                  x1={r.a.x}
                  y1={r.a.y}
                  x2={r.b.x}
                  y2={r.b.y}
                  stroke="#FFFFFF"
                  strokeOpacity={0.55 * r.facing}
                  strokeWidth={g.cell * 0.07}
                  strokeLinecap="round"
                />
              ) : (
                <Line
                  key={i}
                  x1={r.a.x}
                  y1={r.a.y}
                  x2={r.b.x}
                  y2={r.b.y}
                  stroke={rgb(palette.dark)}
                  strokeOpacity={0.35 * -r.facing}
                  strokeWidth={g.cell * 0.07}
                  strokeLinecap="round"
                />
              ),
            )}
            <Polygon
              points={pts(g.outer)}
              fill="none"
              stroke={rgb(palette.dark.map((v) => v * 0.55))}
              strokeWidth={g.stroke}
              strokeLinejoin="round"
            />
          </>
        )}
      </Svg>
    </View>
  );
});
