"""車：断面の曲線から車体を張り、面・窓枠・ホイールを別部品で組む。前は +Y、原点は地面中央"""
from core import *
from scipy.interpolate import PchipInterpolator as PC
import numpy as np
SPEC={
 # 位置yごとの：上端z(ベルトライン/ボンネット)、半幅、下端z
 'sedan':dict(L=4.86,wb=2.82,fa=1.47,r=.345,tw=.225,W=.925,
   top=[(-2.43,.70),(-2.40,.93),(-2.25,1.035),(-1.75,1.06),(-1.2,1.03),(.0,.975),(.95,.965),(1.35,.93),(1.95,.835),(2.28,.735),(2.40,.62),(2.43,.52)],
   wid=[(-2.43,.60),(-2.38,.76),(-2.2,.865),(-1.6,.915),(-.6,.925),(.6,.925),(1.6,.915),(2.1,.845),(2.32,.72),(2.43,.52)],
   bot=[(-2.43,.40),(-2.25,.26),(-1.9,.20),(1.9,.17),(2.25,.20),(2.43,.30)],
   roof=[(-1.98,1.045),(-1.62,1.185),(-1.15,1.36),(-.55,1.452),(.0,1.462),(.38,1.40),(.80,1.20),(1.26,.952)],rw=.56,pil=[-.33],hood=1.24,kind='sedan'),
 'muscle':dict(L=4.82,wb=2.74,fa=1.52,r=.342,tw=.285,W=.955,
   top=[(-2.41,.70),(-2.395,.93),(-2.30,1.045),(-1.9,1.065),(-1.3,1.055),(-.8,1.015),(.0,.985),(.75,.985),(1.2,.98),(1.8,.95),(2.15,.915),(2.30,.865),(2.375,.76),(2.41,.56)],
   wid=[(-2.41,.80),(-2.385,.865),(-2.2,.925),(-1.4,.972),(-.6,.930),(.5,.922),(1.5,.962),(2.05,.930),(2.28,.880),(2.375,.82),(2.41,.74)],
   bot=[(-2.41,.36),(-2.2,.25),(-1.9,.165),(1.9,.12),(2.25,.125),(2.41,.16)],
   roof=[(-2.02,1.06),(-1.5,1.195),(-1.05,1.305),(-.6,1.36),(-.2,1.372),(.12,1.335),(.48,1.18),(.90,.988)],rw=.55,pil=[],hood=.90,kind='muscle'),
 'suv':dict(L=4.95,wb=2.95,fa=1.50,r=.40,tw=.255,W=.99,
   top=[(-2.47,.75),(-2.44,1.02),(-2.3,1.13),(-1.7,1.16),(-1.0,1.14),(.0,1.11),(.9,1.10),(1.4,1.09),(2.0,1.045),(2.32,.96),(2.44,.78),(2.47,.62)],
   wid=[(-2.47,.72),(-2.40,.87),(-2.2,.95),(-1.4,.985),(.6,.985),(1.6,.98),(2.15,.91),(2.38,.79),(2.47,.62)],
   bot=[(-2.47,.50),(-2.25,.34),(-1.9,.27),(1.9,.24),(2.25,.28),(2.47,.40)],
   roof=[(-2.36,1.14),(-2.22,1.42),(-2.02,1.69),(-1.5,1.765),(-.4,1.79),(.3,1.755),(.62,1.64),(1.0,1.36),(1.32,1.095)],rw=.66,pil=[-.45,-1.45],hood=1.32,kind='suv')}
def carpaint(name,col,flake=.35,dirt=.5,old=0.):
    t=NT(name); co=t.tc(); P=t.sep(co)
    fl=t.n('ShaderNodeTexVoronoi',{'Vector':co,'Scale':1400}); fc=t.rgb(fl.outputs['Color']); 
    c=t.mix(t.mul(fc[0],flake),col,tuple(min(1,q*2.4+.05) for q in col))
    peel=t.bump(t.noise(co,95,2),.05,.002)
    # 下まわりの泥はね・雨だれ・ほこり
    n=t.noise(co,6,7,.68); d=t.mul(t.ss(.62,.18,t.add(P[2],t.mul(n,.34))),dirt); dr=t.mul(t.ss(.52,.70,t.noise(t.scale(co,(11,11,.7)),1.6,5)),dirt*.35); d=t.mx(d,dr)
    dust=t.mul(t.ss(.35,.8,t.noise(co,2.2,6)),dirt*.12); d=t.mx(d,dust)
    c=t.mix(d,c,(.055,.046,.038)); r=t.mixf(d,.34,.8)
    if old: o=t.mul(t.ss(.56,.64,t.noise(co,3.2,8,.7)),old); c=t.mix(o,c,(.12,.055,.03)); r=t.mixf(o,r,.85)
    # 水滴：小さな粒の凹凸
    v=t.n('ShaderNodeTexVoronoi',{'Vector':co,'Scale':44,'Randomness':1.},feature='F1'); rr=t.rgb(v.outputs['Color'])[0]
    drop=t.mul(t.ss(t.add(t.mul(rr,.34),.02),.0,v.outputs['Distance']),t.ss(.40,.55,rr)); cn=t.bump(drop,1.,.0055,peel)
    return t.out(t.bsdf(col=c,rough=r,metal=t.mixf(d,flake,0.),nor=peel,coat=t.sub(1.,t.mul(d,.85)),cr=t.add(.025,t.mul(d,.3)),cn=cn))
