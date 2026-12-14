/**
 * Rotate Lab 사물 이미지 검수 스크립트
 *
 *   node scripts/rotate-lab/checkImages.mjs
 *
 * assets/rotateLab/objects/<사물 이름>/ 폴더마다
 *   target.png   기준 그림 (정답은 이 그림을 코드로 돌려서 만든다)
 *   wrong-1.png  오답
 *   wrong-2.png  오답
 *   wrong-3.png  오답
 * 을 넣고 실행하면:
 *   1) 투명 배경을 뺀 실루엣으로 "정답이 2개가 되지 않는지 · 거울상이 아닌지 · 기준 그림이 회전 대칭이 아닌지 ·
 *      오답끼리 같지 않은지 · 너무 쉽지 않은지 · 규격(정사각형/투명/가운데 정렬)"을 검사하고
 *   2) 게임이 읽는 목록 파일  src/features/rotateLab/stages/objectAssets.generated.ts  를 만들고
 *   3) 눈으로 확인할 검수 시트  scripts/rotate-lab/report/index.html  을 만든다.
 *      (기준 그림과 오답을 가장 비슷하게 겹친 모습: 회색 = 같음, 파랑 = 기준에만 있음, 빨강 = 오답에만 있음)
 *
 * 검사를 통과한(실패 0개) 사물만 게임에서 쓰인다. 경고는 사용은 되지만 확인해 보라는 뜻.
 * PNG 읽기는 expo 와 함께 설치된 pngjs 를 사용한다. (없으면: npm i -D pngjs)
 */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { PNG } = require("pngjs");

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OBJECTS_DIR = join(ROOT, "assets", "rotateLab", "objects");
const OUT_TS = join(ROOT, "src", "features", "rotateLab", "stages", "objectAssets.generated.ts");
const REPORT_DIR = join(ROOT, "scripts", "rotate-lab", "report");

/* ───────── 기준 숫자 (실제 이미지로 테스트하며 조정) ───────── */
const T = {
  /** 비교용 격자 크기 */
  grid: 128,
  /** 오답이 기준의 회전형과 이만큼 이상 겹치면 "돌리면 같아 보임" → 실패 */
  sameFail: 0.93,
  /** 오답이 기준의 거울상과 이만큼 이상 겹치면 "거울상" → 실패 */
  mirrorFail: 0.93,
  /** 오답이 기준과 이만큼도 안 겹치면 "한눈에 걸러짐" → 경고 */
  tooEasyWarn: 0.6,
  /** 기준 그림을 90/180/270° 돌려 자기 자신과 이만큼 겹치면 → 실패 (돌려도 같아 보여 방향을 알 수 없음) */
  symmetryFail: 0.9,
  symmetryWarn: 0.8,
  /** 오답끼리 이만큼 겹치면 → 실패 (사실상 같은 오답) */
  wrongPairFail: 0.95,
  /** 사물 무게중심이 캔버스 가운데에서 한 변의 이 비율 이상 벗어나면 → 경고 (돌릴 때 흔들려 보임) */
  centerWarn: 0.05,
  /** 사물이 캔버스에서 차지하는 크기(긴 변) 권장 범위 */
  fillMin: 0.6,
  fillMax: 0.92,
};

const FILES = ["target.png", "wrong-1.png", "wrong-2.png", "wrong-3.png"];

/* ───────── 이미지 → 실루엣 ───────── */
function loadPng(path) {
  return PNG.sync.read(readFileSync(path));
}

/** 정사각형 캔버스 기준 grid×grid 실루엣 (불투명 비율 0.5 이상이면 1) */
function toMask(png, n) {
  const size = Math.max(png.width, png.height);
  const ox = (size - png.width) / 2;
  const oy = (size - png.height) / 2;
  const sum = new Float64Array(n * n);
  const cnt = new Float64Array(n * n);
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++) {
      const gx = Math.min(n - 1, Math.floor(((x + ox) / size) * n));
      const gy = Math.min(n - 1, Math.floor(((y + oy) / size) * n));
      const a = png.data[(y * png.width + x) * 4 + 3] / 255;
      sum[gy * n + gx] += a;
      cnt[gy * n + gx] += 1;
    }
  const m = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) m[i] = cnt[i] && sum[i] / cnt[i] >= 0.5 ? 1 : 0;
  return m;
}

