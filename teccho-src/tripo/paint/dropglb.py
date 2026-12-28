# drop.py で 外した 部品を、もらった .glb からも 外す：python3 -I dropglb.py もらった.glb seg.npz 出力.glb（seg.npz の 三角の ならびと 同じに なるか 確かめる）
import bpy,bmesh,sys,numpy as np
src,K,out=sys.argv[1:4]; a=np.load(K.replace('.npz','_all.npz')); b=np.load(K); C=a['V'][a['F']].mean(1); D=b['V'][b['F']].mean(1); s=set(map(tuple,D.round(6))); kill=[i for i,q in enumerate(C.round(6)) if tuple(q) not in s]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src); o=[o for o in bpy.data.objects if o.type=='MESH'][0]; me=o.data; assert len(me.polygons)==len(a['F'])
bm=bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.faces[i] for i in kill],context='FACES'); bm.to_mesh(me); bm.free()
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='AUTO')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=out); o=[o for o in bpy.data.objects if o.type=='MESH'][0]; me=o.data; W=np.array(o.matrix_world); V=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3)@W[:3,:3].T+W[:3,3]; F=np.zeros(len(me.polygons)*3,int); me.polygons.foreach_get('vertices',F); c=V[F.reshape(-1,3)].mean(1); k=np.ptp(b['V'][b['F'].ravel()],0)[2]/np.ptp(V,0)[2]; q=c*k; q+=D.mean(0)-q.mean(0); print('外した',len(kill),'のこり',len(c),'ならびの ずれ 最大 %.5f'%np.abs(q-D).max())
