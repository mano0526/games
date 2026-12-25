"""街：路面・歩道・建物・店・ガソリンスタンド・信号・小物・木・雨・霧・ごみ"""
from core import *
import numpy as np
rnd=random.Random(11); HW=7.; SW=4.6; LOT=HW+SW
def mats():
    M={}
    # ---- 濡れたアスファルト
    t=NT('road'); P=t.pos(); s=t.sep(P)
    def wrap(a):    # 28m より先は 19〜28m の区間をくり返す（破線の周期9m）
        ab=t.math('ABSOLUTE',a); w=t.add(19.,t.math('FLOORED_MODULO',t.sub(ab,19.),9.)); return t.mul(t.math('SIGN',a),t.mixf(t.math('GREATER_THAN',ab,27.9),ab,w))
    uv=t.comb(t.add(t.math('DIVIDE',wrap(s[0]),56.),.5),t.add(t.math('DIVIDE',wrap(s[1]),56.),.5)); mk=t.rgb(t.tex(GEN+'road_marks.png',uv,True)[0]); st=t.rgb(t.tex(GEN+'road_state.png',uv,True)[0]); oil=t.tex(GEN+'road_oil.png',uv,True)[0]
    a1=t.scale(P,.5); rot=t.n('ShaderNodeVectorRotate',{'Vector':P,'Angle':.93},rotation_type='Z_AXIS'); a2=t.scale(rot.outputs[0],.437); f=t.ss(.42,.58,t.noise(P,.45,4))
    c=t.mix(f,t.tex(GEN+'asphalt_col.png',a1)[0],t.tex(GEN+'asphalt_col.png',a2)[0]); h=t.mixf(f,t.tex(GEN+'asphalt_h.png',a1,True)[0],t.tex(GEN+'asphalt_h.png',a2,True)[0])
    c=t.mix(1.,c,t.mix(t.noise(P,.21,6,.62),(.42,.42,.45),(1.5,1.44,1.34)),'MULTIPLY'); c=t.mix(t.mul(st[2],.75),c,(.018,.018,.019)); c=t.mix(t.mul(oil,.6),c,(.009,.009,.010))
    c=t.mix(mk[2],c,(.006,.006,.007)); c=t.mix(st[1],c,(.004,.004,.004))
    pw=t.mul(t.ss(.12,.55,h),.95); c=t.mix(t.mul(mk[0],pw),c,(.95,.93,.88)); c=t.mix(t.mul(mk[1],pw),c,(.85,.46,.05))
    n=t.noise(P,2.3,6,.62); lvl=t.add(t.add(st[0],t.mul(t.sub(n,.5),.16)),t.mul(t.sub(t.noise(P,.13,3),.5),.22)); film=t.ss(.36,.54,lvl); wat=t.ss(.575,.60,t.sub(lvl,t.mul(h,.035)))
    c=t.mix(film,c,t.mix(1.,c,(.52,.52,.55),'MULTIPLY')); r=t.mixf(film,t.mixf(t.ss(.35,.65,t.noise(t.scale(P,(1.,.35,1.)),.9,5,.6)),.24,.40),.15)   # 雨の中なので、乾いた所は無い。膜の厚さにむら
    r=t.add(r,t.mul(t.sub(h,.5),.12)); r=t.mixf(t.mx(mk[2],t.mul(mk[0],.5)),r,.16); r=t.mixf(wat,r,.018)
    hh=t.mul(t.add(h,t.mul(st[1],-1.2)),t.mixf(wat,1.,0.)); nb=t.bump(hh,t.mixf(film,.75,.42),.006); nb=t.bump(n,.12,.03,nb)
    # 雨の波紋：ひと粒ごとに時間差。水たまりでは強く、膜の上でも少し
    fr=t.n('ShaderNodeValue'); fr.label='time'; fr.outputs[0].driver_add('default_value').driver.expression='frame/60'; tm=fr.outputs[0]; rip=None
    for sc,ph in((5.5,0.),(8.3,.37)):
        ad=t.n('ShaderNodeVectorMath',operation='ADD'); t.set(ad.inputs[0],P); ad.inputs[1].default_value=(ph*7,ph*13,0); v=t.n('ShaderNodeTexVoronoi',{'Vector':ad.outputs[0],'Scale':sc},voronoi_dimensions='2D'); d=v.outputs['Distance']; k=t.rgb(v.outputs['Color'])
        age=t.math('FRACT',t.add(t.mul(tm,1.7),k[0])); x=t.sub(d,t.mul(age,.55)); w=t.mul(t.math('SINE',t.mul(x,62.)),t.math('EXPONENT',t.mul(t.mul(x,x),-190.))); w=t.mul(w,t.mul(t.sub(1.,age),t.math('GREATER_THAN',k[1],.35))); rip=w if rip is None else t.add(rip,w)
    nw=t.bump(rip,t.mixf(wat,.10,.42),.012,nb); sh=t.bsdf(col=t.mix(t.mul(wat,.55),c,(.006,.007,.008)),rough=r,nor=nw,spec=.55); M['road']=t.out(sh)
    # ---- 歩道
    t=NT('walk'); P=t.pos(); s=t.sep(P); c=t.tex(PH+'wall.plaster-white_col.png',t.scale(P,.27),box=True)[0]; c=t.mix(1.,c,t.mix(t.noise(P,.6,6,.65),(.45,.44,.43),(1.05,1.02,.97)),'MULTIPLY')
    j=lambda a:t.ss(.012,.004,t.math('ABSOLUTE',t.sub(t.math('FLOORED_MODULO',a,1.5),.75))); jj=t.mx(j(s[0]),j(s[1])); cell=t.n('ShaderNodeTexWhiteNoise',{0:t.comb(t.math('FLOOR',t.math('DIVIDE',t.add(s[0],.75),1.5)),t.math('FLOOR',t.math('DIVIDE',t.add(s[1],.75),1.5)))}).outputs[0]
    c=t.mix(1.,c,t.mix(cell,(.68,.68,.68),(1.08,1.06,1.03)),'MULTIPLY'); gum=t.n('ShaderNodeTexVoronoi',{'Vector':P,'Scale':1.9}); g=t.mul(t.ss(.055,.035,gum.outputs[0]),t.math('GREATER_THAN',t.rgb(gum.outputs[1])[0],.55)); c=t.mix(t.mx(t.mul(g,.75),jj),c,(.02,.02,.02))
    cr=t.n('ShaderNodeTexVoronoi',{'Vector':t.scale(P,.55),'Scale':1.},feature='DISTANCE_TO_EDGE'); ck=t.mul(t.ss(.010,.003,t.add(cr.outputs[0],t.mul(t.sub(t.noise(P,6,5),.5),.03))),t.ss(.55,.6,t.noise(P,.3,2))); c=t.mix(ck,c,(.015,.015,.015))
    n=t.noise(P,1.1,7,.65); w=t.ss(.46,.60,n); wt=t.ss(.60,.64,n); c=t.mix(t.mx(t.mul(w,.95),.45),c,t.mix(1.,c,(.46,.46,.48),'MULTIPLY')); r=t.mixf(w,.52,.20); r=t.mixf(wt,r,.03); hh=t.add(t.mul(t.noise(P,90,3,.7),t.mixf(wt,.35,.0)),t.mul(t.mx(jj,ck),-3.)); M['walk']=t.out(t.bsdf(col=c,rough=r,nor=t.bump(hh,.5,.004)))
    M['curb']=simple('curb',(.27,.26,.245),.7,0,.8,.3,.8,1.2); M['conc']=scanned('conc','wall.concrete',2.6,.7,.7,.4); M['plast']=scanned('plast','wall.plaster-white',2.4,.7,.8,.4,(1.25,1.18,1.05)); M['stone']=scanned('stone','wall.stone',2.2,.7,.7,.4,(.9,.87,.8)); M['clay']=scanned('clay','wall.plaster-clay',2.5,.7,.8,.4,(1.3,1.05,.8))
    M['brick']=scanned('brick','wall.brick-red',1.35,.65,.65,.45,(.60,.44,.38),1.); M['brick2']=scanned('brick2','wall.brick-white',2.1,.7,.7,.4,(.95,.88,.8),1.); M['tile']=scanned('tilef','floor.tile',1.6,.2,0,0,(1.,1.,1.)); M['wood']=scanned('woodp','floor.walnut',1.2,.4,.6,.4,(.8,.7,.6))
    M['trimw']=simple('trimw',(.50,.47,.42),.6,0,.8,.6,.5,1.); M['trimd']=simple('trimd',(.045,.05,.052),.5,.2,.6,.5,.5,1.); M['steel']=simple('steel',(.32,.33,.34),.42,.9,.7,.5,.5,1.); M['galv']=simple('galv',(.30,.31,.32),.5,.75,.6,.6,.5,2.); M['black']=simple('blackm',(.014,.014,.016),.45,.1,.5,.4,.6,1.5); M['iron']=simple('iron',(.05,.035,.028),.6,.6,.8,.8,.5,2.)
    M['yel']=simple('yel',(.62,.36,.03),.45,0,.7,.6,.6,2.,wear=(.09,.05,.03)); M['hyd']=simple('hyd',(.52,.055,.03),.42,.0,.7,.6,.8,3.,wear=(.20,.13,.09),var=.2); M['blue']=simple('bluep',(.03,.09,.24),.4,0,.6,.5,.7,2.,wear=(.15,.10,.07)); M['green']=simple('greenp',(.03,.10,.06),.5,0,.7,.6,.6,2.,wear=(.12,.08,.05)); M['redp']=simple('redp',(.42,.022,.022),.35,0,.4,.4,.6,1.); M['whitep']=simple('whitep',(.62,.61,.58),.35,0,.4,.5,.6,1.); M['awn']=simple('awn',(.09,.16,.12),.8,0,.6,.7,.4,1.); M['roof']=simple('roofm',(.05,.05,.05),.9,0,.5,.2,.5,.5); M['rubb']=simple('rubb',(.02,.02,.02),.75,0,.5,.3,.5,2.)
    M['glass']=glass('g_shop',(.93,.96,.95),dirt=.22); M['gwin']=glass('g_win',(.62,.68,.68),dirt=.30)
    # ---- 窓の中の部屋：1窓ごとに明るさ・色・カーテンが変わる
    t=NT('room'); R=t.n('ShaderNodeObjectInfo').outputs['Random']; g=t.sep(t.tc('UV')); r2=t.n('ShaderNodeTexWhiteNoise',{1:t.mul(R,917.)},noise_dimensions='1D').outputs[0]; r3=t.n('ShaderNodeTexWhiteNoise',{1:t.mul(R,331.)},noise_dimensions='1D').outputs[0]
    on=t.math('GREATER_THAN',R,.60); col=t.mix(t.ss(.55,.95,r2),(1.,.62,.28),(.80,.90,1.)); col=t.mix(t.math('GREATER_THAN',r3,.93),col,(.35,.55,1.)); fall=t.mixf(t.ss(0,1,g[1]),.35,1.); e=t.mul(t.mul(on,fall),t.mixf(r3,.7,3.6)); wall=t.mix(r2,(.30,.25,.19),(.22,.24,.26)); M['room']=t.out(t.bsdf(col=wall,rough=.9,emit=t.mix(1.,col,wall,'MULTIPLY'),es=t.mul(e,1.6))); M['room'].cycles.emission_sampling='NONE'
    t=NT('curtain'); R=t.n('ShaderNodeObjectInfo').outputs['Random']; g=t.sep(t.tc('UV')); r3=t.n('ShaderNodeTexWhiteNoise',{1:t.mul(R,331.)},noise_dimensions='1D').outputs[0]; r4=t.n('ShaderNodeTexWhiteNoise',{1:t.mul(R,77.)},noise_dimensions='1D').outputs[0]; on=t.math('GREATER_THAN',R,.60); fold=t.math('SINE',t.mul(g[0],70.)); base=t.mix(r4,(.55,.50,.42),(.38,.40,.42)); sh=t.bsdf(col=base,rough=.95,nor=t.bump(fold,.8,.02),emit=t.mix(1.,base,(1.,.66,.34),'MULTIPLY'),es=t.mul(on,t.mixf(r3,.35,1.5)))
    vis=t.math('GREATER_THAN',g[1],r4); M['curtain']=t.out(t.n('ShaderNodeMixShader',{0:vis,1:t.n('ShaderNodeBsdfTransparent').outputs[0],2:sh}).outputs[0]); M['curtain'].cycles.emission_sampling='NONE'
    # ---- 高層ビルのガラス壁（部屋ごとの明かりは位置で決まる）
    for nm,tint,gl in(('tower1',(.05,.075,.09),.07),('tower2',(.075,.065,.05),.10),('tower3',(.03,.045,.07),.05)):
        t=NT(nm); s=t.sep(t.tc()); nz=t.geo().outputs['Normal']; an=t.n('ShaderNodeVectorMath',operation='ABSOLUTE',ins={0:nz}).outputs[0]; ax=t.sep(an); u=t.mixf(t.math('GREATER_THAN',ax[0],.5),s[0],s[1]); cu=t.math('DIVIDE',u,1.5); cv=t.math('DIVIDE',s[2],3.6)
        k=t.comb(t.math('FLOOR',cu),t.math('FLOOR',cv),t.math('GREATER_THAN',ax[0],.5)); q=t.rgb(t.n('ShaderNodeTexWhiteNoise',{0:k}).outputs[1]); q2=t.rgb(t.n('ShaderNodeTexWhiteNoise',{0:t.comb(t.math('FLOOR',t.math('DIVIDE',u,7.5)),t.math('FLOOR',cv),5.)}).outputs[1])
        lit=t.mul(t.math('GREATER_THAN',q2[0],.52),t.math('GREATER_THAN',q[0],.30)); fv=t.math('FRACT',cv); body=t.mul(t.ss(.18,.24,fv),t.ss(.99,.90,fv)); warm=t.mix(q2[1],(1.,.70,.40),(.78,.90,1.)); e=t.mul(t.mul(lit,body),t.mul(t.mixf(q[1],.25,1.),t.ss(.1,1.,fv,.35,1.5)))
        tilt=t.n('ShaderNodeBump',{'Height':t.mul(q[2],1.),'Strength':.02,'Distance':.05}).outputs[0]; wv=t.bump(t.noise(t.tc(),.35,2),.05,.35,tilt)
        M[nm]=t.out(t.bsdf(col=tint,rough=gl,metal=.55,nor=wv,emit=warm,es=t.mul(e,.95),spec=.9)); M[nm].cycles.emission_sampling='NONE'
    # ---- 光るもの
    for k,c,e in(('e_white',(1,.96,.90),9.),('e_cool',(.86,.94,1),11.),('e_shopw',(1.,.72,.42),1.6),('e_shopc',(.85,.94,1.),1.5),('e_lamp',(1.,.70,.38),70.),('e_red',(1,.02,.01),45.),('e_green',(.05,1.,.42),30.),('e_amber',(1.,.38,.02),30.),('e_hand',(1.,.22,.03),16.),('e_off',(.02,.02,.02),.1),('n_pink',(1.,.10,.35),26.),('n_blue',(.10,.38,1.),30.),('n_red',(1.,.05,.03),28.),('n_green',(.08,1.,.35),20.),('n_yel',(1.,.62,.12),22.)): M[k]=emis(k,c,e)
    for n,e in(('mart',3.4),('mart2',2.6),('gas',3.6),('price',2.6),('bill',1.5),('laundry',2.4),('pawn',1.8),('street1',.10),('street2',.10),('oneway',.05)): M['s_'+n]=emis('s_'+n,None,e,GEN+f'sign_{n}.png')
    for i in range(3):
        t=NT(f'paper{i}'); c=t.mix(1.,t.tex(GEN+f'paper{i}.png',t.tc('UV'))[0],(.50,.48,.44),'MULTIPLY'); M[f'paper{i}']=t.out(t.n('ShaderNodeAddShader',{0:t.bsdf(col=c,rough=.65,nor=t.bump(t.noise(t.tc(),25,4),.6,.01)),1:t.n('ShaderNodeBsdfTranslucent',{0:t.mix(1.,c,(.18,.17,.15),'MULTIPLY')}).outputs[0]}).outputs[0])
    t=NT('leafm'); x=t.tex(GEN+'leaf.png',t.tc('UV')); R=t.n('ShaderNodeObjectInfo').outputs['Random']; g=t.geo().outputs['Random Per Island']; c=t.mix(1.,x[0],t.mix(g,(.55,.75,.45),(1.5,1.0,.45)),'MULTIPLY'); sh=t.n('ShaderNodeAddShader',{0:t.bsdf(col=c,rough=.28,spec=.6),1:t.n('ShaderNodeBsdfTranslucent',{0:t.mix(1.,c,(.7,.8,.4),'MULTIPLY')}).outputs[0]}).outputs[0]; M['leaf']=t.out(t.n('ShaderNodeMixShader',{0:t.math('GREATER_THAN',x[1],.5),1:t.n('ShaderNodeBsdfTransparent').outputs[0],2:sh}).outputs[0])
    t=NT('bark'); co=t.tc(); n=t.noise(t.scale(co,(9,9,1.7)),2.,7,.68); M['bark']=t.out(t.bsdf(col=t.mix(n,(.018,.014,.011),(.17,.13,.10)),rough=t.mixf(t.noise(co,2,3),.35,.85),nor=t.bump(n,1.,.03)))
    t=NT('graf'); x=t.tex(GEN+'graffiti.png',t.tc('UV')); co=t.tc(); M['graf']=t.out(t.n('ShaderNodeMixShader',{0:t.mul(x[1],t.ss(.22,.40,t.noise(co,7,7,.7))),1:t.n('ShaderNodeBsdfTransparent').outputs[0],2:t.bsdf(col=x[0],rough=.42,nor=t.bump(t.noise(co,60,4),.4,.004))}).outputs[0])
    t=NT('goods'); R=t.geo().outputs['Random Per Island']; w=t.n('ShaderNodeTexWhiteNoise',{1:t.mul(R,533.)},noise_dimensions='1D').outputs[1]; hs=t.n('ShaderNodeHueSaturation',{'Color':w,'Saturation':1.25,'Value':.75}).outputs[0]; s=t.sep(t.tc()); band=t.math('GREATER_THAN',t.math('FRACT',t.mul(s[2],9.)),.62); M['goods']=t.out(t.bsdf(col=t.mix(t.mul(band,.7),hs,(.8,.78,.72)),rough=.35))
    M['skinrain']=None; del M['skinrain']
    return M

