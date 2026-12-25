"""ブラウザ版の車と人： python web_models.py cars|people"""
import bpy,sys,json,math,os,numpy as np,random
from mathutils import Vector,Matrix,Quaternion
from mathutils.bvhtree import BVHTree
from core import *; import car as K, character as H, web_world as WW
from PIL import Image
O=WW.O; pi=math.pi; AT=WW.AT; PM=WW.PAINT; ME=WW.METAL; EM=WW.EMIT; SG=WW.SIGN; CARP,CARG=18,19
def ao(P,N,tris,n=40,dist=1.2,ground=0.):
    P=np.asarray(P,'f8'); gz=ground or 0; PP=P.tolist()+[(-9,-9,gz),(9,-9,gz),(9,9,gz),(-9,9,gz)]; k=len(P); t=BVHTree.FromPolygons(PP,[tuple(map(int,q)) for q in tris]+([(k,k+1,k+2),(k,k+2,k+3)] if ground is not None else [])); g=np.random.default_rng(1); d=g.normal(size=(n,3)); d/=np.linalg.norm(d,axis=1)[:,None]; out=np.ones(k)
    for i in range(k):
        nn=N[i]; h=0;m=0
        for q in d:
            c=q@nn; v=q if c>0 else -q; c=abs(c); m+=c
            r=t.ray_cast(Vector(P[i]+nn*.004+v*.003),Vector(v),dist)
            if r[0] is not None: h+=c*(1-r[3]/dist)**.6
        out[i]=1-h/m
    return out
MAP={'paint':(CARP,0),'glass':(CARG,0),'lens':(CARG,1),'lensred':(EM,32),'brake':(EM,33),'drl':(EM,34),'bulb':(EM,34),'amber':(EM,35),'chrome':(ME,36),'rim':(ME,4),'rimdk':(ME,1),'disc':(ME,3),'tire':(PM,37),'stripe':(PM,2),'under':(PM,0),'mesh':(PM,0),'gap':(PM,38),'trim':(PM,0),'rubber':(PM,0),'seat':(PM,1)}
def gather(obs,root,ratio):
    """見た目どおりの形を集めて、頂点（位置・法線・材質・uv）にする"""
    P=[];N=[];A=[];U=[];I=[]
    for o in obs:
        r=ratio(o)
        if r<1: m=o.modifiers.new('d','DECIMATE'); m.ratio=r
    dg=bpy.context.evaluated_depsgraph_get(); dg.update()
    for o in obs:
        e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); M=root.matrix_world.inverted()@o.matrix_world; R3=M.to_3x3(); uv=me.uv_layers.active; cn=me.corner_normals; ix={}
        mats=[m.name if m else '' for m in o.data.materials]
        for t in me.loop_triangles:
            nm=mats[t.material_index] if mats else ''; f=[]
            for l in t.loops:
                v=me.loops[l].vertex_index; n=(R3@cn[l].vector).normalized(); q=uv.data[l].uv if uv else (0,0); k=(v,t.material_index,round(n.x,1),round(n.y,1),round(n.z,1)) if not nm.startswith(('plate','s_','taxi')) else (v,t.material_index,round(q[0],2),round(q[1],2))
                if k not in ix:
                    ix[k]=len(P); P.append(tuple(M@me.vertices[v].co)); N.append(tuple(n))
                    if nm.startswith(('plate_','s_','taxi')): a=AT['pl%d'%(int(nm[-1])-1) if nm.startswith('plate_') else 'taxi']; A.append((SG,0,0,1)); U.append((a[0]+(a[2]-a[0])*q[0],a[1]+(a[3]-a[1])*q[1]))
                    else:
                        b=nm.split('.')[0]; b=b[2:] if b.startswith('c_') else ('paint' if b.startswith('paint') else b); 
                        if b not in MAP: print('材質?',nm)
                        A.append((*MAP.get(b,(PM,0)),0,1)); U.append(tuple(q))
                f.append(ix[k])
            I.append(f)
        e.to_mesh_clear()
    return [np.array(q) for q in(P,N,A,U,I)]
