# ゲームの一場面を Blender（Cycles・256サンプル・適応サンプリング・OIDN・AgX・1440p）で描く
#   python cyc.py 場面.json 出力.png [幅] [サンプル] [保存先.blend]
import bpy,sys,json,base64,math,os,numpy as np,mathutils
A=sys.argv;R=json.load(open(A[1]));OUT=A[2];W=int(A[3]) if len(A)>3 else 2560;SP=int(A[4]) if len(A)>4 else 256
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);from phget import get,files,D as PH
TX=HERE+'/../himori/';P4=os.environ.get('PH4','');import ph
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=SP;c.use_adaptive_sampling=True;c.adaptive_threshold=.012;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL'
c.max_bounces=8;c.diffuse_bounces=3;c.glossy_bounces=4;c.transparent_max_bounces=24;c.volume_bounces=1;c.sample_clamp_indirect=6;c.caustics_reflective=c.caustics_refractive=False
g=np.random.default_rng(4);HX,HY,HZ=R['hero']
B=lambda p:np.stack([p[...,0],-p[...,2],p[...,1]],-1)
IM={}
def img(p,data=False):
    if p not in IM:IM[p]=bpy.data.images.load(os.path.abspath(p));IM[p].colorspace_settings.name='Non-Color' if data else 'sRGB'
    return IM[p]
def lin(h):h=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];return tuple(x**2.2 for x in h)
class N:
    def __init__(o,m):m.use_nodes=True;o.t=m.node_tree;o.n=o.t.nodes;o.b=o.n.get('Principled BSDF')
    def a(o,ty,**k):
        n=o.n.new('ShaderNode'+ty)
        for q,v in k.items():setattr(n,q,v)
        return n
    def l(o,a,b):o.t.links.new(a,b)
    def math(o,op,a,b=None):
        n=o.a('Math',operation=op)
        for i,v in enumerate((a,b)):
            if v is None:continue
            if hasattr(v,'node'):o.l(v,n.inputs[i])
            else:n.inputs[i].default_value=v
        return n.outputs[0]
    def mix(o,f,a,b,bt='MIX'):
        n=o.a('Mix',data_type='RGBA',blend_type=bt)
        for i,v in((0,f),(6,a),(7,b)):
            if hasattr(v,'node'):o.l(v,n.inputs[i])
            else:n.inputs[i].default_value=(tuple(v)+(1,))[:4] if i else v
        return n.outputs[2]
PHN={k:v[0] for k,v in ph.P.items()}
def paths(t):
    if t in PHN:
        n=PHN[t];return(P4+t+'_d.webp' if P4 else TX+f'tex2/{t}_d.webp',f'{PH}{n}_nor_gl_4k.jpg',f'{PH}{n}_arm_4k.jpg')
    return tuple(TX+f'tex/{t}_{q}.webp' for q in'dnr')
