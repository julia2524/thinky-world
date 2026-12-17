"""
기본 여우(cl-fox-base)에 맞춘 "입은 모양" 층을 다른 자세의 여우 그림으로 옮긴다.
두 눈 위치로 크기 · 기울기 · 자리를 맞춘다 (모자 · 안경 · 목).

→ assets/menus/pose/<pose>-<itemId>.webp  (그 자세 그림과 같은 크기, 아이템만)
사용: python3 scripts/assets/transfer_wear.py
"""
import os, sys
import numpy as np, cv2
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from fox_eyes import eyes  # noqa: E402

BASE = "assets/menus/cl-fox-base.webp"
OUT = "assets/menus/pose"
# 자세 그림 · 눈 찾기 범위 (눈을 감은 그림은 직접 적은 값)
POSES = {
    "explorer": ("assets/characters/fox-explorer.webp", None),
    "avatar": ("assets/characters/fox-avatar.webp", None),
    "cheer": ("assets/characters/fox-success.webp", [(0.54, 0.333), (0.74, 0.313)]),
    "wrench": ("assets/settings/st-fox-wrench.webp", None),
    "medal": ("assets/menus/ac-fox-medal.webp", None),  # 왼쪽을 봄 → 좌우 뒤집어서
    "gift": ("assets/menus/gf-fox-open.webp", 0.45),
    "codex": ("assets/menus/cx-fox.webp", None),
}
FLIP = {"medal"}  # 기본 여우와 반대쪽을 보는 자세
ITEMS = {
    "hat": ["leafHat", "pirateHat", "flowerCrown", "pithHelmet", "beanie", "wizardHat", "crown", "blockHelmet", "propellerCap"],
    "glasses": ["roundGlasses", "starShades", "heartGlasses", "goggles", "gemGlasses"],
    "neck": ["redScarf", "starCape", "yellowScarf", "bowTie", "flowerLei", "blueprintScarf", "beanNecklace"],
}


def pts(path, spec):
    w, h = Image.open(path).size
    if isinstance(spec, list):
        e = spec
    else:
        e = eyes(path, spec if isinstance(spec, float) else 0.62)
    return np.float32([[x * w, y * h] for x, y in e])


def main(only=None):
    os.makedirs(OUT, exist_ok=True)
    src = pts(BASE, None)
    for pose, (path, spec) in POSES.items():
        if only and pose not in only:
            continue
        dst = pts(path, spec)
        flip = pose in FLIP
        bw = Image.open(BASE).size[0]
        s_pts = np.float32([[bw - x, y] for x, y in src])[::-1] if flip else src
        M, _ = cv2.estimateAffinePartial2D(s_pts, dst)  # 회전 · 크기 · 이동만
        tw, th = Image.open(path).size
        for slot, ids in ITEMS.items():
            for it in ids:
                layer = np.array(Image.open(f"assets/menus/wear-{it}.webp").convert("RGBA"))
                if flip:
                    layer = layer[:, ::-1].copy()
                out = cv2.warpAffine(layer, M, (tw, th), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
                Image.fromarray(out, "RGBA").save(f"{OUT}/{pose}-{it}.webp", "WEBP", quality=86, method=3)
        sc = float(np.hypot(M[0, 0], M[1, 0]))
        print(pose, f"scale {sc:.2f}", "ok")


if __name__ == "__main__":
    main(sys.argv[1:] or None)