def shared():
    if 'c_tire' in D.materials: return {k[2:]:D.materials[k] for k in D.materials.keys() if k.startswith('c_')}
    M={}
    t=NT('c_tire'); co=t.tc(); uv=t.tc('UV'); h=t.tex(GEN+'tread.png',uv,True)[0]; n=t.noise(co,9,6,.65); c=t.mix(t.ss(.42,.7,n),(.012,.012,.013),(.050,.044,.038)); c=t.mix(t.mul(h,.35),c,(.03,.028,.026)); M['tire']=t.out(t.bsdf(col=c,rough=t.mixf(n,.55,.9),nor=t.bump(t.noise(co,160,3),.3,.0008,t.bump(h,1.,.007))))
    M['rim']=simple('c_rim',(.42,.43,.45),.22,1.,.7,.2,.5,4.,ao=True); M['rimdk']=simple('c_rimdk',(.035,.035,.038),.3,.6,.6,.2,.5,4.); M['disc']=simple('c_disc',(.33,.31,.29),.35,1.,.6,.1,.2,5.)
    M['trim']=simple('c_trim',(.012,.012,.013),.42,0.,.45,.3,.7,3.); M['chrome']=simple('c_chrome',(.72,.73,.75),.07,1.,.3,.25,.4,4.); M['rubber']=simple('c_rubber',(.01,.01,.01),.7,0,.4,.2,.4,4.)
    M['seat']=simple('c_seat',(.03,.028,.027),.6,0,.2,.0,0,3.,ao=False); M['under']=simple('c_under',(.012,.011,.011),.85,0,.6,0,.1,2.,ao=False)
    M['glass']=glass('c_glass',(.42,.47,.46),dirt=.16); M['lens']=glass('c_lens',(.93,.95,.97),dirt=.12)
    t=NT('c_lensred'); g=t.bsdf(col=(.55,.01,.008),rough=.05,trans=.55,emit=(1,.03,.015),es=1.2,coat=1.); M['lensred']=t.out(g)
    M['brake']=emis('c_brake',(1.,.035,.012),26.); M['drl']=emis('c_drl',(1.,.94,.84),60.); M['amber']=emis('c_amber',(1.,.30,.02),2.5); M['bulb']=emis('c_bulb',(1.,.93,.80),260.)
    M['gap']=emis('c_gap',(.001,.001,.001),.1); M['stripe']=simple('c_stripe',(.62,.60,.56),.30,0,.5,.3,.6,3.,coat=.8,ao=False)
    M['mesh']=simple('c_mesh',(.02,.02,.02),.4,.3,.3,0,.3,6.)
    return M
_wheel={}
def wheel(r,tw,style,M):
    k=(r,tw,style)
    if k in _wheel: return _wheel[k]
    b=MB(); w=tw/2; rr=r*.70 if style!='steel' else r*.62; n=96; R=r
    prof=[(rr*1.0,-w*.86),(rr*1.05,-w*.98),(rr+(R-rr)*.5,-w*1.05),(R*.945,-w*.95),(R*.985,-w*.80),(R,-w*.55),(R*1.003,0),(R,w*.55),(R*.985,w*.80),(R*.945,w*.95),(rr+(R-rr)*.5,w*1.05),(rr*1.05,w*.98),(rr,w*.86)]
    v=[];f=[];u=[];m=len(prof)
    for q in range(n+1):
        a=2*math.pi*q/n
        for x,(p,h) in enumerate(prof): v.append((h,p*math.cos(a),p*math.sin(a)))
    for q in range(n):
        for i in range(m-1):
            f.append((q*m+i,q*m+i+1,(q+1)*m+i+1,(q+1)*m+i)); U=lambda i:min(max((prof[i][1]/w+1)/2,0),1) if 3<=i<=9 else .5
            a0,a1=q/n*8,(q+1)/n*8; u.append([(U(i),a0),(U(i+1),a0),(U(i+1),a1),(U(i),a1)] if 3<=i<9 else [(.3,.2)]*4)
    b.add(v,f,'tire',u,True)
    for q in(1.12,1.22,1.30): b.lathe([(rr*q-.004,w*1.012+.012*(q-1)),(rr*q,w*1.05+.012*(q-1)),(rr*q+.004,w*1.012+.012*(q-1))],'tire',72,'x')
    b.lathe([(rr*.90,-w*.8),(rr,-w*.86),(rr*1.02,-w*.90),(rr*1.02,-w*.86),(rr*.94,-w*.7),(rr*.90,w*.55),(rr*.96,w*.80),(rr*1.02,w*.86),(rr*1.025,w*.92),(rr*.99,w*.92),(rr*.93,w*.80),(rr*.89,w*.5)],'rim',72,'x')
    b.lathe([(.05,-.02),(rr*.72,-.02),(rr*.72,.006),(.05,.006)],'disc',56,'x'); b.box((-.01,rr*.58,.05),(.09,.11,.20),'rimdk',.012)
    fx=w*.62
    if style in('sport','five'):
        N=10 if style=='sport' else 5
        for i in range(N):
            a=2*math.pi*i/N; hw=(.020 if style=='sport' else .036)
            P=[]
            for (p,x,h) in((.045,fx+.004,hw*1.5),(rr*.45,fx+.014,hw*.85),(rr*.80,fx+.004,hw*.8),(rr*.955,fx+.018,hw*1.35)):
                for sx,sh in((0,-h),(0,h),(-.030,h*1.1),(-.030,-h*1.1)): P.append((x+sx,p*math.cos(a)-sh*math.sin(a),p*math.sin(a)+sh*math.cos(a)))
            F=[(j*4+k,(j+1)*4+k,(j+1)*4+(k+1)%4,j*4+(k+1)%4) for j in range(3) for k in range(4)]; b.add(P,F,'rim' if style=='five' else 'rimdk',smooth=False)
        b.lathe([(.0,fx+.018),(.032,fx+.016),(.036,fx+.004),(.075,fx),(.078,fx-.04)],'rim',32,'x')
    else:
        b.lathe([(.0,fx+.03),(.055,fx+.028),(.06,fx-.005),(rr*.55,fx+.006),(rr*.70,fx-.018),(rr*.92,fx+.004)],'rimdk',48,'x')
    for i in range(5): a=2*math.pi*i/5+.3; b.lathe([(0,fx+.022),(.009,fx+.022),(.010,fx-.004)],'chrome',8,'x',(0,.056*math.cos(a),.056*math.sin(a)))
    o=b.obj('wheel_'+style,M); me=o.data; D.objects.remove(o); _wheel[k]=me; return me
