# ミニゲームの 小物 その2（props.py と 同じ 使い方）。EL_＝見おろす 角度（度）。横から 見る 遊び場の 物は 小さい
import sys,math
import numpy as np
import props as P0
from props import *
from props import _rk
from front import velvet
def fur(n,c,k=.8):return mat('f'+n+c,lambda t:{'Base Color':t.mix(t.ramp(t.noise(5,4),.35,.7),srgb(c),t.hsv(srgb(c),.5,1.02,k)),'Roughness':.85,'Sheen Weight':.7,'Sheen Roughness':.4,'Normal':bump(t,t.noise(18,3,.6),.25,.03)})
def gloss(n,c,r=.28):return mat('g'+n+c,lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.3,3),.3,.75),srgb(c),t.hsv(srgb(c),.5,1.,.88)),'Roughness':r,'Coat Weight':.45,'Coat Roughness':.1,'Normal':bump(t,t.noise(30,2),.03,.01)})
def eyes(x,y,z,r,sx=1,m=None):
    bk=flat('eye','#1c1424',.06);wh=flat('wht','#ffffff',.3)
    for e in(-1,1):sph(r,(x+e*sx,y,z),(.85,.6,1.2),m or bk);sph(r*.34,(x+e*sx-r*.3,y-r*.55,z+r*.5),(1,1,1),wh)
def cup():
    r=gloss('cu','#e2382f');g=gold();obj('c',lathe([(1.75,0),(1.72,.10),(1.18,3.6),(1.02,3.78),(.001,3.80)],56),'T',r);obj('c',lathe([(1.90,-.02),(1.96,.16),(1.90,.34),(1.70,.36)],56),'T',g);obj('c',lathe([(1.50,1.42),(1.54,1.50),(1.47,1.95),(1.42,2.02)],56),'T',flat('cw','#fff4e2',.4))
    star2d(.42,.2,.10,g,(0,-1.52,1.72),(math.pi/2-.16,0,0),b=.03)
def redball():sph(1,m=gloss('rb','#ff4a3d',.2))
def drum():
    w=gloss('dw','#c0352b',.35);g=gold();sk=mat('sk',lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.2,4),.3,.7),srgb('#fff3d9'),srgb('#ecd3a2')),'Roughness':.6});obj('d',lathe([(1.55,-1.0),(1.86,-.35),(1.90,0),(1.86,.35),(1.55,1.0)],48),'T',w)
    for z in(-1,1):obj('d',lathe([(1.52,z*.94),(1.66,z*.94),(1.68,z*1.05),(1.56,z*1.10)] if z>0 else [(1.56,-1.10),(1.68,-1.05),(1.66,-.94),(1.52,-.94)],48),'T',g)
    obj('d',lathe([(1.56,1.08),(1.2,1.12),(.001,1.12)],48),'T',sk)
    for k in range(22):a=k/22*6.283;[sph(.085,(math.cos(a)*1.70,math.sin(a)*1.70,z*.80),m=g) for z in(-1,1)]
def ftree():
    core,core2,l1,l2,l3,l4,lp=greens();obj('u',tree(3,l1,core,7.4,2.35,6500,.44),'T')
def bush_():
    core,core2,l1,l2,l3,l4,lp=greens();obj('u',bush(12,l2,core,2.1),'T')
def apple(g):
    m=gold('ga') if g else gloss('ap','#e8352c',.2);obj('a',lathe([(.001,-.80),(.35,-.92),(.75,-.72),(1.0,-.10),(.98,.35),(.72,.74),(.36,.80),(.001,.60)],36),'T',m);obj('s',lathe([(.06,.55),(.05,1.15),(.001,1.2)],8),'T',flat('st','#6b4426',.8),(0,0,0),(0,.2,0));lf=flat('lf','#57b33c',.5);sph(.34,(.42,-.05,1.02),(1.2,.55,.18),lf,(0,-.4,0))