def roads(M,c):
    b=MB(); F=430.
    def grid(x0,y0,x1,y1): b.quad([(x0,y0,0),(x1,y0,0),(x1,y1,0),(x0,y1,0)],'road')
    grid(-HW,-90,HW,F); grid(-F*.5,-HW,-HW,HW); grid(HW,-HW,F*.5,HW); b.obj('road',M,c)
    b=MB(); H=.15; R=2.6
    for sx in(1,-1):
        for sy in(1,-1):
            L=F if sy>0 else 90
            pts=[(sx*HW,sy*L)]+[(sx*(HW+R-R*math.cos(a)),sy*(HW+R-R*math.sin(a))) for a in np.linspace(0,math.pi/2,12)]+[(sx*F*.5,sy*HW)]
            top=[(x,y,H) for x,y in pts]+[(sx*F*.5,sy*L,H)]; f=tuple(range(len(top))); b.add(top,[f if sx*sy<0 else f[::-1]],'walk')
            # 縁石（角を丸めて、ところどころ欠け）
            q=[]; 
            for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
                n=max(1,int(min(math.hypot(x1-x0,y1-y0),70)/2.4)) if math.hypot(x1-x0,y1-y0)>3 else 1
                ln=math.hypot(x1-x0,y1-y0); st=min(ln,70*1.) if ln>3 else ln
                far=(x0,y0) if abs(y0)>L-1 or abs(x0)>F*.5-1 else (x1,y1); nr=(x1,y1) if far==(x0,y0) else (x0,y0)
                if ln<=3: q.append(((x0,y0),(x1,y1)))
                else:
                    d=((far[0]-nr[0])/ln,(far[1]-nr[1])/ln)
                    for i in range(n): q.append(((nr[0]+d[0]*i*2.4,nr[1]+d[1]*i*2.4),(nr[0]+d[0]*(i*2.4+2.39),nr[1]+d[1]*(i*2.4+2.39))))
                    q.append(((nr[0]+d[0]*n*2.4,nr[1]+d[1]*n*2.4),far))
            for p0,p1 in q:
                mx,my=(p0[0]+p1[0])/2,(p0[1]+p1[1])/2; ln=math.hypot(p1[0]-p0[0],p1[1]-p0[1]); an=math.atan2(p1[1]-p0[1],p1[0]-p0[0]); inn=.075; cx,cy=mx+sx*inn*(abs(math.sin(an))),my+sy*inn*abs(math.cos(an)); b.box((cx,cy,.078+rnd.uniform(-.004,.004)),(ln*1.0,.16,.17),'curb',.018,an)
    b.obj('sidewalk',M,c)
    b=MB()
    for x,y,r in((-1.9,2.6,.36),(4.6,-9.6,.36),(2.4,17,.36),(-4.8,-20,.30)):
        b.lathe([(r+.05,.002),(r+.05,.006),(r+.015,.007),(r+.012,.001),(r,.001),(r-.004,.006),(0,.006)],'iron',48,c=(x,y,0))
        for k in range(-4,5):
            for j in range(-4,5):
                if math.hypot(k,j)*.075<r-.05: b.box((x+k*.075,y+j*.075,.008),(.045,.02,.006) if (k+j)%2 else (.02,.045,.006),'iron',.002)
    for x,y,rz in((-6.72,9.5,0),(6.72,-8.2,0),(6.72,12.5,0)):
        b.box((x,y,.004),(.50,.95,.012),'iron',.003); [b.box((x,y-.38+k*.095,.011),(.40,.035,.006),'rubb') for k in range(9)]
    b.obj('manholes',M,c)

_win={}
def window(M,w,h,kind):
    k=(round(w,2),round(h,2),kind)
    if k in _win: return _win[k]
    b=MB(); d=.16; fr='trimw' if kind in('sash','old') else 'trimd'
    b.box((0,-d+.02,.035),(w,.07,.07),fr,.008); b.box((0,-d+.02,h-.035),(w,.07,.07),fr,.008); [b.box((s*(w/2-.035),-d+.02,h/2),(.07,.07,h),fr,.008) for s in(1,-1)]
    if kind in('sash','old'): b.box((0,-d+.03,h*.52),(w-.1,.05,.055),fr,.006); b.box((0,.05,-.05),(w+.24,.20,.10),'stone' if kind=='old' else 'trimw',.015); b.box((0,.03,h+.09),(w+.22,.12,.20),'stone' if kind=='old' else 'trimw',.012)
    else: b.box((0,-d+.03,h/2),(.05,.05,h),fr,.005)
    b.quad([(-w/2,-d,0),(w/2,-d,0),(w/2,-d,h),(-w/2,-d,h)],'gwin'); q=-d-.10; b.quad([(-w/2,q,0),(w/2,q,0),(w/2,q,h),(-w/2,q,h)],'curtain')
    R=-2.4; W=w*.9; 
    b.add([(-W,-d-.2,-.4),(W,-d-.2,-.4),(W,R,-.4),(-W,R,-.4),(-W,-d-.2,h+.4),(W,-d-.2,h+.4),(W,R,h+.4),(-W,R,h+.4)],[(0,1,2,3),(7,6,5,4),(3,2,6,7),(0,3,7,4),(2,1,5,6)],'room',[[(0,0)]*4,[(0,1)]*4,[(0,0),(1,0),(1,1),(0,1)],[(0,0),(1,0),(1,1),(0,1)],[(0,0),(1,0),(1,1),(0,1)]])
    b.box((.2*w,R+.35,.25),(.9,.5,1.1),'wood'); b.box((-.3*w,R+.05,h*.62),(.5,.03,.4),'goods')
    o=b.obj('win_'+kind,M); me=o.data; D.objects.remove(o); _win[k]=me; return me
