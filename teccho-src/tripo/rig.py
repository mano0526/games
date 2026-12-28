# Tripo などの 立体（全身・直立Aポーズ）に、ゲームの 骨を つける。先に check.py を 通すこと
#   node dump.mjs teccho node_modules sol.json → python3 rig.py もらった.glb sol.json 出力の頭 [三角の数=26000] [絵の大きさ=2048]
# 考え方：①高さごとの 輪切りから 関節の 場所を さがす ②いまの 兵士を その姿に まげて、近い面から 骨の 重みを もらう ③ゲームの 決まった 立ち姿へ まげ直す
import sys,os,json,numpy as np,bpy; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components,dijkstra
src,SJ,OUT=sys.argv[1:4]; TRI=int(sys.argv[4]) if len(sys.argv)>4 else 26000; TX=int(sys.argv[5]) if len(sys.argv)>5 else 2048; H=1.80
nz=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
# ---- 読む・そろえる（ゲームの 座標：x 左が＋（骨の 0番の がわ）・y 上・z 前）
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src); bpy.context.view_layer.update(); obs=[o for o in bpy.data.objects if o.type=='MESH']
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active=obs[0]
if len(obs)>1: bpy.ops.object.join()
o=bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); n0=len(o.data.loop_triangles) if o.data.calc_loop_triangles() is None else 0
if n0>TRI*1.05: m=o.modifiers.new('d','DECIMATE'); m.ratio=TRI/n0; m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d')
me=o.data; me.calc_loop_triangles(); V=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]; L=np.zeros(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',L); LV=np.zeros(len(me.loops),int); me.loops.foreach_get('vertex_index',LV); F=LV[L].reshape(-1,3); UV=np.zeros(len(me.loops)*2); me.uv_layers.active and me.uv_layers.active.data.foreach_get('uv',UV); UV=UV.reshape(-1,2); LN=np.zeros(len(me.loops)*3); me.corner_normals.foreach_get('vector',LN); LN=LN.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
# 小さな 穴（ふちの まわりが 6cm より 短い）を ふさぐ
_,wv=np.unique(np.round(V*1e5/max(np.ptp(V[:,1]),1e-6)).astype(np.int64),axis=0,return_inverse=True); wv=wv.ravel(); E_=wv[F[:,[0,1,1,2,2,0]]].reshape(-1,2); EI=np.stack([np.repeat(np.arange(len(F)),3),np.tile([0,1,2],len(F))],1); ks=np.sort(E_,1)@np.array([1<<32,1]); u_,ii,cc=np.unique(ks,return_index=True,return_counts=True); bd=ii[cc==1]; nx_={}
for i in bd: nx_[E_[i][0]]=(E_[i][1],EI[i])
seen=set(); LT=L.reshape(-1,3); addF=[]; addL=[]; HH=np.ptp(V[:,1])/H; nh=0
for st in list(nx_):
    if st in seen: continue
    lp=[];c=st
    while c in nx_ and c not in seen: seen.add(c); lp.append(nx_[c][1]); c=nx_[c][0]
    if c!=st or len(lp)<3 or len(lp)>40: continue
    li=[LT[t][k] for t,k in lp]; q=V[LV[li]]; per=np.linalg.norm(q-np.roll(q,1,0),axis=1).sum()/HH
    if per>.06: continue
    nh+=1
    for j in range(1,len(li)-1): t=[li[0],li[j+1],li[j]]; addL.append(t); addF.append(LV[t])
if addL: L=np.concatenate([LT,np.array(addL)]).ravel(); F=np.concatenate([F,np.array(addF)])
print('ふさいだ 穴',nh)
# 1つの 骨だけで 動く 部品（paint/名前.py の 部品わけが ある時。RB＝三角ごとの 骨の名）
# TOPF＝背の高い 帽子が ある人：頭の てっぺん ÷ 帽子までの 高さ（帽子の 分だけ 1.8m より 上に 出る。頭の 当たりを ずらさないため）
lo,hi=V.min(0),V.max(0); sc=H/(hi[1]-lo[1])/float(os.environ.get('TOPF',1)); V=(V-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*sc
# 面の上に 点を まく（点の あらさに よらず 輪切りできる）
A,B,C=V[F[:,0]],V[F[:,1]],V[F[:,2]]; ar=np.linalg.norm(np.cross(B-A,C-A),axis=1); r=np.random.default_rng(1); i=r.choice(len(F),200000,p=ar/ar.sum()); u,v=r.random((2,200000)); k=u+v>1; u[k]=1-u[k]; v[k]=1-v[k]; Q=A[i]+(B[i]-A[i])*u[:,None]+(C[i]-A[i])*v[:,None]
def cl(y,h=.02,gap=.016):      # 高さ y の 輪切り → 横に ならぶ かたまり
    q=Q[np.abs(Q[:,1]-y)<h]; q=q[np.argsort(q[:,0])]; return [s for s in np.split(q,np.where(np.diff(q[:,0])>gap)[0]+1) if len(s)>.02*len(q)+4]
mid=lambda s:(s.min(0)+s.max(0))/2
# 前むきか：つま先は 前へ 出る
ft=Q[Q[:,1]<.06]; an=Q[(Q[:,1]>.12)&(Q[:,1]<.2)]; 
if abs(ft[:,2].min()-an[:,2].mean())>abs(ft[:,2].max()-an[:,2].mean()): V*=[-1,1,-1]; Q*=[-1,1,-1]; LN*=[-1,1,-1]; print('うしろ向きだったので 回した')
# また下：まん中に すき間が ある 一番 高い所
ys=np.arange(.30,1.02,.01); leg=[y for y in ys if (lambda c:any(s[-1,0]<.02 and s[-1,0]>-.25 for s in c) and any(s[0,0]>-.02 and s[0,0]<.25 for s in c) and not any(s[0,0]<-.02 and s[-1,0]>.02 for s in c))(cl(y))]; cro=max(leg) if leg else .80
J={}; hy=float(np.clip(cro+.10,.505*H,.56*H)); cro=max(cro,hy-.14)
def legc(y,s): c=[q for q in cl(y) if (mid(q)[0]*s>0 and abs(mid(q)[0])<.42)]; return mid(min(c,key=lambda q:abs(mid(q)[0]))) if c else np.array([s*.11,y,0])
for i_,s in((0,1),(1,-1)):
    a=legc(.13,s); up=legc(cro-.07,s); J[f'l{i_}']=np.array([up[0]*.93,hy,up[2]]); J[f'f{i_}']=np.array([a[0],.08,a[2]]); y=.08+(hy-.08)*.505; J[f'k{i_}']=np.array([*legc(y,s)[:1],y,legc(y,s)[2]]); q=Q[(Q[:,1]<.08)&(Q[:,0]*s>0)]; J[f't{i_}']=np.array([np.median(q[q[:,2]>q[:,2].max()-.10,0]),.03,q[:,2].max()-.085])
    # うで：胴と 切れている 外がわの かたまりを たどる
    ys=[y for y in np.arange(.70,1.42,.02)]; ce=[]
    for y in ys:
        c=cl(y); o_=[q for q in c if mid(q)[0]*s>.16]
        if len(c)>=2 and o_: q=max(o_,key=lambda q:mid(q)[0]*s); w=np.ptp(q[:,0]); (ce.append(mid(q)) if w<.24 else None)
    if len(ce)<8:      # うでが 横に 上がった 姿（Tポーズに 近い）：高さでは なく 横の 輪切りで たどる
        xs=Q[:,0]*s; far=np.percentile(xs[Q[:,1]>1.],99.9); ce=[mid(q) for x in np.arange(.30,far-.03,.02) for q in [Q[(np.abs(xs-x)<.012)&(Q[:,1]>.95)]] if len(q)>8]; print('うでが 横に 上がっている がわ',i_,len(ce))
    ce=np.array(ce); d=np.linalg.svd(ce-ce.mean(0))[2][0]; d=(d if d[0]*s>0 else -d) if abs(d[1])<.6 else (d if d[1]<0 else -d); near=Q[(Q[:,0]*s>.16)]; t=(near-ce.mean(0))@d; rr=np.linalg.norm(near-ce.mean(0)-t[:,None]*d,axis=1); tip=t[rr<.10].max(); arm=lambda q:ce.mean(0)+d*q
    ty=1.425 ; sh=arm((ty-ce.mean(0)[1])/d[1]) if abs(d[1])>.6 else arm((s*.185-ce.mean(0)[0])/d[0]); L_=tip-(sh-ce.mean(0))@d; t0=tip-L_; near_=lambda q:(lambda p:np.array([p[0],p[1],p[2]]))(arm(t0+L_*q)); J[f'a{i_}']=sh; J[f'e{i_}']=near_(.375); J[f'h{i_}']=near_(.725); J[f'w{i_}']=(J[f'e{i_}']+J[f'h{i_}'])/2; J[f'm{i_}']=arm(tip); J[f's{i_}']=np.array([s*.024,1.47,sh[2]])
nk=min(np.arange(1.44,1.62,.01),key=lambda y:(lambda c:np.ptp(min(c,key=lambda q:abs(mid(q)[0]))[:,0]) if c else 9)(cl(y))); tz=lambda y:mid(min(cl(y),key=lambda q:abs(mid(q)[0])))[2]
J['hips']=np.array([0,hy+.04,tz(hy+.04)]); J['spine']=np.array([0,hy+.095,tz(hy+.095)]); J['chest']=np.array([0,hy+.22,tz(hy+.22)]); J['neck']=np.array([0,nk,tz(nk)]); J['head']=np.array([0,nk+.10,tz(nk)+.02]); J['root']=np.zeros(3)
# ---- ゲームの 骨
S=json.load(open(SJ)); BN=S['bones']; ID={b[0]:i for i,b in enumerate(BN)}; R=np.array([b[2] for b in BN]); N=len(BN); par=[b[1] for b in BN]
def fr(a,b,up): z=nz(b-a); x=nz(np.cross(up,z)); return np.stack([x,np.cross(z,x),z],1)
G=lambda n:R[ID[n]]; hy_=H-(1.826-G('head')[1])+.012; J['head'][1]=hy_; J['neck']=J['head']-(G('head')-G('neck'))*[1,1,1]; J['neck'][0]=0   # 頭の てっぺんを 当たりの 頭に そろえる（髪の 分 1cm）
X3=np.array([1.,0,0]); Z3=np.array([0,0,1.])
def M_(a0,b0,u0,a1,b1,u1,ln=1):      # もらった 立体の 骨（a0→b0）を ゲームの 骨（a1→b1）へ
    A0,A1=fr(a0,b0,u0),fr(a1,b1,u1); k=np.linalg.norm(b1-a1)/np.linalg.norm(b0-a0) if ln else 1.; Mx=A1@np.diag([1,1,k])@A0.T; return Mx,a1-Mx@a0
T_={}; T_['root']=(np.eye(3),np.zeros(3))
for n,b in(('hips','spine'),('spine','chest'),('chest','neck'),('neck','head')): T_[n]=M_(J[n],J[b],X3,G(n),G(b),X3)
T_['head']=(np.eye(3),G('head')-J['head'])
for s in '01':
    g3=G(f'g{s}31'); palm1=nz(np.cross(G(f'g{s}21')-G(f'g{s}51'),g3-G('h'+s)))*(1 if s=='0' else -1)
    side=1 if s=='0' else -1; d=J['m'+s]-J['h'+s]; bend1=np.cross(G('e'+s)-G('a'+s),G('h'+s)-G('e'+s)); bend0=np.cross(nz(J['e'+s]-J['a'+s]),nz(np.array([0,0,1.])+1e-6))
    T_['s'+s]=M_(J['s'+s],J['a'+s],Z3,G('s'+s),G('a'+s),Z3); T_['a'+s]=M_(J['a'+s],J['e'+s],bend0,G('a'+s),G('e'+s),bend1); T_['e'+s]=M_(J['e'+s],J['h'+s],bend0,G('e'+s),G('h'+s),bend1); T_['w'+s]=M_(J['w'+s],J['h'+s],bend0,G('w'+s),G('h'+s),bend1)
    # 手：Aポーズの 手のひらは 体の方（親指が 前）。ゲームの 手は 骨の 並びから
    thumb1=nz(G(f'g{s}21')-G(f'g{s}51')); T_['h'+s]=M_(J['h'+s],J['m'+s],np.cross(d,Z3),G('h'+s),G('h'+s)+(g3-G('h'+s)),np.cross(g3-G('h'+s),thumb1),0)
    for a,b in(('l','k'),('k','f')): T_[a+s]=M_(J[a+s],J[b+s],Z3,G(a+s),G(b+s),Z3)
    T_['f'+s]=M_(J['f'+s],J['t'+s],np.array([0,1.,0]),G('f'+s),G('t'+s),np.array([0,1.,0]),0); T_['t'+s]=T_['f'+s]
# ---- 指：手首から 先を 切り、4本に 分かれる 所を さがす → 節の 場所 → 骨
qv=np.round(V*2e4).astype(np.int64); _,first,inv=np.unique(qv,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); nU=len(first); VU=V[first]; FU=inv[F]; EU=np.unique(np.sort(np.concatenate([FU[:,[0,1]],FU[:,[1,2]],FU[:,[2,0]]]),1),axis=0); EU=EU[EU[:,0]!=EU[:,1]]; el=np.linalg.norm(VU[EU[:,0]]-VU[EU[:,1]],axis=1); GR=coo_matrix((np.maximum(el,1e-6),(EU[:,0],EU[:,1])),shape=(nU,nU)).tocsr(); HW={}
def polyl(P,f):      # 折れ線の 上の f（0〜1）
    l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; return np.array([np.interp(f*l[-1],l,P[:,k]) for k in range(3)])
def hand(s):
    h=J['h'+s]; d=nz(J['m'+s]-h); t=(VU-h)@d; near=(np.linalg.norm(VU-h-np.outer(t,d),axis=1)<.12)&(t>-.02); HL=t[near].max()
    best=None
    for tc in np.arange(.40,.80,.01)*HL:
        k=near&(t>tc); e=EU[k[EU].all(1)]; c=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(nU,nU)),directed=False)[1]; ids,n=np.unique(c[k],return_counts=True); C_=[np.where(k&(c==i))[0] for i in ids[n>25]]; C_=[q for q in C_ if t[q].max()>.68*HL and t[q].max()-tc>.18*HL]
        if len(C_)==4: best=(tc,C_); break
    TC=None
    b0_=best; best=None
    if 1:      # まず こちらで：5本 見つけて、向きが いちばん ちがう 1本を 親指と する
        def comp_(tc): k=near&(t>tc); e=EU[k[EU].all(1)]; c=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(nU,nU)),directed=False)[1]; ids,n=np.unique(c[k],return_counts=True); return [np.where(k&(c==i))[0] for i in ids[n>18]]
        for tc in np.arange(.40,.80,.01)*HL:
            C5=[q for q in comp_(tc) if t[q].max()-tc>.05*HL]
            if len(C5)!=5: continue
            tips=[q[np.argmax(t[q])] for q in C5]; TC5=[]
            for n,ti in enumerate(tips):      # その指だけに なる 一番 低い 切り口まで のばす
                tk=tc
                for t2 in np.arange(tc,.30*HL,-.01*HL):
                    r_=[q for q in comp_(t2) if ti in q]
                    if not r_ or any(o in r_[0] for o in tips if o!=ti) or len(r_[0])>140: break
                    C5[n]=r_[0]; tk=t2
                TC5.append(tk)
            ax_=[]
            for q in C5: v_=np.linalg.svd(VU[q]-VU[q].mean(0))[2][0]; ax_.append(v_*np.sign(v_@d))
            ax_=np.array(ax_); dv=np.array([np.degrees(np.arccos(np.clip(ax_[i]@nz(np.median(np.delete(ax_,i,0),0)),-1,1))) for i in range(5)]); th_=int(np.argmax(dv)); print('5本から 親指',th_,dv.round(0),'切り口',(np.array(TC5)/HL).round(2)); C_=[q for i,q in enumerate(C5) if i!=th_]; TC={id(q):TC5[i] for i,q in enumerate(C5)}; best=(tc,C_); break
    best=best or b0_   # 5本に 分かれない時は 長さで
    if not best: print('指が 4本に 分かれない（手は 板の まま）',s); return
    tc,C_=best; tco=lambda q:TC[id(q)] if TC else tc; cen=np.array([VU[q][t[q]<max(tco(q),t[q].min())+.012].mean(0) for q in C_]); lat=np.linalg.svd(cen-cen.mean(0))[2][0]; C_=[C_[i] for i in np.argsort(cen@lat)]
    # 親指：4本いがいで、手首から 面づたいに 一番 遠い所
    src_=np.where(near&(np.abs(t)<.012))[0]; g0=dijkstra(GR,directed=False,indices=src_,min_only=True); oth=near.copy(); oth[np.concatenate(C_)]=False; oth&=np.isfinite(g0)&(t<.85*HL)&(t>.2*HL); cc=np.mean([VU[q].mean(0) for q in C_],0)
    # 手のひらの 面から はなれた 出っぱり（横の はし）を 親指の 先の 候補に
    side_=np.abs((VU-cc)@lat); cand=np.where(oth)[0]; loc=[]
    for i in cand[np.argsort(-g0[cand])[:400]]:
        nb=GR[i].indices
        nb=np.r_[nb,GR[:,i].tocoo().row]
        if len(nb) and g0[i]>=g0[nb].max()-1e-9: loc.append(i)
    pd=np.linalg.norm(VU-h-np.outer(t,d),axis=1); tip=max(loc,key=lambda i:pd[i]+g0[i]*.3); gt=dijkstra(GR,directed=False,indices=tip)
    if abs((VU[tip]-VU[C_[0]].mean(0))@lat)>abs((VU[tip]-VU[C_[3]].mean(0))@lat): C_=C_[::-1]; lat=-lat
    f=HL/.165; band=lambda x:VU[np.abs(gt-x*f)<.006].mean(0); JF={}
    TP=[band(.058),band(.030),VU[tip]]; JF[1]=[TP[0]+nz(h+d*.03-TP[0])*.030*f,*TP]
    for n,q in enumerate(C_,2):
        tc=tco(q); z=np.linspace(tc,t[q].max(),7); P=[VU[q][(t[q]>=a)&(t[q]<=b)].mean(0) for a,b in zip(z[:-1],z[1:]) if ((t[q]>=a)&(t[q]<=b)).any()]; P=np.array(P); b0=P[0]-nz(P[1]-P[0])*(P[0]@d-h@d-tc+.017*f); P=np.vstack([b0,P,VU[q][np.argmax(t[q])]]); JF[n]=[P[0],polyl(P,.46),polyl(P,.76),P[-1]]
    print('手',s,'方法','5本' if TC else '長さ','長さ %.3f 分かれ目 %.2f'%(HL,tc/HL),'親指の 先',VU[tip].round(3)); HW[s]=(C_,gt,f,JF,near,t); K=JF[3][0]; J['m'+s]=K
    T_['h'+s]=M_(h,K,JF[2][0]-JF[5][0],G('h'+s),G(f'g{s}31'),G(f'g{s}21')-G(f'g{s}51'))
    for n in range(1,6):
        u0=JF[2][0]-JF[5][0] if n>1 else JF[2][0]-JF[1][1]; u1=G(f'g{s}21')-G(f'g{s}51') if n>1 else G(f'g{s}21')-G(f'g{s}12')
        for k in range(1,4): T_[f'g{s}{n}{k}']=M_(JF[n][k-1],JF[n][k],u0,G(f'g{s}{n}{k}'),G(f'g{s}{n}{k+1}'),u1)
        T_[f'g{s}{n}4']=T_[f'g{s}{n}3']