def bug():
    sh=gloss('bg','#5b3f86',.2);bk=flat('bk','#1c1424',.3);sph(1,(0,.1,0),(1.1,1.,.82),sh);sph(.52,(0,-.98,-.05),(1,.8,.8),bk);bx(.05,1.9,.1,(0,.1,.78),m=bk,b=.02)
    for e in(-1,1):sph(.17,(e*.24,-1.36,.12),m=flat('wht','#ffffff',.3));sph(.09,(e*.24,-1.52,.12),m=bk);sph(.26,(e*.55,.0,.62),(1,1,.5),flat('bs','#ffcf3a',.3));o=obj('l',lathe([(.05,0),(.03,.9),(.09,.92),(.001,1.)],8),'T',bk,(e*.2,-1.05,.3),(.5,e*.5,0))
def snowman():
    s=snowm();sph(1.55,(0,0,1.25),(1,1,.94),s);sph(1.05,(0,0,3.25),m=s);bk=flat('eye','#1c1424',.2);r=flat('sc','#e5473c',.85)
    for e in(-1,1):sph(.13,(e*.36,-.96,3.5),(1,.6,1),bk);bx(.13,.13,1.5,(e*1.85,-.1,2.2),(0,e*.95,0),flat('st','#6b4426',.9),.03);bx(.10,.10,.5,(e*2.25,-.1,2.72),(0,e*.2,0),flat('st','#6b4426',.9),.03)
    for z in(1.1,1.75):sph(.14,(0,-1.50+abs(z-1.3)*.2,z),(1,.6,1),bk)
    o=obj('n',lathe([(.17,0),(.001,.95)],14),'T',flat('ca','#ff8a2c',.5),(0,-.95,3.25),(math.pi/2,0,0));obj('sc',lathe([(1.0,2.28),(1.14,2.42),(1.05,2.62),(.86,2.60)],36),'T',r);bx(.42,.16,1.1,(.55,-1.08,1.95),(.1,.15,0),r,.06)
    h=flat('ht','#3a63c8',.7);cyl(1.05,.12,(0,0,4.12),m=h);cyl(.72,.95,(0,0,4.6),m=h);cyl(.745,.24,(0,0,4.32),m=r)
def boat(k):
    c=['#2f78e0','#e2503a'][k];h=gloss('bt',c,.3);w=wood('bw','#c99055',1.);wh=flat('bwh','#fff6e8',.4);n=28;L=6.2;v=[];f=[];K=7
    def half(u):return 1.35*max(0,(1-abs(u)**3.2))**.5
    rows=[(0,-.92),(.45,-.90),(.78,-.55),(.95,.0),(1.0,.55),(.90,.55),(.82,-.35),(.2,-.55)]
    for j,(q,z) in enumerate(rows):
        for i in range(n+1):
            u=i/n*2-1;u2=math.sin(u*math.pi/2);b=half(u2);v.append((u2*L*(.90+.10*min(1,(z+.92)/1.4)),-b*q,z+.45*abs(u2)**4))
    m=len(v);v+=[(x,-y,z) for x,y,z in v];M=[]
    for j in range(len(rows)-1):
        for i in range(n):
            a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1));M.append(1 if j in(4,) else 2 if j>=5 else 0);f.append((m+a+1,m+a,m+a+n+1,m+a+n+2));M.append(1 if j in(4,) else 2 if j>=5 else 0)
    obj('bt',mesh('bt',v,f,None,True,M),'T',[h,wh,w])
    for x in(-2.6,.2,2.6):bx(.7,2.1,.14,(x,0,.22),m=w,b=.04)
def machine():
    p=gloss('mc','#6a3fc0',.3);g=gold();d=dark();bx(5.4,3.6,5.6,(0,0,2.8),m=p,b=.45);bx(5.8,3.9,.5,(0,0,.25),m=d,b=.12);bx(5.8,3.9,.45,(0,0,5.6),m=g,b=.14)
    for z in(3.7,1.2):
        o=obj('mz',lathe([(1.02,0),(1.02,1.1),(1.24,1.15),(1.24,1.75),(1.02,1.78),(.86,1.72),(.82,.6),(.001,.55)],36),'T',d,(2.4,-.2,z),(0,math.pi/2,0));obj('mr',lathe([(1.26,1.26),(1.30,1.3),(1.30,1.6),(1.26,1.64)],36),'T',flat('rr','#ff5a4a' if z>2 else '#4aa0ff',.3),(2.4,-.2,z),(0,math.pi/2,0))
    eyes(-.6,-1.95,3.5,.42,.62,flat('ey','#ffe27a',.2));bx(1.7,.1,.22,(-.6,-1.86,2.2),m=flat('bk','#1c1424',.3),b=.05)
    for x,c in((-1.9,'#ff5a4a'),(-1.2,'#ffd02e'),(-.5,'#3fd07a')):sph(.24,(x,-1.86,1.2),(1,.6,1),gloss('bn',c,.15))
