# 舞台2〜6の 共通：かたいブロック・外わく・床の板・屋台・ちょうちん など（lib.py の 上に のせる）
from lib import *
import lib
def R():return lib.rng
def lnk(nt,a,b):nt.links.new(a,b)
def plain(name,col,rough=.5,metal=0,emit=None,es=0,spec=.5,bumpn=0,bs=40,coat=0,vary=0):
    m,nt,ns,L,b=mat(name);b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Specular IOR Level'].default_value=spec;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if emit:b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=es
    if bumpn:
        tc=N(nt,'ShaderNodeTexCoord');n=N(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=bs;n.inputs['Detail'].default_value=5;L.new(tc.outputs['Object'],n.inputs[0]);bp=N(nt,'ShaderNodeBump');bp.inputs['Strength'].default_value=bumpn;bp.inputs['Distance'].default_value=.02;L.new(n.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
        mr=N(nt,'ShaderNodeMapRange');mr.inputs[3].default_value=max(rough-.15,.03);mr.inputs[4].default_value=min(rough+.18,1);L.new(n.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],b.inputs['Roughness'])
    if vary:
        oi=N(nt,'ShaderNodeObjectInfo');h=N(nt,'ShaderNodeHueSaturation');h.inputs[4].default_value=(*col,1);mr=N(nt,'ShaderNodeMapRange');mr.inputs[3].default_value=1-vary;mr.inputs[4].default_value=1+vary;L.new(oi.outputs['Random'],mr.inputs[0]);L.new(mr.outputs[0],h.inputs[2]);L.new(h.outputs[0],b.inputs['Base Color'])
    return m
def groove(col=(.6,.5,.3),metal=0,rough=.4,emit=0,wear=(.75,.7,.6),wk=.5,dirt=(.3,.25,.2),dk=.8,moss=None):
    """Col.r=こけ Col.g=角の すれ Col.b=みぞ（col の色を 入れる／光らせる）"""
    def f(nt,L,b,c,tc,h):
        at=N(nt,'ShaderNodeAttribute',attribute_name='Col');sp=N(nt,'ShaderNodeSeparateColor');L.new(at.outputs[0],sp.inputs[0])
        e=N(nt,'ShaderNodeMix',data_type='RGBA');e.inputs[7].default_value=(*wear,1);ml=N(nt,'ShaderNodeMath',operation='MULTIPLY');ml.inputs[1].default_value=wk;L.new(sp.outputs[1],ml.inputs[0]);L.new(ml.outputs[0],e.inputs[0]);L.new(c,e.inputs[6]);o=e.outputs[2]
        d=N(nt,'ShaderNodeMix',data_type='RGBA');d.inputs[7].default_value=(*col,1);L.new(sp.outputs[2],d.inputs[0]);L.new(o,d.inputs[6]);o=d.outputs[2]
        if metal:
            m2=N(nt,'ShaderNodeMath',operation='MULTIPLY');m2.inputs[1].default_value=metal;L.new(sp.outputs[2],m2.inputs[0]);L.new(m2.outputs[0],b.inputs['Metallic'])
            old=b.inputs['Roughness'].links[0].from_socket;mx=N(nt,'ShaderNodeMix',data_type='FLOAT');mx.inputs[3].default_value=rough;L.new(sp.outputs[2],mx.inputs[0]);L.new(old,mx.inputs[2]);L.new(mx.outputs[0],b.inputs['Roughness'])
        if emit:b.inputs['Emission Color'].default_value=(*col,1);m2=N(nt,'ShaderNodeMath',operation='MULTIPLY');m2.inputs[1].default_value=emit;pw=N(nt,'ShaderNodeMath',operation='POWER');pw.inputs[1].default_value=2;L.new(sp.outputs[2],pw.inputs[0]);L.new(pw.outputs[0],m2.inputs[0]);L.new(m2.outputs[0],b.inputs['Emission Strength'])
        if moss:
            n2=N(nt,'ShaderNodeTexNoise');n2.inputs['Scale'].default_value=26;n2.inputs['Detail'].default_value=6;L.new(tc.outputs['Object'],n2.inputs[0]);ad=N(nt,'ShaderNodeMath',operation='ADD');L.new(n2.outputs[0],ad.inputs[0]);L.new(sp.outputs[0],ad.inputs[1]);mr=N(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');mr.inputs[1].default_value=.85;mr.inputs[2].default_value=1.2;L.new(ad.outputs[0],mr.inputs[0]);x=N(nt,'ShaderNodeMix',data_type='RGBA');x.inputs[7].default_value=(*moss,1);L.new(mr.outputs[0],x.inputs[0]);L.new(o,x.inputs[6]);o=x.outputs[2]
        return o
    return f
def carved(s,m,sx=.93,sy=.93,sz=.6,r=.05,pat='rune',n=56,rough=.024,chip=1,moss=.0,depth=.026):
    """かたいブロック。pat＝上の面の 模様（みぞは Col.b）"""
    v,nr,f=boxgrid(n,sx,sy,sz,r);q=v+s*13.7;top=nr[:,2]>.7;d=(fbm(q,9,4,s)-.5)*rough+(fbm(q,2.2,3,s+3)-.5)*rough*1.3
    ed=np.clip(1-np.max(np.abs(nr),1),0,1)/.42;ch=fbm(q,4.2,3,s+9);c=np.clip((ch-.54)*7,0,1)*np.clip(ed*1.6,0,1)*chip;d-=c*.045
    X,Y=v[:,0]/sx*.93,v[:,1]/sy*.93;u=np.maximum(np.abs(X),np.abs(Y));Rr=np.hypot(X,Y);th=np.arctan2(Y,X);ln=lambda a,w:np.clip(1.25-np.abs(a)/w,0,1);t=top.astype(float);g=np.zeros(len(v));up=np.zeros(len(v))
    if pat=='rune':
        g=np.maximum.reduce([ln(u-.35,.020),ln(Rr-.20,.018),np.clip(1.2-np.abs(np.abs(X)-np.abs(Y))/.02,0,1)*(Rr>.20)*(Rr<.40)*(u<.35),np.clip(1-np.maximum(np.abs(X)+np.abs(Y)-.09,0)/.012,0,1)]);
        side=(np.abs(nr[:,2])<.3);w=np.where(np.abs(nr[:,0])>.7,Y,X);g=np.where(side,np.maximum(ln(v[:,2]-sz*.62,.016)*(np.abs(w)<.36),ln(np.abs(w)-.18,.014)*(v[:,2]<sz*.62)*(v[:,2]>.10)),g*t)
    elif pat=='tile':# 青い タイルの はめこみ
        g=np.clip((.345-u)/.008,0,1)*t;up=0
    elif pat=='frame':# 上の ふちどり
        g=np.maximum(ln(u-.40,.030),0)*t;side=(np.abs(nr[:,2])<.3);g=np.where(side,np.maximum(ln(v[:,2]-sz*.86,.03),ln(v[:,2]-.07,.03)),g);k=np.clip((.13-Rr)/.012,0,1)*t;g=np.maximum(g,k*np.clip((np.cos(th*3+Rr*22)+.35)*3,0,1))
    elif pat=='snow':g=np.zeros(len(v))
    if pat=='tile':d-=g*.012
    elif pat=='frame':d+=g*.012
    else:d-=g*depth
    v=v+nr*d[:,None];low=np.clip(1-v[:,2]/.16,0,1);ms=np.clip((fbm(q,1.7,3,s+31)-.62+.18*moss)*3.2+low*.55,0,1)*(moss>0)
    wear=np.clip(ed*1.2,0,1)*(1-c)*np.clip((vn(q,6,s+2)-.25)*2,0,1)+c*.4
    return mesh(f'cv{s}',v,f,[m],col=np.stack([ms,np.clip(wear*(1-g),0,1),np.clip(g,0,1)],1)),v
def isb(x,y):return x in(0,W-1) or y in(0,H-1)
HARD0=[(x,y) for y in range(H) for x in range(W) if isb(x,y) or(x%2==0 and y%2==0)]
def floor_tiles(ms,k=2,skip=(),z=0,h=.10,gap=.012,rough=.010,r=.012,tilt=.006,nv=8,pick=None,dz=.008):
    """1マスを k×k まいの 板で しきつめる"""
    s=1/k;T=[]
    for i in range(nv):
        v,nr,f=boxgrid(14,s-gap,s-gap,h,r);q=v+i*9.1+40;d=(fbm(q,7,3,i)-.5)*rough*2;ed=np.clip(1-np.max(np.abs(nr),1),0,1)/.42;c=np.clip((fbm(q,5,3,i+5)-.56)*7,0,1)*np.clip(ed*1.6,0,1);d-=c*.02;T.append((v+nr*d[:,None],f,np.stack([c*0,ed*.6+c*.4,c*0],1)))
    M_=[[mesh(f'fl{i}{j}',t[0],t[1],[m],col=t[2]) for i,t in enumerate(T)] for j,m in enumerate(ms)]
    for y in range(1,H-1):
        for x in range(1,W-1):
            if (x,y) in skip:continue
            X,Y=cell(x,y)
            for a in range(k):
                for b in range(k):
                    j=pick(x,y,a,b) if pick else R().integers(len(ms));obj('fl',M_[j][R().integers(nv)],(X+(a+.5)*s-.5,Y+(b+.5)*s-.5,z-h+R().uniform(-dz,0)),(R().normal(0,tilt),R().normal(0,tilt),R().integers(4)*math.pi/2))
    obj('sub',mesh('sub',[(-7,-6,z-.055),(7,-6,z-.055),(7,6,z-.055),(-7,6,z-.055)],[(0,1,2,3)],[plain('grout',(.05,.045,.04),.95)]))
def ground(m,z=-.02,amp=.5,sc=.22,nz=.02,far=1.5,path=None):
    gx=np.linspace(-27,27,541);gy=np.linspace(-13,21,341);GX,GY=np.meshgrid(gx,gy,indexing='ij')
    def gh(X,Y):
        ax,ay=np.maximum(np.abs(X)-8,0),np.maximum(np.abs(Y)-7,0);d=np.hypot(ax,ay);return z+np.clip(d/4,0,1)**1.5*(fbm(np.stack([X,Y,X*0],-1),sc,3,4)-.42)*amp*2
    GZ=gh(GX,GY)+(fbm(np.stack([GX,GY,GX*0],-1),5,3,8)-.5)*nz;i=np.arange(GX.size).reshape(GX.shape);gf=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4);o=obj('ground',mesh('g',np.stack([GX,GY,GZ],-1).reshape(-1,3),gf,[m]));lib.gz=lambda x,y:float(gh(np.array(x,float),np.array(y,float)));return o
def outside(x,y,m=.3):return abs(x)>7.5+m or abs(y)>6.5+m
def put(n,x,y,s=1,rz=None,pick=None,skip=(),k=None,dz=0,rx=0,ry=0,z=None):
    A=asset(n,pick,skip);a=A[R().integers(len(A)) if k is None else k%len(A)];return obj(n,a[1],(x,y,(lib.gz(x,y) if z is None else z)+dz),(rx,ry,R().uniform(0,6.3) if rz is None else rz),s)
def group(n,x,y,s=1,rz=0,pick=None,skip=(),z=None):
    """いくつかの 部品で できた モデルを 1つに"""
    key=('g',n,pick)
    if key not in lib._a:
        with bpy.data.libraries.load(f'{PH}/m/{n}/{n}.blend',link=False) as(a,b):b.objects=[o for o in a.objects if (pick is None or pick in o) and not any(q in o for q in skip)]
        L=[o for o in b.objects if o and o.type=='MESH'];bpy.context.view_layer.update();P=[]
        for o in L:v=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',v);mw=np.array(o.matrix_basis if o.parent is None else o.matrix_world);P.append(v.reshape(-1,3)@mw[:3,:3].T+mw[:3,3])
        A=np.concatenate(P);mn,mx=A.min(0),A.max(0);c=np.array([(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,mn[2]])
        for o,p in zip(L,P):o.data.vertices.foreach_set('co',(p-c).astype(np.float32).ravel());o.data.update()
        lib._a[key]=[o.data for o in L]
    for m in lib._a[key]:obj(n,m,(x,y,lib.gz(x,y) if z is None else z),(0,0,rz),s)
def far(n,f,xr=(7.9,16.5),yr=(-7.4,13.5),m=.3,ok=None):
    c=k=0
    while c<n and k<n*40:
        k+=1;x=R().uniform(-xr[1],xr[1]);y=R().uniform(*yr)
        if outside(x,y,m) and (ok is None or ok(x,y)):f(x,y);c+=1
def lathe(name,P,m,n=28,smooth=True,loc=(0,0,0),rot=(0,0,0),s=1,flute=None):
    P=np.array(P,float);a=np.linspace(0,2*np.pi,n,endpoint=False);V=np.stack([P[:,None,0]*np.cos(a),P[:,None,0]*np.sin(a),np.repeat(P[:,None,1],n,1)],-1)
    if flute:V[...,:2]*=(1+flute(a)[None,:,None])
    i=np.arange(len(P)*n).reshape(len(P),n);j=np.roll(i,-1,1);F=np.stack([i[:-1],j[:-1],j[1:],i[1:]],-1).reshape(-1,4);return obj(name,mesh(name,V.reshape(-1,3),F,[m],smooth=smooth),loc,rot,s)
def stick(name,a,b,r,m,n=10):
    a,b=V3(a),V3(b);d=b-a;o=lathe(name,[(0,0),(r,0),(r,d.length),(0,d.length)],m,n,loc=a);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def bx(name,c,s,m,r=.02,rz=0,n=8,jit=0,sd=0):
    v,nr,f=boxgrid(n,*s,r);
    if jit:v=v+nr*((fbm(v+sd*5.1,7,3,sd)-.5)*jit)[:,None]
    ed=np.clip(1-np.max(np.abs(nr),1),0,1);return obj(name,mesh(name,v,f,[m],col=np.stack([ed*0,ed,ed*0],1)),c,(0,0,rz))
def stripe_cloth(name,A,B,w=.30,fuzz=.5):
    """しまの 布（x に そって しま）"""
    m,nt,ns,L,b=mat(name);tc=N(nt,'ShaderNodeTexCoord');sp=N(nt,'ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],sp.inputs[0]);md=N(nt,'ShaderNodeMath',operation='PINGPONG');md.inputs[1].default_value=w;L.new(sp.outputs[0],md.inputs[0]);gt=N(nt,'ShaderNodeMath',operation='GREATER_THAN');gt.inputs[1].default_value=w/2;L.new(md.outputs[0],gt.inputs[0]);x=N(nt,'ShaderNodeMix',data_type='RGBA');x.inputs[6].default_value=(*A,1);x.inputs[7].default_value=(*B,1);L.new(gt.outputs[0],x.inputs[0])
    n=N(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=3.;n.inputs['Detail'].default_value=6;L.new(tc.outputs['Object'],n.inputs[0]);hs=N(nt,'ShaderNodeHueSaturation');mr=N(nt,'ShaderNodeMapRange');mr.inputs[3].default_value=.7;mr.inputs[4].default_value=1.2;L.new(n.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],hs.inputs[2]);L.new(x.outputs[2],hs.inputs[4]);L.new(hs.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.85;b.inputs['Specular IOR Level'].default_value=.2
    t=N(nt,'ShaderNodeBsdfTranslucent');L.new(hs.outputs[0],t.inputs[0]);ms=N(nt,'ShaderNodeMixShader');ms.inputs[0].default_value=.35;L.new(b.outputs[0],ms.inputs[1]);L.new(t.outputs[0],ms.inputs[2]);L.new(ms.outputs[0],ns['Material Output'].inputs[0]);return m
def awning(x,y,w,d,h,m,wood,rz=0,drop=.45):
    """日よけの 布：まん中が たるみ、前に 波がたの たれ"""
    n,k=60,22;u=np.linspace(-1,1,n);v=np.linspace(0,1,k);U,Vv=np.meshgrid(u,v,indexing='ij');X=U*w/2;Y=-Vv*d;Z=-drop*Vv-.07*(1-U*U)*np.sin(Vv*np.pi)-.03*np.cos(U*np.pi*4)*np.sin(Vv*np.pi);P=np.stack([X,Y,Z],-1).reshape(-1,3);i=np.arange(n*k).reshape(n,k);F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    f2=np.linspace(0,1,6);U2,V2=np.meshgrid(u,f2,indexing='ij');sc=.10+.07*np.abs(np.cos(U2*w/.30*np.pi/2));P2=np.stack([U2*w/2,-d-.02+0*U2-.02*np.sin(U2*30)*V2,-drop-sc*V2*1.0],-1).reshape(-1,3);j=np.arange(n*6).reshape(n,6)+len(P);F2=np.stack([j[:-1,:-1],j[:-1,1:],j[1:,1:],j[1:,:-1]],-1).reshape(-1,4)
    o=obj('aw',mesh('aw',np.concatenate([P,P2]),np.concatenate([F,F2]),[m]),(x,y,h),(0,0,rz));c,s=math.cos(rz),math.sin(rz);T=lambda a,b,z:(x+a*c-b*s,y+a*s+b*c,z)
    for a in(-w/2+.05,w/2-.05):stick('pl',T(a,-.03,0),T(a,-.03,h),.035,wood);stick('pl',T(a,-d+.04,0),T(a,-d+.04,h-drop),.03,wood)
    stick('pl',T(-w/2,-.03,h-.02),T(w/2,-.03,h-.02),.028,wood);stick('pl',T(-w/2,-d+.03,h-drop-.02),T(w/2,-d+.03,h-drop-.02),.025,wood);return T
def crate(x,y,z,s,m,rz=0,h=.22,l=.6,w=.42):
    c,sn=math.cos(rz),math.sin(rz)
    for a,b,sx,sy in((0,w/2,l,.022),(0,-w/2,l,.022),(l/2,0,.022,w),(-l/2,0,.022,w)):
        for q in range(2):bx('cr',(x+(a*c-b*sn)*s,y+(a*sn+b*c)*s,z+q*h*.52*s),(sx*s,sy*s,h*.44*s),m,.004,rz,3)
    bx('cr',(x,y,z),(l*s,w*s,.02*s),m,.004,rz,3)
def pile(n,x,y,z,s,cnt,l=.5,w=.32,rz=0,pick=None):
    """くだものの 山"""
    c,sn=math.cos(rz),math.sin(rz)
    for k in range(cnt):
        a,b=R().uniform(-l/2,l/2),R().uniform(-w/2,w/2);t=1-max(abs(a)/(l/2),abs(b)/(w/2));put(n,x+a*c-b*sn,y+a*sn+b*c,s*R().uniform(.9,1.12),pick=pick,z=z+t*.10*R().uniform(.4,1),rx=R().uniform(-1,1),ry=R().uniform(-1,1))
def snowcap(part,k=.55):
    """読みこんだ 材質の 上向きの面に 雪"""
    for m in bpy.data.materials:
        if part in m.name and m.use_nodes and not m.get('sn'):
            m['sn']=1;nt=m.node_tree
            for b in [n for n in nt.nodes if n.type=='BSDF_PRINCIPLED']:
                i=b.inputs['Base Color'];g=N(nt,'ShaderNodeNewGeometry');sp=N(nt,'ShaderNodeSeparateXYZ');nt.links.new(g.outputs['True Normal'],sp.inputs[0]);ab=N(nt,'ShaderNodeMath',operation='ABSOLUTE');nt.links.new(sp.outputs[2],ab.inputs[0]);nz=N(nt,'ShaderNodeTexNoise');nz.inputs['Scale'].default_value=3;nt.links.new(g.outputs['Position'],nz.inputs[0]);ad=N(nt,'ShaderNodeMath',operation='ADD');nt.links.new(ab.outputs[0],ad.inputs[0]);nt.links.new(nz.outputs[0],ad.inputs[1]);mr=N(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');mr.inputs[1].default_value=k+.25;mr.inputs[2].default_value=k+.75;nt.links.new(ad.outputs[0],mr.inputs[0]);x=N(nt,'ShaderNodeMix',data_type='RGBA');x.inputs[7].default_value=(.80,.86,.95,1);nt.links.new(mr.outputs[0],x.inputs[0])
                if i.is_linked:nt.links.new(i.links[0].from_socket,x.inputs[6])
                else:x.inputs[6].default_value=i.default_value
                nt.links.new(x.outputs[2],i)
def gear(name,r,h,t,m,loc,rot=(0,0,0),hole=.25,spoke=5):
    n=t*8;a=np.arange(n)/n*2*np.pi;ph=(np.arange(n)%8)/8;ro=np.where((ph>.12)&(ph<.62),r*1.0,r*.87);V=[];F=[]
    prof=[(hole*r,0),(hole*r,h),(hole*r*1.5,h),(hole*r*1.5,h*.7),(r*.70,h*.7),(r*.74,h),(None,h),(None,0)]
    for p,(pr,z) in enumerate(prof):rr=ro if pr is None else np.full(n,pr);V.append(np.stack([rr*np.cos(a),rr*np.sin(a),np.full(n,z)],1))
    k=len(prof);i=np.arange(k*n).reshape(k,n);j=np.roll(i,-1,1);F=np.stack([i[:-1],i[1:],j[1:],j[:-1]],-1).reshape(-1,4)[:,::-1];V=np.concatenate(V);return obj(name,mesh(name,V,F,[m],col=np.stack([V[:,2]*0,(V[:,2]>h*.9)*.6,V[:,2]*0],1),smooth=False),loc,rot)
