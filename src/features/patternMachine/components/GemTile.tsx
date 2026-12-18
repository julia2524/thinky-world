import React, { memo, useId } from "react";
import { Image, View } from "react-native";
import Svg, { Circle, ClipPath, Defs, G, Line, Path } from "react-native-svg";

import type { Piece } from "../types/patternMachine.types";
import { pmTheme } from "../theme/patternMachineTheme";
import { GEM_IMAGES, pmImages, TRIANGLE_DIR_IMAGES } from "../theme/patternMachineAssets";
import { SPARKLE_GEMS, SPARKLE_TRIANGLES, useTheme } from "../../player/themeArt";

type Props = {
  /** null = 빈 자리(보석 홈) */
  piece: Piece | null;
  size: number;
  /** 방향 속성을 그릴지 (회전 규칙) — 보석 자체를 돌려서 보여 준다 */
  showDir?: boolean;
  /** 돌판을 그릴지 (false 면 보석만) */
  plate?: boolean;
  /** 빈 자리 모양: "slot" 타일이 빠진 네모 칸 · "none" 아무것도 안 그림 (징검다리: 빈 돌 그대로) */
  empty?: "slot" | "none";
};

/* ───────── 모양 (가운데 cx,cy · 반지름 r) ───────── */

export function shapePath(shape: number, cx: number, cy: number, r: number): string {
  switch (shape) {
    case 1: {
      // 세모: 무게중심이 가운데 오도록 살짝 내림
      const y0 = cy - r * 0.92;
      const y1 = cy + r * 0.68;
      return `M${cx},${y0} L${cx + r * 0.98},${y1} L${cx - r * 0.98},${y1} Z`;
    }
    case 2: {
      const h = r * 0.82;
      const k = r * 0.14;
      return `M${cx - h + k},${cy - h} H${cx + h - k} Q${cx + h},${cy - h} ${cx + h},${cy - h + k} V${cy + h - k} Q${cx + h},${cy + h} ${cx + h - k},${cy + h} H${cx - h + k} Q${cx - h},${cy + h} ${cx - h},${cy + h - k} V${cy - h + k} Q${cx - h},${cy - h} ${cx - h + k},${cy - h} Z`;
    }
    case 3: {
      let d = "";
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.46 : r * 1.05;
        d += `${i ? "L" : "M"}${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + 0.08 * r + rr * Math.sin(a)).toFixed(2)} `;
      }
      return d + "Z";
    }
    default:
      return `M${cx - r},${cy} A${r},${r} 0 1,0 ${cx + r},${cy} A${r},${r} 0 1,0 ${cx - r},${cy} Z`;
  }
}

/** 보석 위 새긴 무늬 (줄 · 점 · 물결) */
function patternLines(pattern: number, cx: number, cy: number, r: number) {
  const w = Math.max(1.2, r * 0.13);
  const out: React.ReactNode[] = [];
  if (pattern === 1) {
    for (let k = -3; k <= 3; k++) {
      const o = k * r * 0.42;
      out.push(
        <Line key={k} x1={cx - r * 1.3 + o} y1={cy + r * 1.3} x2={cx + r * 1.3 + o} y2={cy - r * 1.3} stroke="#FFFFFF" strokeWidth={w} opacity={0.75} />,
      );
    }
  } else if (pattern === 2) {
    const step = r * 0.5;
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        out.push(<Circle key={`${i}.${j}`} cx={cx + i * step + (j % 2 ? step / 2 : 0)} cy={cy + j * step} r={r * 0.11} fill="#FFFFFF" opacity={0.85} />);
  } else {
    for (let k = -2; k <= 2; k++) {
      const y = cy + k * r * 0.45;
      const a = r * 0.16;
      const seg = r * 0.5;
      let d = `M${cx - r * 1.3},${y}`;
      for (let x = cx - r * 1.3; x < cx + r * 1.3; x += seg) d += ` q${seg / 2},${-a * 2} ${seg},0`;
      out.push(<Path key={k} d={d} fill="none" stroke="#FFFFFF" strokeWidth={w} opacity={0.8} />);
    }
  }
  return out;
}

/* ───────── 타일 ───────── */

/** 보석 그림(정사각형 상자 안 94%) 위에 무늬를 입힐 때 쓰는 모양 (0~100 좌표) */
function gemClipPath(shape: number): string {
  switch (shape) {
    case 1:
      return "M50,9.5 L97,90.5 L3,90.5 Z";
    case 2:
      return "M11,3 H89 Q97,3 97,11 V89 Q97,97 89,97 H11 Q3,97 3,89 V11 Q3,3 11,3 Z";
    case 3: {
      let d = "";
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? 23 : 49.4;
        d += `${i ? "L" : "M"}${(50 + rr * Math.cos(a)).toFixed(1)},${(54.7 + rr * Math.sin(a)).toFixed(1)} `;
      }
      return d + "Z";
    }
    default:
      return "M3,50 A47,47 0 1,0 97,50 A47,47 0 1,0 3,50 Z";
  }
}

