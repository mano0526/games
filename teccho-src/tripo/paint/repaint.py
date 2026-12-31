# Tripo が まちがえた 所だけ、こちらの 塗り（BAKE=もらった.glb ref.py … → 場所/bk.png）に 入れかえる：python3 -I repaint.py もらった.glb 場所 名前 出力.glb
#  名前.py の REP(P,N,mat,g,comp) が 点ごとの 入れかえ具合（0〜1）を 返す。色は 材質ごとに 残す所の 色へ 合わせる（TONE）
import bpy,sys,os,numpy as np
src,K,NM,out=sys.argv[1:5]; R=2048; z=np.load(K+'/seg.npz'); V,F,comp=z['V'],z['F'],z['c']; g=np.load(K+'/cr.npz')['g']; C=V[F].mean(1); X,Y,Z=C.T; ax=abs(X)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),NM+'.py')).read())
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src); o=[o for o in bpy.data.objects if o.type=='MESH'][0]; me=o.data; U=np.zeros(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',U); U=U.reshape(-1,3,2)
_,inv=np.unique(np.round(V*2e4).astype(int),axis=0,return_inverse=True); f=inv.ravel()[F]; fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); vn=np.zeros((f.max()+1,3)); [np.add.at(vn,f[:,k],fn) for k in range(3)]; vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12)
id_=np.full((R,R),-1); bw=np.zeros((R,R,3)); px=U*R-.5
for i in range(len(F)):
    a,b,c=px[i]; d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    if abs(d)<1e-9: continue
    x0,y0=np.maximum(np.floor(px[i].min(0)-1),0).astype(int); x1,y1=np.minimum(np.ceil(px[i].max(0)+1),R-1).astype(int); xx,yy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1))
    u=((xx-a[0])*(c[1]-a[1])-(yy-a[1])*(c[0]-a[0]))/d; v=((b[0]-a[0])*(yy-a[1])-(b[1]-a[1])*(xx-a[0]))/d; k=(u>=-.02)&(v>=-.02)&(u+v<=1.02); id_[yy[k],xx[k]]=i; bw[yy[k],xx[k]]=np.stack([1-u-v,u,v],-1)[k]
im=[i for i in bpy.data.images if i.size[0]>300][0]; A=np.array(im.pixels[:]).reshape(R,R,-1); B=bpy.data.images.load(K+'/bk.png'); B=np.array(B.pixels[:]).reshape(R,R,-1)
k=id_>=0; t=id_[k]; w=bw[k][...,None]; P=(V[F[t]]*w).sum(1); N=(vn[f[t]]*w).sum(1); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); q=np.clip(REP(P,N,m[t],g[t],comp[t]),0,1); a=A[k][:,:3]; b=B[k][:,:3].copy()
for i,nm in enumerate(M):
    s=(m[t]==i); keep=s&(q<.05); 
    if s.any() and keep.sum()>4000 and nm in TONE:
        r=np.median(a[keep],0)/np.maximum(np.median(b[keep],0),.02); b[s]*=np.clip(r,.5,1.6); print(nm,r.round(2))
if 'REPC' in globals(): q=np.maximum(q,REPC(a,m[t]))   # Tripo の 色が おかしい 所（髪なのに 茶色など）
res=A.copy(); y=res[k]; y[:,:3]=a*(1-q[:,None])+np.clip(b,0,1)*q[:,None]; res[k]=y
from scipy.ndimage import distance_transform_edt; far,ix=distance_transform_edt(~k,return_indices=True); s=(far>0)&(far<8); res[s]=res[ix[0][s],ix[1][s]]
ni=bpy.data.images.new('tex2',R,R); ni.colorspace_settings.name='sRGB'; ni.pixels[:]=res.ravel().astype('f4'); ni.filepath_raw=K+'/tex2.png'; ni.file_format='PNG'; ni.save(); ni=bpy.data.images.load(K+'/tex2.png')   # もとの 絵に 書くと 書き出しが 古い方を 使い回す
for mm in bpy.data.materials:
    for nd in (mm.node_tree.nodes if mm.node_tree else []):
        if nd.type=='TEX_IMAGE' and nd.image==im: nd.image=ni
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='AUTO'); print('入れかえた 点 %.1f%%'%(q.mean()*100))