CR=dict(chick='#ffd23a',pig='#ff9fba',mouse='#aeb2c8',duck='#fff6dc',hamster='#e39a55')
def critter(k):
    nm=list(CR)[k//2];st=k%2;m=fur(nm,CR[nm]);bl=fur('b','#fff3dc');pk=flat('pk','#ff6f93',.4);og=flat('og','#ff8f1f',.4);dk=fur('d','#6d4424')
    # −x が 前。体を まるく、顔は 手前へ 少し むける
    sph(1.,(.15,0,.95),(1.12,1.,.96),m)
    fx,fy=-.62,-.62
    if nm in('chick','duck'):
        sph(.80,(-.45,-.1,1.95),(1,1,.95),m);[sph(.13,(-.78+.62*q,-.76+(.1 if q else 0),2.12),(.8,.6,1.2),flat('eye','#1c1424',.06)) for q in(0,1)];[sph(.045,(-.83+.62*q,-.86+(.1 if q else 0),2.19),m=flat('wht','#ffffff',.3)) for q in(0,1)]
        sph(.30 if nm=='chick' else .40,(-1.0,-.72,1.80),(1.1 if nm=='chick' else 1.35,1,.42),og);sph(.62,(.30,-.86,1.0),(1.,.32,.62),fur(nm,CR[nm],.7),(0,.25,0))
        for q in range(3):sph(.16,(-.42+.13*q,-.05,2.74+(.10 if q==1 else 0)),(.6,.6,1.3),m,(0,(q-1)*.5,0))
        for q in(-1,1):a=.35*q*(1 if st else -1);cyl(.09,.5,(.1+a,-.35*q-.05,.12),m=og,b=.02);sph(.24,(0+a,-.35*q-.12,-.08),(1.3,1,.35),og)
    else:
        sph(.86,(-.55,-.12,1.45),(1,1,.94),m);[sph(.125,(-.93+.68*q,-.87-.04*q,1.64),(.8,.6,1.2),flat('eye','#1c1424',.06)) for q in(0,1)];[sph(.045,(-.98+.68*q,-.98-.04*q,1.71),m=flat('wht','#ffffff',.3)) for q in(0,1)]
        if nm=='pig':
            sph(.36,(-.72,-.92,1.32),(1.15,.55,.8),flat('sn','#ff7ea2',.4));[sph(.075,(-.84+.24*q,-1.12,1.33),(.8,.5,1.2),flat('nk','#a83558',.5)) for q in(0,1)];[obj('er',lathe([(.30,0),(.001,.62)],12),'T',m,(-.98+.85*q,-.12,2.1),(.3,(-.45,.45)[q],0)) for q in(0,1)];t=[sph(.09,(1.25+.12*math.cos(j*.9),.1,1.05+.13*math.sin(j*.9)),m=m) for j in range(8)]
        if nm=='mouse':
            [(sph(.46,(-1.08+1.05*q,.08,2.16),(1,.35,1),m),sph(.32,(-1.08+1.05*q,-.06,2.16),(1,.3,1),pk)) for q in(0,1)];sph(.11,(-.70,-1.02,1.42),m=pk);[sph(.075,(1.1+j*.13,.1,.7+.35*math.sin(j*.45)),m=pk) for j in range(9)]
        if nm=='hamster':
            [sph(.26,(-1.02+.95*q,.0,2.12),(1,.5,1),m) for q in(0,1)];[sph(.42,(-.88+.36*q,-.62,1.20),(1,.8,.8),bl) for q in(0,1)];sph(.09,(-.70,-1.0,1.42),m=pk);sph(.62,(.2,0,1.62),(1.1,1,.5),dk);sph(.6,(-.05,-.6,.75),(1,.6,.9),bl)
        for q in(-1,1):a=.38*q*(1 if st else -1);[sph(.24,(x+a*(1 if x>0 else -1),-.45,.12),(1.,1,.8),pk if nm!='pig' else m) for x in((.65,-.35) if q>0 else ())]
        for x in(.65,-.45):sph(.24,(x+(.28 if st else -.12),-.5,.14),(1,1,.9),pk if nm!='pig' else m)
def soccer():
    w=gloss('sw','#ffffff',.35);b=gloss('sb','#2a2540',.35);sph(1,m=w);p=(1+5**.5)/2;V_=[Vector(q).normalized() for q in[(0,a,b_*p) for a in(-1,1) for b_ in(-1,1)]+[(a,b_*p,0) for a in(-1,1) for b_ in(-1,1)]+[(b_*p,0,a) for a in(-1,1) for b_ in(-1,1)]]
    for q in V_:
        o=obj('p',lathe([(.36,.945),(.33,.972),(.18,1.004),(.001,1.016)],5),'T',b);o.rotation_euler=q.to_track_quat('Z','Y').to_euler()
def fish(k):
    c=['#4f9be8','#ff8a24','#ffc61f'][k];m=gold('gf') if k==2 else gloss('fs',c,.18);bl=gloss('fb','#fff3e0',.2);sph(1.5,(0,0,0),(1,.42,.66),m);sph(1.30,(-.1,-.09,-.22),(1,.42,.52),bl);fn=gloss('fn',{0:'#2f6fc4',1:'#e0600f',2:'#f09a10'}[k],.25)
    obj('t',mesh('t',[(1.2,0,0),(2.35,-.1,.95),(2.0,0,0),(2.35,-.1,-.95),(1.2,.12,0)],[(0,1,2),(0,2,3)],None,False),'T',fn);bev(obj('d',mesh('d',[(-.5,0,.9),(.1,0,1.45),(.8,0,.65),(-.5,.14,.9),(.1,.1,1.45),(.8,.14,.65)],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],None,False),'T',fn),.04);sph(.42,(.1,-.62,-.12),(1,.25,.6),fn,(0,.5,0))
    sph(.24,(-.88,-.46,.18),(1,.5,1),flat('wht','#ffffff',.2));sph(.14,(-.92,-.57,.18),(1,.5,1),flat('eye','#1c1424',.06));sph(.05,(-.97,-.65,.25),m=flat('wht','#ffffff',.2))
    for q in range(1 if k!=1 else 3):bx(.18,1.28,1.7,(.0+q*.55-.2,0,.02),m=flat('sp','#fff8ea',.3),b=.05) if k==1 and q<2 else 0
