import json,sys,os
exec(open(sys.argv[1]).read())
D=sys.argv[2]
for code,vals in T.items():
    p=os.path.join(D,code+'.ts'); s=open(p,encoding='utf8').read()
    if '"settings.resetPick"' in s: continue
    anchor=[l for l in s.split('\n') if l.strip().startswith('"settings.resetDone"')]
    assert len(anchor)==1,(code)
    a=anchor[0]
    ins='\n'.join(f'  "{k}": {json.dumps(v, ensure_ascii=False)},' for k,v in zip(K,vals))
    s=s.replace(a,a+'\n'+ins,1)
    open(p,'w',encoding='utf8').write(s)
print('done')
