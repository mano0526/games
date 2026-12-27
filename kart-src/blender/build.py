# KW=作業場所 python build.py 番号 [bake|nobake]  →  KW/out/c番号.bin（形・焼いた光）＋ 絵
import sys,time,json,importlib,struct,gzip,os,numpy as np,math
import base;from mk import *
ci=int(sys.argv[1]);mode=sys.argv[2] if len(sys.argv)>2 else 'bake';W=base.W;OUT=W+'/out';os.makedirs(OUT,exist_ok=True);t0=time.time()
def log(*a): print(f'[{time.time()-t0:.0f}s]',*a,flush=True)
th=importlib.import_module(f'theme_{ci}');c=base.Course(ci);th.setup(c);th.build(c,c.mk);V,F,mt,col,uv=c.mk.arrays();log('形',len(V),len(F))
L=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/light.json'))[str(ci)]
# ---- 面 → 三角（uv つき）
TV=[];TU=[];TM=[];TC=[];mats=list(dict.fromkeys(mt));mi={m:i for i,m in enumerate(mats)}
for f,m,cl,u in zip(F,mt,col,uv):
    P=V[f];n=len(f)
    if u is None:
        nn=np.zeros(3)
        for i in range(n): nn+=np.cross(P[i],P[(i+1)%n])
        l=np.linalg.norm(nn)
        if l<1e-9: continue
        nn/=l
        if abs(nn[1])>.93: u=[(p[0],p[2]) for p in P]
        else:
            ux=np.cross([0,1,0],nn);ux/=np.linalg.norm(ux);uy=np.cross(nn,ux);u=[(p@ux,p@uy) for p in P]
    for i in range(1,n-1): TV.append((P[0],P[i],P[i+1]));TU.append((u[0],u[i],u[i+1]));TM.append(mi[m]);TC.append(cl)