const rot90 = (m, n) => {
  const r = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) r[x * n + (n - 1 - y)] = m[y * n + x];
  return r;
};
const rot = (m, n, k) => {
  let r = m;
  for (let i = 0; i < ((k % 4) + 4) % 4; i++) r = rot90(r, n);
  return r;
};
const flipH = (m, n) => {
  const r = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) r[y * n + (n - 1 - x)] = m[y * n + x];
  return r;
};
function centroid(m, n) {
  let sx = 0;
  let sy = 0;
  let c = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y * n + x]) (sx += x), (sy += y), c++;
  return c ? { x: sx / c, y: sy / c, area: c } : { x: n / 2, y: n / 2, area: 0 };
}

/** 무게중심을 맞춘 뒤의 겹침 정도 (IoU 0~1) */
function iou(a, b, n) {
  const ca = centroid(a, n);
  const cb = centroid(b, n);
  const dx = Math.round(ca.x - cb.x);
  const dy = Math.round(ca.y - cb.y);
  let inter = 0;
  let uni = 0;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const va = a[y * n + x];
      const bx = x - dx;
      const by = y - dy;
      const vb = bx >= 0 && by >= 0 && bx < n && by < n ? b[by * n + bx] : 0;
      if (va && vb) inter++;
      if (va || vb) uni++;
    }
  return { value: uni ? inter / uni : 0, dx, dy };
}

/** b 를 a 의 네 방향 중 가장 잘 맞는 방향과 비교 */
function bestRotationMatch(a, b, n) {
  let best = { value: -1, k: 0, dx: 0, dy: 0 };
  for (let k = 0; k < 4; k++) {
    const r = iou(rot(a, n, k), b, n);
    if (r.value > best.value) best = { ...r, k };
  }
  return best;
}

/** 규격: 정사각형 · 투명 배경 · 가운데 정렬 · 여백 */
function checkFormat(png) {
  const issues = [];
  if (png.width !== png.height) issues.push(`정사각형이 아님 (${png.width}×${png.height})`);
  const w = png.width;
  const h = png.height;
  const alphaAt = (x, y) => png.data[(y * w + x) * 4 + 3];
  const corners = [alphaAt(0, 0), alphaAt(w - 1, 0), alphaAt(0, h - 1), alphaAt(w - 1, h - 1)];
  if (corners.some((a) => a > 10)) issues.push("배경이 투명하지 않음 (모서리가 불투명)");
  let minX = w, minY = h, maxX = -1, maxY = -1, sx = 0, sy = 0, c = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (alphaAt(x, y) > 128) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        sx += x;
        sy += y;
        c++;
      }
  if (!c) return { issues: [...issues, "그림이 비어 있음"], fill: 0 };
  const size = Math.max(w, h);
  const fill = Math.max(maxX - minX + 1, maxY - minY + 1) / size;
  const off = Math.hypot(sx / c - w / 2, sy / c - h / 2) / size;
  if (off > T.centerWarn) issues.push(`사물이 가운데에서 ${(off * 100).toFixed(0)}% 벗어남 (돌릴 때 흔들려 보임)`);
  if (fill < T.fillMin) issues.push(`사물이 작음 (캔버스의 ${(fill * 100).toFixed(0)}%)`);
  if (fill > T.fillMax) issues.push(`사물이 캔버스에 너무 꽉 참 (${(fill * 100).toFixed(0)}%) — 돌리면 잘릴 수 있음`);
  return { issues, fill };
}

/* ───────── 차이 그림 (검수 시트용) ───────── */
function diffPng(a, b, n, match, scale = 3) {
  const ra = rot(a, n, match.k);
  const png = new PNG({ width: n * scale, height: n * scale });
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const va = ra[y * n + x];
      const bx = x - match.dx;
      const by = y - match.dy;
      const vb = bx >= 0 && by >= 0 && bx < n && by < n ? b[by * n + bx] : 0;
      const [r, g, bl] = va && vb ? [190, 190, 190] : va ? [60, 120, 230] : vb ? [230, 70, 60] : [255, 255, 255];
      for (let yy = 0; yy < scale; yy++)
        for (let xx = 0; xx < scale; xx++) {
          const i = ((y * scale + yy) * n * scale + (x * scale + xx)) * 4;
          png.data[i] = r;
          png.data[i + 1] = g;
          png.data[i + 2] = bl;
          png.data[i + 3] = 255;
        }
    }
  return PNG.sync.write(png);
}

