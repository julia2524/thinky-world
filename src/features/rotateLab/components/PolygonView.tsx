import React, { memo, useId, useMemo } from "react";
import { View } from "react-native";
import Svg, { ClipPath, Defs, G, Line, Polygon } from "react-native-svg";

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
   * 그릴 층: "all" 모눈 + 보석 / "gem" 보석만 / "grid" 모눈만.
   * 카드에서는 모눈은 카드 판에, 보석은 손가락을 따라 움직이는 층에 따로 그린다.
   */
  layer?: "all" | "gem" | "grid";
};

type P = { x: number; y: number };

const mix = (a: readonly number[], b: readonly number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
const shade = (a: readonly number[], f: number) => `rgb(${a.map((v) => Math.round(v * f)).join(",")})`;
const pts = (ps: P[]) => ps.map((p) => `${p.x},${p.y}`).join(" ");

/** 위쪽 왼편에서 비치는 빛 (화면 기준) */
const LIGHT = { x: -0.6, y: -0.8 };

/**
 * 안쪽으로 d 만큼 들어간 다각형 (각 변과 나란한 선의 교점).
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
 * 모눈 위 평면도형을 보석처럼 그린다 (교과서 "평면도형의 이동" 도형 + 보석 커팅).
 *  - 테두리를 따라 비스듬히 깎인 면: 빛을 받는 쪽은 밝게, 반대쪽은 어둡게
 *  - 가운데 넓은 면 + 밝은 광택 + 반짝이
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
}: Props) {
  const clipId = `gem${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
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

    const bevel = cell * 0.2;
    const { inner, outward } = insetPolygon(outer, bevel);

    const facets = outer.map((a, i) => {
      const b = outer[(i + 1) % outer.length];
      const o = outward[i];
      const lum = 0.5 + 0.5 * (o.x * LIGHT.x + o.y * LIGHT.y);
      return { points: pts([a, b, inner[(i + 1) % inner.length], inner[i]]), lum };
    });

    // 광택: 안쪽 면을 가운데 쪽으로 줄이고 빛 쪽(왼쪽 위)으로 살짝 옮김 → 안쪽 면 밖은 잘라 냄
    const cx = inner.reduce((s, p) => s + p.x, 0) / inner.length;
    const cy = inner.reduce((s, p) => s + p.y, 0) / inner.length;
    const shift = cell * 0.12;
    const gloss = inner.map((p) => ({ x: cx + (p.x - cx) * 0.5 - shift, y: cy + (p.y - cy) * 0.5 - shift }));

    // 반짝이: 광택에서 가장 왼쪽 위 꼭짓점을 가운데 쪽으로 조금 당긴 자리
    let tl = gloss[0];
    for (const p of gloss) if (p.x + p.y < tl.x + tl.y) tl = p;
    const sp = { x: tl.x + (cx - tl.x) * 0.3, y: tl.y + (cy - tl.y) * 0.3 };
    const r = cell * 0.16;
    const sparkle = pts([
      { x: sp.x, y: sp.y - r },
      { x: sp.x + r * 0.25, y: sp.y - r * 0.25 },
      { x: sp.x + r, y: sp.y },
      { x: sp.x + r * 0.25, y: sp.y + r * 0.25 },
      { x: sp.x, y: sp.y + r },
      { x: sp.x - r * 0.25, y: sp.y + r * 0.25 },
      { x: sp.x - r, y: sp.y },
      { x: sp.x - r * 0.25, y: sp.y - r * 0.25 },
    ]);

    return { stroke, pad, cell, outer, inner, facets, gloss, sparkle };
  }, [poly, grid, size]);

  return (
    <View pointerEvents="none" style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs>
          <ClipPath id={clipId}>
            <Polygon points={pts(g.inner)} />
          </ClipPath>
        </Defs>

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

        {layer !== "grid" && (
          <>
        {/* 깎인 테두리 면 */}
        {g.facets.map((f, i) => (
          <Polygon key={i} points={f.points} fill={mix(palette.dark, palette.light, f.lum)} />
        ))}
        {/* 가운데 면 */}
        <Polygon points={pts(g.inner)} fill={`rgb(${palette.base.join(",")})`} />
        <G clipPath={`url(#${clipId})`}>
          <Polygon points={pts(g.gloss)} fill={mix(palette.base, palette.light, 0.45)} />
          <Polygon points={g.sparkle} fill="#FFFFFF" />
        </G>
        {/* 면 사이 모서리 선 */}
        {g.outer.map((p, i) => (
          <Line
            key={i}
            x1={p.x}
            y1={p.y}
            x2={g.inner[i].x}
            y2={g.inner[i].y}
            stroke={shade(palette.dark, 0.8)}
            strokeWidth={Math.max(0.75, g.stroke * 0.35)}
          />
        ))}
        {/* 바깥 윤곽 (모양이 또렷하게) */}
        <Polygon
          points={pts(g.outer)}
          fill="none"
          stroke={shade(palette.dark, 0.55)}
          strokeWidth={g.stroke}
          strokeLinejoin="round"
        />
          </>
        )}
      </Svg>
    </View>
  );
});