TV=np.array(TV);TU=np.array(TU,float);TM=np.array(TM);TC=np.array(TC,float)
ar=np.linalg.norm(np.cross(TV[:,1]-TV[:,0],TV[:,2]-TV[:,0]),axis=1);k=ar>1e-7;TV,TU,TM,TC=TV[k],TU[k],TM[k],TC[k]
# 裏がえしの かたまりを さがして 向きを 直す（閉じた形の 体積が 負なら 裏）
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
_,vv_=np.unique(np.round(TV.reshape(-1,3)*500).astype(np.int64),axis=0,return_inverse=True);vv_=vv_.reshape(-1,3);nq=vv_.max()+1;_,lb=connected_components(coo_matrix((np.ones(len(vv_)*2),(np.r_[vv_[:,0],vv_[:,1]],np.r_[vv_[:,1],vv_[:,2]])),(nq,nq)),directed=False);lb=lb[vv_[:,0]];nc_=lb.max()+1
cn=np.bincount(lb,minlength=nc_);cen=np.stack([np.bincount(lb,TV.mean(1)[:,z],minlength=nc_)/cn for z in range(3)],1)[lb][:,None];Q_=TV-cen;vol=np.bincount(lb,np.einsum('ij,ij->i',Q_[:,0],np.cross(Q_[:,1],Q_[:,2]))/6,minlength=nc_);are=np.bincount(lb,np.linalg.norm(np.cross(TV[:,1]-TV[:,0],TV[:,2]-TV[:,0]),axis=1)/2,minlength=nc_)
ed_=np.sort(np.concatenate([vv_[:,[0,1]],vv_[:,[1,2]],vv_[:,[2,0]]]),1);ku,ii_,ct2=np.unique(ed_[:,0].astype(np.int64)*nq+ed_[:,1],return_index=True,return_counts=True);el_=np.tile(lb,3)[ii_];opn=np.bincount(el_,ct2==1,minlength=nc_)/np.maximum(np.bincount(el_,minlength=nc_),1);vol[opn>.06]=0# ふたの ない形は 体積では 決められない
FLAT=[mi[m_] for m_ in('road','cobble','dirt','deck','ice','curb') if m_ in mi];bad=(vol<-.004*are**1.5)[lb]&~np.isin(TM,FLAT);log('裏がえし',int(bad.sum()),'/',len(TV),'かたまり',int((vol<-.004*are**1.5).sum()),'/',nc_)
TV[bad]=TV[bad][:,::-1];TU[bad]=TU[bad][:,::-1]
# 長い 辺を 割る（同じ辺は 同じ所で 割れるので すき間は できない）
from scipy.spatial import cKDTree
tk_=cKDTree(np.stack([c.a['x'],c.a['z']],1));mf_=mi.get('facade',-1);BIG=np.array([m in('road','cobble','castle','white','bridge','stonewall','plaster','concrete','roofblue','roofred','roofslate','awning','rockwall','deck','ice','dirt','glassw','facade','lavarock','icem','metalp','sandst','snowp') for m in mats])
for it in range(7):
    e=np.linalg.norm(TV[:,[1,2,0]]-TV,axis=2);mV=(TV+TV[:,[1,2,0]])/2;dt_=tk_.query(mV[...,[0,2]].reshape(-1,2))[0].reshape(e.shape);LM=np.where(dt_<30,3.2,np.where(dt_<70,7.,16.));LM=np.where((TM==mf_)[:,None],np.maximum(LM,11.),LM);far=TV[:,:,1].max(1)<-1.5;b=(e>LM)&~far[:,None]&BIG[TM][:,None];cnt=b.sum(1)
    if not cnt.any(): break
    o=[(TV[cnt==0],TU[cnt==0],TM[cnt==0],TC[cnt==0])];mV=(TV+TV[:,[1,2,0]])/2;mU=(TU+TU[:,[1,2,0]])/2
    def put(i,tri):
        for t in tri: o.append((np.stack([X[i] for X in [t[0][0],t[1][0],t[2][0]]],1),np.stack([X[i] for X in [t[0][1],t[1][1],t[2][1]]],1),TM[i],TC[i]))
    A=[(TV[:,q],TU[:,q]) for q in range(3)];Mm=[(mV[:,q],mU[:,q]) for q in range(3)]
    i=np.where(cnt==3)[0];put(i,[(A[0],Mm[0],Mm[2]),(Mm[0],A[1],Mm[1]),(Mm[2],Mm[1],A[2]),(Mm[0],Mm[1],Mm[2])])
    for q in range(3):
        a,b_,d=q,(q+1)%3,(q+2)%3
        i=np.where((cnt==1)&b[:,q])[0];put(i,[(A[a],Mm[a],A[d]),(Mm[a],A[b_],A[d])])
        i=np.where((cnt==2)&~b[:,q])[0];put(i,[(A[a],A[b_],Mm[b_]),(A[a],Mm[b_],Mm[d]),(Mm[d],Mm[b_],A[d])])
    TV,TU,TM,TC=[np.concatenate([x[z] for x in o]) for z in range(4)]
log('三角',len(TV))
# 点検： 走る人の 目から 見て 裏がえしの面が 先に 当たらないか
import bpy;from mathutils.bvhtree import BVHTree
bv_=BVHTree.FromPolygons([tuple(v) for v in TV.reshape(-1,3)],[(i*3,i*3+1,i*3+2) for i in range(len(TV))]);r_=np.random.default_rng(2);bk={};al_={};N3=np.cross(TV[:,1]-TV[:,0],TV[:,2]-TV[:,0])
for i_ in r_.integers(0,c.N,220):
    p_=(c.a['x'][i_],c.a['y'][i_]+2.2,c.a['z'][i_])
    for d_ in r_.normal(size=(24,3))*[1,.45,1]:
        h_=bv_.ray_cast(p_,d_)
        if h_[0]: m_=mats[TM[h_[2]]];al_[m_]=al_.get(m_,0)+1;bk[m_]=bk.get(m_,0)+(N3[h_[2]]@d_>0)
log('裏が見えた',{k:f'{v}/{al_[k]}' for k,v in sorted(bk.items(),key=lambda x:-x[1]) if v})
# ---- なめらかな 法線（38度より 浅い所は つなぐ）
fn=np.cross(TV[:,1]-TV[:,0],TV[:,2]-TV[:,0]);fl=np.linalg.norm(fn,axis=1);k=fl>1e-9;TV,TU,TM,TC,fn,fl=TV[k],TU[k],TM[k],TC[k],fn[k],fl[k];fnu=fn/fl[:,None]
q=np.round(TV.reshape(-1,3)*400).astype(np.int64);_,vid=np.unique(q,axis=0,return_inverse=True);vid=vid.ravel();T=len(TV);cf=np.repeat(np.arange(T),3)
od=np.argsort(vid,kind='stable');CN=np.zeros((T*3,3));st=np.r_[0,np.where(np.diff(vid[od]))[0]+1,len(od)]
cs=math.cos(math.radians(38));lens=np.diff(st)
for n in np.unique(lens):
    s_=st[:-1][lens==n]
    for z in range(0,len(s_),max(1,int(4e6/(n*n)))):
        ss=s_[z:z+max(1,int(4e6/(n*n)))];g=od[ss[:,None]+np.arange(n)];fa=cf[g];a=fnu[fa];d=np.einsum('ijk,ilk->ijl',a,a)>cs;CN[g]=np.einsum('ijl,ilk->ijk',d,fn[fa])
