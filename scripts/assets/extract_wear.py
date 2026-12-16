"""
"입은 모양" 층 만들기: 기본 여우(cl-fox-base)와 "그 옷을 입은 여우"를 비교해서 옷 부분만 남긴다.

  assets/menus/raw/cl-fox-base.webp       (기본 여우 원본, 1024×1024)
  assets/menus/raw/wear-<itemId>.webp     (같은 그림에 옷만 더한 것)
→ assets/menus/wear-<itemId>.webp         (cl-fox-base.webp 와 같은 크기 · 같은 자리, 옷만 있고 나머지는 투명)

사용: python3 scripts/assets/extract_wear.py redScarf brownPack …   (인자 없으면 raw/wear-*.webp 전부)
"""
import glob, os, sys
import numpy as np
import cv2
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
import cut_menus as C  # noqa: E402

RAW = "assets/menus/raw"
OUT = "assets/menus"


def base_box():
    """cl-fox-base 를 다듬을 때 쓴 자르기 상자 · 최종 크기"""
    rgb = np.array(Image.open(f"{RAW}/cl-fox-base.webp").convert("RGB"))
    a = C.cut_bg(rgb)
    ys, xs = np.where(a > 8)
    pad = 4
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, a.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, a.shape[1])
    final = Image.open(f"{OUT}/cl-fox-base.webp").size
    return rgb, (x0, y0, x1, y1), final


def align(base: np.ndarray, worn: np.ndarray) -> np.ndarray:
    """새 그림이 조금 밀려 있으면 맞춘다 (평행 이동만)"""
    if worn.shape != base.shape:
        worn = cv2.resize(worn, (base.shape[1], base.shape[0]), interpolation=cv2.INTER_AREA)
    g1 = np.float32(cv2.cvtColor(base, cv2.COLOR_RGB2GRAY))
    g2 = np.float32(cv2.cvtColor(worn, cv2.COLOR_RGB2GRAY))
    (dx, dy), resp = cv2.phaseCorrelate(g1, g2)
    if abs(dx) > 0.5 or abs(dy) > 0.5:
        M = np.float32([[1, 0, -dx], [0, 1, -dy]])
        worn = cv2.warpAffine(worn, M, (base.shape[1], base.shape[0]), borderValue=(255, 255, 255))
    print(f"  shift dx={dx:.1f} dy={dy:.1f} (match {resp:.2f})")
    return worn


def extract(item: str, base, box, final):
    worn = np.array(Image.open(f"{RAW}/wear-{item}.webp").convert("RGB"))
    worn = align(base, worn)
    # 색 차이가 큰 곳 = 옷
    diff = np.sqrt(((worn.astype(np.int32) - base.astype(np.int32)) ** 2).sum(axis=2))
    mask = (diff > 48).astype(np.uint8)
    mask &= (C.cut_bg(worn) > 0).astype(np.uint8)  # 흰 배경은 빼고
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask)
    keep = np.zeros_like(mask)
    for i in range(1, n):
        if st[i][4] > 600:  # 자잘한 차이(털 결 등)는 버림
            keep[lab == i] = 1
    keep = cv2.dilate(keep, np.ones((3, 3), np.uint8))
    alpha = cv2.GaussianBlur(keep * 255, (5, 5), 0)
    rgba = np.dstack([worn, alpha]).astype(np.uint8)
    x0, y0, x1, y1 = box
    im = Image.fromarray(rgba[y0:y1, x0:x1], "RGBA").resize(final, Image.LANCZOS)
    im.save(f"{OUT}/wear-{item}.webp", "WEBP", quality=90, method=6)
    print(f"wear-{item}.webp {im.size} 옷 픽셀 {int(keep.sum())}")


if __name__ == "__main__":
    base, box, final = base_box()
    items = sys.argv[1:] or [os.path.basename(p)[5:-5] for p in glob.glob(f"{RAW}/wear-*.webp")]
    for it in items:
        extract(it, base, box, final)
