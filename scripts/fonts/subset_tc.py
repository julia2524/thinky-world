"""번체 · 광둥어 문장에 쓰는 글자만 남긴 Chiron GoRound TC 부분 글꼴을 다시 만든다.

사용: python3 scripts/fonts/subset_tc.py <원본 ChironGoRoundTC_700Bold.ttf>
필요: pip install fonttools
"""
import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
LOCALES = ROOT / "src" / "i18n" / "locales"
OUT = ROOT / "assets" / "fonts" / "ChironGoRoundTC-Bold-subset.ttf"


def strings(code: str) -> str:
    """기본 글자 + 메뉴 글자 (locales/<code>.ts, locales/menus/<code>.ts)"""
    out = ""
    for path in (LOCALES / f"{code}.ts", LOCALES / "menus" / f"{code}.ts"):
        if not path.exists():
            continue
        src = path.read_text(encoding="utf8")
        vals = re.findall(r'^\s*"[\w.\-]+":\s*"((?:[^"\\]|\\.)*)"', src, re.M)
        out += "".join(vals).replace("\\n", "")
    return out


chars = set(strings("zh-Hant") + strings("yue") + "繁體中文粵語")
chars |= {chr(c) for c in range(0x20, 0x7F)}
chars |= set("，。！？：；、（）「」…·×／～——“”")

font = TTFont(sys.argv[1])
opts = subset.Options()
opts.layout_features = ["*"]
opts.name_IDs = ["*"]
opts.notdef_outline = True
sub = subset.Subsetter(opts)
sub.populate(text="".join(chars))
sub.subset(font)
font.save(OUT)
print(f"{len(chars)} chars -> {OUT}")