CN/=np.linalg.norm(CN,axis=1)[:,None]+1e-12
log('法線')
# ---- 地形
Hx=c.H.copy();sdw=None
from scipy.spatial import cKDTree
P=c.P;d,i=c.tree.query(np.stack([c.gx.ravel(),c.gz.ravel()],1),k=min(6,len(c.P)));d=d.reshape(len(c.gx.ravel()),-1);i=i.reshape(d.shape);isb=c.K[i]<0;wv=np.where(isb,c.b['w'][np.clip(-1-c.K[i],0,None)] if c.br else 0,c.a['w'][np.clip(c.K[i],0,None)]);sd=(d-wv).min(1).reshape(Hx.shape);Hx-=.32*sstep(-.2,-1.7,sd)
np.save(f'{W}/H{ci}.npy',Hx)
import bpy
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU'
B=lambda v:np.stack([v[...,0],-v[...,2],v[...,1]],-1)
import cv2
PH=os.environ.get('PH','/tmp/claude-0/s/237236506202/scratchpad/ph')+'/t/'
MAT=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/mats.json'))
def avg(m):
    e=MAT.get(m,{});t=e.get('t');b=np.array(e.get('c',[1,1,1]),float)
    if t:
        im=cv2.imread(PH+t+'/diff.jpg');x=(cv2.resize(im,(16,16),interpolation=cv2.INTER_AREA)/255.)[...,::-1].reshape(-1,3).mean(0);b=b*np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
    return np.clip(b,0.02,.85)
AV={m:avg(m) for m in mats}
def mesh(name,co,tri,colr=None,rgb=(.5,.5,.5)):
    me=bpy.data.meshes.new(name);me.vertices.add(len(co));me.vertices.foreach_set('co',B(co).astype(np.float32).ravel());me.loops.add(len(tri)*3);me.polygons.add(len(tri));me.loops.foreach_set('vertex_index',np.asarray(tri,np.int32).ravel());me.polygons.foreach_set('loop_start',np.arange(0,len(tri)*3,3,dtype=np.int32));me.update()
    mt=bpy.data.materials.new(name);mt.use_nodes=True;nt=mt.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');d=nt.nodes.new('ShaderNodeBsdfDiffuse');d.inputs[0].default_value=(*rgb,1);nt.links.new(d.outputs[0],o.inputs[0])
    if colr is not None:
        at=me.color_attributes.new('base','FLOAT_COLOR','CORNER');at.data.foreach_set('color',np.c_[colr,np.ones(len(colr))].astype(np.float32).ravel());a=nt.nodes.new('ShaderNodeAttribute');a.attribute_name='base';nt.links.new(a.outputs['Color'],d.inputs[0])
    me.materials.append(mt);ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob);return ob