def facade(M,c,b,p0,ang,W,z0,floors,fh,bay,ww,wh,wall,kind,sill=.85,ac=.12):
    """p0から向きangの方へ幅Wの壁。外向きは進行方向の右。窓の穴は本当に開けて奥行きを作る"""
    ca,sa=math.cos(ang),math.sin(ang); T=lambda u,o,z:(p0[0]+ca*u+sa*o,p0[1]+sa*u-ca*o,z); n=max(1,int(W/bay)); m=(W-n*bay)/2; q=lambda u0,z0_,u1,z1:b.quad([T(u0,0,z0_),T(u1,0,z0_),T(u1,0,z1),T(u0,0,z1)],wall)
    ro=math.atan2(-ca,sa)-math.pi/2+math.pi   # 窓の +y を外向きに
    for f in range(floors):
        za=z0+f*fh; q(0,za,W,za+sill); q(0,za+sill+wh,W,za+fh); u=0.
        for i in range(n):
            u0=m+i*bay+(bay-ww)/2; q(u,za+sill,u0,za+sill+wh); u=u0+ww
            for a,e in((u0,1),(u,-1)): p=[T(a,0,za+sill),T(a,-.2,za+sill),T(a,-.2,za+sill+wh),T(a,0,za+sill+wh)]; b.quad(p if e>0 else p[::-1],wall)
            b.quad([T(u0,0,za+sill+wh),T(u,0,za+sill+wh),T(u,-.2,za+sill+wh),T(u0,-.2,za+sill+wh)],wall); b.quad([T(u0,0,za+sill),T(u0,-.2,za+sill),T(u,-.2,za+sill),T(u,0,za+sill)],wall)
            o=link(D.objects.new('win',window(M,ww,wh,kind)),c); o.location=T(u0+ww/2,0,za+sill); o.rotation_euler=(0,0,ang+math.pi)
            if rnd.random()<ac: x,y,z=T(u0+ww/2+rnd.uniform(-.2,.2),.16,za+sill+.20); b.box((x,y,z),(.62,.55,.40),'galv',.02,ang); x,y,z=T(u0+ww/2,.44,za+sill+.20); b.box((x,y,z),(.5,.012,.3),'black',0,ang)
        q(u,za+sill,W,za+sill+wh)
