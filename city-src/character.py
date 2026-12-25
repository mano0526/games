"""主人公と通行人：MakeHuman由来(CC0)の体＋服＋髪を組み、骨・足IK・歩きを付ける"""
import bpy, numpy as np, math, json, random, functools
from mathutils import Vector, Matrix, Quaternion, Euler
import mhpack
from core import *
from paths import W as W_
@functools.lru_cache(None)
def base(): return mhpack.load(ARA+'base.pack')
@functools.lru_cache(None)
def catalog(): return json.load(open(ARA+'catalog.json'))
@functools.lru_cache(None)
def target(name):
    import gzip
    d=np.array([[float(q) for q in l.split()] for l in gzip.open(W_+'/dl/anny/anny/data/mpfb2/targets/'+name+'.target.gz','rt') if l.strip() and l[0]!='#']).reshape(-1,4); return d[:,0].astype(int),d[:,1:4]
def shape(mix):
    p=base()[1]['positions'].reshape(-1,3).astype('f8').copy()
    for k,w in mix.items(): i,d=target(k); np.add.at(p,i,d*w)
    return p
U=lambda p:np.stack([p[...,0],-p[...,2],p[...,1]],-1)*.1     # MakeHuman(dm, Y上) → Blender(m, Z上、顔は -Y)
def weights_dense():
    a=base()[1]; n=19158; W=np.zeros((n,163),'f4'); off=a['wOff']
    r=np.repeat(np.arange(n),np.diff(off)); np.add.at(W,(r,a['wBone']),a['wVal']); return W/np.maximum(W.sum(1,keepdims=True),1e-6)
def fit(pack,P):
    m,a=pack; r=a['refs'].reshape(-1,3); w=a['weights'].reshape(-1,3); o=a['offsets'].reshape(-1,3); s=np.array([abs(P[i][k]-P[j][k])/d for k,(i,j,d) in enumerate(m['scale'])])
    return (P[r]*w[...,None]).sum(1)+o*s, r, w
def mesh(name,P,sizes,fv,fu,uv,mat,col,keep=None):
    st=np.concatenate([[0],np.cumsum(sizes.astype("i8"))]).astype("i8"); F=[fv[st[i]:st[i+1]] for i in range(len(sizes))]; Q=[fu[st[i]:st[i+1]] for i in range(len(sizes))]
    if keep is not None: z=[i for i,f in enumerate(F) if keep(f)]; F=[F[i] for i in z];Q=[Q[i] for i in z]
    F2=[];Q2=[]
    for f,q in zip(F,Q):
        if len(set(f.tolist()))<len(f): f,ix=np.unique(f,return_index=True); ix=np.sort(ix); q2=q[ix]; f=None if len(ix)<3 else f; 
        if f is None: continue
        F2.append(f.tolist()); Q2.append(q[:len(f)])
    us=np.unique(np.concatenate(F2)); mp=-np.ones(len(P),int); mp[us]=np.arange(len(us))
    me=D.meshes.new(name); me.from_pydata(P[us].tolist(),[],[mp[f].tolist() for f in F2]); u=me.uv_layers.new(name='UV').data; u.foreach_set('uv',uv.reshape(-1,2)[np.concatenate(Q2)].astype('f4').ravel())
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(mat); me.update(); me.validate()
    return link(D.objects.new(name,me),col),us
def rig(name,P,col):
    m=base()[0]; J={k:P[v].mean(0) for k,v in m['joints'].items()}; ar=D.armatures.new(name); o=link(D.objects.new(name,ar),col)
    bpy.context.view_layer.objects.active=o; bpy.ops.object.mode_set(mode='EDIT')
    for b in m['bones']:
        e=ar.edit_bones.new(b['name']); e.head=U(J[b['head']]); e.tail=U(J[b['tail']]); 
        if e.length<.002: e.tail=e.head+Vector((0,0,.01))
    for b in m['bones']:
        if b['parent']: ar.edit_bones[b['name']].parent=ar.edit_bones[b['parent']]
    bpy.ops.object.mode_set(mode='OBJECT'); ar.display_type='STICK'
    for b in o.pose.bones: b.rotation_mode='QUATERNION'
    return o
def skin(o,W,arm):
    names=[b['name'] for b in base()[0]['bones']]
    for j in np.where(W.max(0)>.004)[0]:
        g=o.vertex_groups.new(name=names[j]); w=W[:,j]; i=np.where(w>.004)[0]
        for k in range(0,1): [g.add([int(q)],float(w[q]),'REPLACE') for q in i]
    md=o.modifiers.new('Armature','ARMATURE'); md.object=arm; o.parent=arm
