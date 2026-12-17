"""사용: python3 add_keys.py <모듈이름> "<주석>"  (모듈에 KEYS, TR 가 있어야 함) → locales/menus/*.ts 에 키 추가"""
import sys, os, json, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
mod = importlib.import_module(sys.argv[1]); comment = sys.argv[2]
D = os.path.expanduser('~/mnt/thinky-world/src/i18n/locales/menus')
assert len(mod.TR) == 38, len(mod.TR)
for code, vals in mod.TR.items():
    assert len(vals) == len(mod.KEYS), code
    f = os.path.join(D, f'{code}.ts'); s = open(f).read()
    assert f'"{mod.KEYS[0]}"' not in s, (code, 'already')
    end = '} as const;' if code == 'ko' else '};'
    i = s.rindex(end); pre = s[:i].rstrip()
    if not pre.endswith(','): pre += ','
    body = ''.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n' for k, v in zip(mod.KEYS, vals))
    s = pre + f'\n  // {comment}\n' + body + s[i:]
    open(f, 'w').write(s)
print('added', len(mod.KEYS), 'keys x', len(mod.TR))