def block(M,c,name,x0,y0,x1,y1,z0,floors,style,sides='SEWN',top=True,shop=None):
    b=MB(); st={'brick':dict(fh=3.4,bay=2.5,ww=1.15,wh=1.75,wall='brick',kind='old'),'brick2':dict(fh=3.5,bay=2.8,ww=1.3,wh=1.8,wall='brick2',kind='old'),'conc':dict(fh=3.6,bay=3.2,ww=2.4,wh=1.9,wall='conc',kind='mod'),'plast':dict(fh=3.3,bay=2.9,ww=1.4,wh=1.6,wall='plast',kind='sash'),'stone':dict(fh=3.8,bay=2.6,ww=1.3,wh=2.2,wall='stone',kind='old'),'clay':dict(fh=3.3,bay=3.,ww=1.5,wh=1.6,wall='clay',kind='sash')}[style]
    Z=z0+floors*st['fh']; S={'S':((x0,y0),0,x1-x0),'E':((x1,y0),math.pi/2,y1-y0),'N':((x1,y1),math.pi,x1-x0),'W':((x0,y1),-math.pi/2,y1-y0)}
    for k,(p,a,w) in S.items():
        if k in sides.upper() and k in sides: facade(M,c,b,p,a,w,z0,floors,wall=st['wall'],ac=.10 if style in('brick','brick2','plast','clay') else 0,**{q:st[q] for q in('fh','bay','ww','wh','kind')})
        else:
            ca,sa=math.cos(a),math.sin(a); b.quad([(p[0],p[1],z0),(p[0]+ca*w,p[1]+sa*w,z0),(p[0]+ca*w,p[1]+sa*w,Z),(p[0],p[1],Z)],st['wall'])
    dr=random.Random(name)
    for k,(p,a,w) in S.items():
        if k not in sides: continue
        ca,sa=math.cos(a),math.sin(a); n=max(1,int(w/st['bay'])); m=(w-n*st['bay'])/2; T=lambda u,o,z:(p[0]+ca*u+sa*o,p[1]+sa*u-ca*o,z)
        if style in('brick2','stone','conc','clay'):       # 柱型：2〜3窓ごと
            for i in range(0,n+1,2 if style!='conc' else 1): x,y,_=T(m+i*st['bay'],.07,0); b.box((x,y,(z0+Z)/2),(.42 if style!='conc' else .26,.24,Z-z0),st['wall'] if style!='brick2' else 'stone',0,a)
        for f in range(1,floors):                          # 階の帯
            if style in('stone','conc') or f in(1,floors-1): x,y,_=T(w/2,.05,0); b.box((x,y,z0+f*st['fh']+.12),(w,.20,.26),'trimw' if style!='conc' else 'conc',.02,a)
        for i in range(int(w*floors/26)):                  # 換気口・配管・アンテナ
            u,z=dr.uniform(.6,w-.6),z0+dr.randrange(floors)*st['fh']+.38; x,y,_=T(u,.05,0); b.box((x,y,z),(.34,.10,.26),'galv',.01,a)
        for u in((.55,w-.55) if w>12 else (.55,)): x,y,_=T(u,.12,0); b.tube([(x,y,z0),(x,y,Z)],.05,'galv',8); [b.box((x,y,z0+q*st['fh']+1.4),(.16,.16,.06),'iron',0,a) for q in range(floors)]
        if dr.random()<.6: u=dr.uniform(2,w-2); P=[T(u,.05,z0+.3),T(u,.05,z0+st['fh']*1.1),T(min(u+2.2,w-.3),.05,z0+st['fh']*1.12),T(min(u+2.2,w-.3),.05,Z-.4)]; b.tube(P,.014,'rubb',5)
    if z0>0: b.box(((x0+x1)/2,(y0+y1)/2,z0-.02),(x1-x0+.36,y1-y0+.36,.34),'stone' if 'brick' in style or style=='stone' else 'trimw',.04)
    cx,cy,w,d=(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0
    for (px,py,lx,ly) in((cx,y0,w,0),(cx,y1,w,0),(x0,cy,0,d),(x1,cy,0,d)):
        b.box((px,py,Z+.45),(lx+.30,ly+.30,.95),st['wall'],0); b.box((px,py,Z+.98),(lx+.62,ly+.62,.16),'trimw',.03); b.box((px,py,Z+.05),(lx+.55,ly+.55,.22),'trimw',.04)
        if 'brick' in style or style=='stone':
            L=lx or ly; n=int(L/.55); [b.box((px+((i+.5)/n-.5)*lx+(0 if lx else 0),py+((i+.5)/n-.5)*ly,Z+.76),(.18,.55,.26) if lx else (.55,.18,.26),'trimw',.02) for i in range(n)]
    b.quad([(x0,y0,Z+.02),(x1,y0,Z+.02),(x1,y1,Z+.02),(x0,y1,Z+.02)],'roof')
    if top:
        b.box((cx+w*.2,cy+d*.15,Z+1.5),(3.2,3.6,3.),st['wall'],0); 
        for i in range(3): x,y=cx+rnd.uniform(-.35,.2)*w,cy+rnd.uniform(-.35,.35)*d; b.box((x,y,Z+.8),(1.8,1.3,1.4),'galv',.04); b.cyl((x,y,Z+1.5),.42,.12,'black',20)
        if style in('brick','brick2') and rnd.random()<.8:
            x,y=cx-w*.22,cy-d*.2; b.cyl((x,y,Z+3.),1.5,3.2,'wood',28); b.cyl((x,y,Z+6.2),1.62,1.1,'iron',28,.05); [b.tube([(x+a*1.1,y+e*1.1,Z),(x+a*1.1,y+e*1.1,Z+3.)],.07,'iron',6) for a in(1,-1) for e in(1,-1)]; [b.lathe([(1.505,h),(1.53,h+.03),(1.505,h+.06)],'iron',28,c=(x,y,Z+3)) for h in(.4,1.2,2.,2.8)]
    # 雨どい
    for x,y in((x0+.3 if x0>0 else x1-.3,y0-.09),): b.tube([(x,y,z0),(x,y,Z)],.055,'galv',8)
    b.obj(name,M,c)
def fire_escape(M,c,x,y0,z0,floors,fh,sgn):
    b=MB(); w=1.15; L=5.
    for f in range(floors):
        z=z0+f*fh+.55; X=x+sgn*w/2; b.box((X,y0+L/2,z),(w,L,.04),'iron'); 
        for i in range(24): b.box((X,y0+L*(i+.5)/24,z+.03),(w,.03,.03),'iron')
        for k in(.35,.7,1.05): b.tube([(x,y0,z+k),(x+sgn*w,y0,z+k),(x+sgn*w,y0+L,z+k),(x,y0+L,z+k)],.014,'iron',5)
        for i in range(18): b.box((x+sgn*w,y0+L*i/17,z+.52),(.016,.016,1.05),'iron')
        for yy in(y0+.3,y0+L-.3): b.tube([(x,yy,z-.75),(x+sgn*w,yy,z-.02)],.022,'iron',5)
        if f<floors-1:
            for sx in(.30,.88):
                b.tube([(x+sgn*sx,y0+.7,z),(x+sgn*sx,y0+L-1.2,z+fh)],.026,'iron',6)
            for i in range(14): t=(i+.5)/14; b.box((x+sgn*.59,y0+.7+(L-1.9)*t,z+fh*t),(.58,.20,.025),'iron')
    b.obj('fire_escape',M,c)
def text(s,M,mat,loc,rot,size,c,bev=.012,fill=False):
    cu=D.curves.new('neon','FONT'); cu.body=s; cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.fill_mode='FRONT' if fill else 'NONE'; cu.bevel_depth=bev; cu.bevel_resolution=3; cu.materials.append(M[mat]); o=link(D.objects.new('neon_'+s,cu),c); o.location=loc; o.rotation_euler=rot; return o
def shopfront(M,c,x,y0,y1,sgn,h=4.2,wall='brick',sign=None,neon=(),awning=None,interior='shelf',seed=1):
    """x面（通りに面した壁）の1階の店。sgn=+1 なら +x を向く"""
    r=random.Random(seed); b=MB(); L=y1-y0; cy=(y0+y1)/2; dz=2.95; X=lambda o:x+sgn*o
    b.box((X(-.12),y0+.25,h/2),(.34,.5,h),wall); b.box((X(-.12),y1-.25,h/2),(.34,.5,h),wall); b.box((X(-.05),cy,.28),(.26,L-1.,.56),'stone',.02); b.box((X(-.10),cy,(dz+h)/2),(.30,L,h-dz),'trimd',.02)
    dy=cy+L*.16; n=max(2,int((L-1)/1.9))
    for i in range(n+1): yy=y0+.5+(L-1.)*i/n; b.box((X(-.06),yy,(dz+.56)/2),(.09,.07,dz-.56+.6),'trimd',.008)
    b.box((X(-.06),cy,2.42),(.08,L-1,.06),'trimd',.008); b.quad([(X(-.06),y0+.5,.56),(X(-.06),y1-.5,.56),(X(-.06),y1-.5,dz),(X(-.06),y0+.5,dz)],'glass')
    b.box((X(.03),dy,1.12),(.05,.95,2.2),'glass'); [b.box((X(.04),dy+s*.47,1.12),(.07,.08,2.24),'steel',.01) for s in(1,-1)]; b.box((X(.04),dy,.10),(.07,.95,.2),'steel',.01); b.box((X(.04),dy,2.2),(.07,.95,.09),'steel',.01); b.tube([(X(.12),dy+.33,.8),(X(.12),dy+.33,1.35)],.016,'steel',8)
    Dp=7.; b.quad([(X(-.2),y0+.2,.16),(X(-Dp),y0+.2,.16),(X(-Dp),y1-.2,.16),(X(-.2),y1-.2,.16)],'tile'); b.quad([(X(-.2),y0+.2,dz+.1),(X(-Dp),y0+.2,dz+.1),(X(-Dp),y1-.2,dz+.1),(X(-.2),y1-.2,dz+.1)],'whitep'); b.quad([(X(-Dp),y0+.2,.1),(X(-Dp),y1-.2,.1),(X(-Dp),y1-.2,dz+.1),(X(-Dp),y0+.2,dz+.1)],'plast'); [b.quad([(X(-.2),yy,.1),(X(-Dp),yy,.1),(X(-Dp),yy,dz+.1),(X(-.2),yy,dz+.1)],'plast') for yy in((y0+.21,y1-.21) if seed!=3 else (y1-.21,))]
    for i in range(int(L/2.6)):
        for k in(1.6,4.2): b.box((X(-k),y0+1.3+i*2.6,dz+.06),(.22,1.4,.05),'e_cool' if interior!='bar' else 'e_white')
    def shelf(sx,ya,yb,zt=1.75):
        b.box((X(-sx),(ya+yb)/2,zt/2+.1),(.08,yb-ya,zt),'whitep')
        for z in np.arange(.28,zt,.36):
            b.box((X(-sx),(ya+yb)/2,z),(.62,yb-ya,.03),'whitep')
            for side in(.2,-.2):
                y=ya+.05
                while y<yb-.1: w=r.uniform(.06,.17); hh=r.uniform(.12,.30); b.box((X(-sx+side),y+w/2,z+.02+hh/2),(r.uniform(.1,.18),w*.92,hh),'goods'); y+=w
    if interior=='shelf': [shelf(s,y0+.9,y1-.9) for s in(1.5,3.1,4.7)]; shelf(6.6,y0+.5,y1-.5,2.3)
    elif interior=='wash': 
        y=y0+.8
        while y<y1-1: b.box((X(-3.),y,.75),(.75,.78,1.15),'whitep',.03); b.lathe([(.19,0),(.25,.0),(.25,.03),(.19,.03)],'steel',28,'x',(X(-3.)+sgn*.38,y,.78)); b.lathe([(0,.01),(.19,.012)],'black',28,'x',(X(-3.)+sgn*.38,y,.78)); y+=.82
    else: b.box((X(-2.2),cy,.7),(.6,L-2,1.15),'wood',.02); shelf(5.,y0+1,y1-1,2.4)
    if sign: s=sign; b.box((X(.16),cy,h-.52),(.28,L*.80,.95),'trimd',.03); yy=(cy-sgn*0-L*.385,cy+L*.385); a,e=(yy if sgn>0 else yy[::-1]); b.quad([(X(.305),a,h-.95),(X(.305),e,h-.95),(X(.305),e,h-.10),(X(.305),a,h-.10)],'s_'+s)
    if awning:
        n=10; b.add([(X(.02),y0+.6,3.05),(X(.02),y1-.6,3.05),(X(1.35),y1-.6,2.45),(X(1.35),y0+.6,2.45),(X(1.35),y1-.6,2.2),(X(1.35),y0+.6,2.2)],[(0,1,2,3),(3,2,4,5)],awning); b.tube([(X(1.34),y0+.6,2.45),(X(1.34),y1-.6,2.45)],.018,'galv',6)
    b.obj('shop',M,c)
    for (s,m,oy,z,sz) in neon: text(s,M,m,(X(-.0),cy+oy,z),(math.pi/2,0,math.pi/2*sgn),sz,c)
    l=D.lights.new('shop_in','AREA'); l.energy=95 if interior!='bar' else 45; l.color=(.92,.96,1.) if interior!='bar' else (1.,.62,.35); l.shape='RECTANGLE'; l.size=L*.8; l.size_y=4.5; o=link(D.objects.new('shop_in',l),c); o.location=(X(-3.),cy,dz-.02); o.rotation_euler=(0,0,math.pi/2)
def mart(M,c):
    # 角のコンビニ：東面（大通り）と南面（横道）の両方がガラス張り
    shopfront(M,c,-LOT,LOT,LOT+17,1,4.6,'whitep','mart',(('OPEN','n_red',-5.6,2.1,.42),('ATM','n_blue',-3.3,2.1,.34),('COLD BEER','n_yel',6.2,2.1,.30)),None,'shelf',3)
    b=MB(); x0,x1=-LOT-15,-LOT; y=LOT; b.box(((x0+x1)/2,y+.12,3.75),(15,.3,1.7),'green',.02); b.quad([(x0+1.5,y-.05,3.95),(x1-1.,y-.05,3.95),(x1-1.,y-.05,4.5),(x0+1.5,y-.05,4.5)],'s_mart2'); b.box(((x0+x1)/2,y+.12,.28),(15,.3,.56),'stone')
    for i in range(8): b.box((x0+i*15/7,y+.06,1.7),(.08,.09,2.6),'trimd')
    b.quad([(x0,y+.06,.56),(x1,y+.06,.56),(x1,y+.06,2.95),(x0,y+.06,2.95)],'glass'); b.box(((x0+x1)/2,y+8.5,4.75),(15.4,17.4,.35),'trimw',.04); [b.box((x0+2+i*3.4,y+4+(i%2)*6,5.4),(1.8,1.4,1.1),'galv',.04) for i in range(4)]; b.quad([(x0,y+17,0),(x0,y,0),(x0,y,4.6),(x0,y+17,4.6)],'brick2')
    b.box((x0+3,y-.75,1.02),(1.6,.8,1.75),'whitep',.04); b.box((x0+3,y-1.16,1.1),(1.4,.02,1.3),'blue')   # 氷の箱
    # 横道側の店内：天井灯・棚・ガラスの貼り紙
    r=random.Random(77)
    for i in range(4):
        for k in(2.2,5.): b.box((x0+2.2+i*3.4,y+k,3.02),(1.5,.24,.05),'e_cool')
    for k in(2.4,4.6):
        b.box((x0+4.,y+k,.95),(6.6,.08,1.7),'whitep')
        for z in np.arange(.3,1.8,.36):
            b.box((x0+4.,y+k,z),(6.6,.62,.03),'whitep'); X=x0+.8
            while X<x0+7.1: w=r.uniform(.07,.18); hh=r.uniform(.13,.30); b.box((X+w/2,y+k-.2,z+.02+hh/2),(w*.92,r.uniform(.1,.18),hh),'goods'); X+=w
    for i,(px,pz,w,h) in enumerate(((x1-1.1,1.75,.62,.84),(x1-1.95,1.55,.50,.70),(x1-4.9,1.9,.62,.84),(x1-9.,1.6,.62,.84))): b.quad([(px-w/2,y+.045,pz-h/2),(px+w/2,y+.045,pz-h/2),(px+w/2,y+.045,pz+h/2),(px-w/2,y+.045,pz+h/2)],f'paper{i%3}')
    b.box((x1-.25,y-.10,2.4),(.42,.16,.55),'galv',.02); b.tube([(x1-.25,y-.10,2.68),(x1-.25,y-.10,4.6)],.022,'galv',6)
    text('OPEN 24 HRS',M,'n_red',(x1-3.2,y+.02,2.55),(math.pi/2,0,0),.34,c)
    for xx in(x0+4,x1-4): l=D.lights.new('shop_in','AREA'); l.energy=80; l.color=(.92,.96,1.); l.shape='RECTANGLE'; l.size=6; l.size_y=4; o=link(D.objects.new('shop_in',l),c); o.location=(xx,y+3.2,2.9)
    b.obj('mart2',M,c)
def gas(M,c):
    x0,y0=LOT+1,LOT+1.; cx,cy=LOT+11.5,LOT+9.; b=MB(); W,Dp=15.,9.5
    b.box((cx,cy,5.55),(W,Dp,.95),'whitep',.03); b.box((cx,cy,5.07),(W-.3,Dp-.3,.04),'whitep')
    for s in(1,-1): b.box((cx,cy+s*(Dp/2+.02),5.62),(W+.06,.05,.42),'redp',.01); b.box((cx+s*(W/2+.02),cy,5.62),(.05,Dp+.06,.42),'redp',.01)
    b.quad([(cx-3.4,cy-Dp/2-.06,5.28),(cx+.6,cy-Dp/2-.06,5.28),(cx+.6,cy-Dp/2-.06,5.98),(cx-3.4,cy-Dp/2-.06,5.98)],'s_gas'); b.quad([(cx-W/2-.06,cy+2,5.28),(cx-W/2-.06,cy-2,5.28),(cx-W/2-.06,cy-2,5.98),(cx-W/2-.06,cy+2,5.98)],'s_gas')
    for i in range(4):
        for j in range(3): b.box((cx-5.4+i*3.6,cy-3.+j*3.,5.03),(.62,.62,.05),'steel',.01); b.box((cx-5.4+i*3.6,cy-3.+j*3.,5.0),(.52,.52,.02),'e_white')
    for i in(-3.6,3.6):
        X=cx+i; b.box((X,cy,.24),(1.3,6.2,.2),'curb',.05); [b.box((X,cy+s*2.4,2.6),(.36,.36,5.),'whitep',.03) for s in(1,-1)]
        for s in(1,-1):
            y=cy+s*1.05; b.box((X,y,.95),(.62,1.0,1.3),'whitep',.04); b.box((X,y,1.85),(.60,1.0,.5),'redp',.04); b.box((X,y,2.18),(.66,1.06,.16),'steel',.03)
            for q in(1,-1):
                b.box((X+q*.315,y,1.80),(.02,.62,.30),'e_off',.004); b.box((X+q*.328,y-.05,1.84),(.004,.40,.10),'n_green'); b.box((X+q*.315,y,1.28),(.02,.70,.36),'black',.004)
                for h in(-.24,0,.24): b.box((X+q*.34,y+h,.98),(.09,.07,.24),'black',.02); b.tube([(X+q*.36,y+h,.88),(X+q*.46,y+h*1.4,.35),(X+q*.44,y+h*1.9,.30),(X+q*.36,y+h*2.,1.0),(X+q*.32,y+h*2.,1.55)],.014,'rubb',7)
        for s in(1,-1): b.cyl((X,cy+s*3.4,.14),.08,1.0,'yel',16); b.box((X+.7,cy+s*2.2,.62),(.4,.4,.85),'blue',.03)
    px,py=LOT-1.2,LOT+.6; b.cyl((px,py,.1),.11,6.2,'steel',18); b.box((px,py,5.7),(1.75,.34,2.9),'trimd',.03); [b.quad([(px-s*.80,py-s*.18,4.32),(px+s*.80,py-s*.18,4.32),(px+s*.80,py-s*.18,7.08),(px-s*.80,py-s*.18,7.08)],'s_price') for s in(1,-1)]
    # 奥の落書き塀と売店
    Y=LOT+20.; b.box((LOT+13,Y+.15,1.7),(26,.3,3.4),'brick2'); b.box((LOT+13,Y+.15,3.46),(26.2,.42,.14),'stone',.03); b.quad([(LOT+.3,Y-.004,.2),(LOT+9.2,Y-.004,.2),(LOT+9.2,Y-.004,3.4),(LOT+.3,Y-.004,3.4)],'graf')
    b.box((LOT+19,Y-3,1.8),(9,5.6,3.6),'plast'); b.box((LOT+19,Y-3,3.8),(9.6,6.2,.4),'redp',.03); b.quad([(LOT+15,Y-5.82,.5),(LOT+22,Y-5.82,.5),(LOT+22,Y-5.82,2.8),(LOT+15,Y-5.82,2.8)],'e_white')
    b.obj('gas_station',M,c)
    for i in range(3): l=D.lights.new('canopy','AREA'); l.energy=260; l.color=(.95,.98,1.); l.shape='RECTANGLE'; l.size=3; l.size_y=7.5; o=link(D.objects.new('canopy',l),c); o.location=(cx-4.8+i*4.8,cy,4.95)
def signal_head(b,p,yaw,state,vis=True):
    f=Vector((math.sin(yaw),-math.cos(yaw),0)); R_=Vector((math.cos(yaw),math.sin(yaw),0)); x,y,z=p; b.box((x,y,z),(.36,.26,1.08),'yel',.03,yaw); b.box((x-f.x*.0,y-f.y*.0,z),(.62,.03,1.36),'black',.01,yaw)
    for i,(k,m) in enumerate((('r','e_red'),('y','e_amber'),('g','e_green'))):
        zz=z+.34-.34*i; q=[Vector((x,y,zz))+f*.142+(R_*math.cos(a)+Vector((0,0,1))*math.sin(a))*.142 for a in np.linspace(0,2*math.pi,25)[:-1]]; b.add([tuple(v) for v in q],[tuple(range(24))],m if state==k else 'e_off')
        h=[];n=14      # ひさし
        for a in np.linspace(-.25*math.pi,1.25*math.pi,n):
            d=R_*math.cos(a)+Vector((0,0,1))*math.sin(a); h+=[tuple(Vector((x,y,zz))+f*.13+d*.158),tuple(Vector((x,y,zz))+f*(.13+.24)+d*.158)]
        b.add(h,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(n-1)],'black',smooth=True)