def sushi(k):
    rc=mat('rice',lambda t:{'Base Color':srgb('#fffaf0'),'Roughness':.5,'Subsurface Weight':.2,'Normal':bump(t,t.noise(14,2),1.,.07)});cl=gloss('pl','#ffffff',.12);rm=gloss('pr',['#e5473c','#2f86e8','#22b06a','#f08a12','#8a55d8'][k],.2)
    obj('pl',lathe([(.001,-.12),(1.2,-.12),(1.95,.18),(2.0,.26),(1.9,.27),(1.2,.02),(.001,.02)],56),'T',cl);obj('pl',lathe([(1.62,.13),(1.9,.27),(1.98,.29),(1.6,.16)],56),'T',rm);nori=flat('no','#17301f',.4)
    for e in(-1,1):
        y=e*.52
        if k<2 or k==3:
            bev(obj('r',boxm(1.9,.82,.62,0),'T',rc,(0,y,.05),(0,0,.12)),.28,4)
            if k==0:
                m=mat('mag',lambda t:{'Base Color':t.mix(t.ramp(t.noise(3,3),.4,.6),srgb('#e0352c'),srgb('#ff7a66')),'Roughness':.18,'Coat Weight':.5});bev(obj('n',boxm(2.3,.92,.30,0),'T',m,(0,y,.62),(0,0,.12)),.13,4)
            if k==1:bev(obj('n',boxm(2.2,.90,.42,0),'T',mat('eg',lambda t:{'Base Color':t.mix(t.ramp(t.noise(4,3),.4,.6),srgb('#ffd23a'),srgb('#ffe27a')),'Roughness':.4}),(0,y,.60),(0,0,.12)),.10,4);bev(obj('b',boxm(.34,.98,1.04,0),'T',nori,(0,y,.04),(0,0,.12)),.05,2)
            if k==3:
                for q in range(6):sph(.44,(-.95+q*.36,y,.72+.05*math.sin(q)),(.62,1.05,.55),gloss('eb','#ff8a5a' if q%2 else '#ffd9c4',.2))
                obj('tl',mesh('tl',[(1.0,y,.7),(1.65,y-.36,1.0),(1.6,y+.36,1.0)],[(0,1,2)],None,False),'T',gloss('eb','#e8432e',.2))
        else:
            x=(-.75,.75)[e>0];y=0
            if k==2:cyl(.70,.95,(x,y,.50),m=nori,b=.03);cyl(.60,.98,(x,y,.51),m=rc,b=.03);cyl(.26,1.02,(x,y,.52),m=gloss('kq','#4fbf4a',.3),b=.03)
            else:
                cyl(.72,.95,(x,y,.50),m=nori,b=.03);r=np.random.RandomState(4+e);ik=mat('ik',lambda t:{'Base Color':srgb('#ff5a14'),'Roughness':.05,'Transmission Weight':.35,'Emission Color':srgb('#ff4a0a'),'Emission Strength':.25})
                for q in range(34):a=q*2.4;d=.60*math.sqrt(q/34);sph(.15,(x+math.cos(a)*d,y+math.sin(a)*d,1.0+r.uniform(0,.12)),m=ik,n=14)
