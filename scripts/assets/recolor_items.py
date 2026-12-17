"""아이템 색 바꾼 버전 만들기: 아이콘 · 입은 모양 층 · 자세별 층을 같은 규칙으로 색만 바꾼다.
사용: python3 recolor.py <menus 폴더> <출력 폴더>"""
import sys, os, glob
import numpy as np, cv2
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
ICON = {"leafHat": "it-hats-1", "redScarf": "it-neck-1", "yellowScarf": "it-neck-3", "bowTie": "it-neck-4", "bluePack": "it-bags-2", "starShades": "it-glasses-2"}
RED = [(0, 14), (160, 180)]
# 새 아이템: (원본, 바꿀 색 범위[OpenCV H 0~179], 새 색 H, 채도 배율, 밝기 배율)
VARIANTS = {
    "mapleHat": ("leafHat", [(30, 95)], 15, 1.15, 1.25),
    "blueBandana": ("redScarf", RED, 106, 0.9, 1.0),
    "purpleBandana": ("redScarf", RED, 140, 0.8, 1.0),
    "goldBandana": ("redScarf", RED, 22, 1.0, 1.15),
    "pinkScarf": ("yellowScarf", [(12, 38)], 168, 0.6, 1.05),
    "mintScarf": ("yellowScarf", [(12, 38)], 78, 0.55, 1.0),
    "blueBowTie": ("bowTie", RED, 106, 0.9, 1.0),
    "greenPack": ("bluePack", [(88, 118)], 58, 0.95, 0.95),
    "pinkPack": ("bluePack", [(88, 118)], 168, 0.7, 1.05),
    "blueStarShades": ("starShades", [(12, 38)], 100, 0.9, 1.0),
}

def recolor(im, ranges, hue, smul, vmul):
    a = np.array(im.convert("RGBA")); rgb = a[..., :3]; alpha = a[..., 3]
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.float32)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    m = np.zeros(h.shape, bool)
    for lo, hi in ranges: m |= (h >= lo) & (h < hi)
    m &= (s > 40) & (alpha > 0)
    # 원래 범위 안의 색 차이를 조금 살려 그림자 · 하이라이트 느낌 유지
    lo0, hi0 = ranges[0]
    center = ((lo0 + hi0) / 2) if len(ranges) == 1 else 0
    off = np.where(h > 90, h - 180, h) - (center if center <= 90 else center - 180)
    newh = (hue + off * 0.25) % 180
    h2 = np.where(m, newh, h); s2 = np.where(m, np.clip(s * smul, 0, 255), s); v2 = np.where(m, np.clip(v * vmul, 0, 255), v)
    out = cv2.cvtColor(np.stack([h2, s2, v2], -1).astype(np.uint8), cv2.COLOR_HSV2RGB)
    return Image.fromarray(np.dstack([out, alpha]), "RGBA")

os.makedirs(os.path.join(OUT, "pose"), exist_ok=True)
for new, (base, ranges, hue, smul, vmul) in VARIANTS.items():
    jobs = [(f"{ICON[base]}.webp", f"it-x-{new}.webp"), (f"wear-{base}.webp", f"wear-{new}.webp")]
    jobs += [(os.path.relpath(p, SRC), f"pose/{os.path.basename(p).replace(base, new)}") for p in glob.glob(os.path.join(SRC, "pose", f"*-{base}.webp"))]
    for src, dst in jobs:
        p = os.path.join(SRC, src)
        if not os.path.exists(p): continue
        recolor(Image.open(p), ranges, hue, smul, vmul).save(os.path.join(OUT, dst), "WEBP", quality=90, method=3)
    print(new, len(jobs))