def pbr(m,t,sc,tint=None,wear=None,moss=0,rough=1,metal=0,ns=1,mask=None,tint2=None,flat=None,fuzz=0,wet=1):
    o=N(m);d,nm,r=paths(t);uv=o.a('TexCoord');mp=o.a('Mapping');mp.inputs['Scale'].default_value=(sc,sc,sc);oi=o.a('ObjectInfo');at=o.a('Attribute',attribute_name='Col');sep=o.a('SeparateColor');o.l(at.outputs['Color'],sep.inputs[0]);cb=o.a('CombineXYZ');o.l(o.math('ADD',o.math('MULTIPLY',sep.outputs[2],7.3),o.math('MULTIPLY',oi.outputs['Random'],3.1)),cb.inputs[0]);o.l(o.math('MULTIPLY',sep.outputs[2],3.7),cb.inputs[1])
    o.l(uv.outputs['UV'],mp.inputs[0]);o.l(cb.outputs[0],mp.inputs['Location'])
    def im(p,data):n=o.a('TexImage');n.image=img(p,data);o.l(mp.outputs[0],n.inputs[0]);return n.outputs[0]
    col=im(d,False) if flat is None else (*flat,1)
    if flat is not None:col=o.mix(1,im(d,False),(*flat,1),'MULTIPLY')
    if mask:col=o.mix(1,col,o.mix(im(mask,True),(*tint,1),(*tint2,1)),'MULTIPLY')
    elif tint:col=o.mix(1,col,(*tint,1),'MULTIPLY')
    geo=o.a('NewGeometry');ns_=o.a('TexNoise');ns_.inputs['Scale'].default_value=1.7;ns_.inputs['Detail'].default_value=8;o.l(geo.outputs['Position'],ns_.inputs[0])
    hv=o.a('HueSaturation');o.l(col,hv.inputs['Color']);o.l(o.math('ADD',o.math('MULTIPLY',sep.outputs[2],.45),o.math('MULTIPLY',ns_.outputs[0],1.0)),hv.inputs['Value']);col=hv.outputs[0]
    ao=o.math('ADD',o.math('MULTIPLY',sep.outputs[0],.5),.5);
    if wear is not None:col=o.mix(o.math('MULTIPLY',o.math('GREATER_THAN',o.math('MULTIPLY',sep.outputs[1],o.math('ADD',ns_.outputs[0],.35)),.55),.6),col,(*lin(wear),1))
    r_=o.a('SeparateColor');o.l(im(r,True),r_.inputs[0]);ro=o.math('MULTIPLY',r_.outputs[1],rough)
    if moss:
        sx=o.a('SeparateXYZ');o.l(geo.outputs['Normal'],sx.inputs[0]);f=o.math('MULTIPLY',o.math('MULTIPLY',at.outputs['Alpha'],moss),o.math('ADD',o.math('MULTIPLY',sx.outputs[2],.45),.55));rp=o.a('MapRange');o.l(o.math('ADD',f,o.math('SUBTRACT',ns_.outputs[0],.5)),rp.inputs[0]);rp.inputs[1].default_value=.42;rp.inputs[2].default_value=.62
        ti=o.a('TexImage',projection='BOX');ti.image=img((P4 or TX+'tex2/')+'moss_d.webp');mp2=o.a('Mapping');mp2.inputs['Scale'].default_value=(.8,.8,.8);o.l(geo.outputs['Position'],mp2.inputs[0]);o.l(mp2.outputs[0],ti.inputs[0]);col=o.mix(rp.outputs[0],col,ti.outputs[0]);ro=o.math('ADD',o.math('MULTIPLY',ro,o.math('SUBTRACT',1,o.math('MULTIPLY',rp.outputs[0],.3))),o.math('MULTIPLY',rp.outputs[0],.3))
    if wet and not fuzz: # 雨にぬれた面
        w=o.a('MapRange');o.l(ns_.outputs[0],w.inputs[0]);w.inputs[1].default_value=.42;w.inputs[2].default_value=.62;w.inputs[3].default_value=1;w.inputs[4].default_value=.42;ro=o.math('MULTIPLY',ro,w.outputs[0]);col=o.mix(.32*wet,col,(0,0,0,1))
    o.l(o.mix(1,col,o_g(o,ao),'MULTIPLY'),o.b.inputs['Base Color']);o.l(ro,o.b.inputs['Roughness']);o.b.inputs['Metallic'].default_value=metal;nn=o.a('NormalMap');nn.inputs[0].default_value=ns;o.l(im(nm,True),nn.inputs[1]);last=nn.outputs[0]
    if fuzz: # 布のしわ
        tc=o.a('TexCoord');mm=o.a('Mapping');mm.inputs['Scale'].default_value=(9,9,2.2);o.l(tc.outputs['Object'],mm.inputs[0]);wv=o.a('TexNoise');wv.inputs['Scale'].default_value=1;wv.inputs['Detail'].default_value=5;wv.inputs['Distortion'].default_value=1.2;o.l(mm.outputs[0],wv.inputs[0]);bp=o.a('Bump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.035;o.l(wv.outputs[0],bp.inputs['Height']);o.l(last,bp.inputs['Normal']);last=bp.outputs[0];o.b.inputs['Sheen Weight'].default_value=.25;o.b.inputs['Sheen Roughness'].default_value=.4;o.b.inputs['Specular IOR Level'].default_value=.25
    o.l(last,o.b.inputs['Normal']);return o
def o_g(o,v):n=o.a('CombineColor');[o.l(v,n.inputs[i]) for i in range(3)];return n.outputs[0]
PAL=dict(hero=dict(c1=0x2c3a55,c2=0x33302d,lace=0x24365f,cord=0x9c2018,lq=0x15161a,sash=0x5c1712,col=0xcfc6b0,sk=0xb98a68),bandit=dict(c1=0x4a4336,c2=0x3a342a,lace=0x443322,cord=0x3a2a1c,lq=0x1c1714,sash=0x6b5a42,col=0x7c6e58,sk=0xa87a58))
def mat(k):
    if k in bpy.data.materials:return bpy.data.materials[k]
    m=bpy.data.materials.new(k);W_=(1,1,1)
    if '.' in k:
        w,q=k.split('.');p={a:tuple(min(1,x*(1.6 if a not in('sk','col') else 1.1)) for x in lin(b)) for a,b in PAL[w].items()};T=TX+'tex/'
        F=dict(cloth1=('fabric',6,p['c1']),cloth2=('fabric',5,p['c2']),collar=('fabric',7,p['col']),sash=('fabric',6,p['sash']),wrap=('fabric',5,lin(0x8a7f68)),tabi=('fabric',6,lin(0x2d2c30)),cape=('fabric',5,lin(0x4c4a44)),cord=('rope',9,p['cord']))
        if q in F:t,sc,ti=F[q];pbr(m,t,sc,ti,fuzz=1);return m
        if q=='lace':pbr(m,'lace',1,lin(0x57504a),0x8a7a62,mask=T+'lace_m.webp',tint2=p['lace'],wet=.4)
        elif q=='lacq':pbr(m,'lacq',2.4,p['lq'],0x8f7a60,wet=.3)
        elif q=='tsuka':pbr(m,'tsuka',7,(1,1,1),mask=T+'tsuka_m.webp',tint2=lin(0x27304a),wet=.2)
        elif q=='blade':pbr(m,'blade',1,(1,1,1),metal=1,ns=.15,wet=0,rough=.9)
        elif q in('metal','mail','tsuba','gold','iron8'):pbr(m,'metal',4,lin(dict(metal=0x9b958c,mail=0x4c4a48,tsuba=0x4a423a,gold=0xc99a4a,iron8=0x4a4642)[q]),0xb89a68,metal=.8,rough=1.1,wet=.2)
        elif q=='straw':pbr(m,'straw',4,lin(0xe4d4b8),wet=.5)
        elif q=='leather':pbr(m,'lacq',3,lin(0x4a3424),rough=1.8)
        elif q=='skin':o=pbr(m,'plaster',3,tuple(min(1,x*1.9) for x in p['sk']),ns=.12,rough=.62,wet=.3);o.b.inputs['Subsurface Weight'].default_value=.12;o.b.inputs['Subsurface Radius'].default_value=(.012,.005,.003)
        else:
            o=N(m);o.b.inputs['Base Color'].default_value=(*lin(dict(hair=0x0c0a09,saya=0x0b0b0e,eye=0x8f8a80,horn=0x1a1512,whair=0x8f8a80,bone=0xb8ab90).get(q,0x222222)),1);o.b.inputs['Roughness'].default_value=.28 if q in('saya','eye') else .42
        return m
    if k in('leaf','blade'):
        o=N(m);i=o.a('TexImage');i.image=img(TX+'tex/leaf_d.webp');uv=o.a('TexCoord');mp=o.a('Mapping');mp.inputs['Scale'].default_value=(1,-1,1);mp.inputs['Location'].default_value=(0,1,0);o.l(uv.outputs['UV'],mp.inputs[0]);o.l(mp.outputs[0],i.inputs[0]);oi=o.a('ObjectInfo');hv=o.a('HueSaturation');o.l(i.outputs[0],hv.inputs['Color']);o.l(o.math('ADD',o.math('MULTIPLY',oi.outputs['Random'],.7),1.05),hv.inputs['Value']);hv.inputs['Saturation'].default_value=1.2;o.l(hv.outputs[0],o.b.inputs['Base Color']);o.b.inputs['Roughness'].default_value=.38
        tr=o.a('BsdfTranslucent');o.l(hv.outputs[0],tr.inputs[0]);mx=o.a('MixShader');mx.inputs[0].default_value=.42;o.l(o.b.outputs[0],mx.inputs[1]);o.l(tr.outputs[0],mx.inputs[2]);tp=o.a('BsdfTransparent');m2=o.a('MixShader');o.l(o.math('GREATER_THAN',i.outputs[1],.42),m2.inputs[0]);o.l(tp.outputs[0],m2.inputs[1]);o.l(mx.outputs[0],m2.inputs[2]);o.l(m2.outputs[0],o.n['Material Output'].inputs[0]);return m
    if k in('lantern','flame'):
        o=N(m);o.b.inputs['Base Color'].default_value=(1,.75,.45,1);o.b.inputs['Emission Color'].default_value=(1,.33,.09,1);o.b.inputs['Emission Strength'].default_value=0 if k.endswith('off') else (5 if k=='lantern' else 14);return m
    if k=='dark':N(m).b.inputs['Base Color'].default_value=(.004,.003,.003,1);return m
    X=dict(wood=('wood',.55,None,0xa39a8b,.85),beam=('beam',.6,None,0x8a7660,.6),endgrain=('beam',2.2,lin(0xd8c8b0),0x9a8568,.3),thatch=('thatch',.42,None,None,1),thatchend=('thatch',.6,None,None,.4),plaster=('wall',.3,None,0x7d6c55,.35),paper=('plaster',.8,lin(0xd8cdb4),None,0),paperlit=('plaster',.8,lin(0xffe2b0),None,0),stone=('stone',.85,None,0xa8a598,1.1),tile=('stone',1.3,lin(0x6d7480),0x8d9094,.75),rope=('rope',4,None,None,0),iron=('metal',1,lin(0x4a4744),None,0),metal=('metal',1,lin(0x4a4744),None,0),bark=('bark',.75,None,None,1.05),redcloth=('fabric',4,lin(0x8a1a12),None,0),banner=('banner',1,None,None,0))
    if k in X:t,sc,ti,we,mo=X[k];pbr(m,t,sc,ti,we,mo,ns=1.4 if k=='stone' else 1.1,metal=.8 if k in('iron','metal') else 0);return m
    F=dict(verm=0xc4301a,bamboo=0x7d8a45,stalk=0x9a8452);pbr(m,'beam' if k!='stalk' else 'plaster',.6,None,0x5a4636 if k=='verm' else None,.4,flat=tuple(min(1,x*(5 if k!='stalk' else 1.6)) for x in lin(F.get(k,0x777777))));return m
def mesh(name,P,Nn,UV,C,groups,idx):
    me=bpy.data.meshes.new(name);me.vertices.add(len(P));me.vertices.foreach_set('co',B(P).astype(np.float32).ravel());F=np.concatenate([idx[a:a+n] for _,a,n in groups]);me.loops.add(len(F));me.loops.foreach_set('vertex_index',F.astype(np.int32));k=len(F)//3;me.polygons.add(k);me.polygons.foreach_set('loop_start',np.arange(0,k*3,3,dtype=np.int32));u=me.uv_layers.new(name='UV');u.data.foreach_set('uv',UV[F].astype(np.float32).ravel());me.polygons.foreach_set('material_index',np.concatenate([np.full(n//3,i) for i,(_,a,n) in enumerate(groups)]).astype(np.int32));me.update()
    if C is not None:me.color_attributes.new('Col','FLOAT_COLOR','POINT').data.foreach_set('color',C.astype(np.float32).ravel())
    if Nn is not None:me.normals_split_custom_set_from_vertices(B(Nn).astype(np.float32))
    else:me.shade_smooth()
    for q,_,_ in groups:me.materials.append(mat(q))
    return me
def link(me,M=None,n='o'):
    o=bpy.data.objects.new(n,me);s.collection.objects.link(o)
    if M is not None:o.matrix_world=mathutils.Matrix(M)
    return o
# ---- 村の部品 ----
J=json.load(open(TX+'data/env.json'));BN=open(TX+'data/env.bin','rb').read();ME={}
def env(n):
    if n not in ME:
        e=J[n];v=e['v'];f=lambda ty,o,k:np.frombuffer(BN,ty,v*k,o).reshape(v,k);P=f('<i2',e['p'],4)[:,:3]/32767*np.array(e['h'])+np.array(e['c']);Nn=f('i1',e['n'],4)[:,:3]/127.;Nn=Nn/np.maximum(np.linalg.norm(Nn,axis=1,keepdims=True),1e-6);cnt=sum(x[2] for x in e['g']);ix=np.frombuffer(BN,'<u4' if e['i32'] else '<u2',cnt,e['i']).astype(np.int64);ME[n]=mesh(n,P,Nn,f('<f2',e['uv'],2).astype(np.float32),f('u1',e['col'],4)/255.,e['g'],ix)
    return ME[n]
CV=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1.]]);CI=CV.T
for n,L in R['inst'].items():
    for m in L:link(env(n),CV@np.array(m).reshape(4,4).T@CI,n)