TX=ARA+'textures/'
def m_skin(tex,wet=.5):
    t=NT('skin'); uv=t.tc('UV'); c=t.tex(TX+tex,uv)[0]; co=t.tc(); at=t.n('ShaderNodeAttribute'); at.attribute_name='beard'; bd=at.outputs['Fac']
    po=t.n('ShaderNodeTexVoronoi',{'Vector':co,'Scale':720.}).outputs['Distance']; n=t.bump(po,.34,.0009); n=t.bump(t.noise(co,150,4,.6),.20,.0016,n); lum=t.n('ShaderNodeRGBToBW',{0:c}).outputs[0]; n=t.bump(lum,.35,.002,n)
    c=t.mix(.55,c,t.mix(t.noise(co,34,4),(.76,.56,.48),(1.05,1.0,.97)),'MULTIPLY'); c=t.mix(t.mul(t.ss(.52,.72,t.noise(co,95,3)),.22),c,(.42,.13,.09))
    c=t.mix(t.mul(bd,.50),c,t.mix(1.,c,(.42,.42,.46),'MULTIPLY'))
    r=t.sub(t.mixf(t.noise(co,60,4),.40,.62),t.mul(t.ss(.50,.66,t.noise(co,14,4)),.16*wet))
    dv=t.n('ShaderNodeTexVoronoi',{'Vector':co,'Scale':210.}); dr=t.mul(t.ss(.30,.12,dv.outputs['Distance']),t.math('GREATER_THAN',t.rgb(dv.outputs['Color'])[0],1.-.12*wet)); n=t.bump(dr,.7,.0010,n); r=t.mixf(dr,r,.05)   # 細かい雨粒
    return t.out(t.bsdf(col=c,rough=r,nor=n,sss=.16,ssr=(1.,.32,.16),sscale=.005,spec=.42))
def m_cloth(tex,nor=None,rough=.85,tint=None,weave=900,wet=.6,leather=False,name='cloth',folds=.30):
    t=NT(name); uv=t.tc('UV'); c=t.tex(TX+tex,uv)[0]; co=t.tc()
    if tint: c=t.mix(1.,c,tint,'MULTIPLY')
    w=t.ss(.40,.68,t.add(t.noise(co,5,5,.6),t.mul(t.ss(1.15,1.62,t.sep(co)[2]),.20))) # 肩から濡れる
    c=t.mix(t.mul(w,wet),c,t.mix(1.,c,(.58,.58,.61),'MULTIPLY')); r=t.mixf(t.mul(w,wet),rough,.30)
    b=None
    if nor: b=t.n('ShaderNodeNormalMap',{'Strength':1.2,'Color':t.tex(TX+nor,uv,True)[0]}).outputs[0]
    P=t.sep(t.scale(uv,(weave,weave,1))); tw=t.math('SINE',t.mul(t.add(P[0],P[1]),6.283)); h=t.add(t.mul(tw,.5),t.noise(co,700,2)) if not leather else t.noise(co,260,5,.7)
    b=t.bump(h,.30,.0009,b); fo=t.n('ShaderNodeTexNoise',{'Vector':t.scale(co,(1.,1.,.55)),'Scale':4.6,'Detail':2.,'Roughness':.45,'Distortion':.55}).outputs[0]; rg=t.math('POWER',t.sub(1.,t.math('ABSOLUTE',t.sub(t.mul(fo,2.),1.))),1.7)
    b=t.bump(t.noise(co,16,4,.55),.32,.010,b)
    if folds: b=t.bump(rg,folds,.022,b)
    if leather or wet>.55:   # 雨粒（肩と腕に多い）
        vo=t.n('ShaderNodeTexVoronoi',{'Vector':co,'Scale':150.}); dr=t.mul(t.ss(.36,.20,vo.outputs['Distance']),t.math('GREATER_THAN',t.rgb(vo.outputs['Color'])[0],.72)); dr=t.mul(dr,w); b=t.bump(dr,.8,.0014,b); r=t.mixf(dr,r,.06)
    return t.out(t.bsdf(col=c,rough=r,nor=b,sheen=.0 if leather else .25,shr=.4,coat=.15 if leather else 0.))
def m_hair(tex,tint=(1,1,1)):
    t=NT('hair'); uv=t.tc('UV'); x=t.tex(TX+tex,uv); c=t.mix(1.,x[0],tint,'MULTIPLY'); s=t.noise(t.scale(uv,(60,900,1)),1.,3)
    return t.out(t.bsdf(col=c,rough=.52,nor=t.bump(s,.7,.002),alpha=t.mul(t.ss(.30,.85,x[1]),t.ss(.05,.45,t.add(t.sub(x[1],.45),t.mul(t.noise(t.scale(uv,(160,14,1)),1.,3),.55)))),spec=.35))
