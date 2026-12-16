from PIL import Image, ImageDraw
A="assets/menus/"
W,H,s=844,390,1.0; padL=padR=12; padT=padB=8
def img(n,w,h): return Image.open(A+n+".webp").convert("RGBA").resize((max(1,int(w)),max(1,int(h))))
def contain(n,box):
    im=Image.open(A+n+".webp").convert("RGBA"); k=min(box/im.width,box/im.height); return im.resize((max(1,int(im.width*k)),max(1,int(im.height*k))))
def put(o,im,x,y): o.alpha_composite(im,(int(x),int(y)))

# ── Collection ──
o=img("cl-bg",W,H); d=ImageDraw.Draw(o)
top=padT+58; areaH=H-top-padB
tabShow=42; panelW=min((W-padL-padR)*0.52,(areaH-tabShow)*888/687); panelH=panelW/(888/687)
panelX=W-padR-panelW; panelTop=top+tabShow+(areaH-tabShow-panelH)/2
inner=dict(x=panelX+0.1*panelW,y=panelTop+0.13*panelH,w=0.8*panelW,h=0.745*panelH)
infoH=34; gap=7; cell=min((inner['w']-3*gap)/4,(inner['h']-infoH-2*gap)/3)
tabW=(inner['w']-16)/5; tabImgH=tabW/(234/300)
for i,n in enumerate(["hat","neck","bag","glasses","home"]):
    x=inner['x']+i*(tabW+4); y=panelTop-tabShow-(5 if i==0 else 0)
    put(o,img("cl-tabs-2" if i==0 else "cl-tabs-1",tabW,tabImgH),x,y)
    ic=img(f"cl-tab-icons-{i+1}",1,1); ic=contain(f"cl-tab-icons-{i+1}",min(tabW*0.62,tabShow*0.62)); put(o,ic,x+(tabW-ic.width)/2,y+tabShow*0.18)