for l in R['L']:
    cs,sn=math.cos(l['ry']),math.sin(l['ry']);M=np.array([[cs,0,sn,l['x']],[0,1,0,l['y']],[-sn,0,cs,l['z']],[0,0,0,1]]);o=link(env(l['n']),CV@M@CI,l['n'])
    if abs(l['z']-HZ)<70 and l['on']:q=bpy.data.lights.new('l','POINT');q.energy=130 if l['n']!='toro' else 70;q.color=(1,.42,.14);q.shadow_soft_size=.13;lo=bpy.data.objects.new('l',q);s.collection.objects.link(lo);lo.location=B(np.array(l['p'])+[0,-.24,0])
# ---- 人 ----
bd=lambda x,t:np.frombuffer(base64.b64decode(x),t)
for m in R['ms']:P=bd(m['p'],'<f4').reshape(-1,3);link(mesh('人',P,None,bd(m['uv'],'<f4').reshape(-1,2),np.tile([.9,.12,.5,.0],(len(P),1)),m['g'],bd(m['i'],'<u4').astype(np.int64)),n='人')
# ---- 地面：本物の凸凹（マイクロディスプレイスメント）と水たまり ----
from scipy.ndimage import map_coordinates,gaussian_filter;from PIL import Image;Image.MAX_IMAGE_PIXELS=None
H=np.array(R['H']).reshape(R['nz'],R['nx']);hat=lambda x,z:map_coordinates(H,[(z-30)/.5,(x+30)/.5],order=1,mode='nearest')
DS=np.asarray(Image.open(f"{PH}{PHN['mud']}_Displacement_4k.jpg").convert('L').resize((2048,2048)),float)/255;GR=np.asarray(Image.open(f"{PH}{PHN['gravel']}_Displacement_4k.jpg").convert('L').resize((2048,2048)),float)/255
nz1=gaussian_filter(np.random.default_rng(3).normal(size=(512,512)),7,mode='wrap');nz1/=nz1.std();nz2=gaussian_filter(np.random.default_rng(5).normal(size=(512,512)),2.4,mode='wrap');nz2/=nz2.std()
smp=lambda T_,x,z,f:map_coordinates(T_,[(-z*f%1)*T_.shape[0],(x*f%1)*T_.shape[1]],order=1,mode='wrap')
def ground(x0,x1,z0,z1,st,nm,lvl=0):
    X,Z=np.meshgrid(np.arange(x0,x1+st/2,st),np.arange(z0,z1+st/2,st));b=hat(X,Z);pu=smp(nz1,X,Z,1/17.)*.7+smp(nz2,X,Z,1/9.)*.35;mk=np.clip((pu-.55)/.5,0,1);mk=mk*mk*(3-2*mk)
    if lvl:h=b-.030+0*X
    else:h=b+(smp(DS,X,Z,.36)-.5)*.055+(smp(GR,X,Z,.55)-.5)*.018-mk*.062
    n0,n1=X.shape;I=np.arange(n0*n1).reshape(n0,n1);q=np.stack([I[:-1,:-1],I[1:,:-1],I[:-1,1:],I[:-1,1:],I[1:,:-1],I[1:,1:]],-1)
    if lvl:q=q[(mk[:-1,:-1]>.15)|(mk[1:,1:]>.15)]
    q=q.reshape(-1);return link(mesh(nm,np.stack([X,h,Z],-1).reshape(-1,3),None,np.stack([X,-Z],-1).reshape(-1,2),np.stack([np.clip(1-mk,0,1).ravel()]*4,-1),[(nm,0,len(q))],q),n=nm)