for s in '01': hand(s)
for b in BN:
    if b[0][0]=='g' and b[0] not in T_: T_[b[0]]=T_['h'+b[0][1]]
MM=np.stack([T_[b[0]][0] for b in BN]); TT=np.stack([T_[b[0]][1] for b in BN]); IM=np.linalg.inv(MM); IT=-np.einsum('nij,nj->ni',IM,TT)
# ---- いまの 兵士を その姿に まげて、重みを もらう
SP=np.array(S['P']).reshape(-1,3); si=np.array(S['si']).reshape(-1,4); sw=np.array(S['sw']).reshape(-1,4)/255.; SW=np.zeros((len(SP),N)); np.add.at(SW,(np.repeat(np.arange(len(SP)),4),si.ravel()),sw.ravel())
def lbs(P,W,M,T): return np.einsum('pn,nij,pj->pi',W,M,P,optimize=True)+W@T
PS=lbs(SP,SW,IM,IT); isarm=np.array([b[0][0] in 'aewhg' for b in BN]); isleg=np.array([b[0][0] in 'lkft' for b in BN]); sd=np.array([1 if b[0][1:2]=='0' else -1 if b[0][1:2]=='1' else 0 for b in BN])
kd=cKDTree(PS); D,IX=kd.query(V,k=12); w=1/(D+.004)**2; W=np.einsum('pk,pkn->pn',w,SW[IX])
# うで と 胴・左右の 足が まざらないように：骨の 線からの 近さで 見る
def seg(P,a,b): t=np.clip(((P-a)@(b-a))/((b-a)@(b-a)),0,1); return np.linalg.norm(P-a-t[:,None]*(b-a),axis=1)
for s,g in((0,1),(1,-1)):
    s=str(s); da=np.minimum(seg(V,J['a'+s],J['e'+s]),seg(V,J['e'+s],J['m'+s])); out=(V[:,0]*g>abs(J['a'+s][0])*.80)&(V[:,1]<J['a'+s][1]+.12); far=np.clip((da-.13)/.05,0,1); W[:,isarm&(sd==g)]*=np.where(out,1-far*(V[:,1]<J['a'+s][1]-.10),(V[:,1]>J['a'+s][1]-.16)*1.)[:,None]
    W[:,isleg&(sd==g)]*=np.clip((V[:,0]*g+.012)/.024,0,1)[:,None]