def dongara(k):
    # 雷雲の王：もくもくの 黒い 雲＋王冠＋目
    b=[(0,0,0,1.9),(-1.55,.1,-.35,1.25),(1.55,.1,-.35,1.25),(-.85,-.15,-1.0,1.1),(.85,-.15,-1.0,1.1),(-1.0,.1,.95,1.15),(1.0,.1,.95,1.15),(-2.3,.3,-.75,.75),(2.3,.3,-.75,.75),(0,-.2,-1.3,.95)]
    m=mat('dc',lambda t:(lambda z:{'Base Color':t.mix(t.ramp(z.outputs[2],-1.6,1.4),srgb('#7a4fc8'),srgb('#43306e')),'Roughness':.9,'Sheen Weight':.7,'Normal':bump(t,t.noise(1.8,4),.35,.16)})((lambda s:(t.set(s,0,t.pos()),s)[1])(t.new('ShaderNodeSeparateXYZ'))));[sph(r,(x,y,z),m=m,n=48) for x,y,z,r in b];g=gold()
    obj('cr',lathe([(1.0,1.75),(1.06,2.35),(.96,2.35),(.9,1.8)],40),'T',g,(0,-.1,0),(-.08,0,0))
    for q in range(5):a=q/5*6.283-1.57;o=obj('cs',lathe([(.30,0),(.001,.85)],4),'T',g,(math.cos(a)*1.0,math.sin(a)*1.0-.1,2.25),(0,0,a));sph(.15,(math.cos(a)*1.0,math.sin(a)*1.0-.1,3.12),m=gloss('jw','#ff3f6a',.1));sph(.17,(math.cos(a)*1.06,math.sin(a)*1.06-.12,2.05),m=gloss('jb','#3fb0ff',.1))
    ey=mat('ey',lambda t:{'Base Color':(1,.9,.4),'Emission Color':(1,.72,.12),'Emission Strength':1.6});bk=flat('eye','#1c1424',.1)
    for e in(-1,1):
        if k:[bx(.85,.12,.2,(e*.72,-1.86,.12),(0,q*.6,0),bk,.05) for q in(-1,1)]
        else:sph(.46,(e*.72,-1.62,.12),(1,.6,1.05),ey);sph(.19,(e*.66,-1.92,.08),(.9,.5,1.3),bk);bx(1.15,.32,.26,(e*.78,-1.80,.62),(0,e*.42,0),bk,.1)
    if k:sph(.40,(0,-1.86,-.72),(1.,.5,1.1),bk)
    else:
        bx(1.7,.3,.42,(0,-1.78,-.78),m=bk,b=.18);wh=flat('wht','#ffffff',.3)
        for q in(-1.5,-.5,.5,1.5):o=obj('t',lathe([(.17,0),(.001,.36)],4),'T',wh,(q*.36,-1.96,-.58),(math.pi,0,.785))
    bl=mat('blt',lambda t:{'Base Color':(1,.85,.2),'Emission Color':(1,.75,.12),'Emission Strength':3.})
    for e in(-1,1):p=[(0,0),(-.5,-1.0),(-.12,-.95),(-.55,-2.1),(.5,-.75),(.1,-.8),(.45,0)];n=len(p);bev(obj('b',mesh('b',[(e*(2.35+x),-.3,-1.0+z) for x,z in p]+[(e*(2.35+x),0,-1.0+z) for x,z in p],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],None,False),'T',bl),.04)