m=bpy.data.materials.new('土');o=N(m);tc=o.a('TexCoord')
def lay(t,sc):
    d,nm,r=paths(t);mp=o.a('Mapping');mp.inputs['Scale'].default_value=(sc,)*3;o.l(tc.outputs['UV'],mp.inputs[0]);O=[]
    for p,q in((d,0),(nm,1),(r,1)):i=o.a('TexImage');i.image=img(p,q);o.l(mp.outputs[0],i.inputs[0]);O.append(i.outputs[0])
    return O
A1,A2,A3=lay('mud',.36),lay('gravel',.55),lay('litter',.5);n1=o.a('TexNoise');n1.inputs['Scale'].default_value=.55;n1.inputs['Detail'].default_value=9;geo=o.a('NewGeometry');o.l(geo.outputs['Position'],n1.inputs[0]);n2=o.a('TexNoise');n2.inputs['Scale'].default_value=.9;n2.inputs['Detail'].default_value=9;mv=o.a('Mapping');mv.inputs['Location'].default_value=(31,7,3);o.l(geo.outputs['Position'],mv.inputs[0]);o.l(mv.outputs[0],n2.inputs[0])
def rg(v,a,b,c=0,d=1):n=o.a('MapRange');o.l(v,n.inputs[0]);[setattr(n.inputs[i+1],'default_value',x) for i,x in enumerate((a,b,c,d))];return n.outputs[0]
fg,fl=rg(n1.outputs[0],.52,.60),rg(n2.outputs[0],.56,.66,0,.9);L3=lambda i:o.mix(fl,o.mix(fg,A1[i],A2[i]),A3[i])
col=o.mix(rg(n1.outputs[0],.3,.6,.62,.30),L3(0),(0.0,0,0,1));at=o.a('Attribute',attribute_name='Col');o.l(o.mix(.0,col,col),o.b.inputs['Base Color']);sp=o.a('SeparateColor');o.l(L3(2),sp.inputs[0]);o.l(o.math('MULTIPLY',sp.outputs[1],rg(n1.outputs[0],.4,.6,.95,.38)),o.b.inputs['Roughness']);nn=o.a('NormalMap');nn.inputs[0].default_value=1.2;o.l(L3(1),nn.inputs[1]);o.l(nn.outputs[0],o.b.inputs['Normal'])
m=bpy.data.materials.new('水');o=N(m);o.b.inputs['Base Color'].default_value=(.55,.5,.42,1);o.b.inputs['Roughness'].default_value=.015;o.b.inputs['IOR'].default_value=1.33;o.b.inputs['Transmission Weight'].default_value=1;hs=[]
geo=o.a('NewGeometry')
for k in range(7): # 雨の波紋
    v=o.a('TexVoronoi',feature='F1');v.inputs['Scale'].default_value=1.6+k*.33;mp=o.a('Mapping');mp.inputs['Location'].default_value=(k*3.1,k*1.7,0);mp.inputs['Scale'].default_value=(1,1,0);o.l(geo.outputs['Position'],mp.inputs[0]);o.l(mp.outputs[0],v.inputs[0]);d=v.outputs['Distance'];a=.10+.045*k;hs.append(o.math('MULTIPLY',o.math('SINE',o.math('MULTIPLY',o.math('SUBTRACT',d,a),95)),o.math('MULTIPLY',rg(o.math('ABSOLUTE',o.math('SUBTRACT',d,a)),0,.07,1,0),.9-.09*k)))
