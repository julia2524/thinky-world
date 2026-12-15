import type { PatternPuzzle } from "../types/patternMachine.types";
import { FRAMES, SCENE_FRAME, type FrameImage } from "../theme/patternMachineAssets";

export type Box = { x: number; y: number; size: number };
export type Rect = { x: number; y: number; w: number; h: number };

export type BoardLayout = {
  /** 판의 칸 (왼쪽 위 + 한 변) */
  cells: Box[];
  /** build: 견본 칸 */
  sample: Box[];
  sampleRect: Rect | null;
  /** scene: 정원 장면 4개 (마지막이 비어 있는 자리) */
  frames: Box[];
  /** 판 전체 (장면 배경을 그릴 범위) */
  board: Rect;
  tray: Box[];
  trayRect: Rect;
  /** 라운드 점의 가운데 y */
  dotsY: number;
  dot: number;
  cx: number;
};

const bbox = (bs: Box[]): Rect => {
  const x = Math.min(...bs.map((b) => b.x));
  const y = Math.min(...bs.map((b) => b.y));
  const r = Math.max(...bs.map((b) => b.x + b.size));
  const btm = Math.max(...bs.map((b) => b.y + b.size));
  return { x, y, w: r - x, h: btm - y };
};

/** 칸 n개를 가로로 (가운데 cx, 세로 가운데 cy) */
function rowBoxes(n: number, cell: number, gap: number, cx: number, cy: number, zigzag = 0): Box[] {
  const total = n * cell + (n - 1) * gap;
  return [...Array(n).keys()].map((i) => ({
    x: cx - total / 2 + i * (cell + gap),
    y: cy - cell / 2 + (zigzag ? (i % 2 ? -zigzag : zigzag) : 0),
    size: cell,
  }));
}

function gridBoxes(rows: number, cols: number, cell: number, gapX: number, gapY: number, cx: number, cy: number): Box[] {
  const w = cols * cell + (cols - 1) * gapX;
  const h = rows * cell + (rows - 1) * gapY;
  const out: Box[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) out.push({ x: cx - w / 2 + c * (cell + gapX), y: cy - h / 2 + r * (cell + gapY), size: cell });
  return out;
}

/**
 * 화면 배치: 위에 라운드 점, 가운데 장면 판, 아래 조각 트레이.
 * centerShift: 화면 제목과 같은 세로선에 맞추기 위해 옮길 양
 */