def signals(M,c):
    b=MB()
    def mast(px,py,dx,dy,L,yaw,st,name):
        b.cyl((px,py,.14),.24,.35,'galv',20); b.tube([(px,py,.1),(px,py,3.),(px,py,7.6)],[.15,.13,.10],'galv',18); b.tube([(px,py,6.15),(px+dx*L*.5,py+dy*L*.5,6.5),(px+dx*L,py+dy*L,6.62)],[.11,.085,.055],'galv',14)
        f=Vector((math.sin(yaw),-math.cos(yaw),0))
        for k in(.52,.94): x,y=px+dx*L*k,py+dy*L*k; signal_head(b,(x+f.x*.2,y+f.y*.2,6.05),yaw,st); b.box((x+f.x*.08,y+f.y*.08,6.35),(.08,.14,.6),'galv',.01,yaw)
        signal_head(b,(px+f.x*.3,py+f.y*.3,3.2),yaw,st)
        x,y=px+dx*L*.27,py+dy*L*.27; r=Vector((math.cos(yaw),math.sin(yaw),0)); o=Vector((x,y,5.95))+f*.13; b.quad([tuple(o-r*.95+Vector((0,0,-.2))),tuple(o+r*.95+Vector((0,0,-.2))),tuple(o+r*.95+Vector((0,0,.2))),tuple(o-r*.95+Vector((0,0,.2)))],name); b.box((x+f.x*.1,y+f.y*.1,5.95),(1.96,.03,.46),'galv',.005,yaw)
        # 歩行者用
        q=Vector((px,py,2.55))+f*.32-r*.0; b.box(tuple(q),(.46,.24,.46),'black',.02,yaw); a=q+f*.125; b.quad([tuple(a+r*s*.10+Vector((0,0,z))) for s,z in((-1,-.13),(1,-.13),(1,.13),(-1,.13))],'e_hand' if st=='g' else 'e_white')
        b.tube([(px,py,7.5),(px-dx*0+dx*2.4,py+dy*2.4,8.9)],[.07,.045],'galv',10); b.box((px+dx*2.8,py+dy*2.8,8.92),(.75,.28,.11),'galv',.03,math.atan2(dy,dx)); b.box((px+dx*2.85,py+dy*2.85,8.86),(.52,.2,.02),'e_lamp',0,math.atan2(dy,dx)); lamp(c,(px+dx*2.85,py+dy*2.85,8.8))
    e=HW+1.35
    mast(e,e,-1,0,7.2,0,'r','s_street2'); mast(-e,-e,1,0,7.2,math.pi,'r','s_street2'); mast(-e,e,0,-1,7.2,math.pi/2,'g','s_street1'); mast(e,-e,0,1,7.2,-math.pi/2,'g','s_street1')
    lamp(c,(4.6,-18.5,8.6),300)
    b.obj('signals',M,c)
def lamp(c,p,e=420):
    l=D.lights.new('street','SPOT'); l.energy=e*3.2; l.color=(1.,.66,.36); l.spot_size=math.radians(140); l.spot_blend=.6; l.shadow_soft_size=.16; o=link(D.objects.new('street',l),c); o.location=p
def lamps(M,c):
    b=MB()
    for y in list(range(32,300,30))+[-34]:
        for s in(1,-1):
            x=s*(HW+.75); yy=y+(6 if s>0 else 0); b.cyl((x,yy,.14),.17,.5,'black',16); b.tube([(x,yy,.1),(x,yy,8.2),(x-s*.5,yy,8.9),(x-s*2.2,yy,9.1)],[.10,.07,.05,.04],'black',12); b.box((x-s*2.5,yy,9.08),(.8,.28,.12),'black',.03); b.box((x-s*2.55,yy,9.01),(.56,.2,.02),'e_lamp')
            if y<160: lamp(c,(x-s*2.55,yy,8.95))
    for x in range(26,190,28):
        for sx in(1,-1):
            for sy in(1,-1):
                X=sx*(x+(7 if sy>0 else 0)); Y=sy*(HW+.75); b.cyl((X,Y,.14),.17,.5,'black',16); b.tube([(X,Y,.1),(X,Y,8.2),(X,Y-sy*.5,8.9),(X,Y-sy*2.2,9.1)],[.10,.07,.05,.04],'black',12); b.box((X,Y-sy*2.5,9.08),(.28,.8,.12),'black',.03); b.box((X,Y-sy*2.55,9.01),(.2,.56,.02),'e_lamp')
                if x<90: lamp(c,(X,Y-sy*2.55,8.95))
    b.obj('lamps',M,c)
def hydrant(M,c,x,y,rz=0.):
    b=MB(); b.lathe([(.0,.0),(.17,.0),(.17,.03),(.115,.045),(.105,.09),(.105,.46),(.125,.47),(.125,.50),(.14,.505),(.14,.535),(.12,.54),(.115,.60),(.085,.67),(.035,.705),(.03,.75),(.0,.75)],'hyd',40)
    b.lathe([(.0,.0),(.07,.0),(.07,.055),(.055,.06),(.055,.13)],'hyd',24,'y',(0,-.21,.36)); b.lathe([(.055,-.02),(.055,.12)],'hyd',24,'y',(0,-.16,.36)); [b.lathe([(0,0),(.045,0),(.05,.05),(.038,.06),(.038,.12)],'hyd',20,'x',(s*.20 if s<0 else .20,0,.40)) for s in(-1,)]; b.lathe([(.038,.0),(.038,.10),(.05,.105),(.045,.155),(0,.155)],'hyd',20,'x',(.08,0,.40))
    for k in range(8): a=k*math.pi/4; b.cyl((.128*math.cos(a),.128*math.sin(a),.50),.011,.05,'iron',6); b.cyl((.148*math.cos(a),.148*math.sin(a),.03),.013,.025,'iron',6)
    b.cyl((0,0,.74),.022,.045,'iron',5); b.box((0,-.235,.36),(.035,.03,.035),'iron',.004)
    pts=[(.0,-.17,.31)]+[(.03+.06*math.sin(i*.9),-.17+.05*math.cos(i*.7)*0-.02,.31-.13*math.sin(math.pi*i/8)) for i in range(1,8)]+[(.09,-.08,.33)]; b.tube(pts,.005,'iron',5)
    o=b.obj('hydrant',M,c,auto=40); o.location=(x,y,.15); o.rotation_euler=(0,0,rz)
def trashcan(M,c,x,y):
    b=MB(); b.lathe([(.0,.05),(.24,.05),(.27,.10),(.29,.85),(.31,.88),(.31,.92),(.27,.92)],'black',32); 
    for i in range(26): a=2*math.pi*i/26; b.tube([(.30*math.cos(a),.30*math.sin(a),.08),(.325*math.cos(a),.325*math.sin(a),.45),(.33*math.cos(a),.33*math.sin(a),.90)],.011,'green',5)
    for z,r in((.08,.305),(.5,.332),(.90,.335)): b.lathe([(r-.004,z-.02),(r+.008,z-.02),(r+.008,z+.02),(r-.004,z+.02)],'green',40,closed=True)
    b.lathe([(.33,.92),(.30,1.02),(.16,1.10),(.15,1.10)],'green',32)
    v=[];r=random.Random(4)   # ふくらんだゴミ袋
    b.lathe([(.0,.98),(.09,.99),(.20,.93),(.24,.86)],'rubb',18)
    for i in range(6): b.box((r.uniform(-.15,.15),r.uniform(-.15,.15),1.02),(.09,.07,.13),r.choice(['goods','whitep']),.01,r.random()*3)
    o=b.obj('trashcan',M,c); o.location=(x,y,.15)
    b=MB()      # 横に置かれたゴミ袋
    for k,(dx,dy,s) in enumerate(((.62,.1,.34),(.95,.42,.28),(.72,.62,.30))):
        P=[];F=[];n=26;m=16
        for i in range(m+1):
            for j in range(n):
                th=math.pi*i/m; ph=2*math.pi*j/n; q=s*(1+.10*math.sin(ph*5+k)*math.sin(th*4)+.06*r.uniform(-1,1)+.05*math.sin(ph*9+i)); z=math.cos(th); P.append((dx+q*math.sin(th)*math.cos(ph)*(1-.35*max(z,0)**2),dy+q*math.sin(th)*math.sin(ph)*(1-.35*max(z,0)**2),max(s*.72+q*z*.80+(.10 if i==0 else 0),0.)))
        for i in range(m):
            for j in range(n): F.append((i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n))
        b.add(P,F,'bag',smooth=True)
    t=NT('bag'); co=t.tc(); M['bag']=t.out(t.bsdf(col=(.010,.010,.011),rough=.22,nor=t.bump(t.n('ShaderNodeTexNoise',{'Vector':co,'Scale':16.,'Detail':5.,'Distortion':1.6}).outputs[0],.9,.03),coat=.4)); o=b.obj('trashbags',M,c); o.location=(x,y,.15)