const abs = (left: number, top: number, w: number, h: number) => ({ position: "absolute" as const, left, top, width: w, height: h });

/**
 * 돌판에 박힌 보석 문양 타일 (A안).
 * 돌판 · 빈 자리 · 보석은 그림(assets/patternMachine), 무늬 · 금빛 테두리 · 방향 · 개수 · 크기는 코드로 입힌다.
 */
export const GemTile = memo(function GemTile({ piece, size, showDir = false, plate = true, empty = "slot" }: Props) {
  const sparkle = useTheme("sparkleGems");
  const raw = useId();
  const id = raw.replace(/[^a-zA-Z0-9]/g, "");
  const k = size / 100; // 100×100 좌표 → 화면
  const c = 50;

  const gems: React.ReactNode[] = [];
  if (piece && piece.gem) {
    const base = piece.outline >= 0 ? 15 : piece.size === 1 ? 17 : 27;
    const n = Math.max(1, Math.min(3, piece.count));
    const r = n === 1 ? base : n === 2 ? base * 0.62 : base * 0.56;
    const spots =
      n === 1
        ? [[c, c + (piece.outline === 1 ? 6 : 0)]]
        : n === 2
          ? [[c - 17, c], [c + 17, c]]
          : [[c, c - 15], [c - 17, c + 13], [c + 17, c + 13]];
    const box = r * 2.25; // 보석 그림 상자 한 변 (그림은 상자의 94%)
    // 세모의 방향은 미리 돌려 둔 그림으로 (화면에서 돌리지 않음)
    const dirImage = showDir && piece.shape === 1;
    // 반짝 보석 테마를 켜 두면 테마 그림 (없는 칸은 원래 보석)
    const sparkleSrc = sparkle
      ? dirImage
        ? piece.dir === 0
          ? SPARKLE_GEMS[piece.color]?.[1]
          : SPARKLE_TRIANGLES[piece.color]?.[piece.dir]
        : SPARKLE_GEMS[piece.color]?.[piece.shape]
      : undefined;
    const src =
      sparkleSrc ??
      (dirImage
        ? (TRIANGLE_DIR_IMAGES[piece.color]?.[piece.dir] ?? GEM_IMAGES[0][1])
        : (GEM_IMAGES[piece.color]?.[piece.shape] ?? GEM_IMAGES[0][0]));
    spots.forEach(([x, y], j) =>
      gems.push(
        <View key={j} style={abs((x - box / 2) * k, (y - box / 2) * k, box * k, box * k)}>
          <Image source={src} resizeMode="contain" style={abs(0, 0, box * k, box * k)} />
          {piece.pattern > 0 && (
            <Svg width={box * k} height={box * k} viewBox="0 0 100 100" style={abs(0, 0, box * k, box * k)}>
              <Defs>
                <ClipPath id={`${id}c${j}`}>
                  <Path d={gemClipPath(piece.shape)} />
                </ClipPath>
              </Defs>
              <G clipPath={`url(#${id}c${j})`} opacity={0.85}>
                {patternLines(piece.pattern, 50, 52, 47)}
              </G>
            </Svg>
          )}
        </View>,
      ),
    );
  }

  return (
    <View style={{ width: size, height: size }} pointerEvents="none">
      {plate && piece && <Image source={pmImages.tile} resizeMode="stretch" style={abs(0, 0, size, size)} />}

      {!piece && empty === "slot" && (
        // 빈 자리: 타일이 빠진 네모 칸
        <Image source={pmImages.slot} resizeMode="stretch" style={abs(0, 0, size, size)} />
      )}

      {piece && piece.outline >= 0 && (
        <Svg width={size} height={size} viewBox="0 0 100 100" style={abs(0, 0, size, size)}>
          <Path d={shapePath(piece.outline, c, c + 1, 33)} fill="none" stroke={pmTheme.goldDeep} strokeWidth={6} strokeLinejoin="round" opacity={0.55} />
          <Path d={shapePath(piece.outline, c, c, 33)} fill="none" stroke={pmTheme.gold} strokeWidth={4.2} strokeLinejoin="round" />
          <Path d={shapePath(piece.outline, c, c - 0.6, 33)} fill="none" stroke={pmTheme.goldLight} strokeWidth={1.2} strokeLinejoin="round" opacity={0.9} />
        </Svg>
      )}

      {gems.length > 0 && (
        <View style={[abs(0, 0, size, size), showDir && piece && piece.shape !== 1 ? { transform: [{ rotate: `${piece.dir * 90}deg` }] } : null]}>
          {gems}
        </View>
      )}
    </View>
  );
});
