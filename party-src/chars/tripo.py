# ユーザーが Tripo で 作った 男の子（harry.glb。形だけ・色なし）→ ハリーの 体。
#  つながった 部品ごとに 色・骨を 決める。目・まゆの 立体は のぞき、ゲームの 顔（face.js）を 貼る（表情を かえるため）
#  使い方：python3 tripo.py 出力先   → node slim.mjs 出力先 node_modules
import sys,struct,json,gzip,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
import os;HERE=os.path.dirname(os.path.abspath(__file__))
b=open(HERE+'/harry.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];k={'VEC3':3,'SCALAR':1}[a['type']]
    return np.frombuffer(B,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
p=j['meshes'][0]['primitives'][0];P0=acc(p['attributes']['POSITION']).astype(float);N0=acc(p['attributes']['NORMAL']).astype(float);I=acc(p['indices']).reshape(-1,3).astype(int)
u,inv=np.unique(np.round(P0,5),axis=0,return_inverse=True);inv=inv.ravel();T=inv[I]
_,lab=connected_components(coo_matrix((np.ones(len(T)*2),(np.r_[T[:,0],T[:,1]],np.r_[T[:,1],T[:,2]])),(len(u),)*2),False);L=lab[inv];FL=L[I[:,0]]
def split(times): # レンズは 点が 65こしか なく、光の すじが 描けない → 面を 4つずつに 割る
    global P0,N0,I,L,FL,inv
    for _ in range(times):
        k=np.where(FL==29)[0];t=I[k];m=[];n0=len(P0)
        for a_,b_ in((0,1),(1,2),(2,0)):
            m.append(np.arange(len(t))+n0+len(t)*len(m))
        P0=np.concatenate([P0]+[(P0[t[:,a_]]+P0[t[:,b_]])/2 for a_,b_ in((0,1),(1,2),(2,0))]);q=np.concatenate([(N0[t[:,a_]]+N0[t[:,b_]]) for a_,b_ in((0,1),(1,2),(2,0))]);N0=np.r_[N0,q/np.linalg.norm(q,axis=1)[:,None]]
        L=np.r_[L,np.full(len(t)*3,29)];I=np.delete(I,k,0);I=np.concatenate([I,np.c_[t[:,0],m[0],m[2]],np.c_[m[0],t[:,1],m[1]],np.c_[m[2],m[1],t[:,2]],np.c_[m[0],m[1],m[2]]]);FL=L[I[:,0]]
split(3)
K=1.14;OFF=np.array([.019,0,.035]);conv=lambda q:(np.asarray(q,float)-OFF)*K
P=conv(P0);x,y,z=P[:,0],P[:,1],P[:,2];ax=np.abs(x)
# 骨の 場所（この 体に 合わせる）
J=[[0,.19,0],[0,.29,0],[0,.445,0],[-.2,.85,0],[.2,.85,0],[-.142,.372,.0],[-.232,.302,.0],[.142,.372,.0],[.232,.302,.0],[-.082,.19,0],[-.118,.085,0],[.082,.19,0],[.118,.085,0],[0,.17,-.14],[.03,.19,-.28],[0,0,0]]
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
GROUP={ # 部品＝番号
 'skin':[9],'hair':[0,44,20,13,67,62,49,41,30,14],'frame':[25],'lens':[29],'strap':[12,11],
 'metal':[17,18,21,71,73,74,48,35,42,45,50,56,65,27,31,36,38,64,69,70,72],'jacket':[10],'glove':[1,75],'pants':[28],'shoe':[16,15,52],
 'accent':[43,46,47,19,66,32,57,58,23,24,60,63,26,59],'pad':[40,55,22,68]+[2,3,4,5,6,7,8,76,77,78,79,80,81,82,83,84,85,86]}
DROP=[39,53,33,54,34,51,37,61] # 目・まつげ・まゆ・ほくろの 立体
used=sorted(sum(GROUP.values(),[])+DROP);assert used==list(range(L.max()+1)),set(range(L.max()+1))^set(used)
arm=lambda:((ax-.142)*.232/.30+(.372-y)*.19/.30) # 肩からの 長さ
s=arm()
RED,RED2,WHITE,NAVY,GOLD,DARK='#d92b3f','#a81c34','#fff6ea','#33406e','#ffc531','#2a2440'
A=-1.*np.ones(len(P))
tip=lambda:np.linalg.norm((P-np.array([0,.72,.0]))/np.array([.40,.40,.36]),axis=1)
band=lambda v,a,b:np.minimum(v-a,b-v)
isarm=ax-.150-np.maximum(0,(.36-y))*.10
PART=[ # 名前, 色5, はんい（プラス＝その色）
 ('skin',['#ffd3ad','#ffb08e'],[np.where(ax>.262,.022-np.hypot(np.hypot((ax-.285),(y-.565)*.62),(z+.0)*.6),-1)],1),
 ('hair',['#8b4526','#c06a34'],[(tip()-.86)*.3],0),
 ('frame',['#2f2a4a'],[],0),
 ('lens',['#ffb13a','#fff0c0','#ff7d3c'],[np.maximum(band(x*.9+y*.45,.225,.262),band(x*.9+y*.45,.276,.288)),.700-y],0),
 ('strap',['#3a3560',GOLD],[A],0),
 ('metal',['#ffcf4a'],[],0),
 ('jacket',[RED,WHITE,DARK],[np.maximum.reduce([np.where(s>.0,band(s,.098,.128),-1)*np.where(ax>.15,1,0)-np.where(ax>.15,0,1),np.where((ax<.17)&(z>0),.0135-ax,-1),np.where(ax<.10,y-.402,-1)]),np.maximum(np.where(ax<.17,.226-y,-1),np.where(ax>.15,s-.170,-1))],0),
 ('glove',[WHITE,RED],[A],0),
 ('pants',[NAVY,'#232c52'],[.108-y],0),
 ('shoe',[RED,WHITE,DARK],[.0285-y,-1*np.ones(len(P))],0),
 ('accent',[GOLD],[],0),
 ('pad',['#2f2a4a'],[],0)]
bv=BVHTree.FromPolygons([Vector(q) for q in u.tolist()],[t for t,l in zip(T.tolist(),lab[T[:,0]]) if l not in DROP])
rng=np.random.RandomState(1);dirs=rng.normal(size=(20,3));dirs/=np.linalg.norm(dirs,axis=1)[:,None]
def ao(i): # くぼみの影：まわり 9cm に 何かが あるか
    q=P0[i];m=N0[i];o=Vector(q+m*.004);h=0;w=0
    for d in dirs:
        c=d@m
        if c<0:d=-d;c=-c
        w+=c;r=bv.ray_cast(o,Vector(d),.085)
        if r[3] is not None:h+=c*(1-r[3]/.085)
    return h/w
def bones(L_):
    W=np.zeros((len(P),16));head=np.isin(L,GROUP['skin']+GROUP['hair']+GROUP['frame']+GROUP['lens']+GROUP['strap']+[c for c in GROUP['metal']]);W[head,2]=1
    neck=head&(L==9)&(ax<.1);t=ss(.405,.455,y);W[neck,2]=t[neck];W[neck,1]=1-t[neck]
    up=ss(.20,.36,y)
    r=~head;hand=np.isin(L,GROUP['glove']+[c for c in GROUP['pad'] if c not in(40,55,22,68)]);side=(x>0).astype(int)
    for sd,(a,h) in enumerate([(5,6),(7,8)]):
        k=hand&(side==sd);W[k,h]=1
        k=np.isin(L,[10,19,66])&(side==sd);t=ss(-.012,.030,isarm+np.where(y>.33,.012,0));t=np.where(y<.235,ss(.165,.19,ax),t);e=ss(.085,.145,s)
        W[k,h]=(t*e)[k];W[k,a]=(t*(1-e))[k];W[k,1]=((1-t)*up)[k];W[k,0]=((1-t)*(1-up))[k]
    k=np.isin(L,[43,46,47]);W[k,1]=up[k];W[k,0]=1-up[k]
    foot=np.isin(L,GROUP['shoe']+[40,55,22,68,23,24,60,63,26,59])
    for sd,(a,h) in enumerate([(9,10),(11,12)]):
        k=foot&(side==sd);W[k,h]=1
        k=np.isin(L,[28,32,57,58])&(side==sd);t=1-ss(.165,.215,y);c=ss(-.022,.022,x if sd else -x);t=t*c;e=1-ss(.075,.125,y)
        W[k,h]=(t*e)[k];W[k,a]=(t*(1-e))[k];W[k,0]=1-t[k]
    k=np.isin(L,[28])&(W.sum(1)<.99);W[k,0]+=1-W[k].sum(1)
    assert (W.sum(1)[~np.isin(L,DROP)]>.99).all();return W
W=bones(L)
meta=dict(parts=[],j=J);blob=b''
def pad4():
    global blob
    blob+=b'\0'*(-len(blob)%4);return len(blob)
for name,pal,reg,face in PART:
    k=np.isin(FL,GROUP[name]);t=I[k];ix=np.unique(t);mp=np.zeros(len(P),int);mp[ix]=np.arange(len(ix));t=mp[t];v=P[ix];N=N0[ix];w=W[ix]
    a=np.array([ao(i) for i in ix]);a=np.clip((a-.16)*1.35,0,.8)
    if name in('lens','metal'):a*=.3
    if name=='skin':a*=.7
    bi=np.argsort(-w,1)[:,:4];q=np.take_along_axis(w,bi,1);q/=q.sum(1,keepdims=True);q=np.round(q*255).astype(int);q[:,0]+=255-q.sum(1)
    R=np.full((len(ix),4),-1.);
    for m,r in enumerate(reg):R[:,m]=r[ix]
    o=[pad4()];blob+=np.clip(np.round(v*20000),-32767,32767).astype('<i2').tobytes()
    o.append(pad4());blob+=np.concatenate([np.round(N*127),np.round(a*127)[:,None]],1).clip(-127,127).astype('i1').tobytes()
    o.append(pad4());blob+=bi.astype('u1').tobytes();o.append(pad4());blob+=q.astype('u1').tobytes()
    o.append(pad4());blob+=np.clip(np.round(R/.05*127),-127,127).astype('i1').tobytes()
    o.append(pad4());blob+=t.astype('<u2').tobytes();pad4()
    meta['parts'].append(dict(n=name,pal=pal,face=face,nv=len(ix),ni=int(t.size),o=o,w32=0,**(dict(keep=1) if name=='lens' else {})))
js=json.dumps(meta).encode();js+=b' '*(-len(js)%4);open(sys.argv[1]+'/hedge.bin.gz','wb').write(gzip.compress(struct.pack('<I',len(js))+js+blob,9,mtime=0));print('ok',sum(m['ni'] for m in meta['parts'])//3)
