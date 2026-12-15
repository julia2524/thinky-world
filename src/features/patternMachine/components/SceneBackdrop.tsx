import React, { memo } from "react";
import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";
import Svg, { Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import type { PatternPuzzle } from "../types/patternMachine.types";
import { pmTheme } from "../theme/patternMachineTheme";
import { FRAMES, pmImages, SCENE_FRAME, type FrameImage } from "../theme/patternMachineAssets";
import { FRAME_PAD, frameRect, type Box, type BoardLayout, type Rect as R } from "./layout";

type Props = {
  puzzle: PatternPuzzle;
  layout: BoardLayout;
  width: number;
  height: number;
};

const grow = (r: R, k: number): R => ({ x: r.x - k, y: r.y - k, w: r.w + k * 2, h: r.h + k * 2 });
const center = (b: Box) => ({ x: b.x + b.size / 2, y: b.y + b.size / 2 });
const bboxOf = (bs: Box[]): R => {
  const x = Math.min(...bs.map((b) => b.x));
  const y = Math.min(...bs.map((b) => b.y));
  return { x, y, w: Math.max(...bs.map((b) => b.x + b.size)) - x, h: Math.max(...bs.map((b) => b.y + b.size)) - y };
};

/** 오른쪽(+1)·왼쪽(-1) 화살표 */
function arrowPath(x: number, y: number, len: number, dir: number): string {
  const h = len * 0.32;
  const tip = x + (dir * len) / 2;
  const tail = x - (dir * len) / 2;
  const neck = tip - dir * h * 1.1;
  return `M${tail},${y - h * 0.38} L${neck},${y - h * 0.38} L${neck},${y - h} L${tip},${y} L${neck},${y + h} L${neck},${y + h * 0.38} L${tail},${y + h * 0.38} Z`;
}

type Img = { key: string; source: ImageSourcePropType; r: R; rotate?: number; flip?: boolean; opacity?: number };

/**
 * 장면 장치: 칸 뒤에 까는 판·돌·꽃잎과 아래 나무 트레이.
 * (장면 배경 그림은 GameScreen 이 화면 전체에 깐다 — PatternMachineBoard 의 onBackgroundChange)
 */
export const SceneBackdrop = memo(function SceneBackdrop({ puzzle: p, layout: L, width, height }: Props) {
  const cell = L.cells[0]?.size ?? L.frames[0]?.size ?? 60;
  const b = L.board;
  const imgs: Img[] = [];
  const vec: React.ReactNode[] = [];

  const frame = (f: FrameImage, content: R, key: string, pad = FRAME_PAD * cell) =>
    imgs.push({ key, source: f.source, r: frameRect(f, grow(content, pad)) });

  // 돌은 지그재그로 놓여서 옆 돌과 살짝 겹친다 → 뒤(위쪽)에 있는 돌부터 그려야 앞 돌이 가리지 않는다
  const stoneBases = (cells: Box[]) =>
    cells
      .map((c, i) => ({ c, i }))
      .sort((a, b) => a.c.y - b.c.y)
      .forEach(({ c, i }) => {
      const w = c.size * 1.55;
      // 돌 윗면 가운데(그림 높이의 25%)에 타일이 앉도록
      imgs.push({ key: `st${i}`, source: pmImages.stoneBase, r: { x: c.x + c.size / 2 - w / 2, y: c.y + c.size * 0.62 - w * 0.25, w, h: w } });
    });

  switch (p.scene) {
    case "stones":
    case "pairs": {
      if (L.sampleRect) frame(FRAMES.tablet, L.sampleRect, "tablet", cell * 0.08);
      stoneBases(L.cells);
      // 짝 다리: 두 돌 받침 사이를 잇는다 (돌 위·타일 아래)
      if (p.layout.kind === "pairs")
        for (let k = 0; k < p.layout.pairs; k++) {
          const a = center(L.cells[k * 2]);
          const c = center(L.cells[k * 2 + 1]);
          const gap = c.x - a.x - cell * 1.55; // 받침 가장자리 사이
          const w = gap + cell * 0.9;
          const h = (w * 129) / 400;
          imgs.push({ key: `br${k}`, source: pmImages.pairBridge, r: { x: (a.x + c.x) / 2 - w / 2, y: a.y + cell * 0.22 - h / 2, w, h } });
        }
      break;
    }
    case "house":
    case "window":
    case "tiles":
    case "wall":
    case "gate": {
      if (L.sampleRect) {
        // 견본 문(작게) → 새 문
        frame(FRAMES.gate, L.sampleRect, "sampleGate", cell * 0.08);
        frame(FRAMES.gate, bboxOf(L.cells), "gate");
        const sr = L.sampleRect;
        const ax = (sr.x + sr.w + Math.min(...L.cells.map((c) => c.x))) / 2;
        vec.push(<Path key="sarrow" d={arrowPath(ax, sr.y + sr.h / 2, cell * 0.5, 1)} fill={pmTheme.brass} stroke={pmTheme.brassDeep} strokeWidth={1.5} />);
        break;
      }
      // 성벽: 화살표 돌이 들어갈 자리까지 판 안에
      const content = p.rowShifts ? { ...b, x: b.x - cell * 0.9, w: b.w + cell * 0.9 } : b;
      const fk = SCENE_FRAME[p.scene];
      if (fk) frame(FRAMES[fk], content, "frame");
      const cols = p.layout.kind === "grid" ? p.layout.cols : 4;
      p.rowShifts?.forEach((d, row) => {
        if (!d) return;
        const first = L.cells[row * cols];
        const sz = first.size * 0.72;
        const ax = first.x - first.size * 0.55;
        const ay = first.y + first.size / 2;
        imgs.push({ key: `ar${row}`, source: pmImages.arrowStone, r: { x: ax - sz / 2, y: ay - sz / 2, w: sz, h: sz }, flip: d < 0 });
      });
      if (p.type === "combine")
        for (let row = 0; row < 3; row++) {
          const [a, m, c] = [L.cells[row * 3], L.cells[row * 3 + 1], L.cells[row * 3 + 2]];
          const y = a.y + a.size / 2;
          const px = (a.x + a.size + m.x) / 2;
          const ex = (m.x + m.size + c.x) / 2;
          const k = a.size * 0.15;
          const plus = `M${px - k},${y} H${px + k} M${px},${y - k} V${y + k}`;
          const eq = `M${ex - k},${y - k * 0.45} H${ex + k} M${ex - k},${y + k * 0.45} H${ex + k}`;
          vec.push(
            <G key={`op${row}`}>
              <Path d={plus} stroke={pmTheme.goldLight} strokeWidth={k * 0.75} strokeLinecap="round" />
              <Path d={plus} stroke={pmTheme.brassDeep} strokeWidth={k * 0.45} strokeLinecap="round" />
              <Path d={eq} stroke={pmTheme.goldLight} strokeWidth={k * 0.7} strokeLinecap="round" />
              <Path d={eq} stroke={pmTheme.brassDeep} strokeWidth={k * 0.4} strokeLinecap="round" />
            </G>,
          );
        }
      break;
    }
    case "flower": {
      const xs = L.cells.map((c) => c.x + c.size / 2);
      const ys = L.cells.map((c) => c.y + c.size / 2);
      const fx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const fy = (Math.min(...ys) + Math.max(...ys)) / 2;
      L.cells.forEach((c, i) => {
        const m = center(c);
        const dx = m.x - fx;
        const dy = m.y - fy;
        const dist = Math.hypot(dx, dy) || 1;
        const h = Math.min(c.size * 1.75, dist * 1.45);
        const w = (h * 288) / 320;
        // 꽃잎의 넓은 쪽에 타일이 앉고, 뾰족한 끝은 꽃 가운데를 향한다
        const px = m.x - (dx / dist) * h * 0.08;
        const py = m.y - (dy / dist) * h * 0.08;
        const ang = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        imgs.push({ key: `pe${i}`, source: pmImages.petal, r: { x: px - w / 2, y: py - h / 2, w, h }, rotate: ang });
      });
      const cs = cell * 1.15;
      imgs.push({ key: "center", source: pmImages.flowerCenter, r: { x: fx - cs / 2, y: fy - cs / 2, w: cs, h: cs } });
      break;
    }
    case "garden": {
      L.frames.forEach((f, i) => {
        frame(FRAMES.bed, { x: f.x, y: f.y, w: f.size, h: f.size }, `bed${i}`, 0);
        if (i < 3) {
          const n = L.frames[i + 1];
          vec.push(
            <Path
              key={`ga${i}`}
              d={arrowPath((f.x + f.size + n.x) / 2, f.y + f.size / 2, (n.x - f.x - f.size) * 0.62, 1)}
              fill={pmTheme.woodLight}
              stroke={pmTheme.woodDeep}
              strokeWidth={1.5}
            />,
          );
        }
      });
      break;
    }
  }

  // 나무 트레이
  const t = L.trayRect;
  const tray: Img = { key: "tray", source: pmImages.tray, r: { x: t.x - t.w * 0.03, y: t.y - t.h * 0.05, w: t.w * 1.06, h: t.h * 1.12 } };

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {[...imgs, tray].map((im) => (
        <Image
          key={im.key}
          source={im.source}
          resizeMode="stretch"
          style={{
            position: "absolute",
            left: im.r.x,
            top: im.r.y,
            width: im.r.w,
            height: im.r.h,
            opacity: im.opacity ?? 1,
            transform: [...(im.rotate ? [{ rotate: `${im.rotate}deg` }] : []), ...(im.flip ? [{ scaleX: -1 }] : [])],
          }}
        />
      ))}
      {vec.length > 0 && (
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={pmTheme.wall} />
              <Stop offset="1" stopColor={pmTheme.wallDark} />
            </LinearGradient>
          </Defs>
          {vec}
        </Svg>
      )}
    </View>
  );
});