def furniture(M,c):
    b=MB()
    def meter(x,y): b.cyl((x,y,.15),.03,1.1,'galv',12); b.box((x,y,1.36),(.14,.20,.26),'galv',.04); b.lathe([(0,.012),(.06,.0)],'e_off',14,'x',(x+(.075 if x<0 else -.075),y,1.42))
    for i in range(8): meter(HW+.45,15.5+i*6.2+20); meter(-HW-.45,15.+i*6.2)
    for i,(m) in enumerate(('redp','blue','yel')):  # 新聞の自販機
        x,y=-HW-1.,10.8+i*.55; b.box((x,y,.75),(.42,.48,.72),m,.02); b.box((x+.215,y,.86),(.01,.36,.36),'gwin'); b.box((x+.20,y,.86),(.01,.36,.36),'paper%d'%i); b.cyl((x,y,.15),.05,.3,'black',10); b.box((x,y,.16),(.4,.4,.03),'black')
    b.box((HW+12.6,8.2,.95),(1.3,.75,1.55),'green',.02); b.box((HW+12.6,8.2,1.74),(1.36,.82,.06),'green',.01)          # 信号の制御盤
    for sx,y in((HW+.6,-13.6),(-HW-.6,13.6)): b.cyl((sx,y,.14),.03,2.9,'galv',10); b.quad([(sx-.45,y-.04,2.55),(sx+.45,y-.04,2.55),(sx+.45,y-.04,2.85),(sx-.45,y-.04,2.85)],'s_oneway')
    # 電柱と電線
    ps=[(-HW-SW+.5,y) for y in(-30,13.4,44,76,110)]
    for x,y in ps: b.tube([(x,y,0),(x,y,11.5)],[.17,.12],'wood',14); [b.box((x,y,z),(2.4,.10,.12),'wood',.01) for z in(10.6,11.1)]; b.cyl((x+.35,y,8.6),.24,1.0,'galv',18); [b.cyl((x+o,y,11.16),.035,.12,'trimw',8) for o in(-1.05,-.4,.4,1.05)]
    for (x0,y0),(x1,y1) in zip(ps,ps[1:]):
        for o,z in((-1.05,11.25),(-.4,11.25),(.4,11.25),(1.05,11.25),(0,8.1),(.1,7.7)): b.tube([(x0+o,y0+(y1-y0)*t,z-1.0*4*t*(1-t)) for t in np.linspace(0,1,18)],.011 if z>9 else .022,'rubb',5,cap=False)
    for y in(13.4,44): b.tube([(-HW-SW+.5+(2*HW+2*SW+2)*t,y+t*2,8.1-1.6*4*t*(1-t)) for t in np.linspace(0,1,24)],.014,'rubb',5,cap=False)
    b.obj('furniture',M,c); hydrant(M,c,HW+1.0,11.3,-.5); hydrant(M,c,HW+.9,-16.,2.); trashcan(M,c,HW+2.15,9.0); trashcan(M,c,-HW-1.1,-9.4)
    b=MB()          # バス停のベンチ
    for k in range(4): b.box((0,-.16+k*.11,.46),(1.8,.085,.035),'wood',.008)
    for k in range(3): b.box((0,.25+k*.02,.62+k*.12),(1.8,.03,.09),'wood',.008)
    [b.tube([(s*.75,-.18,0),(s*.75,-.16,.43),(s*.75,.22,.43),(s*.75,.30,.92)],.022,'black',8) for s in(1,-1)]; o=b.obj('bench',M,c); o.location=(-HW-2.4,21.,.15); o.rotation_euler=(0,0,math.pi/2)
def tree(M,c,x,y,seed,h=6.8,nl=5200):
    """幹→枝分かれ→葉。風：頂点の高さに応じた揺れ（時間で動く）"""
    r=random.Random(seed); b=MB(); tips=[]
    def br(p,d,L,R,lv):
        pts=[p];rs=[R];q=Vector(p);dd=Vector(d).normalized(); n=6
        for i in range(n): dd=(dd+Vector((r.gauss(0,.13),r.gauss(0,.13),.05+(.03 if lv else 0)))).normalized(); q=q+dd*L/n; pts.append(tuple(q)); rs.append(R*(1-.55*(i+1)/n))
        b.tube(pts,rs,'bark',max(4,12-lv*3))
        if lv>=3: tips.extend(pts[2:]); return
        for k in range((6,5,4)[lv]):
            t=r.uniform(.45 if lv==0 else .3,1.); i=min(int(t*n),n); a=r.uniform(0,6.28); s=r.uniform(.55,1.05); ax=dd.orthogonal().normalized(); e=(dd*math.cos(s)+(ax*math.cos(a)+dd.cross(ax)*math.sin(a))*math.sin(s)); br(pts[i],(e.x,e.y,e.z*.8+.18),L*r.uniform(.42,.62),rs[i]*.62,lv+1)
    br((0,0,0),(0,0,1),h*.62,.115,0); b.obj('_t',M,c); o=D.objects['_t']; o.name='tree'; o.location=(x,y,.12)
    n=nl; tp=np.array(tips); g=np.random.default_rng(seed); i=g.integers(0,len(tp),n); P=tp[i]+g.normal(size=(n,3))*[.20,.20,.16]; u=g.normal(size=(n,3)); u[:,2]=u[:,2]*.5-.6; u/=np.linalg.norm(u,axis=1)[:,None]; w=np.cross(u,g.normal(size=(n,3))); w/=np.linalg.norm(w,axis=1)[:,None]; s=g.uniform(.055,.10,n)[:,None]
    nr=np.cross(u,w); V=np.stack([P-w*s*.5,P+w*s*.5,P+w*s*.5+u*s*1.35+nr*s*.18,P-w*s*.5+u*s*1.35+nr*s*.18],1).reshape(-1,3); me=D.meshes.new('leaves'); me.from_pydata(V.tolist(),[],np.arange(n*4).reshape(-1,4).tolist()); uv=me.uv_layers.new(name='UV').data; uv.foreach_set('uv',np.tile(np.array([[.1,0],[.9,0],[.9,1],[.1,1]],'f4'),(n,1)).ravel()); me.materials.append(M['leaf']); lo=link(D.objects.new('leaves',me),c); lo.parent=o
    for q in(o,lo): wind(q,.07 if q is lo else .0)
    bb=MB(); bb.box((x,y,.155),(1.3,1.3,.02),'iron',.004); bb.obj('treegrate',M,c)
def wind(o,flutter):
    g=D.node_groups.get('wind%d'%(flutter>0))
    if not g:
        g=D.node_groups.new('wind%d'%(flutter>0),'GeometryNodeTree'); g.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); g.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry')
        N=g.nodes.new; L=g.links.new; i,ou,sp,po,tm=N('NodeGroupInput'),N('NodeGroupOutput'),N('GeometryNodeSetPosition'),N('GeometryNodeInputPosition'),N('GeometryNodeInputSceneTime')
        sx=N('ShaderNodeSeparateXYZ'); L(po.outputs[0],sx.inputs[0]); h=N('ShaderNodeMath'); h.operation='POWER'; L(sx.outputs[2],h.inputs[0]); h.inputs[1].default_value=1.6
        def noise(sc,sp_,amp,det=2):
            ad=N('ShaderNodeVectorMath'); L(po.outputs[0],ad.inputs[0]); cb=N('ShaderNodeCombineXYZ'); m=N('ShaderNodeMath'); m.operation='MULTIPLY'; L(tm.outputs[0],m.inputs[0]); m.inputs[1].default_value=sp_; L(m.outputs[0],cb.inputs[0]); L(cb.outputs[0],ad.inputs[1]); t=N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=det; L(ad.outputs[0],t.inputs['Vector']); s=N('ShaderNodeVectorMath'); s.operation='SUBTRACT'; L(t.outputs[1],s.inputs[0]); s.inputs[1].default_value=(.38,.5,.55); k=N('ShaderNodeVectorMath'); k.operation='SCALE'; L(s.outputs[0],k.inputs[0]); k.inputs['Scale'].default_value=amp; return k.outputs[0]
        a=noise(.22,2.2,.055); mh=N('ShaderNodeVectorMath'); mh.operation='SCALE'; L(a,mh.inputs[0]); L(h.outputs[0],mh.inputs['Scale']); off=mh.outputs[0]
        if flutter: s=N('ShaderNodeVectorMath'); L(off,s.inputs[0]); L(noise(3.2,5.,.16),s.inputs[1]); off=s.outputs[0]
        L(i.outputs[0],sp.inputs[0]); L(off,sp.inputs['Offset']); L(sp.outputs[0],ou.inputs[0])
    m=o.modifiers.new('風','NODES'); m.node_group=g
def tower(M,c,x,y,w,d,h,mat,rz=0.,podium=True,crown=True):
    b=MB(); b.box((0,0,h/2),(w,d,h),mat); n=int(w/1.5); k=int(d/1.5)
    for i in range(n+1): [b.box((-w/2+w*i/n,s*(d/2+.06),h/2),(.09 if i%5 else .28,.16,h),'trimd') for s in(1,-1)]
    for i in range(k+1): [b.box((s*(w/2+.06),-d/2+d*i/k,h/2),(.16,.09 if i%5 else .28,h),'trimd') for s in(1,-1)]
    for f in range(1,int(h/3.6)+1): b.box((0,0,f*3.6),(w+.14,d+.14,.30),'trimd')
    b.box((0,0,h+1.4),(w*.8,d*.8,2.8),'conc'); b.box((0,0,h+.4),(w+.3,d+.3,.8),'trimd'); 
    if crown: b.tube([(w*.1,0,h),(w*.1,0,h+rnd.uniform(9,20))],[.25,.05],'galv',8); b.box((w*.1,0,h+8),(.3,.3,.3),'e_red')
    o=b.obj('tower',M,c); o.location=(x,y,0); o.rotation_euler=(0,0,rz)
