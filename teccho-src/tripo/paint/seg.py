import bpy,sys,numpy as np
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); o=[o for o in bpy.data.objects if o.type=='MESH'][0]; m=o.data
W=np.array(o.matrix_world); V=np.zeros(len(m.vertices)*3); m.vertices.foreach_get('co',V); V=V.reshape(-1,3)@W[:3,:3].T+W[:3,3]; m.calc_loop_triangles(); F=np.zeros(len(m.loop_triangles)*3,int); m.loop_triangles.foreach_get('vertices',F); F=F.reshape(-1,3)
lo,hi=V.min(0),V.max(0); V=(V-[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]])*1.8/(hi[2]-lo[2])
_,inv=np.unique(np.round(V*2e4).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); f=inv[F]; n=inv.max()+1
c=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(n,n)),directed=False)[1][f[:,0]]
np.savez(sys.argv[2],V=V,F=F,c=c); u,k=np.unique(c,return_counts=True); print(len(u))
for i in np.argsort(-k)[:70]:
    q=V[F[c==u[i]]].reshape(-1,3); print(u[i],k[i],q.min(0).round(2),q.max(0).round(2))