export function layoutRound(p: PatternPuzzle, W: number, H: number, s: number, centerShift: number): BoardLayout {
  const pad = 8 * s;
  const dot = 10 * s;
  const dotsY = pad + dot / 2;
  const trayN = p.tray.length;
  const garden = p.mode === "scene";
  const traySize = Math.floor(Math.min(H * (garden ? 0.26 : 0.2), garden ? 96 * s : 76 * s, (W - pad * 2) / (trayN * 1.28)));
  const trayGap = traySize * 0.28;
  const trayRect: Rect = {
    x: 0,
    y: H - pad - traySize - traySize * 0.18,
    w: 0,
    h: traySize * 1.36,
  };
  const cx = Math.min(Math.max(W / 2 + centerShift, W * 0.3), W * 0.7);

  const top = dotsY + dot;
  const bottom = trayRect.y - 10 * s;
  const bw = W - pad * 2;
  const bh = bottom - top;
  const cy = top + bh / 2;
  // 징검다리: 배경의 강(화면 아래쪽 가운데 띠) 위에 돌이 서도록 줄을 조금 내린다
  const river = p.scene === "stones" || p.scene === "pairs";
  const riverY = top + bh * 0.64;

  let cells: Box[] = [];
  let sample: Box[] = [];
  let frames: Box[] = [];
  const L = p.layout;

  if (garden) {
    const f = Math.min(bw / (4 + 3 * 0.5), bh * 0.8, 130 * s);
    frames = rowBoxes(4, f, f * 0.5, cx, cy);
  } else if (p.sample) {
    if (L.kind === "grid") {
      // 왼쪽 작은 견본 문, 오른쪽 새 문
      // 두 문 모두 판 그림(테두리 포함)이 화면에 들어가고, 판끼리 겹치지 않게
      const f = FRAMES.gate;
      const fk = 1 / (f.inner[3] - f.inner[1]);
      const unit = 3.2 + FRAME_PAD * 2; // 격자 + 여백 (칸 단위)
      const cell = Math.min((bh + 14 * s) / (unit * fk), bw / (unit * fk * 1.62 + 0.5), 66 * s);
      const sc = cell * 0.62;
      const gw = cell * 3.2;
      const sw = sc * 3.2;
      const gap = (cell + sc) * unit * (fk - 1) * 0.5 + cell * 0.5;
      const total = sw + gap + gw;
      sample = gridBoxes(3, 3, sc, sc * 0.1, sc * 0.1, cx - total / 2 + sw / 2, cy);
      cells = gridBoxes(3, 3, cell, cell * 0.1, cell * 0.1, cx + total / 2 - gw / 2, cy);
    } else {
      const n = L.kind === "row" ? L.n : 5;
      const cell = Math.min(bw / (6 * 1.3), bh * 0.42, 72 * s);
      const sc = cell * 0.62;
      sample = rowBoxes(5, sc, sc * 0.22, cx, top + sc / 2 + 6 * s);
      cells = rowBoxes(n, cell, cell * 0.3, cx, bottom - cell / 2 - bh * 0.08, cell * 0.06);
    }
  } else if (L.kind === "row") {
    const cell = Math.min(bw / (L.n * 1.28), bh * (river ? 0.4 : 0.5), 78 * s);
    cells = rowBoxes(L.n, cell, cell * 0.28, cx, river ? riverY : cy, cell * 0.08);
  } else if (L.kind === "pairs") {
    // 짝 안의 두 돌은 받침이 겹치지 않을 만큼 띄우고(사이는 짝 다리가 잇는다), 짝끼리는 더 띄운다
    const inner = 2.0; // 짝 안 두 돌의 가운데 사이 (칸 단위) — 사이에 짝 다리가 보일 만큼
    const between = 1.25; // 짝과 짝 사이 (짝 안보다 넓게 → 둘씩 묶여 보임)
    const cell = Math.min(bw / (L.pairs * (1 + inner) + (L.pairs - 1) * between), bh * 0.4, 74 * s);
    const y = river ? riverY : cy;
    const groups = rowBoxes(L.pairs, cell * (1 + inner), cell * between, cx, y);
    cells = groups.flatMap((g) => [
      { x: g.x, y: y - cell / 2, size: cell },
      { x: g.x + cell * inner, y: y - cell / 2, size: cell },
    ]);
  } else if (L.kind === "ring") {
    // 꽃잎끼리 겹치지 않을 만큼: 둘레 칸 사이가 칸 크기의 1.3배 이상
    const span = Math.min(bh, bw);
    const cell = Math.min(span * 0.3, 66 * s, (Math.PI * span) / L.n / (1.3 + Math.PI / L.n));
    const R = span / 2 - cell / 2;
    cells = [...Array(L.n).keys()].map((i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / L.n;
      return { x: cx + R * Math.cos(a) - cell / 2, y: cy + R * Math.sin(a) - cell / 2, size: cell };
    });
  } else {
    const { rows, cols } = L;
    const combineGap = p.type === "combine" ? 0.55 : 0.1;
    const arrowRoom = p.rowShifts ? 0.9 : 0;
    const gridH = rows + (rows - 1) * 0.1; // 칸 크기 단위
    const gridW = cols + (cols - 1) * combineGap + arrowRoom;
    let cell = Math.min(bh / gridH * 0.94, bw / gridW * 0.94, (rows >= 4 ? 60 : 72) * s);
    // 판 그림이 있으면 테두리까지 화면에 들어가도록 칸을 줄인다
    const fk = SCENE_FRAME[p.scene];
    if (fk) {
      const f = FRAMES[fk];
      const fy = 1 / (f.inner[3] - f.inner[1]);
      const fx = 1 / (f.inner[2] - f.inner[0]);
      cell = Math.min(cell, (bh + 14 * s) / ((gridH + FRAME_PAD * 2) * fy), bw / ((gridW + FRAME_PAD * 2) * fx));
    }
    cells = gridBoxes(rows, cols, cell, cell * combineGap, cell * 0.1, cx + (arrowRoom * cell) / 2, cy);
  }

  const all = [...cells, ...sample, ...frames];
  const board = bbox(all);
  const tray = rowBoxes(trayN, traySize, trayGap, cx, trayRect.y + trayRect.h / 2);
  const tr = bbox(tray);
  trayRect.x = tr.x - traySize * 0.2;
  trayRect.w = tr.w + traySize * 0.4;

  return {
    cells,
    sample,
    sampleRect: sample.length ? bbox(sample) : null,
    frames,
    board,
    tray,
    trayRect,
    dotsY,
    dot,
    cx,
  };
}

/** 판 그림 안쪽 영역과 칸 사이 여백 (칸 크기 단위) */
export const FRAME_PAD = 0.14;

/**
 * 판 그림을 놓을 자리: 그림의 안쪽 영역(inner)이 content 를 감싸도록 비율을 지켜 키운다.
 * content 가운데에 안쪽 영역 가운데를 맞춘다.
 */
export function frameRect(f: FrameImage, content: Rect): Rect {
  const [x0, y0, x1, y1] = f.inner;
  const k = Math.max(content.w / ((x1 - x0) * f.w), content.h / ((y1 - y0) * f.h));
  const w = f.w * k;
  const h = f.h * k;
  const cx = content.x + content.w / 2;
  const cy = content.y + content.h / 2;
  return { x: cx - ((x0 + x1) / 2) * w, y: cy - ((y0 + y1) / 2) * h, w, h };
}

/** 점에서 가장 가까운 칸 (반경 안) */
export function nearestBox(boxes: Box[], x: number, y: number, candidates: number[], reach = 0.85): number | null {
  let best: number | null = null;
  let bestD = Infinity;
  for (const i of candidates) {
    const b = boxes[i];
    if (!b) continue;
    const dx = x - (b.x + b.size / 2);
    const dy = y - (b.y + b.size / 2);
    const d = Math.hypot(dx, dy);
    if (d < b.size * reach && d < bestD) {
      best = i;
      bestD = d;
    }
  }
  return best;
}
