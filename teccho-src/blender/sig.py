# 足した戦場の 文字と 印（2枚目の 絵。1枚目 map.py の decals は 前の戦場の 形が ならびを 覚えているので さわらない）
import os,numpy as np
from lib import *
D2={}; W=2048
def make(path):
    from PIL import Image,ImageDraw,ImageFont
    im=Image.new('RGBA',(W,W),(255,255,255,0)); d=ImageDraw.Draw(im); J=lambda z:ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',z); L=lambda z:ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',z)
    def cell(n,x,y,w,h,bg=None): D2[n]=(x/W,1-(y+h)/W,(x+w)/W,1-y/W); bg and d.rectangle((x,y,x+w-1,y+h-1),fill=bg)
    def tx(t,x,y,w,h,z,c,f=J,b=1): q=d.textbbox((0,0),t,font=f(z)); d.text((x+(w-q[2]+q[0])/2-q[0],y+(h-q[3]+q[1])/2-q[1]),t,font=f(z),fill=c,stroke_width=b if f is J else 0,stroke_fill=c)
    ink=(26,28,30,255); wh=(238,236,226,255); gr=(24,86,66,255); rd=(170,32,22,255); yl=(222,170,30,255)
    # 駅名
    cell('sta',0,0,1024,512,(236,234,224,255)); d.rectangle((0,330,1023,382),fill=gr); d.rectangle((470,318,554,394),fill=wh,outline=gr,width=10); tx('三番町',0,30,1024,190,176,ink,b=3); tx('さんばんちょう',0,232,1024,70,54,ink); tx('Sambancho',0,410,1024,70,52,ink,L); tx('かじや橋',20,410,260,70,48,ink); tx('港口',780,410,220,70,48,ink)
    # 案内
    cell('gA',1024,0,512,128,(22,24,26,255)); d.polygon([(1044,64),(1100,20),(1100,46),(1150,46),(1150,82),(1100,82),(1100,108)],fill=yl); tx('改札・出口',1160,0,370,128,62,wh)
    cell('gB',1536,0,512,128,(22,24,26,255)); d.polygon([(2028,64),(1972,20),(1972,46),(1922,46),(1922,82),(1972,82),(1972,108)],fill=yl); tx('港口 方面',1540,0,370,128,62,wh)
    cell('g1',1024,128,256,256,gr); tx('1',1024,128,256,256,210,wh,L); cell('g2',1280,128,256,256,gr); tx('2',1280,128,256,256,210,wh,L)
    cell('noin',1536,128,512,256,(232,228,214,255)); d.rectangle((1536,128,2047,176),fill=rd); tx('関係者以外 立入禁止',1536,128,512,48,34,wh); tx('線路に 降りないでください',1536,190,512,80,38,ink); tx('KEEP OFF THE TRACK',1536,276,512,60,38,rd,L)
    cell('exit',1024,384,512,128,(14,116,60,255)); tx('非常口',1024,384,330,128,90,wh); tx('EXIT',1340,384,190,128,66,wh,L)
    # 路線図
    cell('route',0,512,1024,384,(238,236,228,255)); tx('線路 ご案内',30,520,320,60,44,ink); d.line([(70,720),(950,720)],fill=gr,width=16); d.line([(430,560),(430,860)],fill=(190,96,20,255),width=12)
    for i,t in enumerate(('海岸通','二の橋','かじや橋','三番町','港口','船具町','灯台前')): x=70+i*146; d.ellipse((x-17,703,x+17,737),fill=wh,outline=ink,width=6); [d.text((x-14,752+k*30),c,font=J(28),fill=ink,stroke_width=1,stroke_fill=ink) for k,c in enumerate(t)]
    d.ellipse((508-24,696,508+24,744),fill=rd)
    # はり紙（字だけ）
    def post(n,x,y,bg,L_):
        cell(n,x,y,256,384,bg); d.rectangle((x+8,y+8,x+247,y+375),outline=(0,0,0,60),width=2)
        for t,yy,z,c in L_: tx(t,x,y+yy,256,z+10,z,c)
    post('p1',1024,512,(226,214,180,255),[('古書市',40,72,rd),('二月 十日より',150,30,ink),('かじや橋 会館',196,30,ink),('三番町から 二駅',310,24,ink)]); post('p2',1280,512,(36,60,84,255),[('海へ。',60,72,wh),('終点 灯台前',180,36,wh),('始発 五時十二分',320,24,wh)]); post('p3',1536,512,(232,230,222,255),[('忘れ物',40,60,ink),('かさ 四百十二本',130,28,ink),('手袋 片方 九十六',170,28,ink),('改札で お待ちして',290,24,rd),('います',324,24,rd)]); post('p4',1792,512,(186,60,30,255),[('鉄板',40,96,wh),('洋食 みなと軒',190,32,wh),('地上 出てすぐ',320,26,wh)])
    # 採石場・ほか
    cell('blast',0,896,1024,256,yl); d.rectangle((10,906,1013,1141),outline=ink,width=12); tx('発破 注意',0,900,1024,150,128,ink,b=3); tx('サイレンが 鳴ったら 赤い杭の 外へ',0,1050,1024,80,50,ink)
    cell('co',1024,896,1024,128,(0,0,0,0)); tx('白根石材 第三採場',1024,896,1024,128,104,wh,b=2); cell('sl',1024,1024,512,128,wh); tx('構内 徐行 10',1024,1024,512,128,66,rd,b=2); cell('ton',1536,1024,512,128,(0,0,0,0)); tx('最大積載 24 t',1536,1024,512,128,60,wh)
    for i,t in enumerate('一二三四五六七八'): cell(f'k{i+1}',i*256,1152,256,256); tx(t,i*256,1152,256,256,200,wh,b=4)
    # 渡り町の 店の 看板
    cell('s1',0,1408,1024,160,(58,38,24,255)); tx('渡り町 船具店',0,1408,1024,160,118,(232,214,170,255),b=3); cell('s2',1024,1408,768,160,(150,30,20,255)); tx('めし しおかぜ',1024,1408,768,160,104,wh,b=3)
    cell('s3',0,1568,1024,160,(30,62,70,255)); tx('渡船 のりば',0,1568,1024,160,120,wh,b=3); cell('s4',1024,1568,768,160,(226,218,196,255)); tx('乾物 はまや',1024,1568,768,160,108,ink,b=3)
    cell('s5',1792,1408,256,512,(222,214,196,255)); [tx(c,1792,1420+k*122,256,122,104,rd if k<1 else ink,b=3) for k,c in enumerate('氷たばこ')]; cell('s6',0,1728,1024,128,(0,0,0,0)); tx('渡り町 第二倉庫',0,1728,1024,128,108,wh,b=3)
    a=np.array(im).astype(float); r=np.random.default_rng(8); n=0
    for k,g in((12,.5),(40,.6),(300,.4)): n=n+np.array(Image.fromarray((r.random((k,k))*255).astype('u1')).resize((W,W),Image.BICUBIC))/255.*g
    n/=1.5; a[...,:3]*=(.82+.25*n[...,None]); a[896:,:,3]*=np.clip((n[896:]-.16)/.1,.0,1)*.95; Image.fromarray(np.clip(a,0,255).astype('u1')).save(path)
def sig(n,c,u,v,w,h,off=.004,tint=(1,1,1)):
    c,u,v=[np.asarray(q,float) for q in(c,u,v)]; N=nrm(np.cross(u,v)); u0,v0,u1,v1=D2[n]; P=[c+u*w*a+v*h*b+N*off for a,b in((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))]; mesh('decal2',P,[[0,1,2],[0,2,3]],[(u0,v0),(u1,v0),(u1,v1),(u0,v1)],tint,0,[N]*4)
make(os.environ.get('DECAL2','/tmp/decal2.png'))
