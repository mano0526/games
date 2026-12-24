"""形づくりと材質の共通部品（Blender 5.3 / bpy）"""
import bpy, numpy as np, math, random, os
from mathutils import Vector, Matrix
from paths import *
D=bpy.data
def link(o,col=None): (col or bpy.context.scene.collection).objects.link(o); return o
def coll(name,parent=None):
    c=D.collections.new(name); (parent or bpy.context.scene.collection).children.link(c); return c

class MB:
    """頂点・面をためてメッシュにする。材質は名前で指定"""
    def __init__(s): s.v=[];s.f=[];s.m=[];s.mats=[];s.uv={};s.sm=[];s.M=Matrix()
    def mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def add(s,vs,fs,mat,uvs=None,smooth=False):
        b=len(s.v); s.v+= [tuple(s.M@Vector(p)) for p in vs]; k=s.mi(mat)
        for i,f in enumerate(fs):
            if uvs is not None: s.uv[len(s.f)]=uvs[i]
            s.f.append([b+q for q in f]); s.m.append(k); s.sm.append(smooth)
    def box(s,c,d,mat,ch=.0,rz=0,skip=()):
        x,y,z=[q/2 for q in d]
        if ch<=0:
            v=[(a*x,b*y,e*z) for e in(-1,1) for b in(-1,1) for a in(-1,1)]
            f=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]; f=[q for i,q in enumerate(f) if i not in skip]
        else:
            ch=min(ch,x*.9,y*.9,z*.9); v=[];ix={}
            for e in(-1,1):
                for b in(-1,1):
                    for a in(-1,1):
                        for ax in range(3):
                            p=[a*x,b*y,e*z]
                            for q in range(3):
                                if q!=ax: p[q]-=math.copysign(ch,p[q])
                            ix[(a,b,e,ax)]=len(v); v.append(tuple(p))
            f=[]
            for ax in range(3):
                o=[q for q in range(3) if q!=ax]
                for sgn in(-1,1):
                    ring=[]
                    for p,q in((-1,-1),(1,-1),(1,1),(-1,1)):
                        k=[0,0,0];k[ax]=sgn;k[o[0]]=p;k[o[1]]=q; ring.append(ix[(k[0],k[1],k[2],ax)])
                    f.append(ring if (sgn>0)^(ax==1) else ring[::-1])
            for ax in range(3):
                o=[q for q in range(3) if q!=ax]
                for p in(-1,1):
                    for q in(-1,1):
                        k=[0,0,0];k[o[0]]=p;k[o[1]]=q; A=list(k);A[ax]=-1;B=list(k);B[ax]=1
                        r=[ix[(*A,o[0])],ix[(*B,o[0])],ix[(*B,o[1])],ix[(*A,o[1])]]
                        n=np.cross(np.subtract(v[r[1]],v[r[0]]),np.subtract(v[r[3]],v[r[0]]))
                        f.append(r if np.dot(n,k)>0 else r[::-1])
            for a in(-1,1):
                for b in(-1,1):
                    for e in(-1,1):
                        r=[ix[(a,b,e,q)] for q in range(3)]; f.append(r if a*b*e>0 else r[::-1])
        if rz: ca,sa=math.cos(rz),math.sin(rz); v=[(p[0]*ca-p[1]*sa,p[0]*sa+p[1]*ca,p[2]) for p in v]
        s.add([(p[0]+c[0],p[1]+c[1],p[2]+c[2]) for p in v],f,mat)
    def quad(s,p,mat,uv=((0,0),(1,0),(1,1),(0,1))): s.add(p,[(0,1,2,3)],mat,[uv])
    def tube(s,pts,r,mat,n=10,cap=True,smooth=True):
        pts=[Vector(p) for p in pts]; R=r if isinstance(r,(list,tuple)) else [r]*len(pts); v=[];f=[]; up=None
        for i,p in enumerate(pts):
            t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
            if up is None: up=Vector((0,0,1)) if abs(t.z)<.9 else Vector((1,0,0))
            a=t.cross(up).normalized(); up=a.cross(t).normalized()
            for k in range(n): q=2*math.pi*k/n; v.append(p+(a*math.cos(q)+up*math.sin(q))*R[i])
        for i in range(len(pts)-1):
            for k in range(n): f.append((i*n+k,(i+1)*n+k,(i+1)*n+(k+1)%n,i*n+(k+1)%n))
        s.add(v,[q[::-1] for q in f],mat,smooth=smooth)
        if cap: s.add(v[:n],[tuple(range(n))],mat); s.add(v[-n:],[tuple(range(n))[::-1]],mat)
    def cyl(s,c,r,h,mat,n=24,r2=None,smooth=True): s.tube([c,(c[0],c[1],c[2]+h)],[r,r if r2 is None else r2],mat,n,smooth=smooth)
    def lathe(s,prof,mat,n=48,axis='z',c=(0,0,0),smooth=True,closed=False):
        """prof: (半径,高さ)の列"""
        v=[];f=[];m=len(prof)
        for k in range(n):
            q=2*math.pi*k/n
            for r,h in prof:
                x,y=r*math.cos(q),r*math.sin(q); p={'z':(x,y,h),'x':(h,x,y),'y':(y,h,x)}[axis]; v.append((p[0]+c[0],p[1]+c[1],p[2]+c[2]))
        for k in range(n):
            for i in range(m if closed else m-1): a,b=k*m+i,k*m+(i+1)%m; e,g=((k+1)%n)*m+(i+1)%m,((k+1)%n)*m+i; f.append((a,g,e,b))
        s.add(v,f,mat,smooth=smooth)
    def obj(s,name,mats,col=None,auto=None):
        me=D.meshes.new(name); me.from_pydata(s.v,[],s.f); 
        for m in s.mats: me.materials.append(mats[m] if isinstance(m,str) else m)
        me.polygons.foreach_set('material_index',s.m); me.polygons.foreach_set('use_smooth',s.sm)
        if s.uv:
            u=me.uv_layers.new(name='UV').data; a=np.zeros((len(u),2),'f4')
            for i,w in s.uv.items(): st=me.polygons[i].loop_start; a[st:st+len(w)]=w
            u.foreach_set('uv',a.ravel())
        me.update(); o=D.objects.new(name,me)
        if auto: me.set_sharp_from_angle(angle=math.radians(auto))
        return link(o,col)

