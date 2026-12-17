"""
메뉴 에셋 다듬기: assets/menus/raw/<name>.webp → assets/menus/<name>.webp

- 가장자리와 이어진 흰 배경을 투명하게 (안쪽의 흰색은 그대로)
- 테두리의 밝은 회색 띠(halo)를 걷어 내고 1px 부드럽게
- 빈 여백 자르기, 최대 크기 맞추기
- 시트(여러 개 한 장)는 덩어리마다 잘라 <name>-1, -2 … (위→아래, 왼→오른)

사용: python3 scripts/assets/cut_menus.py
"""
import os, sys
import numpy as np
import cv2
from PIL import Image

RAW = "assets/menus/raw"
OUT = "assets/menus"

# 이름: (최대 변 길이, 시트로 자를 개수 or 0, 배경 그대로(True))
JOBS = {
    "ac-bg": (1344, 0, True),
    "ac-panel": (900, 0, False),
    "ac-badges": (300, 12, False),
    "ac-fox-medal": (640, 0, False),
    "gf-frame": (1000, 0, False),
    "gf-box-closed": (520, 0, False),
    "gf-fox-open": (640, 0, False),
    "gf-letter": (520, 2, False),
    "cm-acorn": (200, 0, False),
    "cm-acorn-pill": (520, 0, False),
    "cm-lock": (200, 0, False),
    "ac-shelf": (1200, 0, False),
    # 묶음 2
    "cl-bg": (1344, 0, True),
    "cl-pedestal": (700, 0, False),
    "cl-panel": (1000, 0, False),
    "cl-tabs": (300, 2, False),
    "cl-tab-icons": (200, 5, False),
    "cl-tiles": (260, 3, False),
    "cl-check": (160, 0, False),
    "cl-fox-base": (700, 0, False),
    "it-hats": (260, 7, False),
    "it-neck": (260, 5, False),
    "it-bags": (300, 4, False),
    "it-glasses": (300, 4, False),
    "it-home": (300, 8, False),
    # 2차 입고 새 물건 (블록 안전모 · 블록 배낭 · 프로펠러 모자 · 설계도 목도리 · 보석 안경 · 톱니 배낭 · 콩 목걸이 · 콩주머니 가방)
    "it-new": (300, 8, False),
    "sh-bg": (1344, 0, True),
    "sh-stall": (1000, 0, False),
    "sh-raccoon": (600, 0, False),
    "sh-card": (400, 0, False),
    "sh-tag": (360, 0, False),
    "sh-buy": (520, 2, False),
    "sh-owned": (240, 0, False),
    "sh-themes": (260, 3, False),
    # 묶음 3
    "cm-title-ribbon": (700, 0, False),
    "cx-bg": (1344, 0, True),
    "cx-book": (1344, 0, False),
    "cx-card": (520, 0, False),
    "cx-fox": (520, 0, False),
    "cx-frame": (700, 0, False),
    "cx-ribbons": (260, 4, False),
    "cx-slots": (260, 2, False),
    "cx-textbox": (700, 0, False),
}


# 그림별 추가 처리
#   glow : 뒤에 은은한 빛이 있는 그림 → 색이 조금씩 변하는 곳을 따라 배경을 넓힌다 (외곽선에서 멈춤)
#   holes: 안쪽에 갇힌 순백색 구멍(자물쇠 고리 안 등)도 투명하게
EXTRA = {"gf-box-closed": {"glow"}, "cm-lock": {"holes"}, "cl-tabs": {"glow"}, "cl-tiles": {"glow"}, "cl-check": {"glow"}, "it-glasses": {"holes"}, "it-new": {"holes"}, "it-hats": {"holes-small"}, "it-neck": {"holes-small"}, "cl-pedestal": {"glow", "greyshadow"}}


