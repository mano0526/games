# 色の 絵の すき間を うめ、材質の 絵を 作る：python3 mat.py もらった.glb 部品わけの場所（seg.npz・cr.npz） 名前 rig.pyの出力の頭
#  → 頭_rb.json（1つの 骨で 動く 部品。rig.py より 先に 1回）・頭_m.png（R 粗さ・G 0なし/.5布/1金属・B くぼみの 影）。頭_c.png が あれば まわりへ 色を のばす
import sys,os,json,bpy,numpy as np,cv2; from scipy.ndimage import distance_transform_edt
src,K,NM,OUT=sys.argv[1:5]; R=1024
z=np.load(K+'/seg.npz'); V,F,comp=z['V'],z['F'],z['c']; g=np.load(K+'/cr.npz')['g']; C=V[F].mean(1); X,Y,Z=C.T; ax=abs(X); exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'paint',NM+'.py')).read())
RO=dict(hair=.55,skin=.52,jacket=.62,trim=.85,shirt=.88,pants=.84,rubber=.42,strap=.78,metal=.34,pack=.66,packd=.62,shoe=.55,sole=.8,lace=.85,lens=.08,frame=.38,zip=.4,patch=.8,cord=.85); CL=dict(jacket=.5,trim=.5,shirt=.5,pants=.5,strap=.5,pack=.5,packd=.5,lace=.5,patch=.5,metal=1,zip=1)
RO.update(globals().get('PRO',{})); [RO.setdefault(k_,v_[2]) for k_,v_ in globals().get('PX',{}).items()]; CL.update(globals().get('PCL',{}))
rn=[]; rb=np.zeros(len(F),int); rn=['','chest','l1','head']; pk=np.isin(g,[264,465,273,265,266,267,466,467,468,964,695,269,270,274,276,982,970,701]) if NM=='kairi' else np.zeros(len(F),bool)
if NM=='kairi': pk|=(Y>.10)&(Z>1.05)&(Z<1.5)&(ax<.2)&np.isin(comp,[8,24,18,17,26,19,27,21,28]); pk|=(Y>.165)&(Z>1.04)&(Z<1.52)&(ax<.21); pk&=(Y>.04)&(ax<.25); rb[pk]=1; rb[(comp==3)|np.isin(g,[20])]=2; rb[(Z>1.60)]=3
if 'RIGID' in globals(): rb=RIGID(rn)
_d=dict(n=rn,i=rb.tolist())
if 'ARMOFF' in globals(): _d['a']=[round(float(v),3) for v in ARMOFF()]
json.dump(_d,open(OUT+'_rb.json','w'))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src); o=[o for o in bpy.data.objects if o.type=='MESH'][0]; me=o.data; me.calc_loop_triangles(); n=len(me.loop_triangles); assert n==len(F); L=np.zeros(n*3,int); me.loop_triangles.foreach_get('loops',L); U=np.zeros(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',U); U=U.reshape(-1,2)[L].reshape(-1,3,2); U[...,1]=1-U[...,1]
def ras(S,val=None):
    im=np.zeros((S,S,2) if val is not None else (S,S),np.uint8); P=(U*S*16-8).round().astype(np.int32)
    for i in range(n): cv2.fillConvexPoly(im,P[i],1 if val is None else tuple(int(v) for v in val[i]),shift=4)
    return im
def spread(im,mk): ix=distance_transform_edt(mk==0,return_distances=False,return_indices=True); return im[ix[0],ix[1]]
if os.path.exists(OUT+'_c.png'): c=cv2.imread(OUT+'_c.png'); cv2.imwrite(OUT+'_c.png',spread(c,cv2.erode(ras(c.shape[0]),np.ones((2,2),np.uint8))))
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=48; s.world=bpy.data.worlds.new('w'); s.world.light_settings.distance=.16*max(o.dimensions)/1.8; im=bpy.data.images.new('ao',R,R); m_=me.materials[0]; t=m_.node_tree.nodes.new('ShaderNodeTexImage'); t.image=im; m_.node_tree.nodes.active=t; bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.bake(type='AO',margin=0); A=np.array(im.pixels).reshape(R,R,4)[::-1,:,0]
if 'MATFIX' in globals(): m=MATFIX(m.copy())
v=np.array([[RO[a]*255,CL.get(a,0)*255] for a in M])[m]; q=ras(R,v); mk=ras(R); O=np.dstack([np.clip(A,0,1)*255,q[...,1],q[...,0]]).astype(np.uint8); cv2.imwrite(OUT+'_m.png',spread(O,mk)); print('材質の 絵',R,'くぼみ 平均 %.2f'%A[mk>0].mean())