W/=np.maximum(W.sum(1,keepdims=True),1e-9); bad=W.sum(1)<.5; W[bad]=0; W[bad,ID['chest']]=1
# となりと ならす → 4本まで
E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); key={}
WU=np.zeros((nU,N)); cn=np.zeros(nU); np.add.at(WU,inv,W); np.add.at(cn,inv,1); WU/=cn[:,None]; e=np.unique(np.sort(inv[E],axis=1),axis=0)
for _ in range(4): A_=np.zeros_like(WU); c=np.zeros(nU); np.add.at(A_,e[:,0],WU[e[:,1]]); np.add.at(A_,e[:,1],WU[e[:,0]]); np.add.at(c,e[:,0],1); np.add.at(c,e[:,1],1); WU=WU*.5+.5*A_/np.maximum(c,1)[:,None]
sm_=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
for s,(C_,gt,f,JF,near,t) in HW.items():
    X=np.zeros((nU,N)); X[:,ID['h'+s]]=1; own=np.zeros(nU,bool)
    def chain(P,n,idx,k0):      # 折れ線に そった 場所で 節を まぜる
        Q_=np.array(JF[n]); L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q_,axis=0),axis=1))]; D_=[];S_=[]
        for k in range(3): a,b=Q_[k],Q_[k+1]; u=((P-a)@(b-a))/((b-a)@(b-a)); u_=np.clip(u,-9 if k==0 else 0,9 if k==2 else 1); D_.append(np.linalg.norm(P-a-u_[:,None]*(b-a),axis=1)); S_.append(L_[k]+u_*(L_[k+1]-L_[k]))
        x=np.array(S_)[np.argmin(D_,0),np.arange(len(P))]; w0=sm_(-k0*f,.010*f,x); w1=sm_(L_[1]-.006*f,L_[1]+.006*f,x); w2=sm_(L_[2]-.005*f,L_[2]+.005*f,x); X[idx]=0
        for b,w in(('h'+s,1-w0),(f'g{s}{n}1',w0*(1-w1)),(f'g{s}{n}2',w0*w1*(1-w2)),(f'g{s}{n}3',w0*w1*w2)): X[idx,ID[b]]=w
    fin=np.concatenate(C_); pal=np.where(near&(t>.35*t[near].max()))[0]; pal=np.setdiff1d(pal,fin); R_=np.array([JF[n][0] for n in range(2,6)]); lt=nz(R_[0]-R_[3]); wh=np.argmin(np.abs((VU[pal]-R_[0])@lt[:,None]-((R_-R_[0])@lt)[None]),1)
    for n in range(2,6): i=pal[wh==n-2]; chain(VU[i],n,i,.010)
    for n,q in enumerate(C_,2): chain(VU[q],n,q,.010)
    th=np.where(gt<.082*f)[0]; o_=X[th].copy(); chain(VU[th],1,th,.004); m_=(1-sm_(.058*f,.082*f,gt[th]))[:,None]; X[th]=X[th]*m_+o_*(1-m_)
    near_=(np.linalg.norm(VU-J['h'+s]-np.outer(t,nz(J['m'+s]-J['h'+s])),axis=1)<.12)&(t>-.035); hd=near&(t>.0); e_=EU[hd[EU].all(1)]
    for _ in range(2):
        A_=np.zeros_like(X); c=np.zeros(nU); np.add.at(A_,e_[:,0],X[e_[:,1]]); np.add.at(A_,e_[:,1],X[e_[:,0]]); np.add.at(c,e_[:,0],1); np.add.at(c,e_[:,1],1); X=np.where((c>0)[:,None],X*.55+.45*A_/np.maximum(c,1)[:,None],X)
    k=(near_*sm_(-.030,.030,t))[:,None]; WU=WU*(1-k)+X*k
