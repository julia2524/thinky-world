"""여우 그림마다 두 눈(눈동자) 가운데를 찾는다 → 모자 · 안경 옮겨 씌우기 기준점"""
import numpy as np, cv2
from PIL import Image

def eyes(path, ylim=0.62):
    a = np.array(Image.open(path).convert("RGBA")).astype(int)
    h, w = a.shape[:2]
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    dark = ((r < 90) & (g < 70) & (b < 60) & (al > 200)).astype(np.uint8)
    dark[int(h * ylim):] = 0
    n, lab, st, cen = cv2.connectedComponentsWithStats(dark)
    cands = []
    for i in range(1, n):
        x, y, ww, hh, area = st[i]
        if area < w * h * 0.0006 or area > w * h * 0.02:
            continue
        ratio = hh / max(ww, 1)
        if 0.8 < ratio < 2.2:  # 세로로 긴 동그란 눈
            cands.append((area, cen[i][0], cen[i][1]))
    cands.sort(reverse=True)
    best = None
    for i in range(len(cands)):
        for j in range(i + 1, len(cands)):
            (a1, x1, y1), (a2, x2, y2) = cands[i], cands[j]
            if abs(y1 - y2) < h * 0.06 and w * 0.08 < abs(x1 - x2) < w * 0.45 and min(a1, a2) / max(a1, a2) > 0.35:
                sc = a1 + a2
                if best is None or sc > best[0]:
                    best = (sc, sorted([(x1 / w, y1 / h), (x2 / w, y2 / h)]))
    return best[1] if best else None

POSES = {
    "base": "assets/menus/cl-fox-base.webp",
    "explorer": "assets/characters/fox-explorer.webp",
    "avatar": "assets/characters/fox-avatar.webp",
    "cheer": "assets/characters/fox-success.webp",
    "wrench": "assets/settings/st-fox-wrench.webp",
    "medal": "assets/menus/ac-fox-medal.webp",
    "gift": "assets/menus/gf-fox-open.webp",
    "codex": "assets/menus/cx-fox.webp",
}

if __name__ == "__main__":
    for k, p in POSES.items():
        e = eyes(p)
        print(k, Image.open(p).size, [(round(x, 3), round(y, 3)) for x, y in e] if e else None)