# ---------- 材質 ----------
_img={}
def img(path,data=False):
    k=(path,data)
    if k not in _img:
        i=D.images.load(path,check_existing=False); i.colorspace_settings.name='Non-Color' if data else 'sRGB'; _img[k]=i
    return _img[k]
class NT:
    """ノードを短く書くための包み。出力ソケットを値のように使う"""
    def __init__(s,name,world=None):
        s.m=world or D.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear(); s.o=s.n('ShaderNodeOutputWorld' if world else 'ShaderNodeOutputMaterial'); s._c={}
    def n(s,ty,ins=None,**kw):
        x=s.t.nodes.new(ty)
        for k,v in kw.items(): setattr(x,k,v)
        for k,v in (ins or {}).items(): s.set(x.inputs[k],v)
        return x
    def set(s,sock,v):
        if isinstance(v,bpy.types.NodeSocket): s.t.links.new(v,sock)
        elif isinstance(v,bpy.types.Node): s.t.links.new(v.outputs[0],sock)
        elif isinstance(v,(tuple,list)) and sock.type=='RGBA' and len(v)==3: sock.default_value=(*v,1)
        elif isinstance(v,(int,float)) and sock.type in('RGBA','VECTOR'): sock.default_value=[v]*len(sock.default_value) if sock.type=='VECTOR' else (v,v,v,1)
        else: sock.default_value=v
    def math(s,op,a,b=0.,c=None,clamp=False):
        x=s.n('ShaderNodeMath',operation=op,use_clamp=clamp); s.set(x.inputs[0],a); s.set(x.inputs[1],b)
        if c is not None: s.set(x.inputs[2],c)
        return x.outputs[0]
    def mul(s,a,b): return s.math('MULTIPLY',a,b)
    def add(s,a,b): return s.math('ADD',a,b)
    def sub(s,a,b): return s.math('SUBTRACT',a,b)
    def mx(s,a,b): return s.math('MAXIMUM',a,b)
    def ss(s,a,b,x,lo=0.,hi=1.):
        r=s.n('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); s.set(r.inputs['Value'],x); s.set(r.inputs['From Min'],a); s.set(r.inputs['From Max'],b); s.set(r.inputs['To Min'],lo); s.set(r.inputs['To Max'],hi); return r.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=mode); s.set(x.inputs[0],f); s.set(x.inputs[6],a); s.set(x.inputs[7],b); return x.outputs[2]
    def mixf(s,f,a,b): x=s.n('ShaderNodeMix',data_type='FLOAT'); s.set(x.inputs[0],f); s.set(x.inputs[2],a); s.set(x.inputs[3],b); return x.outputs[0]
    def geo(s): return s._c.setdefault('geo',s.n('ShaderNodeNewGeometry') if 'geo' not in s._c else s._c['geo'])
    def tc(s,o='Object'):
        if 'tc' not in s._c: s._c['tc']=s.n('ShaderNodeTexCoord')
        return s._c['tc'].outputs[o]
    def pos(s): return s.geo().outputs['Position']
    def sep(s,v): return s.n('ShaderNodeSeparateXYZ',{0:v}).outputs
    def rgb(s,v): return s.n('ShaderNodeSeparateColor',{0:v}).outputs
    def comb(s,x,y,z=0.): return s.n('ShaderNodeCombineXYZ',{0:x,1:y,2:z}).outputs[0]
    def scale(s,v,k):
        x=s.n('ShaderNodeVectorMath',operation='MULTIPLY'); s.set(x.inputs[0],v); s.set(x.inputs[1],k if isinstance(k,(tuple,list)) else (k,k,k)); return x.outputs[0]
    def noise(s,v,sc,det=4,rough=.55,dist=0.): return s.n('ShaderNodeTexNoise',{'Vector':v,'Scale':sc,'Detail':det,'Roughness':rough,'Distortion':dist}).outputs[0]
    def tex(s,path,v=None,data=False,box=False,ext='REPEAT'):
        x=s.n('ShaderNodeTexImage',extension=ext); x.image=img(path,data)
        if box: x.projection='BOX'; x.projection_blend=.15
        if v is not None: s.set(x.inputs[0],v)
        return x.outputs
    def bump(s,h,st=.5,dist=.01,nor=None):
        x=s.n('ShaderNodeBump',{'Height':h,'Strength':st,'Distance':dist}); 
        if nor is not None: s.set(x.inputs['Normal'],nor)
        return x.outputs[0]
    def bsdf(s,**k):
        x=s.n('ShaderNodeBsdfPrincipled')
        N=dict(col='Base Color',rough='Roughness',metal='Metallic',nor='Normal',alpha='Alpha',trans='Transmission Weight',ior='IOR',emit='Emission Color',es='Emission Strength',coat='Coat Weight',cr='Coat Roughness',cn='Coat Normal',spec='Specular IOR Level',sss='Subsurface Weight',ssr='Subsurface Radius',sscale='Subsurface Scale',sheen='Sheen Weight',shr='Sheen Roughness',aniso='Anisotropic')
        for a,b in k.items(): s.set(x.inputs[N[a]],b)
        return x.outputs[0]
    def out(s,sh,disp=None): s.set(s.o.inputs['Surface'],sh); return s.m
def weather(t,col,rough,co,nor=None,dirt=.6,streak=.5,wet=.7,dcol=(.035,.030,.026),scale=1.,bumpk=.002,ao=True):
    """よごれの重ね：すみの黒ずみ(AO)→雨だれ→排気のすす(低い所)→雨の濡れ"""
    p=t.pos(); P=t.sep(p); n1=t.noise(co,1.7*scale,6,.6); n2=t.noise(t.scale(co,(6*scale,6*scale,.35*scale)),1.,5,.6)
    d=t.mul(t.ss(.42,.72,n1),dirt*.6)
    d=t.mx(d,t.mul(t.ss(.50,.74,n2),streak))
    low=t.mul(t.ss(2.4,.0,t.add(P[2],t.mul(n1,1.2))),dirt*.75); d=t.mx(d,low)
    if ao:
        a=t.n('ShaderNodeAmbientOcclusion',{'Distance':.35},samples=4,only_local=False).outputs['AO']; d=t.mx(d,t.mul(t.ss(.75,.25,a),dirt))
    c=t.mix(d,col,dcol); r=t.mixf(d,rough,.85)
    nz=t.sep(t.geo().outputs['Normal'])[2]; w=t.mx(t.ss(.35,.9,nz),t.mul(t.ss(.52,.66,n2),.6)); w=t.mul(w,wet)
    c=t.mix(w,c,t.mix(1.,c,(.5,.5,.52),'MULTIPLY')); r=t.mixf(w,r,.09)
    h=t.noise(co,140*scale,3,.7); nr=t.bump(h,.35,bumpk,nor)
    return c,r,nr
def simple(name,col,rough=.5,metal=0.,dirt=.5,streak=.4,wet=.7,sc=1.,wear=None,coat=0.,ao=True,var=.12):
    t=NT(name); co=t.tc(); rnd=t.n('ShaderNodeObjectInfo').outputs['Random']
    v=t.noise(co,3.1*sc,5); c=t.mix(t.mul(v,1.),tuple(q*(1-var*2) for q in col),tuple(min(1,q*(1+var*2)) for q in col))
    r=t.add(rough-.12,t.mul(t.noise(co,9*sc,6,.65),.24)); m=metal
    if wear:      # 角の塗装はげ
        bv=t.n('ShaderNodeBevel',{'Radius':.008},samples=4).outputs[0]; dt=t.n('ShaderNodeVectorMath',operation='DOT_PRODUCT'); t.set(dt.inputs[0],bv); t.set(dt.inputs[1],t.geo().outputs['Normal'])
        e=t.ss(.995,.93,t.add(dt.outputs['Value'],t.mul(t.sub(t.noise(co,28*sc,5,.7),.5),.10))); c=t.mix(e,c,wear); r=t.mixf(e,r,.62)
    c,r,n=weather(t,c,r,co,None,dirt,streak,wet,scale=sc,ao=ao)
    return t.out(t.bsdf(col=c,rough=r,metal=m,nor=n,coat=coat,cr=.08))
def scanned(name,ph,size,dirt=.5,streak=.5,wet=.6,tint=None,bump=.9,gain=1.):
    """Poly Haven の素材を箱投影で貼り、繰り返しが見えないよう2枚をずらして混ぜる"""
    t=NT(name); co=t.tc(); d=PH4K if os.path.exists(PH4K+ph+'_col.png') else PH; mp=t.scale(co,1/size)
    ad=t.n('ShaderNodeVectorMath',operation='ADD'); t.set(ad.inputs[0],mp); ad.inputs[1].default_value=(.37,.61,.23)
    f=t.ss(.44,.56,t.noise(co,.55,3))
    if 'brick' in ph or 'stone' in ph: ad.inputs[1].default_value=(0.5,0.5,0)
    c=t.mix(f,t.tex(d+ph+'_col.png',mp,box=True)[0],t.tex(d+ph+'_col.png',ad.outputs[0],box=True)[0])
    if tint: c=t.mix(.8,c,tint,'MULTIPLY')
    c=t.mix(1.,c,t.mix(t.noise(co,.33,5,.6),(.55*gain,.55*gain,.56*gain),(1.3*gain,1.28*gain,1.22*gain)),'MULTIPLY')
    orm=t.rgb(t.tex(d+ph+'_orm.png',mp,True,True)[0]); lum=t.n('ShaderNodeRGBToBW',{0:c}).outputs[0]
    n=t.bump(lum,bump,.012)
    c,r,n=weather(t,c,orm[1],co,n,dirt,streak,wet)
    return t.out(t.bsdf(col=c,rough=r,nor=n))
def emis(name,col,st,tex=None,nosample=False):
    t=NT(name); 
    if tex: c=t.tex(tex,t.tc('UV'))[0]; sh=t.bsdf(col=c,rough=.25,emit=c,es=st)
    else: sh=t.n('ShaderNodeEmission',{0:col,1:st}).outputs[0]
    m=t.out(sh)
    if nosample: m.cycles.emission_sampling='NONE'
    return m
def glass(name,tint=(.9,.95,.95),rough=0.,dirt=.12):
    """薄い板ガラス。影は通す。よごれと雨だれ付き"""
    t=NT(name); co=t.tc(); g=t.n('ShaderNodeBsdfGlossy',{'Roughness':rough+.01,'Color':(1,1,1)}).outputs[0]; tr=t.n('ShaderNodeBsdfTransparent',{0:tint}).outputs[0]
    fr=t.n('ShaderNodeFresnel',{'IOR':1.65}).outputs[0]; a=t.n('ShaderNodeMixShader',{0:fr,1:tr,2:g}).outputs[0]
    d=t.mul(t.ss(.45,.8,t.noise(t.scale(co,(5,5,.6)),1.2,6,.65)),dirt); df=t.n('ShaderNodeBsdfDiffuse',{0:(.25,.24,.22)}).outputs[0]
    return t.out(t.n('ShaderNodeMixShader',{0:d,1:a,2:df}).outputs[0])