def m_eye(tex): 
    t=NT('eye'); x=t.tex(TX+tex,t.tc('UV')); g=t.bsdf(col=x[0],rough=.03,coat=1.,cr=.0); tr=t.n('ShaderNodeBsdfTransparent').outputs[0]
    return t.out(t.n('ShaderNodeMixShader',{0:t.ss(.05,.3,x[1]),1:tr,2:g}).outputs[0])
def item(kind,i): 
    e=[x for x in catalog()[kind] if x['id']==i][0]; return e,mhpack.load(ARA+e['file'])
HERO=dict(mix={'macrodetails/caucasian-male-young':1,'macrodetails/universal-male-young-averagemuscle-averageweight':.75,'macrodetails/universal-male-young-maxmuscle-averageweight':.25,'macrodetails/height/male-young-averagemuscle-averageweight-maxheight':.28,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions':.6,
    'head/head-fat-decr':.45,'head/head-square':.22,'chin/chin-width-incr':.30,'chin/chin-bones-incr':.45,'cheek/l-cheek-bones-incr':.50,'cheek/r-cheek-bones-incr':.42,'cheek/l-cheek-inner-decr':.25,'cheek/r-cheek-inner-decr':.30,'eyes/l-eye-bag-incr':.35,'eyes/r-eye-bag-incr':.30,'eyes/l-eye-height2-decr':.25,'eyes/r-eye-height2-decr':.30})