put(o,img("cl-panel",panelW,panelH),panelX,panelTop)
items=["it-hats-1","it-hats-2","it-hats-3","it-hats-4","it-hats-5","it-hats-6","it-hats-7"]
rowW=4*cell+3*gap; x0=inner['x']+(inner['w']-rowW)/2
for i,n in enumerate(items):
    x=x0+(i%4)*(cell+gap); y=inner['y']+(i//4)*(cell+gap)
    locked=i>=4
    put(o,img("cl-tiles-3" if locked else ("cl-tiles-2" if i==0 else "cl-tiles-1"),cell,cell),x,y)
    it=contain(n,cell*0.62)
    if locked:
        g=Image.new("RGBA",it.size,(156,146,134,0)); g.putalpha(it.getchannel("A").point(lambda a:int(a*0.75))); it=g
    put(o,it,x+(cell-it.width)/2,y+(cell-it.height)/2)
    if locked: lk=contain("cm-lock",cell*0.36); put(o,lk,x+(cell-lk.width)/2,y+(cell-lk.height)/2)
    if i==0: ck=contain("cl-check",cell*0.3); put(o,ck,x+cell-cell*0.3+cell*0.054,y+cell-cell*0.3+cell*0.054)
roomX=padL; roomW=panelX-roomX-12; roomH=areaH
foxH=min(roomH*0.74,240); foxW=foxH*527/700; pedW=foxW*1.55; pedH=pedW/(700/358); pedBottom=roomH*0.02
# home items: rug, plant, frame, lamp
spots={"wallL":(0.85,0.3,0.17,"it-home-4"),"window":(0.42,0.42,0.13,"it-home-2"),"ceiling":(0.24,0.02,0.3,"it-home-7"),"floorL":(0.12,0.86,0.22,"it-home-8"),"floorR":(0.86,0.76,0.22,"it-home-3"),"rug":(0.5,0.9,0.5,"it-home-1")}
for k,(cx,cy,sz,n) in spots.items():
    size=sz*min(roomW,roomH*1.3); it=contain(n,size); put(o,it,roomX+cx*roomW-size/2+(size-it.width)/2,top+cy*roomH-size/2+(size-it.height)/2)
put(o,img("cl-pedestal",pedW,pedH),roomX+(roomW-pedW)/2,top+roomH-pedBottom-pedH)
fx=roomX+(roomW-foxW)/2; fy=top+roomH-pedBottom-pedH*0.5-foxH
anch={"bag":(0.3,0.6,0.44,"it-bags-1"),"fox":None,"neck":(0.56,0.585,0.3,"it-neck-1"),"glasses":(0.69,0.355,0.36,"it-glasses-1"),"hat":(0.56,0.12,0.56,"it-hats-4")}
for k,v in anch.items():
    if v is None: put(o,img("cl-fox-base",foxW,foxH),fx,fy); continue
    cx,cy,wf,n=v; size=wf*foxW; it=contain(n,size); put(o,it,fx+cx*foxW-it.width/2,fy+cy*foxH-it.height/2)
pw=44*520/201; put(o,img("cm-acorn-pill",pw,44),W-padR-pw,padT+6)
d.rounded_rectangle([W/2-100,padT+4,W/2+100,padT+44],14,fill=(138,90,43),outline=(91,52,23),width=3)
o.convert("RGB").save("Claude outputs/mock-collection.png")

# ── Shop ──
o=img("sh-bg",W,H); d=ImageDraw.Draw(o)
stallH=H-padT-padB-2; stallW=stallH*821/886; stallX=max(padL+60,W*0.42-stallW/2); stallY=padT+2
put(o,img("sh-stall",stallW,stallH),stallX,stallY)
colW=(0.72*stallW)/3; cardH=0.24*stallH; cardW=min(cardH*291/400,colW*0.86); tagW=cardW*0.62; tagH=tagW/(360/324)
arts=["it-hats-1","it-hats-5","it-neck-3","it-neck-4","it-home-1","it-home-2"]
for i,n in enumerate(arts):
    floor=[0.735,0.985][i//3]*stallH+stallY; cx=stallX+0.14*stallW+(i%3)*colW+colW/2
    x=cx-cardW/2; y=floor-cardH
    put(o,img("sh-card",cardW,cardH),x,y); it=contain(n,0.6*cardW); put(o,it,cx-it.width/2,y+0.42*cardH-it.height/2)
    put(o,img("sh-tag",tagW,tagH),x+cardW+tagW*0.3-tagW,y+cardH-cardH*0.12-tagH)
rightX=stallX+stallW+8; rightW=W-padR-rightX
rh=min(H*0.5,200,(rightW*0.9)/(492/600)); rw=rh*492/600; counterY=H*0.6
put(o,img("sh-raccoon",rw,rh),rightX+(rightW-rw)/2,counterY-rh)
bw=min(rightW*0.86,190); put(o,img("sh-buy-1",bw,bw/(520/164)),rightX+(rightW-bw)/2,counterY+10)
put(o,img("cm-acorn-pill",pw,44),W-padR-pw,padT+6)
o.convert("RGB").save("Claude outputs/mock-shop.png")

# ── Achievements ──
o=img("ac-bg",W,H)
top=padT+58; areaH=H-top-padB; panelH=areaH-4; panelW=min((W-padL-padR)*0.27,panelH*577/851); ph=panelW/(577/851); py=top+(areaH-4-ph)/2
put(o,img("ac-panel",panelW,ph),padL,py)
foxH=min(areaH*0.62,190); foxW=foxH*563/640
room=W-(padL+panelW)-padR-foxW*0.7; shelfH=min(areaH+4,(room-12)/(921/910)); shelfW=shelfH*921/910
shelfX=padL+panelW+(room-shelfW)/2; shelfY=top+(areaH-shelfH)/2+2
put(o,img("ac-shelf",shelfW,shelfH),shelfX,shelfY)
cellW=0.86*shelfW/4; badge=min(cellW*0.78,0.2*shelfH*0.82)
for i in range(12):
    floor=[0.447,0.665,0.88][i//4]*shelfH+shelfY; x=shelfX+0.07*shelfW+(i%4)*cellW
    b=contain(f"ac-badges-{i+1}"+("-locked" if i>=6 else ""),badge); put(o,b,x+(cellW-b.width)/2,floor-badge-10+(badge-b.height)/2)
    ImageDraw.Draw(o).rounded_rectangle([x+cellW*0.17,floor-2,x+cellW*0.83,floor+4],3,fill=(60,32,12))
put(o,img("ac-fox-medal",foxW,foxH),W-padR+foxW*0.1-foxW,H-padB+4-foxH)
put(o,img("cm-acorn-pill",pw,44),W-padR-pw,padT+6)
o.convert("RGB").save("Claude outputs/mock-achievements.png")