q=hs[0]
for x in hs[1:]:q=o.math('ADD',q,x)
bp=o.a('Bump');bp.inputs['Strength'].default_value=.22;bp.inputs['Distance'].default_value=.004;o.l(q,bp.inputs['Height']);o.l(bp.outputs[0],o.b.inputs['Normal'])
ground(HX-7,HX+7,HZ-4.5,HZ+11,.012,'土');ground(HX-7,HX+7,HZ-4.5,HZ+11,.05,'水',1)
for a in((HX-30,HX-7,HZ-9,HZ+75,.09),(HX+7,HX+30,HZ-9,HZ+75,.09),(HX-7,HX+7,HZ+11,HZ+75,.05),(HX-7,HX+7,HZ-9,HZ-4.5,.05)):ground(*a,'土')
ground(HX-7,HX+7,HZ+11,HZ+60,.10,'水',1)
# ---- 落ち葉・舞うもみじ ----
def leaf(u):
    X=np.array([[-.5,0,-.5],[0,.10,-.5],[.5,0,-.5],[-.5,.12,0],[0,.0,0],[.5,.14,0],[-.5,.10,.5],[0,.02,.5],[.5,.16,.5]])*.1;U_=np.array([[(i%3)/2/4+u,1-(.25+(2-i//3)/2/4)] for i in range(9)]);F=np.array([0,3,1,1,3,4,1,4,2,2,4,5,3,6,4,4,6,7,4,7,5,5,7,8]);return mesh('葉',X,None,U_,None,[('leaf',0,24)],F)
LF=[leaf(0),leaf(.25)]
def rm(a,b,c):return np.array(mathutils.Euler((a,b,c)).to_matrix().to_4x4())
for i in range(1500):
    x=HX+g.normal(0,5.5);z=HZ+g.uniform(-3,22);M=rm(g.normal(0,.22),g.normal(0,.22),g.uniform(0,6.28))*g.uniform(.6,1.25);M[3,3]=1;M[:3,3]=B(np.array([x,float(hat(np.array([x]),np.array([z]))[0])+.012,z]));link(LF[g.random()<.3],M,'葉')
CAM=np.array([HX-.62,HY+1.62,HZ-3.55]);TG=np.array([HX+.02,HY+1.18,HZ+4.0])
for i in range(70):
    z=HZ+g.uniform(-2,12);x=HX+g.normal(0,3.2);y=HY+g.uniform(.4,4.2);M=rm(*g.uniform(0,6.28,3))*g.uniform(.6,1.0);M[3,3]=1;M[:3,3]=B(np.array([x,y,z]));link(LF[g.random()<.3],M,'葉')
# ---- 雨 ----
m=bpy.data.materials.new('雨');o=N(m);tp=o.a('BsdfTransparent');em=o.a('BsdfTranslucent');em.inputs[0].default_value=(.9,.95,1,1);mx=o.a('MixShader');mx.inputs[0].default_value=.17;o.l(tp.outputs[0],mx.inputs[1]);o.l(em.outputs[0],mx.inputs[2]);o.l(mx.outputs[0],o.n['Material Output'].inputs[0])
V=[];I=[];n=5200
for i in range(n):
    p=CAM+np.array([g.uniform(-6,6),g.uniform(-2,4.5),g.uniform(2.2,16)]);d=np.array([.085,-1,.05]);d/=np.linalg.norm(d);L=g.uniform(.12,.30);k=len(V);w=.0007;V+=[p+[-w,0,0],p+[w,0,0],p+[0,0,w*1.7],p+d*L+[-w,0,0],p+d*L+[w,0,0],p+d*L+[0,0,w*1.7]];I+=[k,k+3,k+1,k+1,k+3,k+4,k+1,k+4,k+2,k+2,k+4,k+5,k+2,k+5,k,k,k+5,k+3]
V=np.array(V);link(mesh('雨',V,None,np.zeros((len(V),2)),None,[('雨',0,len(I))],np.array(I)),n='雨').visible_shadow=False
# ---- 光・空・霧 ----
sd=np.array(R['sun']);l=bpy.data.lights.new('日','SUN');l.energy=11;l.angle=math.radians(1.6);l.color=(1,.75,.50);lo=bpy.data.objects.new('日',l);s.collection.objects.link(lo);lo.rotation_euler=mathutils.Vector(B(sd)).to_track_quat('Z','Y').to_euler()
f=files('kloofendal_misty_morning_puresky');hd=get(f['hdri']['4k']['exr']['url'],PH+'sky.exr') if 'hdri' in f else None
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;t=w.node_tree;bg=t.nodes['Background'];e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(hd);mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(120));tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Generated'],mp.inputs[0]);t.links.new(mp.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.42
bpy.ops.mesh.primitive_cube_add(size=1,location=tuple(B(np.array([HX,HY+11,HZ+36]))),scale=(90,96,24));v=bpy.context.object;m=bpy.data.materials.new('霧');o=N(m);o.n.remove(o.b);pv=o.a('VolumePrincipled');pv.inputs['Color'].default_value=(.86,.92,.96,1);pv.inputs['Density'].default_value=.0065;pv.inputs['Anisotropy'].default_value=.6;o.l(pv.outputs[0],o.n['Material Output'].inputs['Volume']);v.data.materials.append(m)
# ---- 35mm ----
k=bpy.data.cameras.new('c');k.lens=35;k.sensor_width=36;k.dof.use_dof=True;k.dof.focus_distance=float(np.linalg.norm(np.array(R['head'])-CAM));k.dof.aperture_fstop=4;co=bpy.data.objects.new('c',k);s.collection.objects.link(co);s.camera=co;co.location=B(CAM);co.rotation_euler=mathutils.Vector(B(TG)-B(CAM)).to_track_quat('-Z','Y').to_euler()
s.render.resolution_x=W;s.render.resolution_y=W*9//16
if os.environ.get('CROP'):s.render.use_border=s.render.use_crop_to_border=True;s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=map(float,os.environ['CROP'].split(','))
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - High Contrast';s.view_settings.exposure=float(os.environ.get('EX','.35'));s.render.image_settings.file_format='PNG';s.render.use_persistent_data=True;c.use_light_tree=True;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH','4'))
if len(A)>5:bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(A[5]),compress=True)
NS=int(os.environ.get('STRIPS','0'))
if not NS:
    s.render.filepath=os.path.abspath(OUT);bpy.ops.render.render(write_still=True)
else:  # 横の帯に分けて描く：途中で止まっても、できた帯から続けられる。帯どうしは少し重ねて なじませる
    H=s.render.resolution_y;ov=24;s.render.use_border=s.render.use_crop_to_border=True;s.render.border_min_x,s.render.border_max_x=0,1;rs=[]
    for k in range(NS):
        y0=max(0,H*k//NS-ov);y1=min(H,H*(k+1)//NS+ov);f=os.path.abspath(OUT)[:-4]+f'_{k}.png';rs.append((y0,y1,f))
        if os.path.exists(f):continue
        s.render.border_min_y=1-y1/H;s.render.border_max_y=1-y0/H;s.render.filepath=f[:-4]+'_tmp.png';bpy.ops.render.render(write_still=True);os.replace(f[:-4]+'_tmp.png',f);print('帯',k+1,'/',NS,flush=True)
    from PIL import Image
    im=np.zeros((H,W,3));ws=np.zeros((H,1,1))
    for y0,y1,f in rs:
        a=np.asarray(Image.open(f).convert('RGB').resize((W,y1-y0)) if Image.open(f).size!=(W,y1-y0) else Image.open(f).convert('RGB')).astype(float);n=y1-y0;w=np.minimum(np.arange(n)+1 if y0 else 1e3,(np.arange(n)[::-1]+1) if y1<H else 1e3);w=np.minimum(np.broadcast_to(w,(n,)),ov*2)[:,None,None];im[y0:y1]+=a*w;ws[y0:y1]+=w
    Image.fromarray(np.uint8(np.clip(im/ws+.5,0,255))).save(OUT)