W=WU[inv]
if os.path.exists(OUT+'_rb.json'):
    rb=json.load(open(OUT+'_rb.json')); t0=np.array(rb['i']); nm=rb['n']
    if 'a' in rb:   # 硬い 服（防弾着・肩当て）と その下：腕の 動きを 胴へ うつす（1＝まったく 腕に つられない）。しないと 腕を 前へ 出した時に 布のように のびる
        ku=np.zeros(nU); np.maximum.at(ku,inv.ravel()[F[:len(t0)].ravel()],np.repeat(np.array(rb['a']),3)); k_=ku[inv.ravel()]   # 同じ 場所の 点は 同じ 値（ちがうと 縫い目で 裂ける）
        for b,i in ID.items():
            if b[0] in 'aewhgs' and b[1:2].isdigit(): q=W[:,i]*k_*(.35 if b[0]=='s' else 1); W[:,i]-=q; W[:,ID['chest']]+=q
    if 'like' in nm:      # 'like'＝帯や ポケットなど：真下の 体と 同じ 動きを 写す（別々に 重みを もらうと 端が 浮く）
        vs=np.unique(F[:len(t0)][t0==nm.index('like')]); ms=np.setdiff1d(np.unique(F[:len(t0)][t0==0]),vs); dd,ix=cKDTree(V[ms]).query(V[vs],k=4); ww=1/(dd+.002)**2; W[vs]=np.einsum('pk,pkn->pn',ww/ww.sum(1,keepdims=True),W[ms][ix])
    for j,b in enumerate(nm):
        if b and b!='like': vs=np.unique(F[:len(t0)][t0==j]); W[vs]=0; W[vs,ID[b]]=1