def buildings(M,c):
    mart(M,c); gas(M,c); bk=lambda *a,**k:block(M,c,*a,**k); L=LOT
    # 左の並び
    bk('apt1',-L-16,L+17.6,-L,L+33,4.4,6,'brick','SE'); shopfront(M,c,-L,L+17.6,L+25,1,4.4,'brick','laundry',(('24H','n_blue',2.2,2.,.5),),None,'wash',5); shopfront(M,c,-L,L+25,L+33,1,4.4,'brick','pawn',(('CASH','n_yel',-1.8,2.,.45),('BAR','n_pink',2.,2.,.6)),'awn','bar',6); fire_escape(M,c,-L,L+19,4.4,6,3.4,1)
    b=MB(); b.box((-L-7.5,L+17.45,11.2),(11,.25,5.6),'trimd',.03); b.quad([(-L-12.8,L+17.3,8.6),(-L-2.2,L+17.3,8.6),(-L-2.2,L+17.3,13.8),(-L-12.8,L+17.3,13.8)],'s_bill'); [b.tube([(-L-12+i*3,L+17.4,14.2),(-L-12+i*3,L+16.5,14.6)],.03,'black',6) for i in range(4)]; b.obj('billboard',M,c)
    for i in range(4): l=D.lights.new('bill','SPOT'); l.energy=320; l.color=(1.,.9,.75); l.spot_size=1.6; l.spot_blend=.8; l.shadow_soft_size=.08; o=link(D.objects.new('bill',l),c); o.location=(-L-12+i*3,L+16.4,14.6); o.rotation_euler=(math.radians(20),0,0)
    y=L+34; sty=['plast','stone','brick2','conc','brick','clay','stone','conc','brick2']
    for i,s in enumerate(sty):
        w=[14,18,15,22,16,17,20,24,22][i]; fl=[4,8,5,10,6,5,12,9,11][i]; bk(f'L{i}',-L-15,y,-L,y+w,4.4,fl,s,'SE' if i<6 else 'E',top=i<6); shopfront(M,c,-L,y,y+w,1,4.4,'stone' if i%2 else 'brick2',None,((['PIZZA','HOTEL','DINER','BOOKS','TACOS','DELI','LIQUOR','GYM','NAILS'][i],['n_red','n_pink','n_blue','n_yel','n_green','n_red','n_blue','n_yel','n_pink'][i],0,3.6,.75),),['awn','redp',None][i%3],['shelf','bar'][i%2],20+i) if i<6 else None; y+=w+(0 if i%3 else 1.2)
    # 右の並び（給油所の奥から）
    y=L+22
    for i,s in enumerate(['brick2','conc','brick','stone','plast','conc','brick']):
        w=[17,20,15,19,16,22,20][i]; fl=[5,9,6,11,5,12,8][i]; bk(f'R{i}',L,y,L+15,y+w,4.4,fl,s,'SW' if 0<i<5 else 'W',top=i<5); shopfront(M,c,L,y,y+w,-1,4.4,'stone',None,((['HOTEL','CAFE','TATTOO','JAZZ','RAMEN','BANK','SALON'][i],['n_blue','n_yel','n_red','n_pink','n_green','n_blue','n_red'][i],0,3.6,.75),),[None,'redp','awn'][i%3],['bar','shelf'][i%2],40+i) if i<5 else None; y+=w+(0 if i%2 else 1.)
    bk('E1',L+27,L+2,L+42,L+22,0,7,'brick','W'); bk('SW',-L-20,-L-20,-L,-L,4.4,4,'brick','EN'); shopfront(M,c,-L,-L-20,-L,1,4.4,'brick',None,(('TATTOO','n_red',0,2.1,.6),),'redp','bar',60); bk('SE',L,-L-20,L+18,-L,4.4,5,'plast','WN'); shopfront(M,c,L,-L-20,-L,-1,4.4,'stone',None,(('DINER','n_pink',0,2.1,.7),),'awn','bar',61)
    text('HOTEL',M,'n_pink',(-L-7.,L+33.9+0.,0),(0,0,0),.1,c).hide_render=True
    # 右手前の壁：れんがに染みこんだ昔の手描き広告（窓や柱で自然に途切れる）
    o=c.objects['R0']; i=[k for k,q in enumerate(o.data.materials) if q==M['brick2']][0]; m=M['brick2'].copy(); m.name='brick2_ad'; o.data.materials[i]=m; N=m.node_tree.nodes; K=m.node_tree.links
    bs=[q for q in N if q.type=='BSDF_PRINCIPLED'][0]; g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapRange'); mp.data_type='FLOAT_VECTOR'; K.new(g.outputs['Position'],mp.inputs[6]); mp.inputs[7].default_value=(L+.6,0,8.2); mp.inputs[8].default_value=(L+14.4,1,15.1)
    sp=N.new('ShaderNodeSeparateXYZ'); K.new(mp.outputs[1],sp.inputs[0]); cb=N.new('ShaderNodeCombineXYZ'); K.new(sp.outputs[0],cb.inputs[0]); K.new(sp.outputs[2],cb.inputs[1]); ti=N.new('ShaderNodeTexImage'); ti.image=img(GEN+'ghost.png'); ti.extension='CLIP'; K.new(cb.outputs[0],ti.inputs[0])
    ns=N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['True Normal'],ns.inputs[0]); lt=N.new('ShaderNodeMath'); lt.operation='LESS_THAN'; lt.inputs[1].default_value=-.7; K.new(ns.outputs[1],lt.inputs[0]); fa=N.new('ShaderNodeMath'); fa.operation='MULTIPLY'; K.new(lt.outputs[0],fa.inputs[0]); K.new(ti.outputs[1],fa.inputs[1])
    mi=N.new('ShaderNodeMix'); mi.data_type='RGBA'; bc=bs.inputs['Base Color']; K.new(bc.links[0].from_socket,mi.inputs[6]); K.new(ti.outputs[0],mi.inputs[7]); K.new(fa.outputs[0],mi.inputs[0]); K.new(mi.outputs[2],bc)
    b=MB(); wy=L+22.
    for k in range(4):   # 広告を照らす看板灯
        x=L+2.2+k*3.5; b.tube([(x,wy,15.7),(x,wy-.7,16.1),(x,wy-1.25,15.95),(x,wy-1.4,15.6)],.028,'iron',8); b.lathe([(.05,.18),(.10,.12),(.24,-.04),(.23,-.05),(.09,.10),(.0,.12)],'iron',24,c=(x,wy-1.4,15.48)); b.tube([(x,wy-1.4,15.44),(x,wy-1.4,15.52)],.06,'e_shopw',10)
        l=D.lights.new('壁灯','SPOT'); l.energy=520; l.color=(1.,.78,.50); l.spot_size=1.9; l.spot_blend=.9; l.shadow_soft_size=.07; o=link(D.objects.new('壁灯',l),c); o.location=(x,wy-1.4,15.36); o.rotation_euler=(math.radians(24),0,0)
    b.box((L+7.5,wy-.06,4.75),(15.,.16,.30),'trimw',.03)
    for x,z in((L+3.2,5.8),(L+11.4,6.3),(L+13.6,5.6)): b.box((x,wy-.10,z),(.45,.22,.6),'galv',.02); b.tube([(x,wy-.06,z+.3),(x,wy-.06,16.5)],.022,'galv',6)
    b.obj('wall_lamps',M,c)
    # 横道の両側（東西）
    st2=['conc','brick','plast','stone','brick2','clay','brick']
    for sx in(1,-1):
        for north in(1,0):
            x=(L+43 if sx>0 else L+17) if north else (L+19 if sx>0 else L+21)
            for i in range(6):
                w=[16,19,14,22,17,20][(i+2*north+(sx>0))%6]; fl=[5,8,4,11,6,9][(i+north*3+(sx>0)*2)%6]; a,e=sorted((sx*x,sx*(x+w))); y0,y1=(L,L+15) if north else (-L-15,-L); bk(f'X{sx}{north}{i}',a,y0,e,y1,0 if i%2 else 4.0,fl,st2[(i+3*north+(sx>0))%7],('S' if north else 'N')+('W' if sx>0 else 'E'),top=i<4)
                if not i%2:
                    yy=y0 if north else y1; q=MB(); s_=-1 if north else 1; q.box(((a+e)/2,yy-s_*.3,2.),(w,.3,4.),'stone'); n=int(w/3.2)
                    for j in range(n): cx=a+w*(j+.5)/n; q.box((cx,yy-s_*.12,1.75),(2.5,.06,2.5),['e_shopw','e_shopc','black','e_shopw'][(i+j)%4]); q.box((cx,yy-s_*.06,1.75),(2.6,.03,2.6),'gwin'); q.box((cx,yy,.35),(2.7,.2,.5),'trimd',.02); q.box((cx,yy,3.15),(2.7,.3,.35),'trimd',.02); q.box((a+w*j/n+.1,yy,2),(.28,.3,4),'stone',.02)
                    q.box(((a+e)/2,yy+s_*.4,3.6),(w*.92,1.1,.12),['awn','redp','blue'][i%3],.02); q.obj('xshop',M,c)
                x+=w+(0 if i%2 else 1.)
    # 南側（カメラの背後）の街並み。突き当たりは丁字路の建物でふさぐ
    for sx in(-1,1):
        y=-L-(20 if sx<0 else 20)-.6; st3=['conc','brick2','stone','plast','brick','clay']
        for i in range(4):
            w=[17,15,19,16][(i+(sx>0))%4]; fl=[7,5,9,6][(i+2*(sx>0))%4]; a,e=(-L-15,-L) if sx<0 else (L,L+15); s=st3[(i+3*(sx>0))%6]
            bk(f'S{sx}{i}',a,y-w,e,y,4.4,fl,s,'E' if sx<0 else 'W',top=i<2); shopfront(M,c,sx*L,y-w,y,-sx,4.4,'stone' if i%2 else 'brick2',None,((['DRUGS','PIZZA','CAMERA','SHOES','CAFE','RECORDS','DELI','BOOKS'][i+4*(sx>0)],['n_green','n_red','n_blue','n_yel'][(i+(sx>0))%4],0,3.6,.7),),['awn','redp',None][i%3],['shelf','bar'][i%2],80+i+10*(sx>0)); y-=w+.4
    bk('S_end',-22,-112,22,-93,0,10,'stone','N',top=False); b=MB(); [b.box((-18+k*4.5,-92.85,1.9),(3.4,.1,2.9),['e_shopw','e_shopc','black'][k%3]) for k in range(9)]; b.obj('S_end_shop',M,c)
    for x,y,w,d,h,m in((-40,-60,26,30,88,'tower2'),(42,-72,28,28,120,'tower3'),(-14,-140,30,30,150,'tower1'),(30,-150,28,28,105,'tower2')): tower(M,c,x,y,w,d,h,m)
    # 縦看板（大通りに突き出す）
    for (x,y,z,s,m,sg) in((-L+.75,L+31.,11.,'HOTEL','n_pink',1),(L-.75,L+30.,10.5,'JAZZ','n_blue',-1),(-L+.7,L+58,12.,'THEATRE','n_yel',1)):
        b=MB(); H_=len(s)*.82; b.box((x,y,z),(1.0,.22,H_+.3),'black',.03); b.tube([(x-sg*.8,y,z+H_*.4),(x,y,z+H_*.4)],.03,'black',6); b.tube([(x-sg*.8,y,z-H_*.4),(x,y,z-H_*.4)],.03,'black',6); b.tube([(x+a*.46,y-.13,z+e*(H_/2+.1)) for a,e in((-1,-1),(1,-1),(1,1),(-1,1),(-1,-1))],.012,m,6); b.obj('vsign',M,c)
        for i,ch in enumerate(s): text(ch,M,m,(x,y-.14,z+H_/2-.41-i*.82),(math.pi/2,0,0),.72,c,.016)
    for x,y,w,d,h,m in((-34,120,30,30,118,'tower1'),(36,96,26,28,92,'tower2'),(40,150,32,30,160,'tower3'),(-46,185,34,34,190,'tower2'),(30,215,28,30,135,'tower1'),(-24,265,30,30,150,'tower3'),(66,120,30,30,125,'tower1'),(-72,120,30,34,100,'tower3'),(24,300,30,30,205,'tower2'),(-62,66,26,26,70,'tower2'),(75,70,28,28,85,'tower3'),(-30,345,40,30,120,'tower1'),(70,210,36,30,215,'tower1'),(-95,200,36,30,150,'tower1'),(110,150,30,30,140,'tower2')): tower(M,c,x,y,w,d,h,m)
def rain(M,c,cam=(2,-18),n=9000):
    t=NT('rain'); M['rain']=t.out(t.n('ShaderNodeMixShader',{0:.42,1:t.n('ShaderNodeBsdfTransparent').outputs[0],2:t.n('ShaderNodeAddShader',{0:t.n('ShaderNodeBsdfTranslucent',{0:(.75,.8,.85)}).outputs[0],1:t.n('ShaderNodeBsdfGlossy',{0:(.6,.6,.6),'Roughness':.15}).outputs[0]}).outputs[0]}).outputs[0])
    g=np.random.default_rng(9); H=11.; 
    for k in range(2):
        m=n//2; dist=2.0+34*g.random(m)**.75; an=g.uniform(-.62,.62,m); x=cam[0]+dist*np.sin(an); y=cam[1]+dist*np.cos(an); z=g.uniform(0,H,m); L=g.uniform(.10,.19,m); r=.00055+.00003*dist; tx=.07
        a=np.stack([x-r,y,z],1); V=np.stack([a,a+np.stack([2*r,0*r,0*r],1),a+np.stack([2*r+L*tx,0*r,L],1),a+np.stack([L*tx,0*r,L],1)],1).reshape(-1,3); V=np.concatenate([V,V+[0,0,H]]); me=D.meshes.new('rain'); me.from_pydata(V.tolist(),[],np.arange(len(V)).reshape(-1,4).tolist()); me.materials.append(M['rain']); o=link(D.objects.new('rain',me),c); o.visible_shadow=False; o.visible_diffuse=False; o.visible_glossy=False
        d=o.driver_add('location',2).driver; d.expression=f'-(((frame+{k*37})/60*8.6)%{H})'
    # 地面のしぶき
    b=MB(); r=random.Random(2); t=NT('drop'); M['drop']=t.out(t.bsdf(col=(.9,.95,1),rough=.02,trans=1.,ior=1.33))
    for i in range(420):
        d=1.5+16*r.random()**1.2; a=r.uniform(-.6,.6); x,y=cam[0]+d*math.sin(a),cam[1]+d*math.cos(a)
        for k in range(r.randint(3,7)): q=r.uniform(0,6.28); s=r.uniform(.005,.03); z=r.uniform(.004,.05); e=r.uniform(.0012,.0032); p=(x+s*math.cos(q),y+s*math.sin(q),z+(.15 if abs(x)>HW and abs(y)>HW else 0)); b.add([(p[0]-e,p[1],p[2]),(p[0]+e,p[1],p[2]),(p[0],p[1]-e,p[2]),(p[0],p[1]+e,p[2]),(p[0],p[1],p[2]-e),(p[0],p[1],p[2]+e*1.6)],[(0,2,5),(2,1,5),(1,3,5),(3,0,5),(2,0,4),(1,2,4),(3,1,4),(0,3,4)],'drop',smooth=True)
    b.obj('splashes',M,c)