def human(name,col,mix,skin_tex,outfit,shoes,hair,hair_tint=(1,1,1),tint=None,sub=1,wet=.6):
    P=shape(mix); a=base()[1]; W=weights_dense(); arm=rig(name,P,col); parts={}
    ground=U(P[a['faceVerts']])[:,2].min(); dele=set()
    oe,op=item('outfits',outfit); se,sp=item('shoes',shoes); dele|=set(op[1]['deleteVerts'].tolist())|set(sp[1]['deleteVerts'].tolist())
    def part(nm,pk,mat,push=0.):
        Q,r,w=fit(pk,P); V=U(Q); o,us=mesh(f'{name}_{nm}',V,pk[1]['faceSizes'],pk[1]['faceVerts'],pk[1]['faceUVs'],pk[1]['uvs'],mat,col)
        ww=np.einsum('vk,vkj->vj',np.clip(w,0,None),W[r]); ww/=np.maximum(ww.sum(1,keepdims=True),1e-6); skin(o,ww[us],arm); parts[nm]=o; return o
    o,us=mesh(name+'_body',U(P),np.full(len(a['faceVerts'])//4,4),a['faceVerts'],a['faceUVs'],a['uvs'],m_skin(skin_tex,wet),col,keep=lambda f:not all(int(q) in dele for q in f)); skin(o,W[us],arm); parts['body']=o
    M=oe['material']; part('outfit',op,m_cloth(M['diffuse'],M.get('normal'),tint=tint,name=name+'_cloth'))
    M=se['material']; part('shoes',sp,m_cloth(M['diffuse'],M.get('normal'),rough=.42,leather=True,folds=0,name=name+'_shoes'))
    if hair: he,hp=item('hair',hair); part('hair',hp,m_hair(he['material']['diffuse'],hair_tint))
    ee=[x for x in catalog()['eyes'] if x['id'] in('brown','brownlight')][0]; part('eyes',mhpack.load(ARA+catalog()['eyeMesh']),m_eye(ee['material']['diffuse']))
    be,bp=item('eyebrows','eyebrow006'); part('brows',bp,m_hair(be['material']['diffuse'],(.5,.45,.4))); le,lp=item('eyelashes','eyelashes02'); part('lashes',lp,m_hair(le['material']['diffuse'],(.6,.55,.5)))
    for k in('body','outfit','shoes'): 
        s=parts[k].modifiers.new('Sub','SUBSURF'); s.levels=0; s.render_levels=sub
    z=min((U(fit(sp,P)[0])[:,2]).min(),ground); arm['foot_z']=float(z)
    return arm,parts
def R(ax,deg): return Quaternion({'x':(1,0,0),'y':(0,1,0),'z':(0,0,1)}[ax] if isinstance(ax,str) else ax,math.radians(deg))
def axis(arm,bone,flex=True):
    b=arm.data.bones[bone]; d=(b.tail_local-b.head_local).normalized(); return d.cross(Vector((0,-1,0))).normalized() if flex else d
def setrot(arm,bone,q,frame=None):
    """親に対する回転を、体の軸（x=右左、y=前後、z=上下）で指定"""
    b=arm.pose.bones[bone]; B=b.bone.matrix_local.to_quaternion(); b.rotation_quaternion=B.inverted()@q@B
    if frame is not None: b.keyframe_insert('rotation_quaternion',frame=frame)
def add_ik(arm,col):
    """足のIK：かかとの目標に脚が追従。ひざの向きはポールで決める"""
    T={}
    for s in 'LR':
        f=arm.data.bones['foot.'+s]; e=link(D.objects.new(f'{arm.name}_IK_foot.{s}',None),col); e.empty_display_size=.12; e.empty_display_type='CUBE'; e.rotation_mode='QUATERNION'
        p=link(D.objects.new(f'{arm.name}_pole.{s}',None),col); p.empty_display_size=.06; p.parent=arm; k=arm.data.bones['lowerleg01.'+s].head_local; p.location=k+Vector((0,-1.2,0))
        for n in('upperleg02.','lowerleg02.'):
            b=arm.pose.bones[n+s]; b.lock_ik_x=b.lock_ik_y=b.lock_ik_z=True
        c=arm.pose.bones['lowerleg02.'+s].constraints.new('IK'); c.target=e; c.chain_count=4; c.use_stretch=False; c.iterations=200
        q=arm.pose.bones['foot.'+s].constraints.new('COPY_ROTATION'); q.target=e; T[s]=e; e['rest']=list(f.matrix_local.to_quaternion()); e['h']=list(f.head_local)
        arm.pose.bones['lowerleg01.'+s].rotation_quaternion=arm.data.bones['lowerleg01.'+s].matrix_local.to_quaternion().inverted()@R('x',18)@arm.data.bones['lowerleg01.'+s].matrix_local.to_quaternion()
    return T
def arm_down(arm,s):
    b=arm.data.bones['upperarm01.'+s]; d=b.tail_local-b.head_local; return math.degrees(math.atan2(abs(d.x),-d.z))-5
PRON=12
SPREAD=-12.
@functools.lru_cache(None)
def _palm(name,s):
    arm=D.objects[name]; h=lambda n:arm.data.bones[n+'.'+s].head_local; a=(h('finger3-1')-h('wrist')).normalized(); w=(h('finger5-1')-h('finger2-1')).normalized(); n=a.cross(w).normalized(); return n,w
def PALM(arm,s):
    """(手の甲の向き, 指を曲げる軸)"""
    n,w=_palm(arm.name,s); return n,(-w if s=='L' else -w)
def smooth(t): t=min(max(t,0),1); return t*t*(3-2*t)
def walk(arm,T,start,f0,f1,fps=60,speed=1.24,period=1.10,ground=lambda x,y:0.,phase0=0.,step=2,head=(0,0),heading=0.,arms=1.,lean=2.):
    """自然な歩き。着地した足は世界に固定し、地面の高さを読む。heading=0 で +Y へ"""
    st=speed*period; fz=arm['foot_z']; face=Quaternion((0,0,1),math.pi+heading); hd=Vector((-math.sin(heading),math.cos(heading),0)); sd=Vector((math.cos(heading),math.sin(heading),0)); start=Vector((*start,0)); arm.rotation_mode='QUATERNION'
    duty=.62; hx=arm.data.bones['foot.L'].head_local
    def foot(s,t):
        ph=t/period+phase0+(0 if s=='L' else .5); n=math.floor(ph); u=ph-n
        c=lambda k:((k+duty/2-phase0-(0 if s=='L' else .5))*st)       # k歩目の足の中心位置
        if u<duty:
            a=c(n); lift=0; v=u/duty; pitch=(1-smooth(v/.16))*-17+smooth((v-.62)/.38)*34; q=0
        else:
            v=(u-duty)/(1-duty); a=c(n)+(c(n+1)-c(n))*(v-math.sin(2*math.pi*v)/(2*math.pi)*.82); lift=.075*math.sin(math.pi*v)**1.3*(1.15-v*.5); pitch=34*(1-smooth(v/.55))-17*smooth((v-.45)/.55)-6*math.sin(math.pi*v)
        return a,lift,pitch
    for f in range(f0,f1+1,step):
        t=(f-f0)/fps; ph=(t/period+phase0)%1; w=2*math.pi*ph; y=speed*t
        bob=.018*math.cos(2*w-2*math.pi*duty-.35)-.046; sway=.020*math.sin(w-.45); base_=start+hd*y; g=ground(base_.x,base_.y)
        arm.location=base_+sd*(-sway)+Vector((0,0,g-fz+bob)); arm.rotation_quaternion=face; arm.keyframe_insert('location',frame=f); arm.keyframe_insert('rotation_quaternion',frame=f)
        for s in 'LR':
            a,l,p=foot(s,t); e=T[s]; h=Vector(e['h']); lat=h.x*.62; P=start+hd*(a-.0)+(face@Vector((lat,0,0))); gg=ground(P.x,P.y)
            # つま先・かかとを支点に回す
            ank=h.z-fz; piv=(-.13 if p>0 else .055); A=math.radians(p); oy=piv-(piv*math.cos(A)-ank*math.sin(A)*-1) if False else 0
            rel=Vector((0,-piv,ank)); rr=R('x',p)@rel; loc=Vector((0,piv,0))+rr
            P=P+(face@Vector((0,h.y+loc.y+.02,0))); e.location=(P.x,P.y,gg+l+loc.z); e.rotation_quaternion=face@R('x',p)@Quaternion(e['rest']); e.keyframe_insert('location',frame=f); e.keyframe_insert('rotation_quaternion',frame=f)
            for k in range(1,6): setrot(arm,f'toe{k}-1.{s}',R('x',-max(0,p-6)*.8),f)
        tw=-math.cos(w-.1); setrot(arm,'root',R('z',5*tw)@R('y',2.2*math.sin(w-.6))@R('x',-lean*.4),f)
        setrot(arm,'spine04',R('z',-2.5*tw)@R('x',-lean*.5),f); setrot(arm,'spine02',R('z',-5*tw)@R('y',-2.4*math.sin(w-.6))@R('x',-lean*.6),f); setrot(arm,'spine01',R('z',-3.5*tw)@R('x',-1.),f)
        setrot(arm,'neck02',R('z',3*tw+head[0]*.4)@R('x',head[1]*.4+1.2*math.cos(2*w)),f); setrot(arm,'head',R('z',3*tw+head[0]*.6)@R('x',head[1]*.6),f)
        for s,sg in(('L',1),('R',-1)):
            sw=math.cos(w+(math.pi if s=='L' else 0)-.12)*arms*(1. if s=='L' else .82)   # 腕は反対の脚と同時に
            setrot(arm,'clavicle.'+s,R('z',sg*0-3*sw*0)@R('y',sg*-1.5),f)
            th=math.radians(3+19*sw); el=th+math.radians(11+15*max(0,sw)+3*(1-abs(sw))); d=lambda A,out:Vector((sg*out,-math.sin(A),-math.cos(A))).normalized(); rd=lambda n:(arm.data.bones[n].tail_local-arm.data.bones[n].head_local).normalized()
            qu=rd('upperarm01.'+s).rotation_difference(d(th,.13)); setrot(arm,'upperarm01.'+s,qu,f); qf=(qu@rd('lowerarm01.'+s)).rotation_difference(d(el,-.03)); setrot(arm,'lowerarm01.'+s,qu.inverted()@qf@qu,f); setrot(arm,'lowerarm02.'+s,R(axis(arm,'lowerarm02.'+s,False),sg*PRON),f)
            setrot(arm,'wrist.'+s,R('x',-4-5*sw)@R('y',sg*4),f)
            for k in range(1,6):
                c=(10,23,26,28,30)[k-1]+3*sw
                for j in(1,2,3):
                    bn=f'finger{k}-{j}.{s}'
                    if k==1: q=R(PALM(arm,s)[0],sg*0)@R(PALM(arm,s)[1],(16 if j==1 else 8)); setrot(arm,bn,q,f); continue
                    q=R(PALM(arm,s)[1],c*(.75 if j==1 else 1.1 if j==2 else .7))
                    if j==1: q=q@R(PALM(arm,s)[0],sg*(k-3)*SPREAD)
                    setrot(arm,bn,q,f)
def strands(arm,parts,N=52000,length=.030,col=.87,seed=3):
    """髪の毛を1本ずつ生やす（頭の骨に固定）。下地は元の髪の面"""
    o=parts['hair']; me=o.data; me.calc_loop_triangles(); g=np.random.default_rng(seed); co=np.array([v.co for v in me.vertices]); no=np.array([v.normal for v in me.vertices]); uv=np.empty(len(me.loops)*2,'f4'); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
    im=me.materials[0].node_tree.nodes; im=[x for x in im if x.type=='TEX_IMAGE'][0].image; w,h=im.size; px=np.empty(w*h*4,'f4'); im.pixels.foreach_get(px); al=px.reshape(h,w,4)[...,3]
    tv=np.array([t.vertices for t in me.loop_triangles]); tl=np.array([t.loops for t in me.loop_triangles]); a,b,c=co[tv[:,0]],co[tv[:,1]],co[tv[:,2]]; ar=np.linalg.norm(np.cross(b-a,c-a),axis=1); i=g.choice(len(tv),int(N*1.6),p=ar/ar.sum()); r1,r2=np.sqrt(g.random(len(i))),g.random(len(i)); W=np.stack([1-r1,r1*(1-r2),r1*r2],1)[...,None]
    P=(co[tv[i]]*W).sum(1); Nn=(no[tv[i]]*W).sum(1); Nn/=np.linalg.norm(Nn,axis=1)[:,None]; q=(uv[tl[i]]*W).sum(1)%1; ok=al[(q[:,1]*(h-1)).astype(int),(q[:,0]*(w-1)).astype(int)]>g.uniform(.12,.80,len(q)); cen=np.array(arm.data.bones['head'].head_local)+[0,0,.09]; Nn*=np.sign(((P-cen)*Nn).sum(1))[:,None]; P,Nn=P[ok][:N],Nn[ok][:N]; n=len(P)
    fl=np.array([0,.55,-1.])+g.normal(size=(n,3))*.22; fl[:,1]+=np.clip(Nn[:,2],0,1)*1.6; fl[:,2]+=np.clip(Nn[:,2],0,1)*.8; fl-=Nn*(fl*Nn).sum(1)[:,None]; fl/=np.linalg.norm(fl,axis=1)[:,None]
    clump=np.sin(P@np.array([210.,60.,35.]))*.5+np.sin(P@np.array([-90.,170.,120.]))*.5; rs=np.random.default_rng(9); gc=P[rs.choice(n,900)]; from scipy.spatial import cKDTree; dc,ic=cKDTree(gc).query(P); tl_=rs.normal(size=(900,3))*.24; lc=rs.uniform(.65,1.2,900)[ic]; fl=fl+tl_[ic]; fl-=Nn*(fl*Nn).sum(1)[:,None]; fl/=np.linalg.norm(fl,axis=1)[:,None]; pull=(gc[ic]-P)*np.clip(1.6-dc/.006,0,1)[:,None]; pull-=Nn*(pull*Nn).sum(1)[:,None]; L=length*lc*g.uniform(.75,1.1,n)*(1-.45*np.clip((cen[2]-.045-P[:,2])/.05,0,1)); K=6; pts=np.zeros((n,K,3))
    for k in range(K): t=k/(K-1); pts[:,k]=P-Nn*.003+fl*(L*t)[:,None]+Nn*((.0045+.0025*clump)*np.sin(t*2.2)*1.)[:,None]+pull*(.62*t**1.4)+g.normal(size=(n,3))*.0008*t
    cu=D.hair_curves.new('髪'); cu.add_curves([K]*n); cu.attributes['position'].data.foreach_set('vector',pts.reshape(-1,3).astype('f4').ravel()); rd=cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT'); rd.data.foreach_set('value',np.tile(np.linspace(.000055,.000022,K),n).astype('f4'))
    t=NT('hair_strand'); R=t.n('ShaderNodeHairInfo').outputs['Random']; hb=t.n('ShaderNodeBsdfHairPrincipled',parametrization='MELANIN'); hb.inputs['Melanin'].default_value=col; hb.inputs['Melanin Redness'].default_value=.55; hb.inputs['Roughness'].default_value=.26; hb.inputs['Radial Roughness'].default_value=.32; hb.inputs['Random Color'].default_value=.25; hb.inputs['Random Roughness'].default_value=.3; t.set(hb.inputs['Random'],R); cu.materials.append(t.out(hb.outputs[0]))
    x=D.objects.new(arm.name+'_髪の毛',cu); o.users_collection[0].objects.link(x); bn=arm.data.bones['head']; x.parent=arm; x.parent_type='BONE'; x.parent_bone='head'; x.matrix_parent_inverse=(bn.matrix_local@Matrix.Translation((0,bn.length,0))).inverted(); return x
def face_hair(arm,parts,stubble=16000,seed=4):
    """まゆげと無精ひげを1本ずつ生やす。剃りあとの青みは肌の材質（beard 属性）に渡す"""
    from mathutils.bvhtree import BVHTree
    b=parts['body']; me=b.data; me.calc_loop_triangles(); g=np.random.default_rng(seed); V=np.array([v.co for v in me.vertices]); NN=np.array([v.normal for v in me.vertices]); B=arm.data.bones; H=lambda n:np.array(B[n].head_local)
    mo,no_,eL,ja=H('oris05'),H('oris04.L'),H('eye.L'),H('jaw')
    def mask(p):   # 口ひげ・あご・ほおの下。唇はよける
        x,y,z=abs(p[:,0]),p[:,1],p[:,2]; S=lambda a,c,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(c-a),0,1)); top=mo[2]+.021+np.clip((x-.022)/.045,0,1)*.030
        m=S(top+.004,top-.006,z)*S(mo[2]-.095,mo[2]-.060,z)*S(ja[1]+.030,ja[1]-.004,y); lip=S(1.25,.85,np.sqrt((x/.031)**2+((z-(mo[2]-.0125))/.0115)**2)); return m*(1-lip)
    at=me.attributes.new('beard','FLOAT','POINT'); at.data.foreach_set('value',mask(V).astype('f4'))
    tv=np.array([q.vertices for q in me.loop_triangles]); a,b_,c=V[tv[:,0]],V[tv[:,1]],V[tv[:,2]]; ar=np.linalg.norm(np.cross(b_-a,c-a),axis=1)*mask((a+b_+c)/3); i=g.choice(len(tv),stubble,p=ar/ar.sum()); r1,r2=np.sqrt(g.random(stubble)),g.random(stubble); W=np.stack([1-r1,r1*(1-r2),r1*r2],1)[...,None]; P=(V[tv[i]]*W).sum(1); N_=(NN[tv[i]]*W).sum(1); N_/=np.linalg.norm(N_,axis=1)[:,None]
    D1=N_*.55+np.array([0,-.1,-.9])+g.normal(size=P.shape)*.25; D1/=np.linalg.norm(D1,axis=1)[:,None]; L1=g.uniform(.0012,.0032,stubble); R1=np.full(stubble,.000046)
    tr=BVHTree.FromPolygons(V.tolist(),tv.tolist()); PP=[];DD=[];LL=[]
    for sx in(1,-1):
        for _ in range(950):
            u=g.random()**.9; w=(.0050*(1-u)**.55+.0012)*(1 if u<.9 else .7); x=sx*(.013+.043*u); z=eL[2]+.0150+.0065*math.sin(min(u/.68,1)*math.pi/2)-.0085*max(0,(u-.62)/.38)**1.5+g.normal()*w*.62; h=tr.ray_cast(Vector((x,-.6,z)),Vector((0,1,0)))
            if h[0] is None: continue
            n=np.array(h[1]); n=n if n[1]<0 else -n; up=.95*(1-u)**2+.12-.55*max(0,u-.55); d=np.array([sx*1.,0,up])+g.normal(size=3)*.14; d-=n*(d@n); d/=np.linalg.norm(d); d=d+n*.22; PP.append(np.array(h[0])); DD.append(d/np.linalg.norm(d)); LL.append(g.uniform(.0050,.0095)*(1-.35*u))
    m=len(PP); P=np.concatenate([P,PP]); D1=np.concatenate([D1,DD]); L1=np.concatenate([L1,LL]); R1=np.concatenate([R1,np.full(m,.000062)]); n=len(P); K=4
    nr=np.concatenate([N_,np.tile([0,-1.,0],(m,1))]); pts=np.stack([P+D1*(L1*k/(K-1))[:,None]-nr*(L1*.18*(k/(K-1))**2)[:,None] for k in range(K)],1)
    cu=D.hair_curves.new('顔の毛'); cu.add_curves([K]*n); cu.attributes['position'].data.foreach_set('vector',pts.reshape(-1,3).astype('f4').ravel()); rd=cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT'); rd.data.foreach_set('value',(R1[:,None]*np.linspace(1,.35,K)[None]).astype('f4').ravel()); cu.materials.append(D.materials['hair_strand'])
    x=D.objects.new(arm.name+'_顔の毛',cu); b.users_collection[0].objects.link(x); bn=B['head']; x.parent=arm; x.parent_type='BONE'; x.parent_bone='head'; x.matrix_parent_inverse=(bn.matrix_local@Matrix.Translation((0,bn.length,0))).inverted(); parts['brows'].hide_render=parts['brows'].hide_viewport=True; parts['lashes'].hide_render=True; return x