def cars():
    out={}
    for k,(kind,style,taxi) in {'muscle':('muscle','five',False),'sedan':('sedan','sport',False),'suv':('suv','sport',False),'taxi':('sedan','steel',True)}.items():
        bpy.ops.wm.read_factory_settings(use_empty=True); import core; core._img.clear(); K._wheel.clear(); c=coll('車'); pt=K.carpaint('paint_x',(.3,.01,.01),.2,.4); K.car('c',kind,pt,c,style=style,plate='plate%d'%(1+len(out)%3),lights=True,brake=True,taxi=taxi); bpy.context.view_layer.update(); root=D.objects['c']
        ms=[o for o in D.objects if o.type=='MESH']; wh=[o for o in ms if o.data.name.startswith('wheel')]; bd=[o for o in ms if o not in wh]; print(k,[(o.name,len(o.data.vertices)) for o in bd],[(o.name,tuple(round(q,2) for q in o.matrix_world.translation),round(o.matrix_world.to_euler().z,2)) for o in wh])
        rt=lambda o:.26 if o.name.endswith('_body') else .34 if o.name.endswith('_cabin') else .5 if len(o.data.vertices)>1500 else 1.
        P,N,A,U,I=gather(bd,root,rt); z=ao(P,N,I); C=np.full((len(P),4),255,'u1'); C[:,:3]=(np.clip(z,0,1)*255)[:,None]; out[k]=dict(body=WW.pack(P,N,A,U,I,C,1000.),wheels=[[round(q,3) for q in o.matrix_world.translation] for o in wh])
        o=wh[0]; q=D.objects.new('w',o.data); c.objects.link(q); bpy.context.view_layer.update(); P,N,A,U,I=gather([q],q,lambda o:.16); z=ao(P,N,I,24,.3,None); C=np.full((len(P),4),255,'u1'); C[:,:3]=(np.clip(z,0,1)*255)[:,None]; out[k]['wheel']=WW.pack(P,N,A,U,I,C,1000.); print('  体',out[k]['body']['n'],out[k]['body']['t']//3,'輪',out[k]['wheel']['n'])
    WW.save('cars',out)
BN=['root','spine04','spine02','spine01','neck02','head']+[b+'.'+s for s in 'LR' for b in('clavicle','upperarm01','lowerarm01','lowerarm02','wrist','upperleg01','lowerleg01','foot','toe2-1')]
S_=H.smooth; Rr=H.R
def gait(arm,T,u,k):
    """その場で u(0〜1) の姿勢を作る。前は -Y。k: walk / run / idle / hold / umb / sit"""
    fz=arm['foot_z']; run=k=='run'; mv=k in('walk','run'); w=2*pi*u; sp,pe,duty=(4.6,.66,.34) if run else (1.35,1.06,.62); st=sp*pe; arm.location=(0,0,0)
    if mv: bob=(.035*math.cos(2*w-2*pi*duty-.2)-.075) if run else (.018*math.cos(2*w-2*pi*duty-.35)-.046); sway=(.010 if run else .020)*math.sin(w-.45)
    else: bob=-.022+.003*math.sin(w); sway=.012*math.sin(w)
    b=arm.pose.bones['root']; B=b.bone.matrix_local.to_quaternion(); b.location=B.inverted()@Vector((sway,.05 if run else 0,bob))
    if k=='sit': b.location=B.inverted()@Vector((0,0,-.45))
    for s in 'LR':
        e=T[s]; h=Vector(e['h']); lat=h.x*(.45 if run else .62 if mv else .74); a=l=p=0.
        if mv:
            ph=u+(0 if s=='L' else .5); v=ph%1
            if v<duty:
                q=v/duty; a=st*duty*(.5-q); p=(1-S_(q/.16))*(-6 if run else -17)+S_((q-.55)/.45)*(38 if run else 34)
            else:
                q=(v-duty)/(1-duty); a=st*duty*(-.5+(q-math.sin(2*pi*q)/(2*pi)*(.55 if run else .82))) 
                if run: a+=.10*math.sin(pi*q); l=.40*math.sin(pi*min(q*1.12,1))**1.2*(1.25-.75*q); p=38+44*math.sin(pi*min(q/.7,1)) if q<.35 else (38+44*math.sin(pi*min(q/.7,1)))*(1-S_((q-.35)/.45))-6*S_((q-.6)/.4)
                else: l=.075*math.sin(pi*q)**1.3*(1.15-q*.5); p=34*(1-S_(q/.55))-17*S_((q-.45)/.55)-6*math.sin(pi*q)
        if k=='sit': e.location=(h.x*1.1,h.y-.42,.13+fz+.05); e.rotation_quaternion=Rr('x',-18)@Quaternion(e['rest']); continue
        ank=h.z-fz; piv=-.13 if p>0 else .055; rel=Rr('x',p)@Vector((0,-piv,ank)); loc=Vector((0,piv,0))+rel; e.location=(lat,h.y-a+loc.y+.02*mv,fz+l+loc.z); e.rotation_quaternion=Rr('x',p)@Rr('z',0 if mv else (4 if s=='L' else -10))@Quaternion(e['rest'])
        for j in range(1,6): H.setrot(arm,f'toe{j}-1.{s}',Rr('x',-max(0,min(p,40)-6)*.8))
    tw=-math.cos(w-.1)*(1.7 if run else 1.)*mv; ln=14 if run else 2 if mv else 0; 
    if k=='sit': ln=-16
    br=.8*math.sin(w) if not mv else 0
    H.setrot(arm,'root',Rr('z',5*tw)@Rr('y',2.2*math.sin(w-.6)*mv)@Rr('x',-ln*.4)); H.setrot(arm,'spine04',Rr('z',-2.5*tw)@Rr('x',-ln*.3)); H.setrot(arm,'spine02',Rr('z',-5*tw)@Rr('y',-2.4*math.sin(w-.6)*mv)@Rr('x',-ln*.3+br)); H.setrot(arm,'spine01',Rr('z',-3.5*tw)@Rr('x',-1.+br))
    H.setrot(arm,'neck02',Rr('z',3*tw)@Rr('x',ln*.45+1.2*math.cos(2*w)*mv)); H.setrot(arm,'head',Rr('z',3*tw)@Rr('x',ln*.35-br))
    for s,sg in(('L',1),('R',-1)):
        sw=math.cos(w+(pi if s=='L' else 0)-.12)*(1 if s=='L' else .85)*mv; H.setrot(arm,'clavicle.'+s,Rr('y',sg*-1.5)); rd=lambda n:(arm.data.bones[n].tail_local-arm.data.bones[n].head_local).normalized(); d=lambda A,out:Vector((sg*out,-math.sin(A),-math.cos(A))).normalized()
        th=math.radians(3+19*sw); el=th+math.radians(11+15*max(0,sw)+3*(1-abs(sw))); o1,o2=.13,-.03
        if run: th=math.radians(-8+36*sw); el=th+math.radians(82+16*sw); o1,o2=.20,-.28
        if k=='hold' : th,el,o1,o2=math.radians(14),math.radians(84),.20,-.22
        if k=='umb' and s=='R': th,el,o1,o2=math.radians(28),math.radians(128),.12,-.10
        if k=='sit': th,el,o1,o2=math.radians(42),math.radians(76),.18,-.10
        qu=rd('upperarm01.'+s).rotation_difference(d(th,o1)); H.setrot(arm,'upperarm01.'+s,qu); qf=(qu@rd('lowerarm01.'+s)).rotation_difference(d(el,o2)); H.setrot(arm,'lowerarm01.'+s,qu.inverted()@qf@qu); H.setrot(arm,'lowerarm02.'+s,Rr(H.axis(arm,'lowerarm02.'+s,False),sg*(H.PRON if not k in('hold',) else -55))); H.setrot(arm,'wrist.'+s,Rr('x',-4-5*sw)@Rr('y',sg*4))
        for q in range(1,6):
            c=(10,23,26,28,30)[q-1]*(1.9 if run else 1)
            for j in(1,2,3): H.setrot(arm,f'finger{q}-{j}.{s}',Rr(H.PALM(arm,s)[1],16 if j==1 else 8) if q==1 else Rr(H.PALM(arm,s)[1],c*(.75 if j==1 else 1.1 if j==2 else .7))@(Rr(H.PALM(arm,s)[0],sg*(q-3)*H.SPREAD) if j==1 else Quaternion()))
def delta(arm): bpy.context.view_layer.update(); return {b.name:b.matrix@b.bone.matrix_local.inverted() for b in arm.pose.bones}
def people():
    out={}; F={'macrodetails/caucasian-female-young':1,'macrodetails/universal-female-young-averagemuscle-averageweight':1}; m2=dict(H.HERO['mix']); m2['macrodetails/height/male-young-averagemuscle-averageweight-maxheight']=.05
    L=[('hero',H.HERO['mix'],'skin_young_caucasian_male2.jpg','male_casualsuit05','shoes02','short04',(1.75,1.65,1.4),(.75,.68,.6),1024),('p1',F,'skin_young_asian_female.jpg','female_casualsuit02','shoes05','bob01',None,(.8,.8,.8),512),('p2',H.HERO['mix'],'skin_middleage_asian_male.jpg','male_elegantsuit01','shoes03','short02',None,(.8,.8,.8),512),('p3',m2,'skin_middleage_african_male.jpg','male_casualsuit01','shoes05','short01',(.8,.85,1.),(.5,.5,.5),512)]
    for nm,mix,sk,of,sh,ha,tint,ht,Z in L:
        bpy.ops.wm.read_factory_settings(use_empty=True); import core; core._img.clear(); H._palm.cache_clear(); c=coll('人'); arm,parts=H.human(nm,c,mix,sk,of,sh,ha); T=H.add_ik(arm,c); arm.rotation_mode='QUATERNION'
        for o in parts.values():
            for m in o.modifiers: m.show_viewport=False
        cat=H.catalog(); im=lambda f:Image.open(H.TX+f).convert('RGBA'); g=lambda k,i:H.item(k,i)[0]['material']['diffuse']; eye=[x for x in cat['eyes'] if x['id']=='brown'][0]['material']['diffuse']
        A=Image.new('RGB',(2*Z,2*Z),(128,100,80)); Al=Image.new('L',(2*Z,2*Z),255); h=Z//2; slots={'body':(0,0,Z,sk),'outfit':(Z,0,Z,g('outfits',of)),'shoes':(0,Z,h,g('shoes',sh)),'hair':(h,Z,h,g('hair',ha)),'eyes':(Z,Z,h,eye),'brows':(Z+h,Z,h//2,g('eyebrows','eyebrow006')),'lashes':(Z+h,Z+h//2,h//2,g('eyelashes','eyelashes02'))}
        for k,(x,y,z,f) in slots.items():
            I_=im(f).resize((z,z),Image.LANCZOS); a=np.asarray(I_).astype('f4'); rgb,al=a[...,:3],a[...,3:]
            t=tint if k=='outfit' and tint else ht if k in('hair','brows','lashes') else (1,1,1); rgb=rgb*np.array(t)
            if k in('hair','brows','lashes','eyes'): mean=(rgb*al).sum((0,1))/max(al.sum(),1); rgb=rgb*(al/255)+mean*(1-al/255); Al.paste(Image.fromarray(al[...,0].astype('u1')),(x,y))
            A.paste(Image.fromarray(np.clip(rgb,0,255).astype('u1')),(x,y))
        A.save(O+nm+'.jpg',quality=88); Al.resize((Z,Z),Image.LANCZOS).save(O+nm+'_a.jpg',quality=85)
        for q in 'LR': T[q].rotation_mode='QUATERNION'
        gait(arm,T,.1,'idle'); D0=delta(arm); par={b.name:(b.parent.name if b.parent else None) for b in arm.data.bones}
        def anc(b):
            while b not in BN: b=par[b]
            return b
        P=[];N=[];Ac=[];U=[];I=[];BI=[];BW=[];nb=0
        MK={'body':0,'outfit':1,'shoes':2,'hair':3,'eyes':4,'brows':5,'lashes':5}
        for k,o in parts.items():
            me=o.data; me.calc_loop_triangles(); uv=me.uv_layers[0].data; G_=[g_.name for g_ in o.vertex_groups]; x,y,z,_=slots[k]; ix={}; cache={}
            for t in me.loop_triangles:
                f=[]
                for l in t.loops:
                    v=me.loops[l].vertex_index; q=uv[l].uv; key=(v,round(q[0],4),round(q[1],4))
                    if key not in ix:
                        if v not in cache:
                            W={}; p=Vector((0,0,0)); n=Vector((0,0,0)); V=me.vertices[v]; tot=sum(g_.weight for g_ in V.groups) or 1
                            for g_ in V.groups:
                                b=G_[g_.group]; a=anc(b); w=g_.weight/tot; W[a]=W.get(a,0)+w; fing=b.startswith(('finger','metacarpal')); Kk=(D0[a].inverted()@D0[b]) if fing else Matrix(); p+=w*(Kk@V.co); n+=w*(Kk.to_3x3()@V.normal)
                            w4=sorted(W.items(),key=lambda q:-q[1])[:4]; s=sum(q[1] for q in w4) or 1; cache[v]=(tuple(p),tuple(n.normalized()),[BN.index(q[0]) for q in w4]+[0]*(4-len(w4)),[q[1]/s for q in w4]+[0]*(4-len(w4)))
                        p,n,bi,bw=cache[v]; ix[key]=len(P); P.append(p); N.append(n); BI.append(bi); BW.append(bw); Ac.append((20,MK[k],0,0)); U.append(((x+(q[0]%1.0001)*z)/(2*Z),1-(y+(1-q[1]%1.0001)*z)/(2*Z)))
                    f.append(ix[key])
                I.append(f)
        P,N,Ac,U,I=[np.array(q) for q in(P,N,Ac,U,I)]; z=ao(P,N,I,28,.35,None); B=arm.data.bones; hd=lambda n:np.array(B[n].head_local); C=np.full((len(P),4),255,'u1'); C[:,0]=np.clip(z,0,1)*255
        if nm!='p1':
            mo,ja=hd('oris05'),hd('jaw'); S=lambda a,c_,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(c_-a),0,1)); X,Y,Zz=np.abs(P[:,0]),P[:,1],P[:,2]; top=mo[2]+.021+np.clip((X-.022)/.045,0,1)*.03; m=S(top+.004,top-.006,Zz)*S(mo[2]-.095,mo[2]-.06,Zz)*S(ja[1]+.03,ja[1]-.004,Y); lip=S(1.25,.85,np.sqrt((X/.031)**2+((Zz-(mo[2]-.0125))/.0115)**2)); C[:,1]=m*(1-lip)*(Ac[:,1]==0)*255
        else: C[:,1]=0
        A2=Ac.copy(); A2[:,0]=WW.SIGN; e=WW.pack(P,N,A2,U,I,C,1000.); e['bi']=WW.enc(np.array(BI,'u1')); w=np.round(np.array(BW)*255); w[:,0]+=255-w.sum(1); e['bw']=WW.enc(w.astype('u1')); e['head']=[[round(float(q),4) for q in hd(b)] for b in BN]; e['fz']=round(float(arm['foot_z']),4); out[nm]=e; print(nm,e['n'],e['t']//3)
        if nm=='hero':
            e['par']=[-1 if par[b] is None else BN.index(anc(par[b])) for b in BN]; e['bones']=BN; clips={}
            for k,n in(('idle',24),('walk',32),('run',32),('hold',1),('umb',1),('sit',1)):
                rows=[]
                for f in range(n):
                    gait(arm,T,f/n,k); d=delta(arm); r=[]
                    rt=d['root']; h=Vector(hd('root')); p=rt@h-h; r+=[round(q,4) for q in p]
                    for b,pi_ in zip(BN,e['par']):
                        q=d[b].to_quaternion(); q=q if pi_<0 else d[BN[pi_]].to_quaternion().inverted()@q; q=q if q.w>=0 else -q; r+=[round(q.x,4),round(q.y,4),round(q.z,4),round(q.w,4)]
                    rows.append(r)
                    if f==0: print('  ',k,'IK誤差mm',[round((d['foot.'+s]@B['foot.'+s].head_local-T[s].location).length*1000,1) for s in 'LR'])
                clips[k]=rows
            e['clips']=clips
    WW.save('people',out)
if __name__=='__main__': cars() if sys.argv[1]=='cars' else people()