def glow_bg(rgb: np.ndarray) -> np.ndarray:
    h, w = rgb.shape[:2]
    mask = np.zeros((h + 2, w + 2), np.uint8)
    img = rgb.copy()
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        cv2.floodFill(img, mask, seed, (0, 0, 0), (4, 4, 4), (4, 4, 4), 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    return mask[1:-1, 1:-1] > 0


def cut_bg(rgb: np.ndarray, extra=frozenset()) -> np.ndarray:
    """흰 배경(가장자리에서 이어진 것)을 0, 나머지 255 인 alpha"""
    h, w = rgb.shape[:2]
    mn = rgb.min(axis=2).astype(np.int16)
    mx = rgb.max(axis=2).astype(np.int16)
    whiteish = ((mn > 228) & (mx - mn < 26)).astype(np.uint8)
    n, lab = cv2.connectedComponents(whiteish, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    if "glow" in extra:
        bg |= glow_bg(rgb)
    if "greyshadow" in extra:  # 바닥 그림자(회색) 지우기
        bg |= (mx - mn < 28) & (mn > 110)
    if "holes" in extra or "holes-small" in extra:
        min_area = h * w * (0.0006 if "holes-small" in extra else 0.004)
        pure = (((mn > 240) & (mx - mn < 14)) | (("holes-small" in extra) & (mn > 226) & (mx - mn < 30))).astype(np.uint8)
        n2, lab2, st2, _ = cv2.connectedComponentsWithStats(pure, connectivity=4)
        for i in range(1, n2):
            if st2[i][4] > min_area:
                bg |= lab2 == i
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    # halo: 배경에 붙은 밝은 픽셀은 밝기만큼 투명하게
    near = cv2.dilate(bg.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & ~bg
    light = near & (mn > 200)
    alpha[light] = np.clip((255 - mn[light]) * 255 // 55, 0, 255).astype(np.uint8)
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
    alpha[bg] = 0
    return alpha


def trim(rgba: np.ndarray, pad=4) -> np.ndarray:
    ys, xs = np.where(rgba[:, :, 3] > 8)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, rgba.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, rgba.shape[1])
    return rgba[y0:y1, x0:x1]


def save(rgba: np.ndarray, name: str, max_side: int):
    im = Image.fromarray(rgba, "RGBA")
    k = min(1.0, max_side / max(im.size))
    if k < 1:
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(f"{OUT}/{name}.webp", "WEBP", quality=90, method=6)
    print(f"{name}.webp {im.size} ratio {im.width / im.height:.4f}")


def pieces(rgba: np.ndarray, count: int):
    a = (rgba[:, :, 3] > 20).astype(np.uint8)
    a = cv2.dilate(a, np.ones((15, 15), np.uint8))  # 리본처럼 떨어진 조각을 붙인다
    n, lab, stats, _ = cv2.connectedComponentsWithStats(a)
    boxes = sorted([tuple(stats[i][:4]) for i in range(1, n)], key=lambda b: -b[2] * b[3])[:count]
    if len(boxes) != count:
        print("  ! 덩어리 수가 다름:", len(boxes), "/", count)
    rowh = np.median([b[3] for b in boxes])
    boxes.sort(key=lambda b: (round((b[1] + b[3] / 2) / rowh), b[0]))
    for x, y, w, h in boxes:
        yield rgba[y:y + h, x:x + w]


def split_transparent(name: str, count: int, max_side: int):
    """이미 투명 배경인 시트를 덩어리마다 잘라 <name>-1, -2 … (왼→오른)"""
    rgba = np.array(Image.open(f"{RAW}/{name}.webp").convert("RGBA"))
    rgba[rgba[:, :, 3] < 10, 3] = 0
    for i, p in enumerate(pieces(rgba, count), 1):
        save(trim(p), f"{name}-{i}", max_side)


def main(names):
    os.makedirs(OUT, exist_ok=True)
    for name in names:
        src = f"{RAW}/{name}.webp"
        if not os.path.exists(src):
            print("skip", name)
            continue
        max_side, sheet, keep_bg = JOBS[name]
        rgb = np.array(Image.open(src).convert("RGB"))
        if keep_bg:
            save(np.dstack([rgb, np.full(rgb.shape[:2], 255, np.uint8)]), name, max_side)
            continue
        rgba = np.dstack([rgb, cut_bg(rgb, EXTRA.get(name, set()))])
        if sheet:
            for i, p in enumerate(pieces(rgba, sheet), 1):
                save(trim(p), f"{name}-{i}", max_side)
        else:
            save(trim(rgba), name, max_side)


def locked_copies(prefix: str, count: int):
    """잠긴 배지: 은회색으로 바래게 (<name>-N-locked.webp)"""
    for i in range(1, count + 1):
        im = Image.open(f"{OUT}/{prefix}-{i}.webp").convert("RGBA")
        a = np.array(im).astype(np.float32)
        g = a[:, :, :3] @ np.array([0.3, 0.59, 0.11], np.float32)
        g = 120 + (g - 120) * 0.55 + 18  # 대비를 줄이고 살짝 밝게
        out = np.dstack([g * 0.97, g * 0.99, g * 1.03, a[:, :, 3]]).clip(0, 255).astype(np.uint8)
        Image.fromarray(out, "RGBA").save(f"{OUT}/{prefix}-{i}-locked.webp", "WEBP", quality=90, method=6)
    print(f"{prefix}-1..{count}-locked.webp")


# 섬 친구 (투명 배경 시트, 2마리씩)
FRIEND_SHEETS = ["fr-blockBuilder", "fr-rotateLab", "fr-secretArchitect", "fr-patternMachine", "fr-balanceLab"]


if __name__ == "__main__":
    if sys.argv[1:] == ["friends"]:
        for n in FRIEND_SHEETS:
            split_transparent(n, 2, 360)
        sys.exit(0)
    main(sys.argv[1:] or list(JOBS))
    if not sys.argv[1:] or "ac-badges" in sys.argv[1:]:
        locked_copies("ac-badges", 12)