/* ───────── 실행 ───────── */
const n = T.grid;
const pct = (v) => `${Math.round(v * 100)}%`;
const results = [];

const objects = existsSync(OBJECTS_DIR)
  ? readdirSync(OBJECTS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
  : [];

if (objects.length === 0) console.log(`사물 폴더가 없습니다: ${relative(ROOT, OBJECTS_DIR)}/<사물 이름>/target.png …`);
mkdirSync(REPORT_DIR, { recursive: true });

for (const id of objects) {
  const dir = join(OBJECTS_DIR, id);
  const fails = [];
  const warns = [];
  const missing = FILES.filter((f) => !existsSync(join(dir, f)));
  if (missing.length) {
    results.push({ id, passed: false, fails: [`파일 없음: ${missing.join(", ")}`], warns, similarity: [] });
    continue;
  }

  const pngs = FILES.map((f) => loadPng(join(dir, f)));
  const sizes = new Set(pngs.map((p) => `${p.width}×${p.height}`));
  if (sizes.size > 1) warns.push(`이미지 크기가 서로 다름 (${[...sizes].join(", ")})`);
  pngs.forEach((p, i) =>
    checkFormat(p).issues.forEach((m) =>
      // 투명하지 않은 배경 · 빈 그림은 게임에 그대로 쓸 수 없으므로 실패, 나머지 규격 문제는 경고
      (m.startsWith("배경이 투명하지 않음") || m === "그림이 비어 있음" ? fails : warns).push(`${FILES[i]}: ${m}`),
    ),
  );

  const [tm, ...wm] = pngs.map((p) => toMask(p, n));

  // 기준 그림의 회전 대칭
  const selfSym = Math.max(...[1, 2, 3].map((k) => iou(tm, rot(tm, n, k), n).value));
  if (selfSym >= T.symmetryFail) fails.push(`기준 그림이 돌려도 거의 같음 (${pct(selfSym)}) — 방향을 알아볼 수 없음`);
  else if (selfSym >= T.symmetryWarn) warns.push(`기준 그림이 돌렸을 때 꽤 비슷함 (${pct(selfSym)})`);

  const mirrored = flipH(tm, n);
  const similarity = [];
  wm.forEach((w, i) => {
    const name = FILES[i + 1];
    const same = bestRotationMatch(tm, w, n);
    const mir = bestRotationMatch(mirrored, w, n);
    similarity.push(Math.round(same.value * 1000) / 1000);
    if (same.value >= T.sameFail) fails.push(`${name}: 기준 그림을 돌린 모양과 거의 같음 (${pct(same.value)}) — 정답이 2개가 될 수 있음`);
    if (mir.value >= T.mirrorFail && mir.value > same.value) fails.push(`${name}: 기준 그림의 거울상과 거의 같음 (${pct(mir.value)}) — 거울상은 쓰지 않기로 함`);
    if (same.value < T.tooEasyWarn) warns.push(`${name}: 기준 그림과 많이 다름 (${pct(same.value)}) — 한눈에 걸러질 수 있음`);
    writeFileSync(join(REPORT_DIR, `${id}-${name.replace(".png", "")}-diff.png`), diffPng(tm, w, n, same));
  });

  for (let i = 0; i < wm.length; i++)
    for (let j = i + 1; j < wm.length; j++) {
      const v = bestRotationMatch(wm[i], wm[j], n).value;
      if (v >= T.wrongPairFail) fails.push(`${FILES[i + 1]} 와 ${FILES[j + 1]} 가 거의 같음 (${pct(v)})`);
    }

  results.push({ id, passed: fails.length === 0, fails, warns, similarity, selfSym });
}

/* 콘솔 보고 */
for (const r of results) {
  console.log(`\n${r.passed ? "✅" : "❌"} ${r.id}  ${r.similarity.length ? `오답 닮음 ${r.similarity.map(pct).join(" / ")}` : ""}`);
  r.fails.forEach((m) => console.log(`   ✗ ${m}`));
  r.warns.forEach((m) => console.log(`   △ ${m}`));
}
const passed = results.filter((r) => r.passed);
if (passed.length > 1) {
  const order = passed
    .map((r) => ({ id: r.id, avg: r.similarity.reduce((a, b) => a + b, 0) / r.similarity.length }))
    .sort((a, b) => a.avg - b.avg);
  console.log(`\n레벨 순서 추천 (오답이 덜 닮은 쉬운 사물부터): ${order.map((o) => `${o.id}(${pct(o.avg)})`).join(" → ")}`);
}

/* 게임용 목록 파일 */
const rel = (id, f) => `../../../../assets/rotateLab/objects/${id}/${f}`;
const entries = results
  .filter((r) => r.passed)
  .map(
    (r) => `  ${JSON.stringify(r.id)}: {
    target: require(${JSON.stringify(rel(r.id, "target.png"))}),
    wrong: [
      require(${JSON.stringify(rel(r.id, "wrong-1.png"))}),
      require(${JSON.stringify(rel(r.id, "wrong-2.png"))}),
      require(${JSON.stringify(rel(r.id, "wrong-3.png"))}),
    ],
    similarity: [${r.similarity.join(", ")}],
  },`,
  )
  .join("\n");
writeFileSync(
  OUT_TS,
  `/* 자동 생성 파일 — 직접 고치지 마세요. node scripts/rotate-lab/checkImages.mjs 로 다시 만듭니다. */
import type { ImageSourcePropType } from "react-native";

export type ObjectAsset = {
  target: ImageSourcePropType;
  wrong: [ImageSourcePropType, ImageSourcePropType, ImageSourcePropType];
  /** 오답별로 기준 그림(회전)과 겹치는 정도 0~1 — 힌트에서 덜 닮은 오답부터 치울 때 사용 */
  similarity: [number, number, number];
};

/** 검수를 통과한 사물만 들어 있음 */
export const OBJECT_ASSETS: Record<string, ObjectAsset> = {
${entries}
};
`,
);

/* 검수 시트 */
const img = (p) => relative(REPORT_DIR, p).split("\\").join("/");
const html = `<!doctype html><meta charset="utf-8"><title>Rotate Lab 이미지 검수</title>
<style>body{font-family:sans-serif;margin:24px;background:#faf6ee;color:#3a2a1c}h2{margin:28px 0 6px}
.row{display:flex;gap:12px;flex-wrap:wrap}.c{background:#fff;border:1px solid #ddd;border-radius:8px;padding:8px;text-align:center;font-size:12px}
.c img{width:150px;height:150px;object-fit:contain;display:block;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/16px 16px}
.f{color:#c0392b}.w{color:#b9770e}.ok{color:#1e8449}</style>
<h1>Rotate Lab 이미지 검수</h1><p>차이 그림: <b style="color:#999">회색</b> 같음 · <b style="color:#3c78e6">파랑</b> 기준에만 있음 · <b style="color:#e6463c">빨강</b> 오답에만 있음 (가장 비슷한 방향으로 겹친 모습)</p>
${results
  .map(
    (r) => `<h2>${r.passed ? "✅" : "❌"} ${r.id}</h2>
${r.fails.map((m) => `<div class="f">✗ ${m}</div>`).join("")}${r.warns.map((m) => `<div class="w">△ ${m}</div>`).join("")}
${r.passed && !r.warns.length ? '<div class="ok">문제 없음</div>' : ""}
<div class="row">
<div class="c"><img src="${img(join(OBJECTS_DIR, r.id, "target.png"))}">기준</div>
${[1, 2, 3]
  .map(
    (i) => `<div class="c"><img src="${img(join(OBJECTS_DIR, r.id, `wrong-${i}.png`))}">오답 ${i} · 닮음 ${r.similarity[i - 1] !== undefined ? pct(r.similarity[i - 1]) : "-"}</div>
<div class="c"><img src="${r.id}-wrong-${i}-diff.png">차이 ${i}</div>`,
  )
  .join("")}
</div>`,
  )
  .join("")}`;
writeFileSync(join(REPORT_DIR, "index.html"), html);

console.log(`\n통과 ${passed.length} / ${results.length}개 사물`);
console.log(`목록 파일: ${relative(ROOT, OUT_TS)}`);
console.log(`검수 시트: ${relative(ROOT, join(REPORT_DIR, "index.html"))}`);
process.exit(results.some((r) => !r.passed) ? 1 : 0);