def storm():
    m=mat('sc',lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.2,3),.35,.7),srgb('#5a5670'),srgb('#83809c')),'Roughness':1.,'Normal':bump(t,t.noise(2,4),.3,.12)});[sph(r,(x,y,z),m=m,n=40) for x,y,z,r in[(0,0,.2,1.3),(-1.2,.1,-.1,.95),(1.2,.1,-.1,.95),(-.6,-.2,-.35,.9),(.6,-.2,-.35,.9),(.2,0,1.0,.8)]];eyes(0,-1.32,.22,.22,.45);sph(.12,(0,-1.3,-.22),(1.4,.5,.6),flat('eye','#1c1424',.06));[bx(.55,.1,.13,(e*.45,-1.42,.52),(0,e*.4,0),flat('eye','#1c1424',.1),.04) for e in(-1,1)]
def bal2():
    P0.balloon()
    for o in list(COL['T'].objects):
        if o.name.startswith('bl') and len(o.data.materials)==2:o.data.materials[0]=flat('b2','#2f78e0',.45)
def raft():
    w=wood('rf','#c08a4e',.7);r=np.random.RandomState(2);rp=flat('rp','#d8b06a',.9)
    for k in range(12):o=obj('l',lathe([(.001,-4.2),(1.05,-4.2),(1.2,-4.05),(1.22,0),(1.18,4.05),(1.03,4.2),(.001,4.2)],20,wob=.03,seed=k),'T',w,(-13.75+k*2.5,0,-1.1),(math.pi/2,r.uniform(0,6),0));o.scale=(1.03,1,1)
    for y in(-2.7,2.7):bx(30.2,.5,.34,(0,y,.12),m=rp,b=.12);[obj('t',lathe([(1.30,-.3),(1.36,0),(1.30,.3)],16),'T',rp,(-13.75+k*2.5,y,-1.1),(math.pi/2,0,0)) for k in range(12)]
# 丸い 乗り物（レース・ホッケー）：人が まん中に 立つ。色は CHARS の ならび＋青・赤
BC=['#5cbf4a','#f58fb6','#d98a3d','#3c74d6','#f2c234','#9a73d9','#e8603c','#9aa2b8','#4a4a5c','#74c3e3','#d5304a','#2fb8a8','#9a6a4a','#6d7fd0','#3a7fdc','#e5473c']
def bump_(k):
    m=gloss('bm'+str(k),BC[k],.16);rb=flat('rb','#26222e',.75);g=gold();wh=flat('bw','#fff6e8',.35);obj('b',lathe([(1.2,-.55),(1.95,-.52),(2.22,-.30),(2.26,0),(2.10,.24),(1.9,.28),(1.7,.2)],56),'T',rb);obj('b',lathe([(1.98,.14),(1.94,.50),(1.70,.98),(1.42,1.16),(1.24,1.12),(1.18,.8),(1.16,.2),(.001,.16)],56),'T',m);obj('b',lathe([(1.90,.56),(1.95,.62),(1.84,.80),(1.78,.76)],56),'T',wh)
    for q in range(8):a=q/8*6.283+.39;sph(.17,(math.cos(a)*2.24,math.sin(a)*2.24,.02),(1,1,.8),g)
    for e in(-1,1):sph(.24,(e*.82,-1.63,.66),(1,.55,1),flat('hl','#fff3b0',.1));sph(.29,(e*.82,-1.56,.66),(1,.5,1),g)
    star2d(.34,.16,.08,g,(0,-1.80,.72),(math.pi/2-.45,0,0),b=.03)