def car(name,kind,paint,col=None,loc=(0,0),rot=0.,plate='plate1',style='sport',lights=True,brake=True,taxi=False,steer=0.):
    S=SPEC[kind]; M=dict(shared()); M['paint']=paint; M['plate']=emis('plate_'+plate,None,.08,GEN+'sign_'+plate+'.png') if 'plate_'+plate not in D.materials else D.materials['plate_'+plate]
    root=link(D.objects.new(name,None),col); root.empty_display_type='ARROWS'; H=S['L']/2; top,wid,bot=[PC(*zip(*S[k])) for k in('top','wid','bot')]
    ay=[S['fa'],S['fa']-S['wb']]; r=S['r']; ar=r+.045
    def par(o): o.parent=root; return o
    # ---- 車体の下半分（左右対称に張る）。y方向は継ぎ目と車輪のまわりを細かく
    ys=np.unique(np.concatenate([np.linspace(-H,H,150),np.linspace(-H,-H+.25,24),np.linspace(H-.25,H,24)]+[a+ar*np.cos(np.linspace(0,np.pi,42)) for a in ay])); ys=ys[np.concatenate([[True],np.diff(ys)>.002])]
    nv=46; V=np.zeros((len(ys),nv,3))
    for i,y in enumerate(ys):
        T,Wd,B=float(top(y)),float(wid(y)),float(bot(y)); arch=B
        for a in ay:
            d=ar*ar-(y-a)**2
            if d>0: arch=max(arch,r+math.sqrt(d))
        s=np.linspace(0,1,nv)
        # 断面：下端→側面（ふくらみ＋キャラクターライン）→肩→上面中央
        a=np.clip(s/.62,0,1); z=arch+(T-.045-arch)*a; h=(z-B)/(T-B)
        km=1.9 if kind=='muscle' else 1.   # 側面の折れ線の深さ
        bul=.955+.045*np.sin(np.clip(h,0,1)*np.pi*.92)-.05*np.clip(h-.62,0,1)**1.3*2.2+.020*km*np.exp(-((h-.70)/.040)**2)-.026*km*np.exp(-((h-.32)/.11)**2)+.012*np.exp(-((h-.10)/.05)**2)-.10*np.clip(.16-h,0,1)*2
        flare=sum(np.exp(-((math.hypot(y-A,1e-6)-0)/(.52))**4) for A in ay)*.016*np.exp(-np.clip(z-(r+ar),0,None)/.10)
        x=Wd*(bul)+flare
        c=np.clip((s-.62)/.38,0,1); e=x[np.searchsorted(s,.62)-1]; th=np.clip(c/.30,0,1)*np.pi/2
        X=np.where(c>0,np.where(c<.30,e-.05+.05*np.cos(th),(e-.05)*(1-(c-.30)/.70)),x); crown=.030 if abs(y)<H-.2 else .012
        Z=np.where(c>0,np.where(c<.30,T-.045+.045*np.sin(th)*.75,T-.011+crown*(1-(X/max(e,.01))**2)),z)
        if y>S['hood']-.2 and kind!='suv': Z+=np.where(c>.30,.016*np.exp(-((X-e*.55)/.09)**2)*np.clip((H-.35-y)*2.5,0,1),0)
        if kind=='muscle' and .95<y<2.0: Z+=np.where(c>.30,.040*np.clip((.26-X)/.05,0,1)*np.clip((y-.95)*5,0,1)*np.clip((2.0-y)*5,0,1),0)
        V[i,:,0],V[i,:,1],V[i,:,2]=X,y,Z
    def gap(p,w=.0042):  # 継ぎ目：近い点を内側へ
        return p
    n=len(ys); vs=V.reshape(-1,3); fs=[(i*nv+j,(i+1)*nv+j,(i+1)*nv+j+1,i*nv+j+1) for i in range(n-1) for j in range(nv-1)]
    vv=np.concatenate([vs,vs*[-1,1,1]]); k=len(vs); fs=fs+[(q[3]+k,q[2]+k,q[1]+k,q[0]+k) for q in fs]
    b=MB(); b.add(vv.tolist(),fs,'paint',smooth=True)
    for e,i in((1,0),(-1,n-1)):   # 前後のふた
        ring=[i*nv+j for j in range(nv)]+[k+i*nv+j for j in range(nv-1,-1,-1)]; b.add([vv[q] for q in ring],[tuple(range(len(ring)))[::e]],'paint')
    o=par(b.obj(name+'_body',M,col)); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0008); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.set_sharp_from_angle(angle=math.radians(38))
    side=lambda y,z:side_x(V,ys,y,z)
    # ---- 上半分（ガラス面を1まいの曲面 G(u,v) で作り、柱・屋根はその上に重ねる）
    ry,rz=zip(*S['roof']); y0,y1=ry[0],ry[-1]; rp=PC(ry,rz); belt=lambda y:float(top(np.clip(y,-H,H)))-.030
    def G(y,v,off=0.):
        """v=0 ベルトライン、v=1 屋根の中央。横はタンブルホーム"""
        zb=belt(y); zr=max(float(rp(y)),zb+.001); wb=float(wid(y))*.905-.02; hh=(zr-zb)/(max(rz)-1.0+.0); hh=min(max((zr-zb)/(max(rz)-zb),0),1); wt=wb+(S['rw']-wb)*hh**.9
        vk=.66
        if v<vk: q=v/vk; x=wb+(wt-wb)*(q**1.15); z=zb+(zr-.055*hh-zb)*q
        else: q=(v-vk)/(1-vk); th=min(q/.25,1)*math.pi/2; x=wt-.05*(1-math.cos(th)) if q<.25 else (wt-.05)*(1-(q-.25)/.75); z=(zr-.055*hh)+.040*hh*math.sin(th)+.015*hh*(1-(x/max(wt,.01))**2)
        return Vector((x,y,z))
    def N(y,v): 
        a=G(min(y+.01,y1),v)-G(max(y-.01,y0),v); c=G(y,min(v+.01,1))-G(y,max(v-.01,0)); nn=a.cross(c); nn=nn.normalized() if nn.length>1e-9 else Vector((0,0,1)); return nn if nn.z*1.+nn.x>=0 else -nn
    b=MB()
    def patch(fy,v0,v1,mat,off,nu=24,nw=10,thick=0.):
        """fy(v)->(ya,yb) のあいだを張る。左右とも"""
        for sg in(1,-1):
            P=[];F=[]
            for i in range(nu+1):
                for j in range(nw+1):
                    v=v0+(v1-v0)*j/nw; ya,yb=fy(v); y=ya+(yb-ya)*i/nu; p=G(y,v)+N(y,v)*off; P.append((0. if v>.9999 else p.x*sg,p.y,p.z))
            for i in range(nu):
                for j in range(nw): a=i*(nw+1)+j; q=(a,a+nw+1,a+nw+2,a+1); F.append(q if sg>0 else q[::-1])
            if thick:
                m=len(P); P+=[tuple(Vector(p)-Vector((N(*yv).x*sg,N(*yv).y,N(*yv).z))*thick) for p,yv in zip(P,[( (lambda ab:ab[0]+(ab[1]-ab[0])*i/nu)(fy(v0+(v1-v0)*j/nw)),v0+(v1-v0)*j/nw) for i in range(nu+1) for j in range(nw+1)])]
                E=[i*(nw+1) for i in range(nu+1)]+[nu*(nw+1)+j for j in range(1,nw+1)]+[i*(nw+1)+nw for i in range(nu-1,-1,-1)]+[j for j in range(nw-1,0,-1)]
                for a,c in zip(E,E[1:]+E[:1]): q=(a,c,c+m,a+m); F.append(q[::-1] if sg>0 else q)
            b.add(P,F,mat,smooth=True)
    zc=max(rz); ym=ry[int(np.argmax(rz))]
    # 前後の窓の境：柱の線
    def yat(z,front):
        yy=np.linspace(ym,y1 if front else y0,240); zz=rp(yy); return float(yy[np.argmin(np.abs(zz-z))])
    vk=.66; wsT=yat(zc-.060,True); rwT=yat(zc-(.075 if kind!='suv' else .05),False); wsB=y1-.02; rwB=y0+.02
    A=lambda v:(wsT+(wsB-wsT)*(1-min(v/vk,1))**1.0); C=lambda v:(rwT+(rwB-rwT)*(1-min(v/vk,1))**1.0)
    pa=.075; pc={'sedan':.20,'muscle':.40,'suv':.13}[kind]
    cc=lambda v:C(v)+pc*(1-.35*min(v/vk,1))
    b.sm  # ガラス
    def strip(ya,yb,wd,mat,off,nu=26,thick=.02,vtop=.05):
        """v=vk の稜線に沿う柱。幅はメートルで指定"""
        for sg in(1,-1):
            P=[];F=[]
            for i in range(nu+1):
                y=ya+(yb-ya)*i/nu; hh_=max(float(rp(y))-belt(y),.02); dv=min(wd*vk/hh_,vk)
                for j in range(9): v=vk-dv+(dv+vtop)*j/8; p=G(y,v)+N(y,v)*off; P.append((p.x*sg,p.y,p.z))
            for i in range(nu):
                for j in range(8): q=(i*9+j,(i+1)*9+j,(i+1)*9+j+1,i*9+j+1); F.append(q if sg>0 else q[::-1])
            b.add(P,F,mat,smooth=True)
    patch(lambda v:(cc(v)-.01,y1-.05),.03,vk-.01,'glass',0,48,10); patch(lambda v:(A(vk)-.02,y1-.004),vk+.02,1,'glass',0,20,12); patch(lambda v:(y0+.004,C(vk)+.02),vk+.02,1,'glass',0,20,12)
    strip(A(vk)-.03,y1-.004,.048,'paint',.007); strip(A(vk)-.02,y1-.004,.060,'trim',.003)
    patch(lambda v:(y1-.24,y1-.004),0,vk+.03,'trim',.004,10,10)
    patch(lambda v:(y0+.004,cc(v)),0,vk+.05,'paint',.006,20,14)
    patch(lambda v:(cc(v),y1-.2),.0,.045,'chrome' if kind=='muscle' else 'trim',.010,40,2,.012); patch(lambda v:(cc(v),A(vk)),vk-.055,vk-.030,'trim',.010,40,2,.01)
    for y in S['pil']: patch(lambda v,y=y:(y-.045-.05*v,y+.045-.05*v),0,vk,'trim',.006,3,12,.02)
    patch(lambda v:(C(vk)-.0,A(vk)+.0),vk-.035,1.,'paint',.008,44,16,.03)
    patch(lambda v:(cc(v),A(v)-pa),.0,.045,'chrome' if kind=='muscle' else 'trim',.010,40,2,.012); patch(lambda v:(cc(v),A(v)-pa),vk-.055,vk-.030,'trim',.010,40,2,.01)
    for y in S['pil']: patch(lambda v,y=y:(y-.045-.05*v,y+.045-.05*v),0,vk,'trim',.006,3,12,.02)
    co_=par(b.obj(name+'_cabin',M,col)); bm=bmesh.new(); bm.from_mesh(co_.data); bmesh.ops.remove_doubles(bm,verts=[v for v in bm.verts if abs(v.co.x)<1e-6],dist=.0008); bm.to_mesh(co_.data); bm.free()
    # ---- 細部
    b=MB()
    def curve_line(P,w,mat,off=.0015):   # 車体側面に沿う帯（継ぎ目・モール）
        for sg in(1,-1):
            vs=[]; 
            for i,(y,z) in enumerate(P):
                a=P[max(i-1,0)];c=P[min(i+1,len(P)-1)]; ty,tz=c[0]-a[0],c[1]-a[1]; l=math.hypot(ty,tz) or 1; ny,nz=-tz/l*w/2,ty/l*w/2
                for s_ in(1,-1): vs.append((sg*(side(y+ny*s_,z+nz*s_)+off),y+ny*s_,z+nz*s_))
            f=[(i*2,i*2+1,i*2+3,i*2+2) for i in range(len(P)-1)]; b.add(vs,[q if sg<0 else q[::-1] for q in f],mat,smooth=True)
    doors=[(S['roof'][-1][0]-.33 if kind!='muscle' else .62)]+([S['pil'][0]-.02] if S['pil'] else [])+[-1.02 if kind!='muscle' else -.72]
    zb=.27 if kind!='suv' else .36
    for i,y in enumerate(doors):
        zt=belt(y)-.035; last=i==len(doors)-1 and kind!='muscle'
        P=[(y+(.0 if not last else -.30*max(0,(q/16-.25))**1.0*(1.2)),zb+(zt-zb)*q/16) for q in range(17)]
        if last: P=[(max(p[0],-9) if abs(p[0]-ay[1])>ar+.03 or p[1]>r+ar+.05 else ay[1]+math.sqrt(max((ar+.05)**2-(p[1]-r)**2,0)),p[1]) for p in P]
        curve_line(P,.0095,'gap')
    curve_line([(doors[-1]+(doors[0]-doors[-1])*q/30,zb) for q in range(31)],.0095,'gap')
    curve_line([(ay[1]+ar+.03+(ay[0]-ar-.03-ay[1]-ar-.03)*q/30,float(bot(0))+.045) for q in range(31)],.075,'trim',.004)
    for a in ay:       # タイヤまわりのふち
        for sg in(1,-1):
            P=[]
            for q in np.linspace(.02,math.pi-.02,40):
                y=a+ar*math.cos(q); z=r+ar*math.sin(q)
                if z>float(bot(y))+.02: P.append((sg*(side(y,z+.012)+.001),y,z+.004))
            if len(P)>4: b.tube(P,.0085,'paint',8)
    for sg in(1,-1):   # 横の小さな灯り・エンブレム・給油口
        for y,m in((H-.42,'amber'),(-H+.34,'lensred')): z=.62 if kind!='suv' else .74; b.box((sg*(side(y,z)+.002),y,z),(.010,.11,.030),m,.004)
        y=(ay[0]-ar-.17); z=.70 if kind!='suv' else .84; b.box((sg*(side(y,z)+.002),y,z),(.006,.13,.022),'chrome',.002)
    if kind=='muscle':
        for sg in(1,-1): [b.box((sg*(side(y,.60)+.001),y,.60),(.012,.022,.13),'gap',.003) for y in(ay[0]-ar-.10,ay[0]-ar-.15,ay[0]-ar-.20)]
        patch(lambda v:(cc(v)-.01,y1-.05),.0,.030,'chrome',.012,48,2)
        curve_line([(-H+.30+(2*H-.62)*q/60,.735) for q in range(61)],.012,'stripe',.0022); curve_line([(ay[1]+ar+.05+(ay[0]-ar-.05-ay[1]-ar-.05)*q/30,.385) for q in range(31)],.055,'stripe',.0022)
        def stripe(ya,yb,zf):
            for sg in(1,-1):
                x0,x1=.09,.30; P=[];n_=40
                for i in range(n_+1):
                    y=ya+(yb-ya)*i/n_
                    for j in range(6): x=x0+(x1-x0)*j/5; P.append((sg*x,y,zf(x,y)+.0065))
                F=[(i*6+j,i*6+j+1,(i+1)*6+j+1,(i+1)*6+j) for i in range(n_) for j in range(5)]; b.add(P,F if (sg>0)==(yb>ya) else [q[::-1] for q in F],'stripe',smooth=True)
    for i,y in enumerate(doors[:-1]):       # ドアの取っ手
        hy=(doors[i+1]+.17); hz=belt(hy)-.135
        for sg in(1,-1): x=side(hy,hz); b.box((sg*(x+.016),hy,hz),(.018,.19,.026),'chrome' if kind=='suv' else 'paint',.007); b.box((sg*(x+.001),hy,hz-.004),(.008,.12,.05),'under',.003)
    for sg in(1,-1):          # ミラー
        y=A(.1)-pa-.10; z=belt(y)+.10; x=G(y,.1).x; b.tube([(sg*(x-.01),y,z-.05),(sg*(x+.10),y+.01,z-.015)],[.022,.018],'trim',10); 
        prof=[(.0,-.085),(.055,-.075),(.075,-.02),(.072,.06),(.066,.075)]; c=(sg*(x+.17),y+.03,z+.02)
        v=[];f=[];m=len(prof);nn=20
        for q in range(nn):
            a=2*math.pi*q/nn
            for p,h in prof: v.append((c[0]+p*1.45*math.copysign(abs(math.cos(a))**.7,math.cos(a)),c[1]-h,c[2]+p*.95*math.copysign(abs(math.sin(a))**.7,math.sin(a))))
        for q in range(nn):
            for i in range(m-1): f.append((q*m+i,q*m+i+1,((q+1)%nn)*m+i+1,((q+1)%nn)*m+i))
        b.add(v,f,'paint',smooth=True); b.add([v[q*m+m-1] for q in range(nn)],[tuple(range(nn))],'chrome')
    def face(front):      # 前後の顔：曲面に沿って貼るため、幅xから y を逆算
        sg=1 if front else -1
        yy=np.linspace(H if front else -H,(H if front else -H)-sg*.9,260)
        def Y(x,z):
            for y in yy:
                if float(top(y))-.03>=z and side_x(V,ys,y,z)>=abs(x) and float(bot(y))<=z: return y
            return yy[-1]
        def panel(xs,zs,mat,off=.004,thick=0.):
            P=[(x,Y(x,z)+sg*off,z) for z in zs for x in xs]; w=len(xs); F=[(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(len(zs)-1) for i in range(w-1)]; b.add(P,[q[::-1] if front else q for q in F],mat,smooth=True)
        L=np.linspace
        zt=float(top(H-.10 if front else -H+.06))
        if front:
            gz=(.40,zt-.13) if kind!='suv' else (.60,zt-.10); gw=wid(H-.12)*(.62 if kind!='muscle' else .60)
            panel(L(-gw,gw,40),L(gz[0]+.10,gz[1],14),'mesh',.012)
            for z in L(gz[0]+.12,gz[1]-.01,5 if kind!='suv' else 4): b.tube([(x,Y(x,z)+.012,z) for x in L(-gw,gw,24)],.007 if kind!='suv' else .014,'chrome' if kind!='muscle' else 'trim',6)
            if kind!='muscle': b.tube([(x,Y(x,z)+.010,z) for x,z in [(-gw,gz[0]+.10),(-gw,gz[1])]+[(q,gz[1]) for q in L(-gw,gw,20)]+[(gw,gz[0]+.10)]+[(q,gz[0]+.10) for q in L(gw,-gw,20)]],.011,'chrome',8)
            panel(L(-gw*1.05,gw*1.05,30),L(float(bot(H-.1))+.06,gz[0]+.02,10),'mesh',.012)
            for s_ in(1,-1):
                x0,x1=gw+.045,float(wid(H-.30))*.93; zs=(gz[1]-.075 if kind!='suv' else gz[1]-.13,gz[1]+.035)
                xs=[s_*q for q in (L(x0,x1,14) if s_>0 else L(x1,x0,14))]
                panel(xs,L(*zs,6),'trim',.002); panel(xs,L(*zs,6),'lens',.024)
                for q in(.30,.68):
                    x=x0+(x1-x0)*q; z=(zs[0]+zs[1])/2; y=Y(x,z); b.lathe([(.0,.006),(.030,.004),(.036,.014),(.041,.018)],'chrome',24,'y',(s_*x,y+.002,z)); b.lathe([(.0,.0135),(.026,.012)],'bulb' if lights else 'chrome',20,'y',(s_*x,y+.0,z))
                b.tube([(s_*x,Y(x,zs[0]+.008)+.018,zs[0]+.008) for x in L(x0+.01,x1-.01,14)],.0045,'drl' if lights else 'chrome',6)
                z=float(bot(H-.1))+.13; x=gw+.13; b.lathe([(0,.012),(.032,.010),(.040,.0),(.046,.012)],'chrome',20,'y',(s_*x,Y(x,z),z))
            if kind=='muscle':   # 下あごの板・左右の空気の取り入れ口・ふちどり
                for off,th,dz in((.055,.016,.125),(.020,.030,.150)):
                    X=L(-wid(H-.16)*.97,wid(H-.16)*.97,34); P=[(x,Y(x,.20)+o,dz+q) for q in(0,th) for o in(-.12,off) for x in X]; w=len(X); f=lambda a,c:[(a*w+i,a*w+i+1,c*w+i+1,c*w+i) for i in range(w-1)]; b.add(P,f(0,1)[::1]+[q[::-1] for q in f(2,3)]+f(1,3),'trim')
                for s_ in(1,-1):
                    xs=[s_*q for q in (L(gw+.03,float(wid(H-.30))*.86,12) if s_>0 else L(float(wid(H-.30))*.86,gw+.03,12))]; panel(xs,L(.27,.42,6),'under',.006)
                    for z in(.31,.36): b.tube([(x,Y(x,z)+.012,z) for x in xs],.006,'trim',6)
                    b.tube([(x,Y(x,.43)+.010,.43) for x in xs],.007,'paint',6)
            z=.44 if kind!='suv' else .55; b.quad([(q*.16,Y(0,z)+.022,z+w*.078) for q,w in((1,-1),(-1,-1),(-1,1),(1,1))],'plate')
        else:
            tz=zt-.19,zt-.06
            for s_ in(1,-1):
                xi=.30 if kind=='muscle' else .44; x1=float(wid(-H+.22))*.94; xs=[s_*q for q in L(xi,x1,18)]; xs=xs if s_<0 else xs[::-1]
                panel(xs,L(*tz,7),'trim',.002); panel(xs,L(tz[0]+.008,tz[1]-.008,7),'lensred',.018)
                if brake: 
                    if kind=='muscle': [b.box((s_*(xi+.05+q*.115),Y(xi+.1+q*.1,sum(tz)/2)-.010,sum(tz)/2),(.040,.006,.10),'brake',.002) for q in range(3)]
                    else: b.tube([(s_*x,Y(x,tz[1]-.03)-.014,tz[1]-.03) for x in L(xi+.02,x1-.03,14)],.0085,'brake',6); b.tube([(s_*x,Y(x,tz[0]+.03)-.014,tz[0]+.03) for x in L(xi+.10,x1-.05,14)],.006,'brake',6)
                b.tube([(s_*.52,-H+.16,.27 if kind!='suv' else .36),(s_*.52,-H-.015,.265 if kind!='suv' else .355)],.040,'chrome',20,cap=False); b.lathe([(0,0),(.036,0)],'under',16,'y',(s_*.52,-H+.02,.265 if kind!='suv' else .355))
            pw=float(wid(-H+.1))*.80; zz=float(bot(-H+.05)); panel(L(pw,-pw,30),L(zz+.02,zz+.17,5),'trim',.006)
            z=tz[0]+.01 if kind!='muscle' else .56; z=.72 if kind=='sedan' else (.60 if kind=='muscle' else .86); b.quad([(q*.16,Y(0,z)-.012,z+w*.078) for q,w in((-1,-1),(1,-1),(1,1),(-1,1))],'plate')
            b.tube([(x,Y(x,.62)-.003,.62) for x in L(-wid(-H+.2)*.9,wid(-H+.2)*.9,30)],.0035,'under',5)
    face(True); face(False)
    # ボンネットとトランクの継ぎ目（上面）
    def topz(x,y): i=int(np.argmin(np.abs(ys-y))); q=V[i,30:]; return float(np.interp(abs(x),q[::-1,0],q[::-1,2]))
    def tl(P): b.tube([(x,y,topz(x,y)+.0005) for x,y in P],.0042,'gap',5)
    hb=S['hood']; L=np.linspace
    for s_ in(1,-1): tl([(s_*(float(wid(y))*.80),y) for y in L(hb+.05,H-.20,20)]); 
    if kind=='muscle': stripe(hb+.06,H-.13,topz); stripe(-H+.10,y0-.03,topz)
    tl([(x,H-.20) for x in L(-wid(H-.2)*.80,wid(H-.2)*.80,20)])
    if kind!='suv': [tl([(s_*(float(wid(y))*.78),y) for y in L(y0-.02,-H+.10,8)]) for s_ in(1,-1)]
    for s_ in(.50,-.12): # ワイパー
        P=[(s_-.02+(-.52)*q,y1-.06-.10*q,float(rp(y1-.06-.10*q))+.022) for q in L(0,1,8)]; b.tube(P,.006,'trim',6)
    b.box((0,y1+.03,float(top(y1))+.004),(float(wid(y1))*1.5,.12,.012),'trim',.004)
    b.tube([(.0,rwT+.12,float(rp(rwT+.12))),(0,rwT-.02,float(rp(rwT+.12))+.045),(0,rwT-.08,float(rp(rwT+.12))+.05)],[.022,.014,.004],'paint',10)
    b.box((0,0,float(bot(0))+.03),(S['W']*1.72,S['L']*.86,.05),'under',.01)
    for a in ay:             # タイヤハウス
        for s_ in(1,-1): b.lathe([(ar+.02,-.36),(ar+.02,-.02)],'under',36,'x',(s_*(float(wid(a))-.03)+(0 if s_>0 else .38),a,r))
    if kind=='suv':
        for s_ in(1,-1): b.tube([(s_*(S['rw']-.03),-2.0,1.74),(s_*(S['rw']-.02),-1.9,1.80),(s_*(S['rw']-.02),.0,1.83),(s_*(S['rw']-.03),.2,1.78)],.016,'trim',10)
    if kind=='muscle':
        b.box((0,-H+.10,1.10),(1.45,.16,.022),'paint',.009); [b.box((s_*.5,-H+.11,1.075),(.04,.08,.05),'paint',.01) for s_ in(1,-1)]
    if taxi: M['taxi']=emis('taxi',None,3.,GEN+'sign_taxi.png') if 'taxi' not in D.materials else D.materials['taxi']; b.box((0,-.15,zc+.075),(.52,.17,.13),'trim',.02); [b.quad([(.24*k,-.15+.088*q,zc+.02),(-.24*k,-.15+.088*q,zc+.02),(-.24*k,-.15+.088*q,zc+.13),(.24*k,-.15+.088*q,zc+.13)],'taxi') for q,k in((1,1),(-1,-1))]
    # 内装
    fl=.42 if kind!='suv' else .55
    for s_ in(.37,-.37):
        for y in((.12,) if kind=='muscle' else (.12,-.80)): b.box((s_,y,fl+.06),(.50,.52,.16),'seat',.05); b.box((s_,y-.30,fl+.36),(.48,.14,.62),'seat',.05); b.box((s_,y-.33,fl+.74),(.25,.09,.17),'seat',.035)
    b.box((0,y1-.42,belt(y1-.4)-.08),(1.5,.44,.20),'seat',.05); b.lathe([(.172,-.012),(.186,0),(.172,.012),(.160,0)],'trim',32,'y',(.37,y1-.72,belt(0)-.03),closed=True); b.box((.37,y1-.70,belt(0)-.03),(.32,.02,.05),'trim',.008)
    b.box((0,y1-.50,zc-.17),(.22,.03,.06),'trim',.01)
    par(b.obj(name+'_detail',M,col,auto=35))
    me=wheel(r,S['tw'],style,M); ws=[]
    for i,a in enumerate(ay):
        for s_ in(1,-1):
            w=link(D.objects.new(f'{name}_wheel_{"FR"[i]}{"LR"[s_>0]}',me),col); w.parent=root; w.location=(s_*(float(wid(a))-S['tw']/2-.012),a,r); w.rotation_mode='ZXY'; w.rotation_euler=(random.random()*6,0,(0 if s_>0 else math.pi)+(steer if i==0 else 0)); ws.append(w)
    if lights:
        for s_ in(1,-1):
            l=D.lights.new(name+'_head','SPOT'); l.energy=900; l.color=(1,.93,.82); l.spot_size=math.radians(62); l.spot_blend=.75; l.shadow_soft_size=.045; lo=link(D.objects.new(name+'_head',l),col); lo.parent=root; lo.location=(s_*.66,H+.06,.66 if kind!='suv' else .85); lo.rotation_euler=(math.radians(90-4.0),0,0)
        if brake: l=D.lights.new(name+'_tail','AREA'); l.energy=7; l.color=(1,.03,.01); l.shape='RECTANGLE'; l.size=1.5; l.size_y=.1; lo=link(D.objects.new(name+'_tail',l),col); lo.parent=root; lo.location=(0,-H-.05,.88); lo.rotation_euler=(math.radians(-90),0,0)
    root.location=(loc[0],loc[1],0); root.rotation_euler=(0,0,rot); root['wheel_radius']=r; root['wheelbase']=S['wb']
    return root
def side_x(V,ys,y,z):
    i=int(np.clip(np.searchsorted(ys,y),1,len(ys)-1)); t=(y-ys[i-1])/max(ys[i]-ys[i-1],1e-6); f=lambda k:float(np.interp(z,V[k,:30,2],V[k,:30,0])); return f(i-1)*(1-t)+f(i)*t
def drive(root,path,f0,f1,step=2):
    """path(f)->(x,y,向き,前輪の切れ角)。走った距離だけタイヤが回る"""
    ws=[c for c in root.children if '_wheel_' in c.name]; dist=0; last=None; base_=[w.rotation_euler.copy() for w in ws]
    for f in range(f0,f1+1,step):
        x,y,h,st=path(f); 
        if last: dist+=math.hypot(x-last[0],y-last[1])
        last=(x,y); root.location=(x,y,root.location.z); root.rotation_euler.z=h; root.keyframe_insert('location',frame=f); root.keyframe_insert('rotation_euler',frame=f)
        for w,b in zip(ws,base_):
            sg=1 if b.z<1 else -1; w.rotation_euler.x=b.x-sg*dist/root['wheel_radius']; w.rotation_euler.z=(0 if sg>0 else math.pi)+(st if '_wheel_F' in w.name else 0); w.keyframe_insert('rotation_euler',frame=f)
if __name__=='__main__':
    import sys
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=16; s.render.resolution_x=1300; s.render.resolution_y=620
    w=D.worlds.new('w'); s.world=w; t=NT('w',w); mp=t.n('ShaderNodeMapping',{0:t.tc('Generated')}); mp.inputs['Rotation'].default_value=(0,0,-math.pi/2); e=t.n('ShaderNodeTexEnvironment'); e.image=img(GEN+'sky.hdr',True); t.set(e.inputs[0],mp); t.set(t.o.inputs[0],t.n('ShaderNodeBackground',{0:e,1:3.}))
    b=MB(); b.quad([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],'g'); b.obj('g',{'g':simple('g',(.05,.05,.05))})
    v=sys.argv[1] if len(sys.argv)>1 else 'F'; a=math.radians({'B':35,'F':215,'S':-88}[v])
    car('sedan','sedan',carpaint('p1',(.42,.43,.45),.6),loc=(-5.2 if v=='S' else -3.4,0),rot=a,style='sport'); car('muscle','muscle',carpaint('p2',(.30,.012,.010),.25),loc=(0,.0),rot=a,style='five'); car('suv','suv',carpaint('p3',(.02,.035,.05),.4),loc=(5.2 if v=='S' else 3.6,.0),rot=a,style='steel',taxi=False)
    c=D.cameras.new('c'); c.lens=26 if v=='S' else 42; co=link(D.objects.new('c',c)); co.location=(0,-10.5,1.9); co.rotation_euler=(math.pi/2-.10,0,0); s.camera=co; s.render.filepath=OUT+f'car{v}.png'; bpy.ops.render.render(write_still=True)