def jacket(arm,parts,F):
    """上着だけを切り離して本物の布計算。肩・袖は体に固定、すそはゆれる"""
    import bmesh
    o=parts['outfit']; me=o.data; n=len(me.vertices); par=list(range(n))
    def fd(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for e in me.edges: a,b=fd(e.vertices[0]),fd(e.vertices[1]); par[a]=b
    grp={}
    for i in range(n): grp.setdefault(fd(i),[]).append(i)
    co=np.array([v.co for v in me.vertices]); info=sorted(((len(v),v) for v in grp.values()),key=lambda q:-q[0])
    for c,v in info[:12]: q=co[v]; print('  部品',c,'z',q[:,2].min().round(2),q[:,2].max().round(2),'幅',np.ptp(q[:,0]).round(2),'奥行',np.ptp(q[:,1]).round(2))
    foot=arm['foot_z']; J=[v for c,v in info if c>60 and co[v][:,2].max()-foot>1.3 and np.ptp(co[v][:,0])>.45 and co[v][:,2].min()-foot>.6]
    if not J: print('上着が見つからない'); return None
    big=max(J,key=lambda v:np.ptp(co[v][:,1])*np.ptp(co[v][:,0])); keep=set(big); jk=o.copy(); jk.data=me.copy(); jk.name='主人公_上着'; o.users_collection[0].objects.link(jk); parts['jacket']=jk
    for ob,inv in((jk,True),(o,False)):
        bm=bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[v for v in bm.verts if (v.index in keep)!=inv],context='VERTS'); bm.to_mesh(ob.data); bm.free()
    g=jk.vertex_groups.new(name='固定'); q=np.array([v.co for v in jk.data.vertices]); zt=arm.data.bones['spine04'].head_local.z; 
    for i,p in enumerate(q):
        sleeve=min(max((abs(p[0])-.20)/.05,0),1); h=min(max((p[2]-(zt-.02))/.13,0),1); g.add([i],max(h*h*(3-2*h),sleeve*.62,.02),'REPLACE')
    for m in list(jk.modifiers):
        if m.type=='SUBSURF': jk.modifiers.remove(m)
    sd=jk.modifiers.new('布目','SUBSURF'); sd.levels=sd.render_levels=1
    c=jk.modifiers.new('布','CLOTH'); t=c.settings; t.quality=7; t.mass=.42; t.tension_stiffness=26; t.compression_stiffness=9; t.shear_stiffness=7; t.bending_stiffness=.55; t.shrink_min=t.shrink_max=-.045;  # 布を4.5%余らせて本物のしわを出す
    t.tension_damping=t.compression_damping=12; t.air_damping=1.6; t.vertex_group_mass='固定'; t.pin_stiffness=1.
    c.collision_settings.use_collision=True; c.collision_settings.distance_min=.006; c.collision_settings.collision_quality=3; c.collision_settings.use_self_collision=False; c.point_cache.frame_start=1; c.point_cache.frame_end=F
    sb=jk.modifiers.new('Sub','SUBSURF'); sb.levels=0; sb.render_levels=1; th=jk.modifiers.new('厚み','SOLIDIFY'); th.thickness=.0035; th.offset=-1
    for k in('outfit','body'): m=parts[k].modifiers.new('当たり','COLLISION'); parts[k].collision.thickness_outer=.006; parts[k].collision.cloth_friction=6
    bpy.ops.object.effector_add(type='WIND'); w=bpy.context.object; w.name='風の力'; w.field.strength=140; w.field.noise=3.; w.rotation_euler=(math.radians(82),0,math.radians(75)); w.location=(8,-10,1)
    with bpy.context.temp_override(point_cache=c.point_cache,scene=bpy.context.scene): bpy.ops.ptcache.bake_all(bake=True)
    print('布の計算済み',c.point_cache.is_baked); return jk