cc=np.array([AV[m] for m in mats])[TM]*TC;pr=mesh('props',TV.reshape(-1,3),np.arange(T*3).reshape(-1,3),np.repeat(cc,3,0))
pr.data.normals_split_custom_set(B(CN).astype(np.float32)) if False else None
# 光を うける所は 角から 少し内がわ・面から 3cm 浮かせて 測る（角ぴったりだと となりの面に めりこんで まっ黒になる）
ct_=TV.mean(1,keepdims=True);rv=TV+(ct_-TV)*.16+fnu[:,None]*.03;pv_=mesh('recv',rv.reshape(-1,3),np.arange(T*3).reshape(-1,3),rgb=(.8,.8,.8))
for q_ in('visible_diffuse','visible_glossy','visible_shadow','visible_transmission','visible_camera'): setattr(pv_,q_,False)
nz,nx=Hx.shape;gv=np.stack([c.gx,Hx,c.gz],-1).reshape(-1,3);ii=np.arange(nz*nx).reshape(nz,nx);a,b,cq,dq=ii[:-1,:-1].ravel(),ii[:-1,1:].ravel(),ii[1:,:-1].ravel(),ii[1:,1:].ravel();tt=np.concatenate([np.stack([a,cq,b],1),np.stack([b,cq,dq],1)])
te=mesh('terrain',gv,tt,rgb=L['ground']);uvl=te.data.uv_layers.new(name='lm');vi=tt.ravel();uvl.data.foreach_set('uv',np.stack([(vi%nx+.5)/nx,(vi//nx+.5)/nz],1).astype(np.float32).ravel())
# 木の かわり（影と 照り返し用）
PRX=getattr(th,'PROXY',{'oak':(3.1,3.0,4.4),'lin':(2.4,3.6,4.7),'fir':(1.7,4.4,4.9),'bush':(.8,.6,.5)});ico=None
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1);io=bpy.context.object;iv=np.array([v.co for v in io.data.vertices]);it_=np.array([list(p.vertices) for p in io.data.polygons]);bpy.data.objects.remove(io)
VV=[];TT=[];n0=0
for k_,(r_,h_,y_) in PRX.items():
    for (x,y,z,ry,s_,ti) in c.inst.get(k_,[]):
        vv=iv.copy();w=1+.18*np.sin(iv[:,0]*7+x)*np.sin(iv[:,1]*6+z);vv=np.stack([vv[:,0]*r_*w,vv[:,2]*h_*w,vv[:,1]*r_*w],1)*s_+[x,y+y_*s_,z]
        if k_=='fir': vv[:,0]=x+(vv[:,0]-x)*np.clip(1.25-(vv[:,1]-y)/(9.3*s_),.12,1.3);vv[:,2]=z+(vv[:,2]-z)*np.clip(1.25-(vv[:,1]-y)/(9.3*s_),.12,1.3)
        VV.append(vv);TT.append(it_[:,[0,2,1]]+n0);n0+=len(vv)
if VV: mesh('trees',np.concatenate(VV),np.concatenate(TT),rgb=L.get('leaf',(.09,.17,.04)))
if c.wl>-1e8:
    e=900;wm=mesh('water',np.array([(-e,c.wl,-e),(e,c.wl,-e),(-e,c.wl,e),(e,c.wl,e)],float),[(0,2,1),(1,2,3)],rgb=L.get('water',(.04,.10,.11)))
    if any(c.a['deep']): wm.visible_shadow=False;wm.visible_diffuse=False   # 海の中を 走る所は 光を 通す（深さで 暗く・青くするのは 画面側）
# 光
sd_=np.array(L['sun']);sd_=sd_/np.linalg.norm(sd_);lo=bpy.data.lights.new('sun','SUN');lo.energy=1;lo.color=(1,1,1);lo.angle=math.radians(.9);so=bpy.data.objects.new('sun',lo);sc.collection.objects.link(so);so.rotation_euler=Vector((sd_[0],-sd_[2],sd_[1])).to_track_quat('Z','Y').to_euler()
sk=L['sunc'];mx=max(sk);lo.energy=mx;lo.color=[v/mx for v in sk]
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;nt=wd.node_tree;nt.nodes.clear();ow=nt.nodes.new('ShaderNodeOutputWorld');bg=nt.nodes.new('ShaderNodeBackground');g=nt.nodes.new('ShaderNodeTexCoord');sx=nt.nodes.new('ShaderNodeSeparateXYZ');cr=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(g.outputs['Generated'],sx.inputs[0]);nt.links.new(sx.outputs[2],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0]);nt.links.new(bg.outputs[0],ow.inputs[0])
el=cr.color_ramp.elements;el[0].position=0;el[0].color=(*L['hor'],1);el[1].position=.75;el[1].color=(*L['zen'],1);bg.inputs[1].default_value=L.get('skyI',1.0)
wd.cycles.sampling_method='MANUAL';wd.cycles.sample_map_resolution=256
sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=3;sc.cycles.use_adaptive_sampling=False;sc.cycles.use_denoising=False
# 灯り（夜の コースなど）： [x,y,z,r,g,b,強さ,大きさ]
for q in getattr(c,'lamps',[]):
    pl=bpy.data.lights.new('p','POINT');pl.energy=q[6];pl.color=q[3:6];pl.shadow_soft_size=q[7] if len(q)>7 else .5;po=bpy.data.objects.new('p',pl);po.location=(q[0],-q[2],q[1]);sc.collection.objects.link(po)
def sel(o):
    for x in sc.objects: x.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o
def bakev(ob,spp,flt,nm,sunon=True,skyon=True):
    sc.cycles.samples=spp;lo.energy=mx if sunon else 0;bg.inputs[1].default_value=L.get('skyI',1.0) if skyon else 0;sel(ob)
    a=ob.data.color_attributes.new(nm,'FLOAT_COLOR','CORNER');ob.data.color_attributes.active_color=a;sc.render.bake.target='VERTEX_COLORS'
    bpy.ops.object.bake(type='DIFFUSE',pass_filter=flt,target='VERTEX_COLORS');o=np.empty(len(ob.data.loops)*4,np.float32);ob.data.color_attributes[nm].data.foreach_get('color',o);return o.reshape(-1,4)[:,:3]
def bakei(ob,spp,flt,res,sunon=True,skyon=True):
    sc.cycles.samples=spp;lo.energy=mx if sunon else 0;bg.inputs[1].default_value=L.get('skyI',1.0) if skyon else 0;sel(ob)
    im=bpy.data.images.new('b',res[0],res[1],float_buffer=True);nt=ob.data.materials[0].node_tree;tn=nt.nodes.new('ShaderNodeTexImage');tn.image=im;nt.nodes.active=tn;sc.render.bake.target='IMAGE_TEXTURES';sc.render.bake.margin=4
    bpy.ops.object.bake(type='DIFFUSE',pass_filter=flt,target='IMAGE_TEXTURES');o=np.empty(res[0]*res[1]*4,np.float32);im.pixels.foreach_get(o);nt.nodes.remove(tn);bpy.data.images.remove(im);return o.reshape(res[1],res[0],4)[...,:3]
q0=mode=='nobake';NS=int(os.environ.get('SPP','20'))
LR=(1024,int(1024*nz/nx)//4*4) if q0 else (2048,int(2048*nz/nx)//4*4)
if q0: LV=np.full((T*3,3),.55);SV=np.ones(T*3);LT=np.full((LR[1],LR[0],3),.55);ST=np.ones((LR[1],LR[0]))
else:
    tot=bakev(pv_,NS,{'DIRECT','INDIRECT'},'a');dr=bakev(pv_,4,{'DIRECT'},'b',skyon=False);log('建物の 光',np.percentile(tot[:,1],[5,25,50,75]))
    # 灯りがある時 dr に 灯りも 入るので 太陽だけ 別に
    if getattr(c,'lamps',[]): 
        for o in sc.objects:
            if o.type=='LIGHT' and o.name!='sun': o.hide_render=True
        dr=bakev(pv_,4,{'DIRECT'},'c',skyon=False)
        for o in sc.objects: o.hide_render=False if o.type=='LIGHT' else o.hide_render
    LV=np.maximum(tot-dr,0);nl=np.maximum((np.repeat(fnu,3,0)@sd_),0);SV=np.where(nl>.05,np.clip(dr.max(1)*math.pi/(mx*np.maximum(nl,.05)),0,1),0)
    tot=bakei(te,NS,{'DIRECT','INDIRECT'},LR);log('地形の 光1')
    if getattr(c,'lamps',[]):
        for o in sc.objects:
            if o.type=='LIGHT' and o.name!='sun': o.hide_render=True
    dr=bakei(te,6,{'DIRECT'},LR,skyon=False);log('地形の 光2');LT=np.maximum(tot-dr,0)
    gy,gx=np.gradient(Hx,c.cell);nn=np.stack([-gx,np.ones_like(gx),-gy],-1);nn/=np.linalg.norm(nn,axis=-1,keepdims=True);nl=cv2.resize(np.maximum(nn@sd_,.05).astype(np.float32),LR);ST=np.clip(dr.max(-1)*math.pi/(mx*nl),0,1)
    LT=cv2.bilateralFilter(LT.astype(np.float32),7,.25,2.2);LT=cv2.GaussianBlur(LT,(0,0),.7)
if not q0:# 物の 中に うまって 見えない 面を のぞく
    kp=(LV.reshape(T,9).max(1)>1e-6)|(SV.reshape(T,3).max(1)>1e-3)|np.isin(TM,[mats.index(m_) for m_ in('road','cobble','dirt','deck','ice','curb','neon',*(('trim','gold') if ci==100 else ())) if m_ in mats]);log('見えない面',int((~kp).sum()),'/',T);k3=np.repeat(kp,3)
    TV,TU,TM,TC,fnu=TV[kp],TU[kp],TM[kp],TC[kp],fnu[kp];CN,LV,SV=CN[k3],LV[k3],SV[k3];T=len(TV)
# 同じ点の 光は ならす
key=np.concatenate([np.round(TV.reshape(-1,3)*400),np.round(CN*12)],1).astype(np.int32);_,g=np.unique(key,axis=0,return_inverse=True);g=g.ravel();n=np.bincount(g);LV=np.stack([np.bincount(g,LV[:,z])/n for z in range(3)],1)[g];SV=(np.bincount(g,SV)/n)[g]
np.savez_compressed(f'{W}/bk{ci}.npz',LT=LT.astype(np.float16),ST=(ST*255).astype(np.uint8))
RNG=float(L.get('rng',2.0));enc=lambda v:(np.clip(np.sqrt(np.clip(v/RNG,0,1)),0,1)*255+.5).astype(np.uint8)
cv2.imwrite(f'{OUT}/c{ci}_lm.webp',enc(LT)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite(f'{OUT}/c{ci}_sm.webp',(ST*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
# 地面の しるし： R 土・踏みあと G 草地の むら B 砂利・岸 A 草の こさ
cd=c.clear(c.gx,c.gz);wear=np.clip((1-sstep(-.6,1.8,sd))*.9+.5*sstep(.25,.6,fbm(c.gx/7,c.gz/7,4,50))*(1-sstep(2,30,cd)),0,1)
ctl=th.control(c,Hx,cd,sd,wear) if hasattr(th,'control') else np.stack([wear,np.clip(.5+.7*fbm(c.gx/30,c.gz/30,4,60),0,1),np.clip(1-sstep(c.wl+.25,c.wl+1.6,Hx),0,1) if c.wl>-1e8 else Hx*0,np.clip(sstep(.2,1.6,sd)*(1-wear*.8)*sstep(c.wl+.5,c.wl+1.6,Hx),0,1)],-1)
if hasattr(c,'castle'): x0,x1,z0,z1=c.castle;isc=(c.gx>x0-1)&(c.gx<x1+1)&(c.gz>z0-1)&(c.gz<z1+1);ctl[isc]=(0,.5,0,0);c.cob=isc
# 橋の つけ根など： 道の 高さに 近い 地面には 草を はやさない（草が 道の上へ つき出るため）
if ci<100: d_,i_=c.T2.query(np.stack([c.gx.ravel(),c.gz.ravel()],1),k=1);ry_=np.concatenate([c.a['y'],c.b['y']] if c.br else [c.a['y']])[i_];rw_=c.R2[i_];ok_=((d_-rw_)>.6)|(ry_-Hx.ravel()>1.3);ctl[...,3]*=ok_.reshape(Hx.shape)
cv2.imwrite(f'{OUT}/c{ci}_ct.png',(ctl[...,[2,1,0,3]]*255).astype(np.uint8))
h16=np.clip((Hx-Hx.min())/(np.ptp(Hx)+1e-9)*65535,0,65535).astype(np.uint16)
# 置き物の 光： 足もとの 明るさ
def samp(x,z):
    u=np.clip((x-c.x0)/(c.cell*(nx-1))*LR[0],0,LR[0]-1).astype(int);v=np.clip((z-c.z0)/(c.cell*(nz-1))*LR[1],0,LR[1]-1).astype(int);return LT[v,u],ST[v,u]
hdr={'ci':ci,'x0':c.x0,'z0':c.z0,'cell':c.cell,'nx':nx,'nz':nz,'hmin':float(Hx.min()),'hrng':float(np.ptp(Hx)),'wl':c.wl if c.wl>-1e8 else None,'rng':RNG,'light':L,'mats':[],'inst':{},'bufs':[],'extra':getattr(c,'extra',{}),'cob':list(c.castle) if hasattr(c,'castle') else None}
blob=[];off=0
def add(a):
    global off
    b_=a.tobytes();p=(-off)%4;blob.append(b'\0'*p);off+=p;o=off;blob.append(b_);off+=len(b_);hdr['bufs'].append([o,len(b_)]);return len(hdr['bufs'])-1
hdr['h']=add(h16)
bmin=TV.min((0,1));bmax=TV.max((0,1));hdr['bmin']=bmin.tolist();hdr['bmax']=bmax.tolist()
cell=70;ctr=TV.mean(1);ck=np.floor((ctr[:,0]-bmin[0])/cell).astype(int)*64+np.floor((ctr[:,2]-bmin[2])/cell).astype(int);nv=0
for m_ in range(len(mats)):
    for k_ in np.unique(ck[TM==m_]):
        s_=np.where((TM==m_)&(ck==k_))[0];cn=(s_[:,None]*3+np.arange(3)).ravel();p=np.round((TV.reshape(-1,3)[cn]-bmin)/(bmax-bmin)*65535).astype(np.uint16);nr=np.round(CN[cn]*127).astype(np.int8);u=TU.reshape(-1,2)[cn];u=u-np.floor(u.min(0)/24)*24 if mats[m_] not in('road','cobble','curb','deck','dirt','ice','ads','banner','facade') else u
        li=np.c_[enc(LV[cn]),(SV[cn]*255).astype(np.uint8)];tc=np.c_[np.clip(np.repeat(TC[s_],3,0)*255,0,255).astype(np.uint8),np.zeros(len(cn),np.uint8)]
        rec=np.c_[p,np.zeros(len(cn),np.uint16)].astype(np.uint16).view(np.uint8).reshape(-1,8);rec=np.c_[rec,nr.view(np.uint8),np.zeros(len(cn),np.uint8)[:,None],u.astype(np.float32).view(np.uint8).reshape(-1,8),tc,li]
        un,fi,inv=np.unique(rec.view([('',np.uint8)]*rec.shape[1]).ravel(),return_index=True,return_inverse=True);r=rec[fi];nv+=len(r);inv=inv.ravel()
        idx=inv.astype(np.uint32) if len(r)>65535 else inv.astype(np.uint16)
        hdr['mats'].append({'m':mats[m_],'n':len(r),'c':len(idx),'p':add(r[:,0:8].copy()),'nr':add(r[:,8:12].copy()),'uv':add(r[:,12:20].copy()),'t':add(r[:,20:24].copy()),'l':add(r[:,24:28].copy()),'i':add(idx),'w':int(len(r)>65535)})
for k_,v in c.inst.items():
    a=np.array(v,np.float32);l,s_=samp(a[:,0],a[:,2]);hdr['inst'][k_]={'n':len(a),'a':add(a),'l':add(np.c_[enc(l),(s_*255).astype(np.uint8)])}
# 走る人の まわりの 光： 道の上 1m の 箱の明るさ（上・下・左右前後）は 実行時に 地形の光から 作る。トンネルなどは extra で
# 道の上の 光： 橋の上などは 地面の光では 暗くなるので、道の面から
rm=np.isin(TM,[mats.index(m_) for m_ in('road','ice','deck','cobble','dirt',*(('metalp',) if ci==101 else ())) if m_ in mats]);rt=cKDTree(TV[rm].mean(1));rl_=LV.reshape(T,3,3)[rm].mean(1);rs_=SV.reshape(T,3)[rm].mean(1)
def rl(A):
    q=np.stack([A['x'],A['y'],A['z']],1);_,i=rt.query(q,k=6);return np.round(np.c_[rl_[i].mean(1),rs_[i].mean(1)],3).ravel().tolist()
hdr['rl']=rl(c.a);hdr['brl']=rl(c.b) if c.br else None
hj=json.dumps(hdr,separators=(',',':')).encode();hj+=b' '*((-len(hj))%4);raw=struct.pack('<4sI',b'KART',len(hj))+hj+b''.join(blob)
open(f'{OUT}/c{ci}.bin.gz','wb').write(gzip.compress(raw,7));log('点',nv,'素',len(raw)//1000,'KB 縮',os.path.getsize(f'{OUT}/c{ci}.bin.gz')//1000,'KB')
if os.environ.get('SAVE'): bpy.ops.wm.save_as_mainfile(filepath=f'{W}/c{ci}.blend')