def far_view(M,c):
    """道の奥：高架鉄道と、霧に沈む遠くのビル群（空が四角く切れて見えないように）"""
    y=118.; b=MB(); X=LOT+1
    for s in(-1,1): b.box((0,y+s*2.5,7.3),(2*X,.35,1.25),'trimd'); b.box((0,y+s*2.5,6.72),(2*X,.62,.07),'trimd'); b.box((0,y+s*2.5,7.93),(2*X,.62,.07),'trimd')
    n=int(X/1.1)
    for i in range(-n,n+1):
        for s in(-1,1): b.box((i*1.1,y+s*2.70,7.3),(.09,.12,1.2),'trimd')
        b.box((i*1.1,y,8.05),(.22,6.2,.18),'trimd'); b.box((i*1.1,y-3.1,8.7),(.05,.05,1.2),'galv')
    for z in(8.75,9.28): b.tube([(-X,y-3.1,z),(X,y-3.1,z)],.028,'galv',6)
    for s in(-1,1): b.box((0,y+s*.75,8.22),(2*X,.08,.16),'galv')
    for x in(-HW-.7,HW+.7):
        for s in(-1,1): b.box((x,y+s*2.5,3.4),(.42,.42,6.7),'trimd',.03); b.box((x,y+s*2.5,.3),(.8,.8,.6),'conc',.04)
        b.box((x,y,6.3),(.35,5.4,.5),'trimd')
    # 通過中の電車
    for k in range(3):
        cx=-15.+k*15.2-6; b.box((cx,y+.2,10.1),(14.6,2.8,3.1),'galv',.18); b.box((cx,y-1.215,10.55),(13.4,.05,1.0),'black')
        for j in range(9): b.box((cx-6.2+j*1.55,y-1.245,10.55),(1.15,.03,.86),'e_shopc')
        b.box((cx,y-1.225,9.45),(14.4,.03,.22),'blue')
    b.obj('elevated_rail',M,c)
    def stepped(x,y,w,d,h,m,k=3):
        z=0.
        for i in range(k): hh=h*[.58,.27,.15][i]; f=[1.,.74,.48][i]; o=MB(); o.box((0,0,hh/2),(w*f,d*f,hh),m); o.box((0,0,hh+.6),(w*f+.5,d*f+.5,1.2),'trimd'); q=o.obj('far_tower',M,c); q.location=(x,y,z); z+=hh
        o=MB(); o.tube([(x,y,z),(x,y,z+h*.16)],[.5,.08],'galv',8); o.box((x,y,z+h*.16),(.8,.8,.8),'e_red'); o.obj('far_mast',M,c)
    stepped(-9.,455,19,24,74,'tower1'); stepped(12.,560,17,24,112,'tower3'); stepped(2.,760,20,24,100,'tower2')  # 夕空を隠さない高さ; stepped(-24,640,20,24,150,'tower3'); stepped(27,820,24,24,190,'tower1')
    for o in c.objects:   # 低い夕日をさえぎらない
        if o.name.startswith(('far_','elevated')): o.visible_shadow=False
def debris(M,c,f1=240):
    r=random.Random(21)
    def sheet(name,mat,w,h,crump,wrap=0.):
        n=9; P=[];F=[];U=[]; s=[r.uniform(0,6) for _ in range(4)]
        for i in range(n+1):
            for j in range(n+1): u,v=i/n-.5,j/n-.5; P.append((u*w,v*h,crump*(math.sin(u*7+s[0])*math.cos(v*6+s[1])*.5+math.sin((u+v)*11+s[2])*.25)+wrap*(u*u*2)))
        for i in range(n):
            for j in range(n): F.append((i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1)); U.append([((a)/n,(b_)/n) for a,b_ in((i,j),(i+1,j),(i+1,j+1),(i,j+1))])
        b=MB(); b.add(P,F,mat,U,True); return b.obj(name,M,c)
    for i in range(46):  # 濡れて張りついた紙・落ち葉まわり
        x,y=r.choice([(r.uniform(-6.9,-5.6),r.uniform(-10,40)),(r.uniform(5.6,6.9),r.uniform(-12,40)),(r.uniform(-6,6),r.uniform(-9,14)),(r.uniform(7.4,11),r.uniform(8,16))]); o=sheet('litter',f'paper{i%3}',.21,.28,.012) if i%3 else sheet('litter',r.choice(['goods','whitep']),.09,.13,.02,.05); o.location=(x,y,(.165 if abs(x)>HW and abs(y)>HW else .012)); o.rotation_euler=(r.gauss(0,.05),r.gauss(0,.05),r.random()*6)
    for i in range(7):   # 風に舞う紙（濡れて暗く、くしゃっと。カメラの近くには置かない）
        o=sheet('flying',f'paper{i%3}',.20,.27,.075,.10); x0,y0=r.uniform(2,10),r.uniform(-6,9); z0=r.uniform(.25,2.6); vx,vy=r.uniform(-1.6,-.7),r.uniform(.1,.9); s=[r.uniform(0,6) for _ in range(6)]; w=[r.uniform(1.5,4) for _ in range(3)]
        for f in range(1,f1+1,4): t=f/60; o.location=(x0+vx*t+.25*math.sin(t*2.1+s[0]),y0+vy*t+.2*math.sin(t*1.7+s[1]),max(.05,z0+.35*math.sin(t*1.9+s[2])+.12*math.sin(t*4.3+s[3]))); o.rotation_euler=(s[3]+w[0]*t,s[4]+w[1]*t,s[5]+w[2]*t*.6); o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_euler',frame=f)
    n=1500; g=np.random.default_rng(5); side=g.random(n); x=np.where(side<.42,-HW+abs(g.normal(0,.35,n)),np.where(side<.84,HW-abs(g.normal(0,.35,n)),g.uniform(-7,11,n))); y=g.uniform(-14,60,n); z=np.where((abs(x)>HW)&(abs(y)>HW),.156,.008)+g.uniform(0,.006,n); a=g.uniform(0,6.28,n); s=g.uniform(.03,.055,n); ca,sa=np.cos(a)*s,np.sin(a)*s; V=np.stack([np.stack([x-ca-sa,y-sa+ca,z],1),np.stack([x+ca-sa,y+sa+ca,z+.004],1),np.stack([x+ca+sa,y+sa-ca,z+.010],1),np.stack([x-ca+sa,y-sa-ca,z+.002],1)],1).reshape(-1,3); me=D.meshes.new('fallen'); me.from_pydata(V.tolist(),[],np.arange(n*4).reshape(-1,4).tolist()); uv=me.uv_layers.new(name='UV').data; uv.foreach_set('uv',np.tile(np.array([[0,0],[1,0],[1,1],[0,1]],'f4'),(n,1)).ravel()); me.materials.append(M['leaf']); link(D.objects.new('fallen_leaves',me),c)
def fog(M,c,dens=.0021):
    t=NT('fogm'); P=t.pos(); s=t.sep(P); d=t.mul(dens,t.math('EXPONENT',t.mul(s[2],-.022))); v=t.n('ShaderNodeVolumeScatter',{'Color':(.88,.90,.95),'Density':dens,'Anisotropy':.45}); t.set(t.o.inputs['Volume'],v); b=MB(); b.box((0,150,75),(420,520,152),'f'); o=b.obj('fog',{'f':t.m},c); o.display_type='WIRE'; return o
def steam(M,c,x,y,h=4.2,seed=0,dens=.55):
    """マンホールから上がる湯気：ノイズの濃さが時間で流れる"""
    t=NT('steam'); co=t.tc('Object'); s=t.sep(co); fr=t.n('ShaderNodeValue'); fr.outputs[0].driver_add('default_value').driver.expression='frame/60'; z=t.math('DIVIDE',s[2],h)
    ox=t.add(s[0],t.mul(t.mul(z,z),.95)); r=t.math('SQRT',t.add(t.mul(ox,ox),t.mul(s[1],s[1]))); wd=t.add(.22,t.mul(z,.95)); n=t.noise(t.comb(t.mul(s[0],1.),t.mul(s[1],1.),t.sub(t.mul(s[2],.62),t.mul(fr.outputs[0],.75))),2.3,5,.62,.6)
    d=t.mul(t.ss(1.,.15,t.add(t.math('DIVIDE',r,wd),t.mul(t.sub(n,.5),1.9))),t.mul(t.ss(0.,.06,z),t.ss(1.,.25,z))); d=t.mul(d,t.mul(t.ss(.38,.68,n),dens)); v=t.n('ShaderNodeVolumePrincipled',{'Color':(.93,.94,.96),'Density':d,'Anisotropy':.35}); t.set(t.o.inputs['Volume'],v); t.m.cycles.volume_step_rate=2.5 if hasattr(t.m.cycles,'volume_step_rate') else 0
    b=MB(); b.box((-.55,0,h/2),(3.4,2.6,h),'s'); o=b.obj('steam',{'s':t.m},c); o.location=(x,y,.02); o.display_type='WIRE'; return o
def neon_spill(c):
    """手前の店のネオンが人の背中を染める"""
    for (x,y,z,col,e,rz) in((LOT-.4,-15.,2.6,(1.,.16,.42),130,math.pi/2),(-LOT+.6,-15.5,2.6,(1.,.42,.20),110,-math.pi/2)):
        l=D.lights.new('neon_spill','AREA'); l.energy=e; l.color=col; l.shape='RECTANGLE'; l.size=5.; l.size_y=1.; o=link(D.objects.new('neon_spill',l),c); o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,rz)
def trails(M,c):
    """遠くを流れる車の光跡（うすく）"""
    t=NT('trail'); g=t.sep(t.tc('UV')); 
    for nm,col,x,z,y0,y1 in(('red',(1.,.05,.02),5.0,.82,44,150),('white',(1.,.88,.68),-5.2,.68,52,170),('red',(1.,.05,.02),2.0,.80,70,190)):
        k='tr_'+nm
        if k not in M:
            t=NT(k); u=t.sep(t.tc('Generated')); a=t.mul(t.ss(0,.35,u[1]),t.ss(1.,.5,u[1])); M[k]=t.out(t.n('ShaderNodeMixShader',{0:t.mul(a,.55),1:t.n('ShaderNodeBsdfTransparent').outputs[0],2:t.n('ShaderNodeEmission',{0:col,1:3.}).outputs[0]}).outputs[0])
        b=MB()
        for s in(-.62,.62): b.tube([(x+s+.25*math.sin(q*3),y0+(y1-y0)*q,z) for q in np.linspace(0,1,30)],.022,k,6)
        o=b.obj('light_trail',M,c); o.visible_shadow=False