top=np.argsort(-W,1)[:,:4]; tw=np.take_along_axis(W,top,1); tw/=tw.sum(1,keepdims=True); W4=np.zeros_like(W); np.put_along_axis(W4,top,tw,1)
VB=lbs(V,W4,MM,TT); wi=np.floor(tw*255).astype(int); wi[:,0]+=255-wi.sum(1)
# ---- 書き出す：点（同じ 場所・同じ UV・同じ 向き は まとめる）
NI=np.linalg.inv(MM).transpose(0,2,1); lv=LV[L]; nn=LN[L]; NB=nz(np.einsum('pn,nij,pj->pi',W4[lv],NI,nn,optimize=True)); K=np.c_[lv,np.round(UV[L]*8192),np.round(NB*40)].astype(np.int64); _,fi,iv=np.unique(K,axis=0,return_index=True,return_inverse=True); iv=iv.ravel()
np.savez(OUT+'.npz',P=VB[lv[fi]].astype('f4'),N=NB[fi].astype('f4'),U=UV[L][fi].astype('f4')*[1,-1]+[0,1],si=top[lv[fi]].astype('u1'),sw=wi[lv[fi]].astype('u1'),F=iv.reshape(-1,3),A=V[lv[fi]].astype('f4'),J=json.dumps({k:[round(float(x),4) for x in v] for k,v in J.items()}))
for im in bpy.data.images: 
    if im.size[0]: print('絵',im.name,im.size[0]); 
def tex(sock):
    for m in me.materials:
        if m and m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type=='BSDF_PRINCIPLED' and n.inputs[sock].links:
                    st=[n.inputs[sock].links[0].from_node]
                    while st:
                        q=st.pop()
                        if q.type=='TEX_IMAGE' and q.image: return q.image
                        st+=[l.from_node for i in q.inputs for l in i.links]
for sock,nm in(('Base Color','c'),('Normal','n'),('Roughness','r')):
    im=tex(sock)
    if im: im=im.copy(); im.scale(TX,TX) if im.size[0]>TX else None; im.filepath_raw=f'{OUT}_{nm}.png'; im.file_format='PNG'; im.save()
    print({'c':'色','n':'でこぼこ','r':'粗さ'}[nm],'あり' if im else 'なし')
print('点',len(fi),'三角',len(F),'（もと',n0,'）また下 %.2f 首 %.2f'%(cro,nk)); print({k:np.round(v,2).tolist() for k,v in J.items() if k[0] in 'aehlkf' and k[-1]=='0'})
