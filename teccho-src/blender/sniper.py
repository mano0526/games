import bpy,os,numpy as np,cv2; S=os.environ['TS']; from PIL import Image
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{S}/mdl/bolt_action_rifle_7_62/bolt_action_rifle_7_62.gltf'); bpy.context.view_layer.update(); out={}
for o in bpy.data.objects:
    if o.type!='MESH': continue
    n=o.name.replace('bolt_action_rifle_7_62','').strip('_') or 'main'; part={'main':'body','bolt_a':'bolta','bolt_b':'boltb','bullet_54mm':'round','scope':'body','trigger':'trig','wrap':'body'}[n]; me=o.data; me.calc_loop_triangles(); nl=len(me.loops); li=np.zeros(nl,int); me.loops.foreach_get('vertex_index',li); v=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',v); no=np.zeros(nl*3); me.corner_normals.foreach_get('vector',no); uv=np.zeros(nl*2); me.uv_layers[0].data.foreach_get('uv',uv); T=np.zeros(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',T); T=T.reshape(-1,3); mi=np.zeros(len(T),int); me.loop_triangles.foreach_get('material_index',mi); W=np.array(o.matrix_world); V=v.reshape(-1,3)[li]@W[:3,:3].T+W[:3,3]; N=no.reshape(-1,3)@np.linalg.inv(W[:3,:3]); V=V-np.array([-.285,0,.005])
    for k in range(len(me.materials)):
        t=T[mi==k]; 
        if not len(t): continue
        mt=me.materials[k].name; m='glass' if 'glass' in mt else 'acc' if 'accesories' in mt else 'wood'; K=np.c_[V.round(6),N.round(3),uv.reshape(-1,2).round(5)][t.ravel()]; u,iv=np.unique(K,axis=0,return_inverse=True); d=out.setdefault(f'{part}:{m}',[[],0,[]]); d[2].append(iv.reshape(-1,3)+d[1]); d[0].append(u); d[1]+=len(u)
np.savez(f'{S}/gun_sn.npz',**{f'{k}|{a}':x for k,(u,_,f) in out.items() for a,x in zip('PNUF',(np.concatenate(u)[:,:3].astype('f4'),np.concatenate(u)[:,3:6].astype('f4'),np.concatenate(u)[:,6:].astype('f4'),np.concatenate(f).astype('u4')))})
for k,(u,_,f) in out.items(): q=np.concatenate(u)[:,:3]; print(k,sum(map(len,f)),q.min(0).round(3),q.max(0).round(3))
D='/home/user/games/teccho/t'; T=f'{S}/mdl/bolt_action_rifle_7_62_2k/textures' ; T=T if os.path.exists(T) else f'{S}/mdl/bolt_action_rifle_7_62/textures'
for a,b in(('bolt_action_rifle_7_62','wood'),('bolt_action_rifle_7_62_accesories','acc')):
    F=os.listdir(T); g=lambda k:cv2.imread(T+'/'+sorted([f for f in F if f.startswith(a+'_'+k)],key=len)[0]); c,n=g('diff'),g('nor'); r=g('arm') if any(f.startswith(a+'_arm') for f in F) else None
    if r is None: ro=g('rough')[...,1]; me=g('metal')[...,1]
    else: ro,me=r[...,1],r[...,0]
    Image.fromarray(c[...,::-1]).save(f'{D}/sn_{b}_c.avif',quality=78,speed=6,subsampling='4:4:4'); Image.fromarray(np.dstack([n[...,2],n[...,1],ro])).save(f'{D}/sn_{b}_n.avif',quality=82,speed=6,subsampling='4:4:4'); Image.fromarray(me).save(f'{D}/sn_{b}_m.avif',quality=70,speed=6); print(b,c.shape)