if __name__=='__main__':
    import sys
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=24; s.render.resolution_x=1500; s.render.resolution_y=1000; s.render.fps=60
    w=D.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.4,.45,.55,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
    b=MB(); b.quad([(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],'g'); b.obj('g',{'g':simple('g',(.2,.2,.2))}); l=D.lights.new('k','AREA'); l.energy=300; l.size=2; lo=link(D.objects.new('k',l)); lo.location=(2,-3,4); lo.rotation_euler=(.7,.3,.4)
    for i,(of,sh,ha) in enumerate((('male_casualsuit01','shoes02','short01'),('male_casualsuit03','shoes01','short02'),('male_casualsuit05','shoes02','short04'),('male_worksuit01','shoes02','short03'))):
        a,p=human('h%d'%i,None,HERO['mix'],'skin_young_caucasian_male2.jpg',of,sh,ha); T=add_ik(a,None); walk(a,T,(i*1.0-1.5,-.9),1,60,phase0=i*.25,step=3,heading=(0 if i%2 else math.pi)*0+ (math.pi*.9 if len(sys.argv)>1 else 0))
    s.frame_set(31)
    for o in D.objects:
        if o.type=='ARMATURE':
            for q in 'LR': print(o.name,q,'IK誤差mm',round(((o.matrix_world@o.pose.bones['foot.'+q].head)-D.objects[f'{o.name}_IK_foot.{q}'].matrix_world.translation).length*1000,1))
    c=D.cameras.new('c'); c.lens=40; co=link(D.objects.new('c',c)); co.location=(0,-4.6,1.15); co.rotation_euler=(math.pi/2-.03,0,0); s.camera=co
    s.render.filepath=OUT+'char%s.png'%(sys.argv[1] if len(sys.argv)>1 else ''); bpy.ops.render.render(write_still=True)
