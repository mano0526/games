"""ズボンを 布の物理計算で たるませる（Blender）。 python drape.py 入力.npz 出力.npy
   すこし大きめの布を 腰と すそで とめて 体の上に落とす → ひざ・また・すそに 本物の しわが できる"""
import sys,bpy,numpy as np
q=np.load(sys.argv[1]);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
cv=lambda v:np.stack([v[:,0],-v[:,2],v[:,1]],1)*4            # 4倍の大きさで計算すると しわが 安定する
def ob(n,v,t):d=bpy.data.meshes.new(n);d.from_pydata(cv(v).tolist(),[],t.tolist());o=bpy.data.objects.new(n,d);sc.collection.objects.link(o);return o
b=ob('b',q['B'],q['BT']);c=b.modifiers.new('c','COLLISION');b.collision.thickness_outer=.012;b.collision.cloth_friction=12
o=ob('p',q['V'],q['T']);g=o.vertex_groups.new(name='pin')
for i,w in enumerate(q['pin']):
    if w>0:g.add([i],float(w),'REPLACE')
m=o.modifiers.new('m','CLOTH');s=m.settings;s.quality=7;s.mass=.35;s.tension_stiffness=s.compression_stiffness=18;s.shear_stiffness=6;s.bending_stiffness=float(q['bend']);s.vertex_group_mass='pin';s.pin_stiffness=1;s.shrink_min=float(q['grow']);s.air_damping=1.5
k=m.collision_settings;k.distance_min=.012;k.use_self_collision=True;k.self_distance_min=.012;k.collision_quality=3
n=int(q['n']);m.point_cache.frame_end=n;sc.frame_end=n
for f in range(1,n+1):sc.frame_set(f)
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();v=np.empty(len(e.vertices)*3,'f4');e.vertices.foreach_get('co',v);v=v.reshape(-1,3)/4;v=np.stack([v[:,0],v[:,2],-v[:,1]],1)
d=np.linalg.norm(v-q['V'],axis=1);print('うごいた量(cm)',d.mean()*100,d.max()*100);np.save(sys.argv[2],v.astype('f2'))