def troph():   # 優勝の トロフィー
    g=mat('tg',lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.1,3),.3,.75),srgb('#ffc21e'),srgb('#f7a50e')),'Metallic':.45,'Roughness':.2,'Coat Weight':.6,'Coat Roughness':.06});wd=gloss('tw','#7a2f1c',.25);rd=gloss('tr','#d8322c',.25)
    obj('t',lathe([(.001,-2.95),(1.32,-2.95),(1.36,-2.85),(1.30,-2.30),(1.18,-2.20),(.001,-2.18)],56),'T',wd);obj('t',lathe([(1.40,-2.98),(1.44,-2.90),(1.40,-2.80),(1.30,-2.78)],56),'T',g)
    obj('t',lathe([(1.02,-2.20),(1.04,-2.08),(.62,-1.86),(.30,-1.50),(.22,-1.10),(.40,-.98),(.42,-.86),(.24,-.72),(.42,-.46),(1.05,-.12),(1.50,.50),(1.70,1.30),(1.76,2.02),(1.90,2.16),(1.90,2.28),(1.74,2.30),(1.62,2.14),(1.50,1.2),(1.1,.4),(.001,.1)],72),'T',g)
    obj('t',lathe([(1.735,1.52),(1.79,1.58),(1.80,1.74),(1.745,1.80)],72),'T',rd)
    for e in(-1,1):
        pts=[(e*(1.08+.60*a/math.pi+.98*math.sin(a)),0,.62+.72*-math.cos(a)) for a in np.linspace(.12,math.pi-.1,22)]
        for i in range(len(pts)-1):
            a,b=pts[i],pts[i+1]
            for q in range(4):sph(.15,tuple(a[j]+(b[j]-a[j])*q/4 for j in range(3)),m=g)
        sph(.24,pts[0],m=g);sph(.24,pts[-1],m=g)
    star2d(.62,.30,.14,flat('ts','#fff3c4',.25),(0,-1.52,.72),(math.pi/2+.30,0,0),b=.04)
P2_=dict(troph=(lambda k:troph(),1,640,6.8,-.33),bump=(bump_,16,224,5.0,.35),cup=(lambda k:cup(),1,320,5.6,1.75),rball=(lambda k:redball(),1,128,2.4,0),drum=(lambda k:drum(),1,320,4.6,0),ftree=(lambda k:ftree(),1,512,9.6,3.9),bush=(lambda k:bush_(),1,384,6.6,.9),apple=(lambda k:apple(k),2,128,2.9,.1),bug=(lambda k:bug(),1,128,3.4,.1),snowman=(lambda k:snowman(),1,320,6.6,2.5),boat=(boat,2,512,14,0),machine=(lambda k:machine(),1,512,9.4,2.7),critter=(critter,10,192,4.6,1.35),soccer=(lambda k:soccer(),1,256,2.3,0),fish=(fish,3,224,5.2,0),sushi=(sushi,5,224,4.6,.4),dongara=(dongara,2,512,8.6,.2),storm=(lambda k:storm(),1,256,5.0,.1),bal2=(lambda k:bal2(),1,448,8.4,1.4),raft=(lambda k:raft(),1,1024,33,-.6))
EL_=dict(troph=9,bump=40,cup=9,rball=9,drum=32,ftree=6,bush=28,apple=8,bug=8,snowman=32,boat=12,machine=6,critter=22,fish=4,sushi=40,dongara=8,storm=8,bal2=10,soccer=40)
P_.update(P2_);P0.EL_.update({k:math.radians(v) for k,v in EL_.items()})
if __name__=='__main__':
    if sys.argv[1]=='pack':pack(sys.argv[2])
    else:
        for n in sys.argv[1:]:
            t=time.time()
            if n in EL_:e=math.radians(EL_[n]);P0.ELEV,P0.CE,P0.SE=e,math.cos(e),math.sin(e)
            else:P0.ELEV,P0.CE,P0.SE=ELEV,CE,SE
            for k in range(P_[n][1]):go1(n,k)
            print('できた',n,round(time.time()-t),flush=True)
