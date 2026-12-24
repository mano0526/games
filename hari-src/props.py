# 写し取りモデル（ph_…）と 灯りを、ゲーム用の1つのファイルに。頂点ごとの 回りこみの光（時間帯4つ）も入れる。使い方: PHM=モデル HARI_OUT=… python props.py 出力先
import sys,os,json,glob; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import bpy
from PIL import Image
D=sys.argv[-1]; PHM=os.environ['PHM']; TS=int(os.environ.get('TS',1024))
bpy.ops.wm.open_mainfile(filepath=f'{OUT}/barn.blend')
ps=sorted([o for o in bpy.data.objects if o.name.startswith('ph_')],key=lambda o:o.name)
b0=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PHM}/Lantern_01/Lantern_01.gltf'); ln=[o for o in bpy.data.objects if o not in b0 and o.type=='MESH']
bk={m:np.load(f'{OUT}/pv_{m}.npz') for m in('asa','yuu','yoru','ame') if os.path.exists(f'{OUT}/pv_{m}.npz')}
def calm(o,c):   # 頂点の光の ザラつきを、となりの頂点と 平均して ならす（重なった頂点は 1つと見る）
    me=o.data; P=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',P); _,iv=np.unique(np.round(P.reshape(-1,3)*2e4).astype(int),axis=0,return_inverse=True); iv=iv.reshape(-1); n=iv.max()+1
    E=np.zeros(len(me.edges)*2,int); me.edges.foreach_get('vertices',E); E=iv[E.reshape(-1,2)]; Z=P.reshape(-1,3)[:,2]; bad=((Z-Z.min()<.04)&(Z.min()<.1)).astype(float) if np.ptp(Z)>.1 else np.zeros(len(Z)); bad=np.bincount(iv,bad,n)>0   # 床に うまった点は 使わない
    w=np.bincount(iv,minlength=n)[:,None]; x=np.stack([np.bincount(iv,c[:,k],n) for k in range(3)],1)/w; x=np.minimum(x,np.percentile(x[~bad],97,axis=0)*1.3); x[bad]=0; g=(~bad).astype(float)
    for _ in range(40):
        nb=lambda q:q+np.bincount(E[:,0],q[E[:,1]],n)+np.bincount(E[:,1],q[E[:,0]],n)
        d=nb(g); y=np.stack([nb(x[:,k]*g) for k in range(3)],1); ok=d>0; x[ok]=y[ok]/d[ok][:,None]
        if _>=14: x[~bad]=x0[~bad]
        else: x0=x.copy()
        g=ok.astype(float)
    return x[iv]
bk={m:{o.name:calm(o,z[o.name]) for o in ps if o.name in z.files} for m,z in bk.items()}
buf=bytearray(); J=dict(objs=[],tex={},bk={}); 
def put(a):
    while len(buf)%4: buf.append(0)
    o=len(buf); buf.extend(a.tobytes()); return o
for m,z in bk.items(): J['bk'][m]=float(np.percentile(np.concatenate([z[k].max(-1) for k in z]),99.5))*1.2
GL={}
def key2(o): return o.name.split('_',2)[2].split('.')[0] if o.name.startswith('ph_') else 'Lantern_01'
def dump(o,key):
    me=o.data; me.calc_loop_triangles(); W=np.array(o.matrix_world); nl=len(me.loops); vi=np.zeros(nl,int); me.loops.foreach_get('vertex_index',vi); P=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',P); P=P.reshape(-1,3)@W[:3,:3].T+W[:3,3]
    N=np.zeros(nl*3,np.float32); me.corner_normals.foreach_get('vector',N); N=N.reshape(-1,3)@np.linalg.inv(W[:3,:3]); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); U=np.zeros(nl*2,np.float32); me.uv_layers[0].data.foreach_get('uv',U); U=U.reshape(-1,2)
    T_=np.zeros(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',T_); tm=np.zeros(len(me.loop_triangles),int); me.loop_triangles.foreach_get('material_index',tm); T_=T_.reshape(-1,3)
    for mi in np.unique(tm):
        mt=me.materials[mi].name.split('.')[0]; L=T_[tm==mi].ravel(); K=np.c_[vi[L],np.round(N[L]*60).astype(int),np.round(U[L]*8192).astype(int)]; _,fi,iv=np.unique(K,axis=0,return_index=True,return_inverse=True); q=L[fi]; v=vi[q]; p=P[v]; p=np.c_[p[:,0],p[:,2],-p[:,1]]; n=N[q]; n=np.c_[n[:,0],n[:,2],-n[:,1]]
        # 読みこむ順に ならべなおす
        iv=iv.reshape(-1); od=np.full(len(q),-1); first=np.unique(iv,return_index=True)[1]; r=np.argsort(first); inv=np.empty_like(r); inv[r]=np.arange(len(r)); iv=inv[iv]; p,n,q,v=p[r],n[r],q[r],v[r]; u=U[q].copy(); u[:,1]=1-u[:,1]
        mn,mx=p.min(0),p.max(0); s=np.maximum(mx-mn,1e-6); e=dict(k=key,m=mt,n=len(q),i=len(iv),mn=mn.tolist(),s=s.tolist())
        e['P']=put(np.c_[np.round((p-mn)/s*65535),np.zeros(len(p))].astype(np.uint16)); e['N']=put(np.c_[np.round(n*127),np.zeros(len(n))].astype(np.int8)); e['U']=put((np.round(u*8192)).astype(np.int16)); e['I']=put(iv.astype(np.uint32 if len(q)>65535 else np.uint16))
        for m,z in bk.items():
            if o.name in z: e['b_'+m]=put(np.c_[np.round(srgb(np.clip(z[o.name][v]/J['bk'][m],0,1))*255),np.zeros(len(v))].astype(np.uint8))
        J['objs'].append(e)
        if mt not in J['tex'] and 'glass' not in mt:
            md=key2(o); G_=GL.setdefault(md,json.load(open(f'{PHM}/{md}/{md}.gltf'))); gm=[q for q in G_['materials'] if q['name']==mt][0]; J['tex'][mt]=1; im_=lambda t:t and f"{PHM}/{md}/"+G_['images'][G_['textures'][t['index']]['source']]['uri']; pb=gm['pbrMetallicRoughness']; F_=dict(diff=im_(pb.get('baseColorTexture')),nor_gl=im_(gm.get('normalTexture')),arm=im_(pb.get('metallicRoughnessTexture'))); f=F_.get
            for k,sf,ql in(('diff','c',84),('nor_gl','n',82),('arm','r',76)):
                g=f(k)
                if not g: Image.new('RGB',(4,4),(128,128,255) if sf=='n' else (255,190,0)).save(f'{D}/ph_{mt}_{sf}.webp'); continue
                im=Image.open(g).convert('RGB').resize((TS,TS),Image.LANCZOS)
                if sf=='r':
                    a=np.array(im)
                    if pb.get('metallicFactor')==0: a[...,2]=0
                    if '_rough_' in g: a[...,0]=255
                    im=Image.fromarray(a)
                im.save(f'{D}/ph_{mt}_{sf}.webp',quality=ql,method=6)
for o in ps: dump(o,'p')
for o in ln: dump(o,'lantern')
J['tex']=list(J['tex']); open(f'{D}/props.bin','wb').write(buf); json.dump(J,open(f'{D}/props.json','w')); print(len(buf)/1e6,'MB',sum(e['i'] for e in J['objs'])//3,'tris',J['tex'],{e['m'] for e in J['objs']})
